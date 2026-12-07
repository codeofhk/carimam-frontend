<script>
	let { data } = $props();

	let activeTab = $state('product');
	let selectedIndicator = $state('Total');

	// Collapsible sections in Product Details
	let openComposition = $state(true);
	let openJourney = $state(true);
	let openImpact = $state(true);
	let openCertification = $state(true);

	const STAGE_META = {
		Material: { label: 'Raw materials', color: '#D99B8C' },
		Process: { label: 'Processing', color: '#3B6E5C' },
		Packaging: { label: 'Packaging', color: '#8C4A32' },
		Distribution: { label: 'Distribution', color: '#C88A36' },
		UseActivity: { label: 'Use', color: '#5A7D8C' },
		EndOfLife: { label: 'End of life', color: '#9E3B33' }
	};

	const PEF_INDICATORS = [
		{ key: 'Total', label: 'PEF Single Score (Total)', unit: 'μPt' },
		{ key: 'climate_change', label: 'Climate change', unit: 'kg CO₂eq' },
		{ key: 'water_use', label: 'Water use', unit: 'm³ world eq' },
		{ key: 'resource_use_fossils', label: 'Resource use, fossils', unit: 'MJ' },
		{ key: 'particulate_matter', label: 'Particulate matter', unit: 'disease inc.' },
		{ key: 'acidification', label: 'Acidification', unit: 'mol H⁺eq' },
		{ key: 'terrestrial_eutrophication', label: 'Terrestrial eutrophication', unit: 'mol Neq' },
		{ key: 'freshwater_eutrophication', label: 'Freshwater eutrophication', unit: 'kg Peq' },
		{ key: 'marine_eutrophication', label: 'Marine eutrophication', unit: 'kg Neq' },
		{ key: 'human_toxicity_cancer', label: 'Human toxicity, cancer', unit: 'CTUh' },
		{ key: 'human_toxicity_non_cancer', label: 'Human toxicity, non-cancer', unit: 'CTUh' },
		{ key: 'ecotoxicity_freshwater', label: 'Ecotoxicity, freshwater', unit: 'CTUe' },
		{ key: 'photochemical_ozone_formation', label: 'Photochemical ozone formation', unit: 'kg NMVOCeq' },
		{ key: 'resource_use_minerals_metals', label: 'Resource use, minerals & metals', unit: 'kg Sbeq' },
		{ key: 'ionising_radiation', label: 'Ionising radiation', unit: 'kBq U-235eq' },
		{ key: 'ozone_depletion', label: 'Ozone depletion', unit: 'kg CFC-11eq' },
		{ key: 'land_use', label: 'Land use', unit: 'Pt' }
	];

	const COUNTRY_CODES = {
		india: 'IN',
		bangladesh: 'BD',
		vietnam: 'VN',
		china: 'CN',
		europe: 'EU',
		'european union': 'EU',
		'european distribution center': 'EU',
		usa: 'US',
		'united states': 'US',
		uk: 'GB',
		'united kingdom': 'GB',
		germany: 'DE',
		france: 'FR',
		italy: 'IT',
		spain: 'ES',
		portugal: 'PT',
		turkey: 'TR',
		pakistan: 'PK',
		indonesia: 'ID',
		cambodia: 'KH',
		thailand: 'TH'
	};

	const TRANSPORT_LABELS = {
		ocean: 'Container ship',
		diesel_van: 'Truck / Van',
		air: 'Air freight',
		rail: 'Rail'
	};

	function getCountryFlag(origin) {
		if (!origin) return '';
		const normalized = origin.trim().toLowerCase();
		let code = COUNTRY_CODES[normalized];
		if (!code) {
			for (const [name, iso] of Object.entries(COUNTRY_CODES)) {
				if (normalized.includes(name)) {
					code = iso;
					break;
				}
			}
		}
		if (!code) return '';
		return code.replace(/./g, (char) => String.fromCodePoint(127397 + char.charCodeAt(0)));
	}

	function formatNumber(val) {
		const num = Number(val);
		if (Number.isNaN(num) || num === 0) return '0';
		if (Math.abs(num) < 0.001) return num.toExponential(2);
		if (Math.abs(num) < 1) return num.toPrecision(3);
		return num.toLocaleString('en-US', { maximumFractionDigits: 2 });
	}

	// Support both { product: {...} } and direct payload root
	const product = $derived(data?.product ?? data ?? {});
	const variant = $derived(product?.activeVariant ?? {});

	const displayName = $derived(
		product?.productName || product?.meta?.name || product?.name || 'Organic Cotton T-Shirt'
	);
	const displayBrand = $derived(
		typeof product?.brand === 'string'
			? product.brand
			: product?.meta?.brand || product?.brand?.name || 'Carimam Studio'
	);

	// Hero Impact (Climate Change physical value if PEF object exists, otherwise activeVariant.totalImpact)
	const heroImpactInfo = $derived.by(() => {
		const components = variant?.components ?? [];
		let climateSum = 0;
		let hasClimateTuple = false;

		for (const comp of components) {
			for (const item of comp.pipelineItems ?? []) {
				if (item.impact && typeof item.impact === 'object' && Array.isArray(item.impact.climate_change)) {
					climateSum += Number(item.impact.climate_change[1]) || 0;
					hasClimateTuple = true;
				}
			}
		}

		if (hasClimateTuple) {
			return { value: formatNumber(climateSum), unit: 'kg CO₂eq' };
		}
		return {
			value: formatNumber(variant?.totalImpact ?? 0),
			unit: variant?.impactUnit || 'kg CO₂eq'
		};
	});

	// Environmental Cost / PEF Score points
	const ecoScorePoints = $derived(
		variant?.totalImpact ? Math.round(Number(variant.totalImpact)) : 0
	);
	const ecoScorePer100g = $derived.by(() => {
		const mass = Number(variant?.massGrams);
		const total = Number(variant?.totalImpact);
		if (mass > 0 && total > 0) {
			return `${Math.round((total / mass) * 100)} ${variant?.impactUnit || 'μPt'}/100g`;
		}
		return '—';
	});

	const updatedAt = $derived.by(() => {
		if (!product?.publishedAt) return '2/3/2026';
		const parsed = new Date(product.publishedAt);
		return Number.isNaN(parsed.getTime()) ? product.publishedAt : parsed.toLocaleDateString();
	});

	// Unpack Composition arrays into readable summaries & itemized lists
	const materialItems = $derived(product?.composition?.materials ?? []);
	const packagingItems = $derived(product?.composition?.packaging ?? []);

	const materialSummary = $derived.by(() => {
		if (!materialItems.length) return 'Not specified';
		const weightItems = materialItems.filter((m) => m.uom === 'kg');
		const totalKg = weightItems.reduce((sum, m) => sum + (Number(m.quantity) || 0), 0);
		return materialItems
			.map((m) => {
				if (m.uom === 'kg' && totalKg > 0) {
					const pct = ((Number(m.quantity) / totalKg) * 100).toFixed(1).replace(/\.0$/, '');
					return `${m.composition || m.name} (${pct}%)`;
				}
				return `${m.name} (${m.quantity} ${m.uom})`;
			})
			.join(', ');
	});

	const packagingSummary = $derived.by(() => {
		if (!packagingItems.length) return 'Not specified';
		const totalQty = packagingItems.reduce((sum, p) => sum + (Number(p.quantity) || 0), 0);
		return packagingItems
			.map((p) => {
				const pct = totalQty > 0 ? ((Number(p.quantity) / totalQty) * 100).toFixed(1).replace(/\.0$/, '') : '';
				return pct ? `${p.name} (${pct}%)` : p.name;
			})
			.join(', ');
	});

	// Unpack Product Journey stages
	const journeyStages = $derived.by(() => {
		const rawJourney = product?.productJourney ?? [];
		return rawJourney
			.filter((j) => (j.countries && j.countries.length > 0) || (j.transportModes && j.transportModes.length > 0))
			.map((j) => {
				const meta = STAGE_META[j.stage] || { label: j.stage, color: '#6E6A63' };
				const modes = (j.transportModes || []).map((m) => TRANSPORT_LABELS[m] || m);
				return {
					stageKey: j.stage,
					label: meta.label,
					color: meta.color,
					countries: j.countries || [],
					transportModes: modes
				};
			});
	});

	// Dynamic Impact Breakdown based on selectedIndicator
	const selectedIndicatorMeta = $derived(
		PEF_INDICATORS.find((ind) => ind.key === selectedIndicator) || PEF_INDICATORS[0]
	);

	const activeImpactData = $derived.by(() => {
		const components = variant?.components ?? [];

		// If Total is selected, use pre-computed lifecycleBreakdown directly
		if (selectedIndicator === 'Total') {
			const stages = (variant?.lifecycleBreakdown ?? []).map((s) => {
				const meta = STAGE_META[s.name] || { label: s.name, color: '#6E6A63' };
				return {
					stage: meta.label,
					percentage: Number(s.percentage) || 0,
					value: Number(s.impact) || 0,
					color: meta.color
				};
			});
			return {
				total: formatNumber(variant?.totalImpact ?? 0),
				unit: variant?.impactUnit || 'μPt',
				stages
			};
		}

		// Otherwise aggregate the chosen indicator across all pipelineItems by activityTypeName
		const stageSums = {};
		let grandTotal = 0;

		for (const comp of components) {
			for (const item of comp.pipelineItems ?? []) {
				const tuple = item.impact?.[selectedIndicator];
				if (Array.isArray(tuple)) {
					const physicalVal = Number(tuple[1]) || 0;
					const stageKey = item.activityTypeName;
					stageSums[stageKey] = (stageSums[stageKey] || 0) + physicalVal;
					grandTotal += physicalVal;
				}
			}
		}

		const order = ['Process', 'Material', 'Packaging', 'UseActivity', 'Distribution', 'EndOfLife'];
		const stages = order
			.filter((key) => stageSums[key] !== undefined)
			.map((key) => {
				const meta = STAGE_META[key] || { label: key, color: '#6E6A63' };
				const val = stageSums[key];
				const pct = grandTotal > 0 ? Number(((val / grandTotal) * 100).toFixed(2)) : 0;
				return {
					stage: meta.label,
					percentage: pct,
					value: val,
					color: meta.color
				};
			})
			.sort((a, b) => b.percentage - a.percentage);

		return {
			total: formatNumber(grandTotal),
			unit: selectedIndicatorMeta.unit,
			stages
		};
	});
</script>

<svelte:head>
	<title>{displayName} — Digital Product Passport</title>
	<meta name="description" content={`Public Digital Product Passport for ${displayName}`} />
</svelte:head>

<div class="public-dpp-page">
	<!-- Top Brand / Title Header -->
	<header class="dpp-header">
		<div class="dpp-header-title">Digital Product Passport</div>
		<svg class="dpp-header-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
			<path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" />
			<polyline points="14 2 14 8 20 8" />
			<line x1="8" y1="13" x2="16" y2="13" />
			<line x1="8" y1="17" x2="13" y2="17" />
		</svg>
	</header>

	<main class="dpp-container">
		<!-- Hero Section -->
		<section class="hero-grid">
			<!-- Reserved Space for Product Image -->
			<div class="image-placeholder" aria-label="Product image space">
				<!-- Insert product image here -->
			</div>

			<div class="hero-info">
				<div class="brand-line">
					<span class="brand-dot"></span>
					<span>{displayBrand}</span>
					{#if product?.category}
						<span class="hero-cat">· {product.category}</span>
					{/if}
				</div>
				<h1 class="hero-title">{displayName}</h1>

				{#if variant?.sku}
					<div class="variant-meta">
						<span>SKU: <strong>{variant.sku}</strong></span>
						{#if variant.color}<span>· {variant.color}</span>{/if}
						{#if variant.size}<span>· Size {variant.size}</span>{/if}
						{#if variant.massGrams}<span>· {variant.massGrams} g</span>{/if}
					</div>
				{/if}

				<div class="hero-badges">
					<div class="impact-box">
						<span class="box-lbl">Climate Impact</span>
						<div class="impact-num">{heroImpactInfo.value}</div>
						<div class="impact-sub">{heroImpactInfo.unit}</div>
					</div>

					<div class="ecoscore-box">
						<div class="eco-lbl">PEF SINGLE SCORE</div>
						<div class="eco-num">{ecoScorePoints}</div>
						<div class="eco-sub">{variant?.impactUnit || 'μPt'} impact points</div>
						<span class="eco-pill">{ecoScorePer100g}</span>
					</div>
				</div>
			</div>
		</section>

		<!-- Navigation Tabs -->
		<nav class="dpp-tabs">
			<button
				class="tab-btn"
				class:active={activeTab === 'product'}
				onclick={() => (activeTab = 'product')}
			>
				Product details
			</button>
			<button
				class="tab-btn"
				class:active={activeTab === 'care'}
				onclick={() => (activeTab = 'care')}
			>
				Care instructions
			</button>
			<button
				class="tab-btn"
				class:active={activeTab === 'brand'}
				onclick={() => (activeTab = 'brand')}
			>
				About the brand
			</button>
		</nav>

		<!-- TAB 1: Product Details -->
		{#if activeTab === 'product'}
			<section class="accordion-section">
				<button class="acc-head" onclick={() => (openComposition = !openComposition)}>
					<span>Composition</span>
					<span class="chev" class:rotated={!openComposition}>⌃</span>
				</button>
				{#if openComposition}
					<div class="acc-body">
						<p><strong>Material:</strong> {materialSummary}</p>
						<p><strong>Packaging:</strong> {packagingSummary}</p>

						<!-- {#if materialItems.length > 0 || packagingItems.length > 0}
							<div class="comp-pills">
								{#each [...materialItems, ...packagingItems] as compItem}
									<span class="comp-chip">
										<span>{compItem.name}</span>
										{#if compItem.origin}
											<span class="chip-origin">
												{getCountryFlag(compItem.origin)} {compItem.origin}
											</span>
										{/if}
									</span>
								{/each}
							</div>
						{/if} -->
					</div>
				{/if}
			</section>

			<section class="accordion-section">
				<button class="acc-head" onclick={() => (openJourney = !openJourney)}>
					<span>Product journey</span>
					<span class="chev" class:rotated={!openJourney}>⌃</span>
				</button>
				{#if openJourney}
					<div class="acc-body journey-grid">
						<div class="map-placeholder">
							<!-- Insert regional supply chain map here -->
							<span>Supply Chain Origin Map</span>
						</div>
						<ul class="journey-timeline">
							{#each journeyStages as jStage (jStage.stageKey)}
								<li>
									<span class="j-dot" style="background:{jStage.color};"></span>
									<div>
										<strong>{jStage.label}</strong>
										{#if jStage.countries.length > 0}
											<div class="j-tags-row">
												{#each jStage.countries as country}
													<span class="j-tag">
														{getCountryFlag(country)} {country}
													</span>
												{/each}
											</div>
										{/if}
										{#if jStage.transportModes.length > 0}
											<div class="j-sub">
												Modes: {jStage.transportModes.join(', ')}
											</div>
										{/if}
									</div>
								</li>
							{/each}
						</ul>
					</div>
				{/if}
			</section>

			<section class="accordion-section">
				<button class="acc-head" onclick={() => (openImpact = !openImpact)}>
					<span>Impact</span>
					<span class="chev" class:rotated={!openImpact}>⌃</span>
				</button>
				{#if openImpact}
					<div class="acc-body">
						<div class="impact-controls">
							<select class="select" bind:value={selectedIndicator}>
								{#each PEF_INDICATORS as ind}
									<option value={ind.key}>{ind.label}</option>
								{/each}
							</select>
							<strong class="impact-inline">
								{activeImpactData.total} {activeImpactData.unit}
							</strong>
						</div>

						<div class="stacked-bar">
							{#each activeImpactData.stages as s}
								<div
									class="stacked-seg"
									style="width:{s.percentage}%; background:{s.color};"
									title="{s.stage}: {s.percentage}%"
								></div>
							{/each}
						</div>

						<div class="legend-row">
							{#each activeImpactData.stages as s}
								<span class="legend-item">
									<span class="sq" style="background:{s.color};"></span>
									{s.stage} ({s.percentage}%)
								</span>
							{/each}
						</div>
					</div>
				{/if}
			</section>

			<section class="accordion-section">
				<button class="acc-head" onclick={() => (openCertification = !openCertification)}>
					<span>Certification</span>
					<span class="chev" class:rotated={!openCertification}>⌃</span>
				</button>
				{#if openCertification}
					<div class="acc-body">
						<div class="cert-card">
							<div class="cert-badge">OEKO-TEX®</div>
							<h4>OEKO-TEX Standard 100</h4>
							<p>
								Provides standardized solutions that optimize manufacturing processes and help
								deliver high-quality, sustainable products.
							</p>
						</div>
					</div>
				{/if}
			</section>

		<!-- TAB 2: Care Instructions -->
		{:else if activeTab === 'care'}
			<section class="care-section">
				<p class="care-intro">
					Follow these simple steps to ensure your garment retains its color, shape, and softness
					wash after wash.
				</p>

				<h3>Washing instructions</h3>
				<div class="care-grid cols-3">
					<div class="care-item">
						<div class="care-icon">30°C</div>
						<strong>Cold Wash</strong>
						<p>Machine wash in cold water (max. 30°C) on a delicate cycle to protect fibers.</p>
					</div>
					<div class="care-item">
						<div class="care-icon">↺</div>
						<strong>Inside Out</strong>
						<p>Always wash inside out to protect color and prints from drum friction.</p>
					</div>
					<div class="care-item">
						<div class="care-icon">◐</div>
						<strong>Similar Colors</strong>
						<p>Wash only with similar colors to avoid color bleeding or transfer.</p>
					</div>
				</div>

				<h3>Drying instructions</h3>
				<div class="care-grid cols-2">
					<div class="care-item">
						<div class="care-icon">〰</div>
						<strong>Air Dry (Recommended)</strong>
						<p>Dry flat or hanging to maintain original shape and save energy.</p>
					</div>
					<div class="care-item">
						<div class="care-icon">○</div>
						<strong>Low Tumble Dry</strong>
						<p>If using a dryer, select the gentlest cycle and lowest temperature.</p>
					</div>
				</div>

				<h3>Finishing and storage</h3>
				<div class="care-grid cols-2">
					<div class="care-item">
						<div class="care-icon">•</div>
						<strong>Iron Low Heat</strong>
						<p>Iron at low temperature and avoid ironing directly on prints or embroidery.</p>
					</div>
					<div class="care-item">
						<div class="care-icon">▭</div>
						<strong>Fold / Hang Store</strong>
						<p>Store in a dry, cool place to prevent deformation or odors.</p>
					</div>
				</div>
			</section>

		<!-- TAB 3: About the Brand -->
		{:else}
			<section class="brand-section">
				<!-- Reserved Space for Brand Banner Image -->
				<div class="banner-placeholder" aria-label="Brand banner image space">
					<!-- Insert brand lifestyle banner here -->
				</div>

				<h3>{displayBrand}: Authenticity &amp; Durability</h3>
				<p>
					Our mission is to create durable classics with full supply chain transparency. Every
					garment is traced from raw fiber to finished piece using verified primary data.
				</p>

				<h4>Our Core Values</h4>
				<ol class="values-list">
					<li>
						<strong>Unwavering Authenticity:</strong> Simple, functional design built to last.
					</li>
					<li>
						<strong>Timeless Durability:</strong> Crafted to withstand wear and tear for years.
					</li>
					<li>
						<strong>Circular Responsibility:</strong> Full EU ESPR Digital Product Passport
						traceability across every SKU.
					</li>
				</ol>
			</section>
		{/if}

		<!-- Footer -->
		<footer class="dpp-footer">
			<p>Updated on {updatedAt}</p>
			<p class="powered">Powered by <strong>Carimam</strong></p>
			<p class="iso-note">
				Our methodology is aligned with ISO 14040:2006, ISO 14044:2006, and EU PEFCR standards.
			</p>
		</footer>
	</main>
</div>

<style>
	:global(body) {
		margin: 0;
		background: #F7F5F0;
		color: #1F1D1A;
		font-family: 'Inter', 'Plus Jakarta Sans', system-ui, -apple-system, sans-serif;
	}

	.public-dpp-page {
		min-height: 100vh;
		background: #F7F5F0;
		padding-bottom: 48px;
	}

	.dpp-header {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 6px;
		padding: 24px 16px 20px;
		border-bottom: 1px solid #E6E2DA;
		background: #FFFFFF;
	}

	.dpp-header-title {
		font-size: 16px;
		font-weight: 700;
		color: #1F1D1A;
	}

	.dpp-header-icon {
		width: 20px;
		height: 20px;
		color: #A64B2A;
	}

	.dpp-container {
		width: min(980px, calc(100% - 32px));
		margin: 28px auto 0;
	}

	/* Hero */
	.hero-grid {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 28px;
		align-items: center;
		margin-bottom: 28px;
	}

	.image-placeholder {
		width: 100%;
		aspect-ratio: 4 / 3;
		border-radius: 12px;
		border: 1px dashed #D8D3C8;
		background: #EFECE6;
	}

	.brand-line {
		display: inline-flex;
		align-items: center;
		gap: 8px;
		font-size: 13px;
		font-weight: 600;
		color: #6E6A63;
		margin-bottom: 6px;
	}

	.brand-dot {
		width: 10px;
		height: 10px;
		border-radius: 50%;
		background: #A64B2A;
	}

	.hero-cat {
		font-weight: 500;
		color: #6E6A63;
	}

	.hero-title {
		margin: 0 0 8px;
		font-size: 28px;
		font-weight: 700;
		color: #1F1D1A;
	}

	.variant-meta {
		display: flex;
		flex-wrap: wrap;
		gap: 6px;
		font-size: 12.5px;
		color: #6E6A63;
		margin-bottom: 16px;
	}

	.hero-badges {
		display: flex;
		gap: 14px;
		flex-wrap: wrap;
	}

	.impact-box,
	.ecoscore-box {
		background: #FFFFFF;
		border: 1px solid #E6E2DA;
		border-radius: 12px;
		padding: 14px 18px;
		min-width: 150px;
	}

	.box-lbl {
		font-size: 12px;
		font-weight: 600;
		color: #6E6A63;
	}

	.impact-num {
		font-size: 26px;
		font-weight: 700;
		color: #1F1D1A;
		margin: 4px 0 2px;
	}

	.impact-sub {
		font-size: 12px;
		color: #6E6A63;
	}

	.eco-lbl {
		font-size: 9px;
		font-weight: 700;
		letter-spacing: 0.06em;
		color: #6E6A63;
	}

	.eco-num {
		font-size: 28px;
		font-weight: 800;
		color: #1F1D1A;
		line-height: 1.1;
		margin-top: 2px;
	}

	.eco-sub {
		font-size: 11px;
		color: #6E6A63;
		margin-bottom: 6px;
	}

	.eco-pill {
		display: inline-block;
		padding: 2px 8px;
		border-radius: 4px;
		background: #6E6A63;
		color: #FFFFFF;
		font-size: 11px;
		font-weight: 600;
	}

	/* Tabs */
	.dpp-tabs {
		display: flex;
		gap: 20px;
		border-bottom: 1px solid #E6E2DA;
		margin-bottom: 20px;
	}

	.tab-btn {
		background: none;
		border: none;
		padding: 10px 4px;
		font-family: inherit;
		font-size: 14px;
		font-weight: 600;
		color: #6E6A63;
		cursor: pointer;
		position: relative;
	}

	.tab-btn.active {
		color: #1F1D1A;
	}

	.tab-btn.active::after {
		content: '';
		position: absolute;
		left: 0;
		right: 0;
		bottom: -1px;
		height: 2px;
		background: #A64B2A;
	}

	/* Accordion Sections */
	.accordion-section {
		background: #FFFFFF;
		border: 1px solid #E6E2DA;
		border-radius: 12px;
		margin-bottom: 14px;
		overflow: hidden;
	}

	.acc-head {
		width: 100%;
		display: flex;
		justify-content: space-between;
		align-items: center;
		padding: 16px 20px;
		background: #FFFFFF;
		border: none;
		font-family: inherit;
		font-size: 15px;
		font-weight: 700;
		color: #1F1D1A;
		cursor: pointer;
	}

	.chev {
		transition: transform 0.2s ease;
		color: #6E6A63;
	}

	.chev.rotated {
		transform: rotate(180deg);
	}

	.acc-body {
		padding: 0 20px 20px;
		font-size: 13.5px;
		color: #1F1D1A;
	}

	.acc-body p {
		margin: 0 0 8px;
		line-height: 1.5;
	}

	.comp-pills {
		display: flex;
		flex-wrap: wrap;
		gap: 6px;
		margin-top: 12px;
	}

	.comp-chip {
		display: inline-flex;
		align-items: center;
		gap: 6px;
		padding: 4px 10px;
		border-radius: 999px;
		background: #FAF9F6;
		border: 1px solid #E6E2DA;
		font-size: 12px;
		color: #1F1D1A;
	}

	.chip-origin {
		color: #6E6A63;
		font-size: 11.5px;
	}

	/* Journey */
	.journey-grid {
		display: grid;
		grid-template-columns: 1.2fr 1fr;
		gap: 20px;
		align-items: start;
	}

	.map-placeholder {
		height: 210px;
		border-radius: 8px;
		background: #EFECE6;
		border: 1px dashed #D8D3C8;
		display: flex;
		align-items: center;
		justify-content: center;
		font-size: 12.5px;
		color: #6E6A63;
	}

	.journey-timeline {
		list-style: none;
		margin: 0;
		padding: 0;
		display: flex;
		flex-direction: column;
		gap: 14px;
	}

	.journey-timeline li {
		display: flex;
		align-items: flex-start;
		gap: 10px;
	}

	.j-dot {
		width: 10px;
		height: 10px;
		border-radius: 50%;
		margin-top: 4px;
		flex-shrink: 0;
	}

	.j-tags-row {
		display: flex;
		flex-wrap: wrap;
		gap: 6px;
		margin-top: 4px;
	}

	.j-tag {
		display: inline-flex;
		align-items: center;
		gap: 4px;
		padding: 2px 8px;
		border-radius: 4px;
		background: #F5F3EE;
		border: 1px solid #E6E2DA;
		font-size: 12px;
	}

	.j-sub {
		font-size: 12.5px;
		color: #6E6A63;
		margin-top: 4px;
	}

	/* Impact */
	.impact-controls {
		display: flex;
		align-items: center;
		gap: 14px;
		margin-bottom: 14px;
		flex-wrap: wrap;
	}

	.select {
		height: 34px;
		padding: 0 10px;
		border: 1px solid #D8D3C8;
		border-radius: 6px;
		background: #F5F3EE;
		color: #1F1D1A;
		font-family: inherit;
		font-size: 13px;
	}

	.stacked-bar {
		display: flex;
		height: 10px;
		border-radius: 999px;
		overflow: hidden;
		background: #F5F3EE;
		margin-bottom: 12px;
		gap: 2px;
	}

	.stacked-seg {
		height: 100%;
		transition: width 0.25s ease;
	}

	.legend-row {
		display: flex;
		flex-wrap: wrap;
		gap: 12px;
		font-size: 12px;
		color: #6E6A63;
	}

	.legend-item {
		display: inline-flex;
		align-items: center;
		gap: 6px;
	}

	.sq {
		width: 8px;
		height: 8px;
		border-radius: 2px;
	}

	/* Certification */
	.cert-card {
		max-width: 320px;
		padding: 16px;
		border-radius: 10px;
		border: 1px solid #E6E2DA;
		background: #FAF9F6;
	}

	.cert-badge {
		display: inline-flex;
		padding: 8px 12px;
		border-radius: 8px;
		background: #3B6E5C;
		color: #FFFFFF;
		font-size: 12px;
		font-weight: 700;
		margin-bottom: 10px;
	}

	.cert-card h4 {
		margin: 0 0 6px;
		font-size: 14px;
	}

	.cert-card p {
		margin: 0;
		font-size: 12.5px;
		color: #6E6A63;
		line-height: 1.5;
	}

	/* Care Instructions */
	.care-section,
	.brand-section {
		background: #FFFFFF;
		border: 1px solid #E6E2DA;
		border-radius: 12px;
		padding: 24px;
	}

	.care-intro {
		margin: 0 0 20px;
		font-size: 13.5px;
		color: #6E6A63;
	}

	.care-section h3 {
		margin: 20px 0 12px;
		font-size: 14px;
		font-weight: 700;
	}

	.care-grid {
		display: grid;
		gap: 16px;
	}

	.cols-3 {
		grid-template-columns: repeat(3, 1fr);
	}

	.cols-2 {
		grid-template-columns: repeat(2, 1fr);
	}

	.care-item {
		text-align: center;
		padding: 16px;
		border-radius: 10px;
		background: #FAF9F6;
		border: 1px solid #E6E2DA;
	}

	.care-icon {
		width: 44px;
		height: 44px;
		margin: 0 auto 10px;
		border-radius: 10px;
		background: #EFECE6;
		color: #1F1D1A;
		display: flex;
		align-items: center;
		justify-content: center;
		font-weight: 700;
		font-size: 13px;
	}

	.care-item p {
		margin: 6px 0 0;
		font-size: 12.5px;
		color: #6E6A63;
		line-height: 1.45;
	}

	/* Brand */
	.banner-placeholder {
		width: 100%;
		height: 240px;
		border-radius: 10px;
		border: 1px dashed #D8D3C8;
		background: #EFECE6;
		margin-bottom: 20px;
	}

	.values-list {
		padding-left: 18px;
		display: flex;
		flex-direction: column;
		gap: 8px;
		font-size: 13.5px;
		color: #6E6A63;
	}

	.values-list strong {
		color: #1F1D1A;
	}

	/* Footer */
	.dpp-footer {
		margin-top: 32px;
		padding-top: 20px;
		border-top: 1px solid #E6E2DA;
		text-align: center;
		font-size: 12px;
		color: #6E6A63;
	}

	.dpp-footer p {
		margin: 4px 0;
	}

	.powered strong {
		color: #1F1D1A;
	}

	@media (max-width: 720px) {
		.hero-grid,
		.journey-grid,
		.cols-3,
		.cols-2 {
			grid-template-columns: 1fr;
		}
	}
</style>