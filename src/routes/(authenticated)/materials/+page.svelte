<script>
    import { onMount } from 'svelte';
    import '$lib/styles/materials.css';
    import { materialsStore } from '$lib/stores/materialsStore.js';
    import { materialsApi } from '$lib/api_materials.js';
    import MaterialDetailDrawer from '$lib/components/materials/MaterialDetailDrawer.svelte';
    import AddMaterialModal from '$lib/components/materials/AddMaterialModal.svelte';
    import { resolve } from '$app/paths';

    const { summary, materials, options, filters, loading, error } = materialsStore;

    let selectedMaterial = $state(null);
    let showAddModal = $state(false);

    onMount(() => {
        materialsStore.fetchAll();
    });

    function updateFilter(key, value) {
        filters.update((f) => ({ ...f, [key]: value }));
        materialsStore.refreshList();
    }

    function toggleCategoryPill(cat) {
        const next = $filters.category === cat ? 'All' : cat;
        updateFilter('category', next);
    }

    async function handleDrawerSave(id, payload) {
        const updated = await materialsStore.patchMaterial(id, payload);
        selectedMaterial = {
            ...selectedMaterial,
            ...updated
        };
    }
</script>

<div class="materials-page">
    <!-- Top Header Bar -->
    <header class="page-header">
        <div>
            <h1>Materials</h1>
            <p class="subtitle">
                Manage raw material inventory, emission factors (kg CO₂e/kg), and chain-of-custody certification coverage
            </p>
        </div>
        <div class="header-actions">
            <button class="btn-secondary" onclick={() => materialsApi.exportMaterialsCsv()}>
                Export Emission Factors CSV
            </button>
            <button class="btn-primary" onclick={() => (showAddModal = true)}>
                + Add Material
            </button>
        </div>
    </header>

    <!-- 4 Top KPI Cards -->
    <section class="kpi-grid">
        <div class="kpi-card">
            <span class="kpi-label">CATALOG MATERIAL FOOTPRINT</span>
            <div class="kpi-value">{($summary?.total_footprint_tco2e ?? 0).toLocaleString()} <small>tCO₂e</small></div>
            <p class="kpi-sub">100% of catalog BOM mapped</p>
        </div>
        <div class="kpi-card">
            <span class="kpi-label">CERTIFIED MATERIAL VOLUME</span>
            <div class="kpi-value">{$summary?.certified_material_pct ?? 0}%</div>
            <p class="kpi-sub">GOTS, GRS, RWS & LWG verified</p>
        </div>
        <div class="kpi-card">
            <span class="kpi-label">PRIMARY EMISSION FACTORS</span>
            <div class="kpi-value">{$summary?.primary_ef_pct ?? 0}%</div>
            <p class="kpi-sub">Supplier-specific LCA / EPD</p>
        </div>
        <div class="kpi-card">
            <span class="kpi-label">HIGHEST IMPACT CATEGORY</span>
            <div class="kpi-value">
                {$summary?.highest_impact_category?.category ?? '—'}
                <small>({$summary?.highest_impact_category?.share_pct ?? 0}%)</small>
            </div>
            <p class="kpi-sub">
                {$summary?.highest_impact_category?.footprint_tco2e ?? 0} tCO₂e across {$summary?.highest_impact_category?.count ?? 0} materials
            </p>
        </div>
    </section>

    <!-- Category Impact Distribution Strip -->
    {#if $summary?.category_breakdown?.length}
        <section class="distribution-card">
            <div class="dist-head">
                <h3>Material Footprint Split — 2026</h3>
                {#if $filters.category !== 'All'}
                    <button class="clear-filter" onclick={() => updateFilter('category', 'All')}>
                        Clear category filter ×
                    </button>
                {/if}
            </div>
            <div class="stacked-bar">
                {#each $summary.category_breakdown as item}
                    <div
                        class="bar-segment"
                        style="width: {item.share_pct}%; background: {item.color};"
                        title="{item.category}: {item.share_pct}% ({item.footprint_tco2e} tCO₂e)"
                        onclick={() => toggleCategoryPill(item.category)}
                    ></div>
                {/each}
            </div>
            <div class="pill-row">
                {#each $summary.category_breakdown as item}
                    <button
                        class="cat-pill"
                        class:active={$filters.category === item.category}
                        onclick={() => toggleCategoryPill(item.category)}
                    >
                        <span class="dot" style="background: {item.color}"></span>
                        <span>{item.category}</span>
                        <strong>{item.share_pct}%</strong>
                    </button>
                {/each}
            </div>
        </section>
    {/if}

    <!-- Filter & Search Toolbar -->
    <section class="toolbar">
        <input
            type="text"
            class="search-input"
            placeholder="Search material name, SKU code, or origin..."
            value={$filters.search}
            oninput={(e) => updateFilter('search', e.currentTarget.value)}
        />
        <select value={$filters.category} onchange={(e) => updateFilter('category', e.currentTarget.value)}>
            <option value="All">All Categories</option>
            <option value="Organic Cotton">Organic Cotton</option>
            <option value="Denim">Denim</option>
            <option value="Recycled Polyester">Recycled Polyester</option>
            <option value="Merino Wool">Merino Wool</option>
            <option value="Leather">Leather</option>
            <option value="Trims & Findings">Trims & Findings</option>
        </select>
        <select value={$filters.data_source} onchange={(e) => updateFilter('data_source', e.currentTarget.value)}>
            <option value="All">All Data Sources</option>
            <option value="Primary (Supplier EPD)">Primary (Supplier EPD)</option>
            <option value="Secondary (Ecoinvent 3.10)">Secondary (Ecoinvent 3.10)</option>
            <option value="Industry Avg (Higg MSI)">Industry Avg (Higg MSI)</option>
        </select>
        <select value={$filters.cert_status} onchange={(e) => updateFilter('cert_status', e.currentTarget.value)}>
            <option value="All">All Cert Status</option>
            <option value="Certified">Verified Cert</option>
            <option value="Uncertified">Missing Cert</option>
        </select>
        <select value={$filters.sort_by} onchange={(e) => updateFilter('sort_by', e.currentTarget.value)}>
            <option value="footprint_desc">Sort: Highest Footprint</option>
            <option value="ef_desc">Sort: Highest EF</option>
            <option value="volume_desc">Sort: Highest Volume</option>
        </select>
    </section>

    <!-- Materials Data Table -->
    <section class="table-card">
        {#if $error}
            <div class="table-msg error">{$error}</div>
        {:else if $loading}
            <div class="table-msg">Loading material inventory...</div>
        {:else if $materials.length === 0}
            <div class="table-msg">No materials match your current filters.</div>
        {:else}
            <div class="table-scroll">
                <table>
                    <thead>
                        <tr>
                            <th>Material Name & ID</th>
                            <th>Category</th>
                            <th>Origin & Tier 2/4 Supplier</th>
                            <th class="num">Annual Volume (kg)</th>
                            <th>Emission Factor</th>
                            <th class="num">Total Footprint</th>
                            <th>Certificate Coverage</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {#each $materials as mat}
                            <tr onclick={() => (selectedMaterial = mat)}>
                                <td>
                                    <div class="mat-name-cell">
                                        <span class="dot" style="background: {mat.category_color}"></span>
                                        <div>
                                            <strong>{mat.name}</strong>
                                            <div class="sub-line">{mat.id} · {mat.composition}</div>
                                        </div>
                                    </div>
                                </td>
                                <td>
                                    <span class="cat-badge">{mat.category}</span>
                                </td>
                                <td>
                                    <div class="sup-cell">
                                        <a href={resolve("/suppliers")} onclick={(e) => e.stopPropagation()}>{mat.supplier_name}</a>
                                        <span class="sub-line">{mat.origin_country}</span>
                                    </div>
                                </td>
                                <td class="num">{mat.annual_volume_kg.toLocaleString()}</td>
                                <td>
                                    <div class="ef-cell">
                                        <strong>{mat.emission_factor_kg_co2e} <small>kg CO₂e/kg</small></strong>
                                        <span class="source-pill" class:primary={mat.data_source_type.startsWith('Primary')}>
                                            {mat.data_source_type.startsWith('Primary') ? 'Primary EPD' : 'Secondary / Est.'}
                                        </span>
                                    </div>
                                </td>
                                <td class="num">
                                    <strong>{mat.total_footprint_tco2e.toLocaleString()} tCO₂e</strong>
                                    <div class="sub-line">{mat.footprint_share_pct}% of catalog</div>
                                </td>
                                <td>
                                    {#if mat.is_certified}
                                        <span class="cert-pill valid">{mat.required_cert_standard || 'Verified'}</span>
                                    {:else}
                                        <button
                                            class="link-cert-btn"
                                            onclick={(e) => { e.stopPropagation(); selectedMaterial = mat; }}
                                        >
                                            Link Cert
                                        </button>
                                    {/if}
                                </td>
                                <td>
                                    <button
                                        class="inspect-btn"
                                        onclick={(e) => { e.stopPropagation(); selectedMaterial = mat; }}
                                    >
                                        Inspect / Simulate
                                    </button>
                                </td>
                            </tr>
                        {/each}
                    </tbody>
                </table>
            </div>
        {/if}
    </section>
</div>

<MaterialDetailDrawer
    material={selectedMaterial}
    certificates={$options.certificates}
    onClose={() => (selectedMaterial = null)}
    onSave={handleDrawerSave}
/>

<AddMaterialModal
    open={showAddModal}
    suppliers={$options.suppliers}
    onClose={() => (showAddModal = false)}
    onSubmit={(payload) => materialsStore.addMaterial(payload)}
/>

<style>
    .materials-page {
        background: var(--cm-bg, #F7F5F0);
        min-height: 100vh;
        font-family: var(--cm-font, 'Inter', sans-serif);
        color: #1F1D1A;
    }
    .page-header {
        display: flex; justify-content: space-between; align-items: flex-start;
        gap: 16px; margin-bottom: 24px; flex-wrap: wrap;
    }
    .page-header h1 { margin: 0; font-size: 26px; font-weight: 700; color: #1F1D1A; }
    .subtitle { margin: 6px 0 0; font-size: 13.5px; color: #6E6A63; }
    .header-actions { display: flex; gap: 10px; }
    .btn-primary {
        background: #A64B2A; color: #FFFFFF; border: none; border-radius: 8px;
        padding: 10px 16px; font-size: 13px; font-weight: 600; cursor: pointer;
    }
    .btn-primary:hover { background: #8C3D20; }
    .btn-secondary {
        background: #F5F3EE; color: #1F1D1A; border: 1px solid #D8D3C8; border-radius: 8px;
        padding: 10px 14px; font-size: 13px; font-weight: 600; cursor: pointer;
    }
    .btn-secondary:hover { background: #EBE7DE; }

    .kpi-grid {
        display: grid; grid-template-columns: repeat(4, minmax(0, 1fr));
        gap: 16px; margin-bottom: 20px;
    }
    .kpi-card {
        background: #FFFFFF; border: 1px solid #E6E2DA; border-radius: 12px; padding: 18px;
    }
    .kpi-label {
        font-size: 11px; font-weight: 700; letter-spacing: 0.05em; color: #6E6A63; display: block;
    }
    .kpi-value { font-size: 24px; font-weight: 700; margin: 8px 0 4px; color: #1F1D1A; }
    .kpi-value small { font-size: 13px; font-weight: 500; color: #6E6A63; }
    .kpi-sub { margin: 0; font-size: 12px; color: #6E6A63; }

    .distribution-card {
        background: #FFFFFF; border: 1px solid #E6E2DA; border-radius: 12px;
        padding: 18px 20px; margin-bottom: 20px;
    }
    .dist-head { display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px; }
    .dist-head h3 { margin: 0; font-size: 14px; font-weight: 600; }
    .clear-filter {
        background: none; border: none; color: #A64B2A; font-size: 12px; font-weight: 600; cursor: pointer;
    }
    .stacked-bar {
        display: flex; height: 12px; border-radius: 999px; overflow: hidden; margin-bottom: 14px; gap: 2px;
    }
    .bar-segment { height: 100%; cursor: pointer; transition: opacity 0.15s; }
    .bar-segment:hover { opacity: 0.85; }
    .pill-row { display: flex; flex-wrap: wrap; gap: 8px; }
    .cat-pill {
        display: inline-flex; align-items: center; gap: 7px; padding: 6px 12px;
        background: #F5F3EE; border: 1px solid #D8D3C8; border-radius: 999px;
        font-size: 12px; color: #1F1D1A; cursor: pointer;
    }
    .cat-pill.active { background: #F7EAE4; border-color: #A64B2A; color: #8C3D20; }
    .dot { width: 8px; height: 8px; border-radius: 50%; flex-shrink: 0; }

    .toolbar {
        display: flex; gap: 10px; flex-wrap: wrap; margin-bottom: 16px;
    }
    .search-input {
        flex: 1; min-width: 240px; height: 38px; padding: 0 12px;
        border: 1px solid #D8D3C8; border-radius: 8px; background: #FFFFFF; font-size: 13px;
    }
    .toolbar select {
        height: 38px; padding: 0 10px; border: 1px solid #D8D3C8;
        border-radius: 8px; background: #F5F3EE; font-size: 13px; color: #1F1D1A;
    }

    .table-card {
        background: #FFFFFF; border: 1px solid #E6E2DA; border-radius: 12px; overflow: hidden;
    }
    .table-scroll { overflow-x: auto; }
    table { width: 100%; border-collapse: collapse; font-size: 13px; min-width: 980px; }
    thead tr { background: #FAF8F4; border-bottom: 1px solid #E6E2DA; }
    th {
        text-align: left; padding: 12px 14px; font-size: 11px; font-weight: 700;
        text-transform: uppercase; letter-spacing: 0.04em; color: #6E6A63;
    }
    td { padding: 13px 14px; border-bottom: 1px solid #F0ECE4; vertical-align: middle; }
    tbody tr { cursor: pointer; transition: background 0.12s; }
    tbody tr:hover { background: #FAF8F4; }
    .num { text-align: right; font-variant-numeric: tabular-nums; }
    .mat-name-cell { display: flex; align-items: flex-start; gap: 10px; }
    .mat-name-cell .dot { margin-top: 5px; }
    .sub-line { font-size: 11.5px; color: #6E6A63; margin-top: 2px; }
    .cat-badge {
        display: inline-block; padding: 3px 9px; border-radius: 6px;
        background: #F5F3EE; border: 1px solid #E6E2DA; font-size: 11.5px; font-weight: 600;
    }
    .sup-cell a { color: #1F1D1A; font-weight: 600; text-decoration: none; }
    .sup-cell a:hover { color: #A64B2A; text-decoration: underline; }
    .ef-cell { display: flex; flex-direction: column; gap: 4px; }
    .ef-cell small { font-weight: 400; color: #6E6A63; }
    .source-pill {
        display: inline-block; width: fit-content; padding: 2px 7px; border-radius: 5px;
        font-size: 11px; font-weight: 600; background: #FDF4E3; color: #A67322;
    }
    .source-pill.primary { background: #E6F2EC; color: #3B6E5C; }
    .cert-pill.valid {
        display: inline-block; padding: 3px 9px; border-radius: 999px;
        font-size: 11.5px; font-weight: 600; background: #E6F2EC; color: #3B6E5C;
    }
    .link-cert-btn {
        background: #FBEAE6; color: #9E3B33; border: 1px solid #F0C7BE;
        padding: 4px 10px; border-radius: 6px; font-size: 11.5px; font-weight: 600; cursor: pointer;
    }
    .inspect-btn {
        background: #F5F3EE; border: 1px solid #D8D3C8; color: #1F1D1A;
        padding: 6px 10px; border-radius: 6px; font-size: 12px; font-weight: 600; cursor: pointer;
    }
    .inspect-btn:hover { border-color: #A64B2A; color: #A64B2A; }
    .table-msg { padding: 40px; text-align: center; color: #6E6A63; font-size: 13.5px; }
    .table-msg.error { color: #9E3B33; }

    @media (max-width: 1100px) {
        .kpi-grid { grid-template-columns: repeat(2, 1fr); }
    }
</style>