<script>
	import { goto } from '$app/navigation';
	import { api } from '$lib/api';
	import { onMount } from 'svelte';
	import { resolve } from '$app/paths';

	const PALETTE = [
		'#8C4A32', // Rust Terracotta
		'#3B6E5C', // Deep Sage Green
		'#5A7D8C', // Slate Blue
		'#C88A36', // Warm Ochre
		'#9E3B33', // Crimson Clay
		'#7A756E', // Warm Stone
		'#6B5B6E', // Muted Plum
		'#5F6048'  // Olive Moss
	];

	let productsList = $state([]);
	let loading = $state(true);

	// Filters & Sorting
	let search = $state('');
	let selectedCategory = $state('');
	let selectedBrand = $state('');
	let sortBy = $state('footprint_desc');

	// Safely parse numeric values whether API returns numbers or formatted strings
	function parseNum(val) {
		if (typeof val === 'number') return Number.isFinite(val) ? val : 0;
		if (!val) return 0;
		const match = String(val).replace(/,/g, '').match(/-?\d+(\.\d+)?/);
		return match ? parseFloat(match[0]) : 0;
	}

	function parseSkus(val) {
		if (!val) return { measured: 0, total: 0 };
		const parts = String(val).split('/').map((n) => parseInt(n.trim(), 10) || 0);
		return { measured: parts[0] || 0, total: parts[1] || parts[0] || 0 };
	}

	onMount(async () => {
		try {
			const response = await api.getProductsTable();
			productsList = response.products ?? [];
		} catch (error) {
			console.error('Failed to load products:', error);
			productsList = [];
		} finally {
			loading = false;
		}
	});

	// Category color mapping
	let categoryColorMap = $derived.by(() => {
		const map = {};
		const unique = [...new Set(productsList.map((p) => p.category).filter(Boolean))];
		unique.forEach((cat, idx) => {
			map[cat] = PALETTE[idx % PALETTE.length];
		});
		return map;
	});

	let uniqueBrands = $derived(
		[...new Set(productsList.map((p) => p.brand).filter(Boolean))].sort()
	);

	// Derived KPI & Category Breakdown metrics
	let summary = $derived.by(() => {
		let totalFootprint = 0;
		let totalUnits = 0;
		let measuredSkus = 0;
		let totalSkus = 0;
		const byCategory = {};

		for (const p of productsList) {
			const fp = parseNum(p.totalFootprint);
			const units = parseNum(p.units);
			const sku = parseSkus(p.skus);

			totalFootprint += fp;
			totalUnits += units;
			measuredSkus += sku.measured;
			totalSkus += sku.total;

			const cat = p.category || 'Uncategorized';
			if (!byCategory[cat]) byCategory[cat] = { category: cat, footprint: 0, count: 0 };
			byCategory[cat].footprint += fp;
			byCategory[cat].count += 1;
		}

		const breakdown = Object.values(byCategory)
			.sort((a, b) => b.footprint - a.footprint)
			.map((item) => ({
				...item,
				footprint: Math.round(item.footprint * 10) / 10,
				share_pct:
					totalFootprint > 0
						? Math.round((item.footprint / totalFootprint) * 1000) / 10
						: 0,
				color: categoryColorMap[item.category] || '#7A756E'
			}));

		return {
			totalFootprint: Math.round(totalFootprint * 10) / 10,
			totalUnits,
			measuredSkus,
			totalSkus,
			productCount: productsList.length,
			breakdown,
			highestCategory: breakdown[0] || null
		};
	});

	// Filtered & sorted rows
	let filteredProducts = $derived.by(() => {
		const q = search.trim().toLowerCase();

		const list = productsList.filter((prod) => {
			const matchesSearch =
				!q ||
				prod.name?.toLowerCase().includes(q) ||
				prod.category?.toLowerCase().includes(q) ||
				prod.brand?.toLowerCase().includes(q);
			const matchesCategory = !selectedCategory || prod.category === selectedCategory;
			const matchesBrand = !selectedBrand || prod.brand === selectedBrand;
			return matchesSearch && matchesCategory && matchesBrand;
		});

		return [...list].sort((a, b) => {
			if (sortBy === 'footprint_desc') return parseNum(b.totalFootprint) - parseNum(a.totalFootprint);
			if (sortBy === 'avg_desc') return parseNum(b.avgFootprint) - parseNum(a.avgFootprint);
			if (sortBy === 'units_desc') return parseNum(b.units) - parseNum(a.units);
			return (a.name || '').localeCompare(b.name || '');
		});
	});

	function toggleCategory(catName) {
		selectedCategory = selectedCategory === catName ? '' : catName;
	}

	function exportCsv() {
		const headers = [
			'Name',
			'Category',
			'Measured SKUs',
			'Brand',
			'Units',
			'Average Footprint',
			'Total Footprint'
		];
		const rows = filteredProducts.map((p) => [
			p.name,
			p.category,
			p.skus,
			p.brand,
			p.units,
			p.avgFootprint,
			p.totalFootprint
		]);

		const csv = [headers, ...rows]
			.map((row) => row.map((cell) => `"${String(cell ?? '').replace(/"/g, '""')}"`).join(','))
			.join('\n');

		const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
		const url = URL.createObjectURL(blob);
		const a = document.createElement('a');
		a.href = url;
		a.download = 'carimam_products.csv';
		a.click();
		URL.revokeObjectURL(url);
	}
</script>

<div class="products-page">
	<!-- Page Header -->
	<div class="page-header">
		<div>
			<h1 class="page-title">Products</h1>
			<p class="page-subtitle">
				Manage product catalog, SKU-level carbon footprints, and EU ESPR Digital Product Passport readiness
			</p>
		</div>
		<div class="header-actions">
			<button class="btn btn-secondary" onclick={exportCsv} disabled={filteredProducts.length === 0}>
				Export Products CSV
			</button>
			<button class="btn btn-primary" onclick={() => goto(resolve('/product/model'))}>
				Model Changes
			</button>
		</div>
	</div>

	<!-- 4 Top KPI Cards -->
	<div class="kpi-grid">
		<div class="kpi-card">
			<div class="kpi-label">Catalog Product Footprint</div>
			<div class="kpi-value">
				{summary.totalFootprint.toLocaleString()} <span class="unit">tCO₂e</span>
			</div>
			<div class="kpi-meta">Across {summary.productCount} measured products</div>
		</div>

		<div class="kpi-card">
			<div class="kpi-label">Measured SKUs</div>
			<div class="kpi-value">
				{summary.measuredSkus} <span class="unit">/ {summary.totalSkus}</span>
			</div>
			<div class="kpi-meta">
				{summary.totalSkus ? Math.round((summary.measuredSkus / summary.totalSkus) * 100) : 0}% SKU coverage
			</div>
		</div>

		<div class="kpi-card">
			<div class="kpi-label">Total Units Produced</div>
			<div class="kpi-value">{summary.totalUnits.toLocaleString()}</div>
			<div class="kpi-meta">Active catalog production volume</div>
		</div>

		<div class="kpi-card">
			<div class="kpi-label">Highest Impact Category</div>
			<div class="kpi-value kpi-value-sm">
				{summary.highestCategory?.category || '—'}
				{#if summary.highestCategory}
					<span class="unit">({summary.highestCategory.share_pct}%)</span>
				{/if}
			</div>
			<div class="kpi-meta">
				{#if summary.highestCategory}
					{summary.highestCategory.footprint.toLocaleString()} tCO₂e across
					{summary.highestCategory.count} {summary.highestCategory.count === 1 ? 'product' : 'products'}
				{:else}
					No product data loaded
				{/if}
			</div>
		</div>
	</div>

	<!-- Category Impact Distribution Strip -->
	{#if summary.breakdown.length > 0}
		<div class="dist-card">
			<div class="dist-head">
				<strong>Category Impact Distribution</strong>
				<span class="sub">Click any category pill to filter the product catalog</span>
			</div>

			<div class="stacked-bar">
				{#each summary.breakdown as seg}
					<div
						class="stacked-seg"
						style="width: {seg.share_pct}%; background: {seg.color};"
						title="{seg.category}: {seg.share_pct}% ({seg.footprint} tCO₂e)"
					></div>
				{/each}
			</div>

			<div class="cat-pills">
				{#each summary.breakdown as seg}
					<button
						class="cat-pill"
						class:selected={selectedCategory === seg.category}
						onclick={() => toggleCategory(seg.category)}
					>
						<span class="dot" style="background: {seg.color};"></span>
						<span>{seg.category}</span>
						<strong>{seg.share_pct}%</strong>
					</button>
				{/each}
				{#if selectedCategory}
					<button class="cat-pill clear-pill" onclick={() => toggleCategory(selectedCategory)}>
						Clear ×
					</button>
				{/if}
			</div>
		</div>
	{/if}

	<!-- Filter & Search Toolbar -->
	<div class="filter-bar">
		<div class="search-wrap">
			<svg class="search-icon" viewBox="0 0 20 20" fill="currentColor">
				<path
					fill-rule="evenodd"
					d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z"
					clip-rule="evenodd"
				/>
			</svg>
			<input
				class="input search-input"
				type="text"
				placeholder="Search product name, category, or brand..."
				bind:value={search}
			/>
		</div>

		<select class="select" bind:value={selectedCategory}>
			<option value="">All Categories</option>
			{#each summary.breakdown as seg}
				<option value={seg.category}>{seg.category}</option>
			{/each}
		</select>

		<select class="select" bind:value={selectedBrand}>
			<option value="">All Brands</option>
			{#each uniqueBrands as brand}
				<option value={brand}>{brand}</option>
			{/each}
		</select>

		<select class="select" bind:value={sortBy}>
			<option value="footprint_desc">Sort: Highest Footprint</option>
			<option value="avg_desc">Sort: Highest Avg Footprint</option>
			<option value="units_desc">Sort: Highest Units</option>
			<option value="name_asc">Sort: Name (A–Z)</option>
		</select>
	</div>

	<!-- Products Data Table -->
	<div class="table-card">
		<div class="table-scroll">
			<table class="data-table">
				<thead>
					<tr>
						<th>Product Name</th>
						<th>Category</th>
						<th>Measured SKUs</th>
						<th>Brand</th>
						<th>Units</th>
						<th>Average Footprint</th>
						<th>Total Footprint</th>
						<th>Actions</th>
					</tr>
				</thead>
				<tbody>
					{#if loading}
						<tr>
							<td colspan="8" class="empty-row">Loading product catalog...</td>
						</tr>
					{:else if filteredProducts.length === 0}
						<tr>
							<td colspan="8" class="empty-row">
								No verified products match your current filtering criteria.
							</td>
						</tr>
					{:else}
						{#each filteredProducts as product (product.id)}
							<tr class="clickable" onclick={() => goto(resolve(`/product/${product.id}`))}>
								<td>
									<div class="name-line">
										<span
											class="dot"
											style="background: {categoryColorMap[product.category] || '#7A756E'};"
										></span>
										<strong class="prod-name">{product.name}</strong>
									</div>
								</td>
								<td>
									<span class="pill pill-neutral">{product.category}</span>
								</td>
								<td class="mono">{product.skus}</td>
								<td>{product.brand}</td>
								<td class="mono">{product.units}</td>
								<td class="mono">{product.avgFootprint}</td>
								<td class="mono">
									<strong class="fp-strong">{product.totalFootprint}</strong>
								</td>
								<td onclick={(e) => e.stopPropagation()}>
									<button
										class="btn btn-secondary btn-sm"
										onclick={() => goto(resolve(`/product/${product.id}`))}
									>
										Inspect
									</button>
								</td>
							</tr>
						{/each}
					{/if}
				</tbody>
			</table>
		</div>
	</div>
</div>

<style>
	.products-page {
		width: 100%;
		color: #1F1D1A;
		font-family: 'Inter', 'Plus Jakarta Sans', system-ui, -apple-system, sans-serif;
	}

	/* Header */
	.page-header {
		display: flex;
		justify-content: space-between;
		align-items: flex-start;
		gap: 16px;
		margin-bottom: 20px;
	}

	.page-title {
		margin: 0;
		font-size: 24px;
		font-weight: 700;
		letter-spacing: -0.025em;
		color: #1F1D1A;
	}

	.page-subtitle {
		margin: 4px 0 0;
		font-size: 13px;
		color: #6E6A63;
	}

	.header-actions {
		display: flex;
		align-items: center;
		gap: 10px;
		flex-shrink: 0;
	}

	/* Buttons */
	.btn {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		gap: 6px;
		padding: 8px 14px;
		border-radius: 6px;
		font-family: inherit;
		font-size: 13px;
		font-weight: 600;
		cursor: pointer;
		transition: background 0.15s ease, border-color 0.15s ease;
	}

	.btn:disabled {
		opacity: 0.55;
		cursor: not-allowed;
	}

	.btn-primary {
		background: #A64B2A;
		color: #FFFFFF;
		border: 1px solid #A64B2A;
	}

	.btn-primary:hover:not(:disabled) {
		background: #8C3D20;
		border-color: #8C3D20;
	}

	.btn-secondary {
		background: #F5F3EE;
		color: #1F1D1A;
		border: 1px solid #D8D3C8;
	}

	.btn-secondary:hover:not(:disabled) {
		background: #E8E3D9;
	}

	.btn-sm {
		padding: 5px 10px;
		font-size: 12px;
	}

	/* 4 KPI Cards */
	.kpi-grid {
		display: grid;
		grid-template-columns: repeat(4, minmax(0, 1fr));
		gap: 14px;
		margin-bottom: 18px;
	}

	.kpi-card {
		background: #FFFFFF;
		border: 1px solid #E6E2DA;
		border-radius: 12px;
		padding: 16px 18px;
		display: flex;
		flex-direction: column;
		gap: 6px;
	}

	.kpi-label {
		font-size: 11px;
		font-weight: 600;
		text-transform: uppercase;
		letter-spacing: 0.05em;
		color: #6E6A63;
	}

	.kpi-value {
		font-size: 24px;
		font-weight: 700;
		color: #1F1D1A;
		font-variant-numeric: tabular-nums;
		line-height: 1.2;
	}

	.kpi-value-sm {
		font-size: 20px;
	}

	.unit {
		font-size: 13px;
		font-weight: 500;
		color: #6E6A63;
	}

	.kpi-meta {
		font-size: 12px;
		color: #6E6A63;
	}

	/* Category Distribution Card */
	.dist-card {
		background: #FFFFFF;
		border: 1px solid #E6E2DA;
		border-radius: 12px;
		padding: 18px 20px;
		margin-bottom: 18px;
	}

	.dist-head {
		display: flex;
		justify-content: space-between;
		align-items: center;
		gap: 12px;
		margin-bottom: 12px;
		font-size: 13.5px;
		color: #1F1D1A;
	}

	.sub {
		font-size: 12px;
		color: #6E6A63;
	}

	.stacked-bar {
		display: flex;
		height: 12px;
		border-radius: 999px;
		overflow: hidden;
		background: #F5F3EE;
		margin-bottom: 14px;
	}

	.stacked-seg {
		height: 100%;
		transition: opacity 0.15s ease;
	}

	.cat-pills {
		display: flex;
		flex-wrap: wrap;
		gap: 8px;
	}

	.cat-pill {
		display: inline-flex;
		align-items: center;
		gap: 6px;
		padding: 5px 10px;
		border-radius: 999px;
		border: 1px solid #D8D3C8;
		background: #F5F3EE;
		font-family: inherit;
		font-size: 12px;
		color: #1F1D1A;
		cursor: pointer;
		transition: background 0.15s ease, border-color 0.15s ease;
	}

	.cat-pill:hover {
		background: #E8E3D9;
	}

	.cat-pill.selected {
		background: #E8E3D9;
		border-color: #A64B2A;
	}

	.clear-pill {
		background: #FFFFFF;
		color: #A64B2A;
		font-weight: 600;
	}

	.dot {
		width: 8px;
		height: 8px;
		border-radius: 50%;
		display: inline-block;
		flex-shrink: 0;
	}

	/* Filter Toolbar */
	.filter-bar {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 10px;
		margin-bottom: 16px;
	}

	.search-wrap {
		position: relative;
		flex: 1;
		min-width: 240px;
	}

	.search-icon {
		position: absolute;
		left: 11px;
		top: 50%;
		transform: translateY(-50%);
		width: 15px;
		height: 15px;
		color: #6E6A63;
		pointer-events: none;
	}

	.input,
	.select {
		height: 36px;
		padding: 0 12px;
		border: 1px solid #D8D3C8;
		border-radius: 6px;
		background: #FFFFFF;
		color: #1F1D1A;
		font-family: inherit;
		font-size: 13px;
		box-sizing: border-box;
	}

	.search-input {
		width: 100%;
		padding-left: 34px;
	}

	.input:focus,
	.select:focus {
		outline: none;
		border-color: #A64B2A;
	}

	/* Table */
	.table-card {
		background: #FFFFFF;
		border: 1px solid #E6E2DA;
		border-radius: 12px;
		overflow: hidden;
	}

	.table-scroll {
		overflow-x: auto;
	}

	.data-table {
		width: 100%;
		border-collapse: collapse;
		text-align: left;
		font-size: 13px;
	}

	.data-table th {
		background: #F5F3EE;
		padding: 10px 14px;
		font-size: 11px;
		font-weight: 600;
		text-transform: uppercase;
		letter-spacing: 0.05em;
		color: #6E6A63;
		border-bottom: 1px solid #E6E2DA;
		white-space: nowrap;
	}

	.data-table td {
		padding: 12px 14px;
		border-bottom: 1px solid #E6E2DA;
		color: #1F1D1A;
		vertical-align: middle;
	}

	.data-table tbody tr:last-child td {
		border-bottom: none;
	}

	.clickable {
		cursor: pointer;
		transition: background 0.15s ease;
	}

	.clickable:hover {
		background: #FAF9F6;
	}

	.clickable:hover .prod-name {
		color: #A64B2A;
	}

	.name-line {
		display: flex;
		align-items: center;
		gap: 8px;
	}

	.prod-name {
		font-weight: 600;
		color: #1F1D1A;
		transition: color 0.15s ease;
	}

	.mono {
		font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
		font-size: 12.5px;
		font-variant-numeric: tabular-nums;
	}

	.fp-strong {
		font-weight: 600;
		color: #1F1D1A;
	}

	.pill {
		display: inline-flex;
		align-items: center;
		padding: 2px 8px;
		border-radius: 999px;
		font-size: 11px;
		font-weight: 600;
		white-space: nowrap;
	}

	.pill-neutral {
		background: #F5F3EE;
		color: #6E6A63;
		border: 1px solid #E6E2DA;
	}

	.empty-row {
		text-align: center;
		padding: 36px 16px !important;
		color: #6E6A63 !important;
		font-size: 13px;
	}

	@media (max-width: 1100px) {
		.kpi-grid {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}

	@media (max-width: 700px) {
		.page-header {
			flex-direction: column;
		}
		.kpi-grid {
			grid-template-columns: 1fr;
		}
	}
</style>