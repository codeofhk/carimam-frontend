<script>
	import { onMount } from 'svelte';
	import { page } from '$app/stores';
	import { goto } from '$app/navigation';
	import { api } from '$lib/api';
	import ShareModal from '$lib/components/product/ShareModal.svelte';
	import { resolve, asset } from '$app/paths';

	// Color palette mapped to activityType / activityTypeName
	const ACTIVITY_COLORS = {
		1: [166, 75, 42],   // Material (Terracotta)
		2: [61, 107, 125],  // Process (Slate Blue)
		4: [184, 134, 59],  // Packaging (Ochre)
		5: [91, 122, 94],   // Distribution (Sage Green)
		6: [130, 96, 138],  // UseActivity (Plum)
		7: [110, 106, 99]   // EndOfLife (Warm Gray)
	};

	const ACTIVITY_LABELS = {
		Material: 'Material',
		Process: 'Process',
		Packaging: 'Packaging',
		Distribution: 'Distribution',
		UseActivity: 'Consumer Use',
		EndOfLife: 'End of Life'
	};

	// Metadata for all 16 PEFCR environmental footprint indicators
	const PEF_INDICATORS_META = {
		climate_change: { label: 'Climate change', unit: 'kg CO₂eq', color: '#3D6B7D' },
		particulate_matter: { label: 'Particulate matter', unit: 'disease inc.', color: '#A64B2A' },
		acidification: { label: 'Acidification', unit: 'mol H⁺eq', color: '#B8863B' },
		human_toxicity_cancer: { label: 'Human toxicity - carcinogenic', unit: 'CTUh', color: '#82608A' },
		terrestrial_eutrophication: { label: 'Terrestrial eutrophication', unit: 'mol Neq', color: '#5B7A5E' },
		resource_use_fossils: { label: 'Fossil resource use', unit: 'MJ', color: '#4A5568' },
		freshwater_eutrophication: { label: 'Freshwater eutrophication', unit: 'kg Peq', color: '#2B6CB0' },
		marine_eutrophication: { label: 'Marine eutrophication', unit: 'kg Neq', color: '#319795' },
		human_toxicity_non_cancer: { label: 'Human toxicity - non-carcinogenic', unit: 'CTUh', color: '#9B2C2C' },
		photochemical_ozone_formation: { label: 'Photochemical ozone formation', unit: 'kg NMVOCeq', color: '#D69E2E' },
		resource_use_minerals_metals: { label: 'Mineral and metal resource use', unit: 'kg Sbeq', color: '#718096' },
		water_use: { label: 'Water use', unit: 'm³ world eq', color: '#3182CE' },
		ecotoxicity_freshwater: { label: 'Eco-toxicity, freshwater', unit: 'CTUe', color: '#38A169' },
		ionising_radiation: { label: 'Ionising radiation', unit: 'kBq U-235eq', color: '#DD6B20' },
		ozone_depletion: { label: 'Ozone depletion', unit: 'kg CFC-11eq', color: '#805AD5' },
		land_use: { label: 'Land use', unit: 'Pt', color: '#68D391' }
	};

	// Country / region name to ISO 3166-1 alpha-2 mapping for flag emojis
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
		türkiye: 'TR',
		pakistan: 'PK',
		indonesia: 'ID',
		cambodia: 'KH',
		thailand: 'TH',
		japan: 'JP',
		'south korea': 'KR',
		korea: 'KR',
		taiwan: 'TW',
		brazil: 'BR',
		mexico: 'MX',
		egypt: 'EG',
		morocco: 'MA',
		tunisia: 'TN',
		ethiopia: 'ET',
		australia: 'AU',
		canada: 'CA',
		netherlands: 'NL',
		poland: 'PL',
		romania: 'RO',
		bulgaria: 'BG',
		'sri lanka': 'LK',
		myanmar: 'MM',
		peru: 'PE',
		colombia: 'CO'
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

		if (!code && /^[a-z]{2}$/i.test(normalized)) {
			code = normalized.toUpperCase();
		}

		if (!code) return '';

		return code
			.toUpperCase()
			.replace(/./g, (char) => String.fromCodePoint(127397 + char.charCodeAt(0)));
	}

	let product = $state({
		name: 'Loading...',
		category: '...',
		brand: '',
		sku: '...',
		color: '',
		size: '',
		factory: '',
		period: '',
		massGrams: '...',
		totalImpact: '...',
		impactUnit: 'kg CO₂eq',
		lifecycleBreakdown: [],
		components: []
	});

	let availableFilters = $state({
		skus: [],
		periods: ['2026'],
		factories: []
	});

	let isHydrated = $state(false);
	let activeTab = $state('impact');

	let selectedFramework = $state($page.url.searchParams.get('framework') || 'CO₂eq (PEFCR)');
	let selectedSku = $state('all');
	let selectedPeriod = $state('2026');
	let selectedFactory = $state('all');

	let isPefFramework = $derived(selectedFramework === 'PEF (PEFCR)');

	let showShareModal = $state(false);
	let activeVariantId = $state(null);

	// Automatically reset tab if user switches away from PEF while viewing PEF Indicators
	$effect(() => {
		if (!isPefFramework && activeTab === 'pef') {
			activeTab = 'impact';
		}
	});

	// Determine effective display unit (uses item unit e.g. μPt when PEF object is returned)
	let effectiveImpactUnit = $derived.by(() => {
		if (isPefFramework) {
			const firstItemUnit = product.components?.[0]?.pipelineItems?.[0]?.impactUnit;
			if (firstItemUnit) return firstItemUnit;
		}
		return product.impactUnit || 'kg CO₂eq';
	});

	let ribbonSegments = $derived(
		(product.lifecycleBreakdown || []).map((item) => ({
			...item,
			label: ACTIVITY_LABELS[item.name] || item.name,
			color: ACTIVITY_COLORS[item.activityType] || [166, 75, 42]
		}))
	);

	// Aggregate all 16 PEF indicators across all components & pipeline items
	let pefIndicatorsBreakdown = $derived.by(() => {
		if (!isPefFramework || !product.components?.length) return [];

		const totalsMap = {};

		for (const comp of product.components) {
			for (const item of comp.pipelineItems || []) {
				if (item.impact && typeof item.impact === 'object') {
					for (const [key, val] of Object.entries(item.impact)) {
						if (key === 'Total' || !Array.isArray(val)) continue;
						if (!totalsMap[key]) {
							totalsMap[key] = { pefScore: 0, rawImpact: 0 };
						}
						totalsMap[key].pefScore += Number(val[0]) || 0;
						totalsMap[key].rawImpact += Number(val[1]) || 0;
					}
				}
			}
		}

		const rows = Object.entries(totalsMap).map(([key, vals]) => {
			const meta = PEF_INDICATORS_META[key] || {
				label: key.replace(/_/g, ' ').replace(/\b\w/g, (l) => l.toUpperCase()),
				unit: '',
				color: '#6E6A63'
			};
			return {
				key,
				label: meta.label,
				unit: meta.unit,
				color: meta.color,
				pefScore: vals.pefScore,
				rawImpact: vals.rawImpact
			};
		});

		const totalScoreSum = rows.reduce((sum, r) => sum + r.pefScore, 0);

		return rows
			.map((r) => ({
				...r,
				share: totalScoreSum > 0 ? (r.pefScore / totalScoreSum) * 100 : 0
			}))
			.sort((a, b) => b.pefScore - a.pefScore);
	});

	function getNumericImpact(impactField) {
		if (impactField !== null && typeof impactField === 'object') {
			return impactField.Total ?? 0;
		}
		return impactField;
	}

	function formatImpact(val) {
		const resolved = getNumericImpact(val);
		if (resolved === null || resolved === undefined || resolved === '...') return '...';
		const num = Number(resolved);
		if (Number.isNaN(num)) return resolved;
		if (num === 0) return '0';
		if (Math.abs(num) < 0.0001) return num.toExponential(2);
		if (Math.abs(num) < 0.01) return num.toFixed(4);
		if (Math.abs(num) >= 100) return num.toLocaleString('en-US', { maximumFractionDigits: 2 });
		return num.toFixed(3);
	}

	function formatPhysicalImpact(val) {
		const num = Number(val);
		if (Number.isNaN(num) || num === 0) return '0';
		if (Math.abs(num) < 0.001) return num.toExponential(2);
		if (Math.abs(num) < 1) return num.toPrecision(3);
		return num.toLocaleString('en-US', { maximumFractionDigits: 2 });
	}

	async function loadPassportData() {
		const productId = $page.params.id;
		try {
			isHydrated = false;
			const data = await api.getProductsDetails(productId, selectedFramework, selectedSku);

			product.name = data.meta.name;
			product.category = data.meta.category;
			product.brand = data.meta.brand;

			const variant = data.activeVariant;
			activeVariantId = variant.id ?? variant.variantId ?? variant.variant_id ?? null;
			product.sku = variant.sku;
			product.color = variant.color;
			product.size = variant.size;
			product.factory = variant.factory;
			product.period = variant.period;
			product.massGrams = variant.massGrams;
			product.totalImpact = variant.totalImpact;
			product.impactUnit = variant.impactUnit || 'kg CO₂eq';
			product.lifecycleBreakdown = variant.lifecycleBreakdown || [];
			product.components = variant.components || [];

			if (data.filters) {
				availableFilters.skus = data.filters.skus || [];
				availableFilters.periods = data.filters.periods || ['2026'];
				availableFilters.factories = data.filters.factories || [];
			}

			if (selectedSku === 'all' && variant.sku) {
				selectedSku = variant.sku;
			}
			if (variant.period) {
				selectedPeriod = variant.period;
			}

			isHydrated = true;
		} catch (error) {
			console.error('Failed to fetch product details:', error);
		}
	}

	onMount(() => {
		loadPassportData();
	});
</script>

<div class="product-detail-page">
	<!-- Top Breadcrumb & Actions -->
	<div class="top-bar">
		<a href={resolve("/product")} class="back-link">
			<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2">
				<polyline points="15 18 9 12 15 6" />
			</svg>
			<span>Products</span>
		</a>

		<div class="header-actions">
			<div class="framework-wrap">
				<span class="lbl">Framework:</span>
				<select class="select" bind:value={selectedFramework} onchange={loadPassportData}>
					<option value="CO₂eq (PEFCR)">CO₂eq (PEFCR)</option>
					<option value="PEF (PEFCR)">PEF (PEFCR)</option>
					<option value="Environmental cost (French eco-score)">
						Environmental cost (French eco-score)
					</option>
				</select>
			</div>
			<button class="btn btn-secondary" onclick={() => (showShareModal = true)}>Share</button>
			<button class="btn btn-primary" onclick={() => goto(resolve('/product/model'))}>Model Changes</button>
		</div>
	</div>

	<!-- Product Identity Card -->
	<div class="identity-card" class:skeleton-pulse={!isHydrated}>
		<div class="thumb-box">
			<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6">
				<path
					stroke-linecap="round"
					stroke-linejoin="round"
					d="M9 12.75L11.25 15 15 9.75M21 12c0 1.268-.63 2.39-1.593 3.068a3.745 3.745 0 01-1.043 3.296 3.745 3.745 0 01-3.296 1.043A3.745 3.745 0 0112 21c-1.268 0-2.39-.63-3.068-1.593a3.746 3.746 0 01-3.296-1.043 3.745 3.745 0 01-1.043-3.296A3.745 3.745 0 013 12c0-1.268.63-2.39 1.593-3.068a3.745 3.745 0 011.043-3.296 3.746 3.746 0 013.296-1.043A3.746 3.746 0 0112 3c1.268 0 2.39.63 3.068 1.593a3.746 3.746 0 013.296 1.043 3.746 3.746 0 011.043 3.296A3.745 3.745 0 0121 12z"
				/>
			</svg>
		</div>

		<div class="identity-main">
			<div class="title-row">
				<h1 class="product-title">{product.name}</h1>
				<span class="pill pill-neutral">{product.category}</span>
				{#if product.color}
					<span class="pill pill-neutral">{product.color}</span>
				{/if}
				{#if product.size}
					<span class="pill pill-neutral">Size {product.size}</span>
				{/if}
			</div>
			<p class="sub-label">
				{product.brand ? `${product.brand} · ` : ''}{product.sku}
				{product.factory ? ` · ${product.factory}` : ''}
				{availableFilters.skus.length > 0 ? ` (${availableFilters.skus.length} SKUs measured)` : ''}
			</p>

			<div class="filter-strip">
				<label class="inline-select">
					<span>Product SKU:</span>
					<select bind:value={selectedSku} onchange={loadPassportData}>
						{#if availableFilters.skus.length > 0}
							{#each availableFilters.skus as skuOption}
								<option value={skuOption}>{skuOption}</option>
							{/each}
						{:else}
							<option value={selectedSku}>{product.sku}</option>
						{/if}
					</select>
				</label>

				<label class="inline-select">
					<span>Period:</span>
					<select bind:value={selectedPeriod} onchange={loadPassportData}>
						{#each availableFilters.periods as periodOption}
							<option value={periodOption}>{periodOption}</option>
						{/each}
					</select>
				</label>

				<label class="inline-select">
					<span>Factory:</span>
					<select bind:value={selectedFactory} onchange={loadPassportData}>
						<option value="all">All Factories</option>
						{#each availableFilters.factories as factoryOption}
							<option value={factoryOption}>{factoryOption}</option>
						{/each}
					</select>
				</label>
			</div>
		</div>
	</div>

	<!-- View Tabs -->
	<div class="tabs-bar">
		<button
			class="tab-btn"
			class:active={activeTab === 'impact'}
			onclick={() => (activeTab = 'impact')}
		>
			Impact Breakdown
		</button>

		{#if isPefFramework}
			<button
				class="tab-btn"
				class:active={activeTab === 'pef'}
				onclick={() => (activeTab = 'pef')}
			>
				PEF Indicators Breakdown
			</button>
		{/if}

		<button
			class="tab-btn"
			class:active={activeTab === 'insights'}
			onclick={() => (activeTab = 'insights')}
		>
			Insights
		</button>
	</div>

	{#if activeTab === 'impact'}
		<!-- Summary & Proportional Distribution Card -->
		<div class="dist-card" class:skeleton-pulse={!isHydrated}>
			<div class="summary-stats">
				<div class="stat-item">
					<span class="stat-lbl">Product Mass</span>
					<strong class="stat-val mono">{product.massGrams} g</strong>
				</div>
				<div class="stat-item right">
					<span class="stat-lbl">Total Impact ({selectedFramework})</span>
					<strong class="stat-val mono accent">
						{formatImpact(product.totalImpact)} {effectiveImpactUnit}
					</strong>
				</div>
			</div>

			<div class="stacked-bar">
				{#each ribbonSegments as segment}
					<div
						class="stacked-seg"
						style="width: {segment.percentage}%; background-color: rgb({segment.color.join(',')});"
						title="{segment.label}: {segment.percentage}% ({formatImpact(segment.impact)} {effectiveImpactUnit})"
					></div>
				{/each}
			</div>

			<div class="legend-pills">
				{#each ribbonSegments as segment}
					<div class="legend-pill">
						<span class="dot" style="background-color: rgb({segment.color.join(',')});"></span>
						<span>{segment.label}</span>
						<strong>{segment.percentage}%</strong>
						<span class="legend-sub mono">({formatImpact(segment.impact)})</span>
					</div>
				{/each}
			</div>
		</div>

		<!-- Component Ledger -->
		<div class="section-head">
			<h2>Materials &amp; Processing Breakdown</h2>
		</div>

		<div class="component-stack">
			{#each product.components as component (component.id)}
				<div class="component-card">
					<div class="component-header">
						<div class="part-title">
							<strong>{component.partName}</strong>
							{#if component.weightPercentage > 0 || component.partMassGrams > 0}
								<span class="part-meta">
									({component.weightPercentage}% · {component.partMassGrams} g)
								</span>
							{/if}
						</div>
						<div class="part-impact mono">
							{formatImpact(component.totalImpact)} {effectiveImpactUnit}
						</div>
					</div>

					{#if component.lossRatio > 0}
						<div class="loss-bar">
							Loss ratio index: <strong>{(component.lossRatio * 100).toFixed(0)}%</strong> ({component.lossRatio})
						</div>
					{/if}

					<div class="steps-list">
						{#each component.pipelineItems ?? [] as item (item.id)}
							{@const phaseColor = ACTIVITY_COLORS[item.activityType] || [216, 211, 200]}
							{@const flag = getCountryFlag(item.origin)}
							<div class="step-row">
								<div
									class="phase-accent"
									style="background-color: rgb({phaseColor.join(',')});"
								></div>

								<div class="phase-col">
									{ACTIVITY_LABELS[item.activityTypeName] || item.activityTypeName}
								</div>

								<div class="spec-col">
									<span class="spec-title">{item.activityName}</span>

									{#if item.origin}
										<span class="pill pill-neutral origin-pill">
											{#if flag}
												<span class="flag-icon" aria-hidden="true">{flag}</span>
											{/if}
											<span>{item.origin}</span>
										</span>
									{/if}

									{#if item.dataFidelity}
										<span
											class="pill"
											class:pill-primary={item.dataFidelity === 'Primary'}
											class:pill-secondary={item.dataFidelity !== 'Primary'}
										>
											{item.dataFidelity}
										</span>
									{/if}
								</div>

								<div class="qty-col mono">
									{item.quantity} {item.uom}
								</div>

								<div class="impact-col mono">
									{formatImpact(item.impact)} {item.impactUnit || effectiveImpactUnit}
								</div>
							</div>
						{/each}
					</div>
				</div>
			{/each}

			{#if !isHydrated && product.components.length === 0}
				<div class="skeleton-card">
					<div class="skeleton-row"></div>
					<div class="skeleton-row"></div>
					<div class="skeleton-row"></div>
				</div>
			{/if}
		</div>
	{:else if activeTab === 'pef' && isPefFramework}
		<!-- PEF Indicators Breakdown Tab -->
		<div class="pef-table-card" class:skeleton-pulse={!isHydrated}>
			<div class="pef-table-wrap">
				<table class="pef-table">
					<thead>
						<tr>
							<th class="col-indicator">Indicator</th>
							<th class="col-score">PEF Score</th>
							<th class="col-share">↓ Share of PEF Score</th>
							<th class="col-impact">Impact</th>
						</tr>
					</thead>
					<tbody>
						{#each pefIndicatorsBreakdown as row (row.key)}
							<tr>
								<td class="col-indicator">
									<span class="ind-dot" style="background-color: {row.color};"></span>
									<span class="ind-name">{row.label}</span>
								</td>
								<td class="col-score mono">
									{formatImpact(row.pefScore)} {effectiveImpactUnit}
								</td>
								<td class="col-share mono">
									<div class="share-cell">
										<span>{row.share.toFixed(1)}%</span>
										<div class="mini-bar-track">
											<div
												class="mini-bar-fill"
												style="width: {Math.min(100, row.share)}%; background-color: {row.color};"
											></div>
										</div>
									</div>
								</td>
								<td class="col-impact mono">
									{formatPhysicalImpact(row.rawImpact)}
									{#if row.unit}
										<span class="unit-muted">{row.unit}</span>
									{/if}
								</td>
							</tr>
						{/each}
					</tbody>
				</table>
			</div>
		</div>
	{:else}
		<div class="empty-card">
			No additional insights configured for this product yet.
		</div>
	{/if}
	<ShareModal
		open={showShareModal}
		productId={$page.params.id}
		variantId={activeVariantId}
		productName={product.name}
		onClose={() => (showShareModal = false)}
	/>
</div>

<style>
	.product-detail-page {
		width: 100%;
		color: #1F1D1A;
		font-family: 'Inter', 'Plus Jakarta Sans', system-ui, -apple-system, sans-serif;
	}

	/* Top Bar */
	.top-bar {
		display: flex;
		justify-content: space-between;
		align-items: center;
		gap: 16px;
		margin-bottom: 18px;
		flex-wrap: wrap;
	}

	.back-link {
		display: inline-flex;
		align-items: center;
		gap: 6px;
		text-decoration: none;
		color: #6E6A63;
		font-size: 13.5px;
		font-weight: 600;
		transition: color 0.15s ease;
	}

	.back-link:hover {
		color: #A64B2A;
	}

	.back-link svg {
		width: 16px;
		height: 16px;
	}

	.header-actions {
		display: flex;
		align-items: center;
		gap: 10px;
		flex-wrap: wrap;
	}

	.framework-wrap {
		display: inline-flex;
		align-items: center;
		gap: 8px;
	}

	.framework-wrap .lbl {
		font-size: 12.5px;
		color: #6E6A63;
		font-weight: 500;
	}

	.select {
		height: 36px;
		padding: 0 12px;
		border: 1px solid #D8D3C8;
		border-radius: 6px;
		background: #FFFFFF;
		color: #1F1D1A;
		font-family: inherit;
		font-size: 13px;
	}

	.select:focus {
		outline: none;
		border-color: #A64B2A;
	}

	/* Buttons */
	.btn {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		padding: 8px 14px;
		border-radius: 6px;
		font-family: inherit;
		font-size: 13px;
		font-weight: 600;
		cursor: pointer;
		transition: background 0.15s ease, border-color 0.15s ease;
	}

	.btn-primary {
		background: #A64B2A;
		color: #FFFFFF;
		border: 1px solid #A64B2A;
	}

	.btn-primary:hover {
		background: #8C3D20;
		border-color: #8C3D20;
	}

	.btn-secondary {
		background: #F5F3EE;
		color: #1F1D1A;
		border: 1px solid #D8D3C8;
	}

	.btn-secondary:hover {
		background: #E8E3D9;
	}

	/* Identity Card */
	.identity-card {
		display: flex;
		align-items: flex-start;
		gap: 16px;
		background: #FFFFFF;
		border: 1px solid #E6E2DA;
		border-radius: 12px;
		padding: 20px;
		margin-bottom: 18px;
	}

	.thumb-box {
		width: 56px;
		height: 56px;
		border-radius: 10px;
		border: 1px solid #E6E2DA;
		background: #F5F3EE;
		color: #6E6A63;
		display: flex;
		align-items: center;
		justify-content: center;
		flex-shrink: 0;
	}

	.thumb-box svg {
		width: 28px;
		height: 28px;
	}

	.identity-main {
		flex: 1;
		min-width: 0;
	}

	.title-row {
		display: flex;
		align-items: center;
		gap: 8px;
		flex-wrap: wrap;
	}

	.product-title {
		margin: 0;
		font-size: 22px;
		font-weight: 700;
		letter-spacing: -0.025em;
		color: #1F1D1A;
	}

	.sub-label {
		margin: 4px 0 12px;
		font-size: 13px;
		color: #6E6A63;
	}

	.filter-strip {
		display: flex;
		flex-wrap: wrap;
		gap: 10px;
	}

	.inline-select {
		display: inline-flex;
		align-items: center;
		gap: 6px;
		padding: 5px 10px;
		background: #F5F3EE;
		border: 1px solid #D8D3C8;
		border-radius: 6px;
		font-size: 12.5px;
		color: #6E6A63;
	}

	.inline-select select {
		border: none;
		background: transparent;
		font-family: inherit;
		font-size: 12.5px;
		font-weight: 600;
		color: #1F1D1A;
		cursor: pointer;
		outline: none;
	}

	/* Tabs */
	.tabs-bar {
		display: flex;
		gap: 8px;
		margin-bottom: 18px;
		border-bottom: 1px solid #E6E2DA;
		padding-bottom: 10px;
	}

	.tab-btn {
		padding: 7px 14px;
		border-radius: 6px;
		border: 1px solid transparent;
		background: transparent;
		color: #6E6A63;
		font-family: inherit;
		font-size: 13px;
		font-weight: 600;
		cursor: pointer;
		transition: background 0.15s ease, color 0.15s ease;
	}

	.tab-btn:hover {
		background: #F5F3EE;
		color: #1F1D1A;
	}

	.tab-btn.active {
		background: #E8E3D9;
		border-color: #D8D3C8;
		color: #1F1D1A;
	}

	/* Distribution Card */
	.dist-card {
		background: #FFFFFF;
		border: 1px solid #E6E2DA;
		border-radius: 12px;
		padding: 18px 20px;
		margin-bottom: 20px;
	}

	.summary-stats {
		display: flex;
		justify-content: space-between;
		align-items: baseline;
		gap: 16px;
		margin-bottom: 14px;
	}

	.stat-item {
		display: flex;
		flex-direction: column;
		gap: 4px;
	}

	.stat-item.right {
		text-align: right;
	}

	.stat-lbl {
		font-size: 11px;
		font-weight: 600;
		text-transform: uppercase;
		letter-spacing: 0.05em;
		color: #6E6A63;
	}

	.stat-val {
		font-size: 20px;
		font-weight: 700;
		color: #1F1D1A;
	}

	.stat-val.accent {
		color: #A64B2A;
	}

	.stacked-bar {
		display: flex;
		height: 12px;
		border-radius: 999px;
		overflow: hidden;
		background: #F5F3EE;
		margin-bottom: 14px;
		gap: 2px;
	}

	.stacked-seg {
		height: 100%;
		transition: width 0.3s ease;
	}

	.legend-pills {
		display: flex;
		flex-wrap: wrap;
		gap: 8px;
	}

	.legend-pill {
		display: inline-flex;
		align-items: center;
		gap: 6px;
		padding: 4px 10px;
		border-radius: 999px;
		border: 1px solid #E6E2DA;
		background: #F5F3EE;
		font-size: 12px;
		color: #1F1D1A;
	}

	.legend-sub {
		color: #6E6A63;
		font-size: 11px;
	}

	.dot {
		width: 8px;
		height: 8px;
		border-radius: 50%;
		display: inline-block;
		flex-shrink: 0;
	}

	/* Section & Components */
	.section-head h2 {
		margin: 0 0 12px;
		font-size: 16px;
		font-weight: 700;
		color: #1F1D1A;
	}

	.component-stack {
		display: flex;
		flex-direction: column;
		gap: 14px;
	}

	.component-card {
		background: #FFFFFF;
		border: 1px solid #E6E2DA;
		border-radius: 12px;
		overflow: hidden;
	}

	.component-header {
		display: flex;
		justify-content: space-between;
		align-items: center;
		padding: 14px 18px;
		background: #F5F3EE;
		border-bottom: 1px solid #E6E2DA;
	}

	.part-title {
		display: flex;
		align-items: center;
		gap: 8px;
		font-size: 14px;
		color: #1F1D1A;
	}

	.part-meta {
		font-size: 12.5px;
		color: #6E6A63;
		font-weight: 400;
	}

	.part-impact {
		font-size: 14px;
		font-weight: 700;
		color: #1F1D1A;
	}

	.loss-bar {
		padding: 8px 18px;
		background: #FDF3EF;
		border-bottom: 1px solid #F0D9D0;
		font-size: 12px;
		color: #A64B2A;
	}

	.steps-list {
		display: flex;
		flex-direction: column;
	}

	.step-row {
		position: relative;
		display: flex;
		align-items: center;
		gap: 12px;
		padding: 12px 18px 12px 22px;
		border-bottom: 1px solid #E6E2DA;
		font-size: 13px;
	}

	.step-row:last-child {
		border-bottom: none;
	}

	.step-row:hover {
		background: #FAF9F6;
	}

	.phase-accent {
		position: absolute;
		left: 0;
		top: 0;
		bottom: 0;
		width: 4px;
	}

	.phase-col {
		width: 140px;
		flex-shrink: 0;
		color: #6E6A63;
		font-weight: 500;
	}

	.spec-col {
		flex: 1;
		display: flex;
		align-items: center;
		flex-wrap: wrap;
		gap: 8px;
		min-width: 0;
	}

	.spec-title {
		font-weight: 600;
		color: #1F1D1A;
	}

	.qty-col {
		width: 110px;
		text-align: right;
		font-size: 12px;
		color: #6E6A63;
		flex-shrink: 0;
	}

	.impact-col {
		width: 150px;
		text-align: right;
		font-weight: 600;
		color: #1F1D1A;
		flex-shrink: 0;
	}

	/* PEF Indicators Breakdown Table */
	.pef-table-card {
		background: #FFFFFF;
		border: 1px solid #E6E2DA;
		border-radius: 12px;
		overflow: hidden;
	}

	.pef-table-wrap {
		width: 100%;
		overflow-x: auto;
	}

	.pef-table {
		width: 100%;
		border-collapse: collapse;
		font-size: 13px;
	}

	.pef-table thead th {
		padding: 12px 18px;
		background: #F5F3EE;
		border-bottom: 1px solid #E6E2DA;
		font-size: 11.5px;
		font-weight: 600;
		color: #6E6A63;
		text-transform: uppercase;
		letter-spacing: 0.04em;
		white-space: nowrap;
	}

	.pef-table tbody td {
		padding: 12px 18px;
		border-bottom: 1px solid #E6E2DA;
		color: #1F1D1A;
	}

	.pef-table tbody tr:last-child td {
		border-bottom: none;
	}

	.pef-table tbody tr:hover {
		background: #FAF9F6;
	}

	.col-indicator {
		text-align: left;
		display: flex;
		align-items: center;
		gap: 10px;
	}

	.ind-dot {
		width: 9px;
		height: 9px;
		border-radius: 2px;
		flex-shrink: 0;
	}

	.ind-name {
		font-weight: 500;
		color: #1F1D1A;
	}

	.col-score,
	.col-share,
	.col-impact {
		text-align: right;
		white-space: nowrap;
	}

	.col-score {
		font-weight: 600;
	}

	.share-cell {
		display: inline-flex;
		align-items: center;
		justify-content: flex-end;
		gap: 10px;
	}

	.mini-bar-track {
		width: 56px;
		height: 6px;
		border-radius: 999px;
		background: #F5F3EE;
		overflow: hidden;
	}

	.mini-bar-fill {
		height: 100%;
		border-radius: 999px;
	}

	.unit-muted {
		color: #6E6A63;
		font-size: 12px;
		margin-left: 3px;
	}

	.pill {
		display: inline-flex;
		align-items: center;
		gap: 5px;
		padding: 2px 8px;
		border-radius: 999px;
		font-size: 11px;
		font-weight: 600;
		white-space: nowrap;
	}

	.flag-icon {
		font-size: 13px;
		line-height: 1;
	}

	.pill-neutral {
		background: #F5F3EE;
		color: #6E6A63;
		border: 1px solid #E6E2DA;
	}

	.pill-primary {
		background: #EDF5EE;
		color: #2E6B3E;
		border: 1px solid #C8E0CD;
	}

	.pill-secondary {
		background: #F5F3EE;
		color: #6E6A63;
		border: 1px solid #E6E2DA;
	}

	.mono {
		font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
		font-variant-numeric: tabular-nums;
	}

	.empty-card {
		background: #FFFFFF;
		border: 1px solid #E6E2DA;
		border-radius: 12px;
		padding: 36px 20px;
		text-align: center;
		font-size: 13px;
		color: #6E6A63;
	}

	.skeleton-pulse {
		opacity: 0.65;
	}

	.skeleton-card {
		background: #FFFFFF;
		border: 1px solid #E6E2DA;
		border-radius: 12px;
		padding: 18px;
		display: flex;
		flex-direction: column;
		gap: 10px;
	}

	.skeleton-row {
		height: 36px;
		border-radius: 6px;
		background: #F5F3EE;
	}

	@media (max-width: 768px) {
		.step-row {
			flex-wrap: wrap;
		}
		.phase-col,
		.qty-col,
		.impact-col {
			width: auto;
		}
		.mini-bar-track {
			display: none;
		}
	}
</style>