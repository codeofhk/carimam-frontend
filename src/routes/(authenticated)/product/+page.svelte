<script>
	import { goto } from '$app/navigation';
	import { api } from '$lib/api';
    import { onMount } from 'svelte';
    // State management for raw records and inline search queries
    let inlineQuery = $state('');
    let productsList = $state([]);

 onMount(async () => {
        try {
            const response = await api.getProductsTable();

            productsList = response.products ?? [];
        } catch (error) {
            console.error('Failed to load products:', error);
            productsList = [];
        }
    });
    // Svelte 5 instant derived row filtering calculation
    let filteredProducts = $derived(
        productsList.filter(prod => 
            prod.name.toLowerCase().includes(inlineQuery.toLowerCase()) ||
            prod.category.toLowerCase().includes(inlineQuery.toLowerCase()) ||
            prod.brand.toLowerCase().includes(inlineQuery.toLowerCase())
        )
    );
</script>
<div class="product-page-container">
    <!-- Top Action Row Layout Header -->
    <div class="page-title-row">
        <h1 class="main-title">Products</h1>
    </div>
    <!-- Toolbar Filters Matching Screenshot 2026-06-13 at 4.10.42 PM.jpg layout -->
    <div class="toolbar-wrapper">
        <div class="inline-search-container">
            <svg class="search-lens-icon" viewBox="0 0 20 20" fill="currentColor">
                <path fill-rule="evenodd" d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z" clip-rule="evenodd"/>
            </svg>
            <input 
                type="text" 
                placeholder="Search products..." 
                bind:value={inlineQuery} 
                class="table-search-input"
            />
        </div>
        <button class="toolbar-action-btn">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path stroke-linecap="round" stroke-linejoin="round" d="M3 4a1 1 0 011-1h12a1 1 0 011 1v2a1 1 0 01-.293.707L12 11.414V15a1 1 0 01-.293.707l-2 2A1 1 0 018 17v-5.586L3.293 6.707A1 1 0 013 6V4z"/>
            </svg>
            <span>Filter</span>
        </button>
        <button class="toolbar-action-btn export-btn">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path stroke-linecap="round" stroke-linejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"/>
            </svg>
            <span>Export</span>
        </button>
    </div>
    <div class="table-card-bounds">
        <table class="products-matrix">
            <thead>
                <tr>
                    <th>Name</th>
                    <th>Category</th>
                    <th>Measured SKUs</th>
                    <th>Brand</th>
                    <th>Units</th>
                    <th>Average Footprint</th>
                    <th>Total Footprint</th>
                </tr>
            </thead>
            <tbody>
                {#each filteredProducts as product}
                    <tr
                        class="clickable-row"
                        onclick={() => goto(`/product/${product.id}`)}
                    >
                    <td class="product-name-cell">{product.name}</td>
                    <td>
                        <span class="category-badge badge-{product.category.toLowerCase().replace(' ', '-')}">
                            {product.category}
                        </span>
                    </td>
                    <td class="monospace-cell">{product.skus}</td>
                    <td class="brand-cell">{product.brand}</td>
                    <td class="units-cell">{product.units}</td>
                    <td class="footprint-cell">{product.avgFootprint}</td>
                    <td class="total-footprint-cell">{product.totalFootprint}</td>
                </tr>
                {/each}
                {#if filteredProducts.length === 0}
                    <tr>
                        <td colspan="7" class="empty-fallback-row">No verified products match your current filtering criteria.</td>
                    </tr>
                {/if}
            </tbody>
        </table>
    </div>
</div>
<style>
    .product-page-container {
        width: 100%;
        min-height: 100%;
        font-family:
            system-ui,
            -apple-system,
            BlinkMacSystemFont,
            "Segoe UI",
            sans-serif;
        color: #20201D;
    }
    .page-title-row {
        margin-bottom: 2rem;
    }
    .main-title {
        margin: 0;
        color: #20201D;
        font-size: 1.75rem;
        line-height: 1.2;
        font-weight: 700;
        letter-spacing: -0.035em;
    }
    .toolbar-wrapper {
        display: flex;
        align-items: center;
        gap: 0.625rem;
        margin-bottom: 1.25rem;
    }
    .inline-search-container {
        position: relative;
        width: 260px;
    }
    .search-lens-icon {
        position: absolute;
        left: 0.85rem;
        top: 50%;
        width: 1rem;
        height: 1rem;
        transform: translateY(-50%);
        color: #8A847A;
        pointer-events: none;
    }
    .table-search-input {
        width: 100%;
        box-sizing: border-box;
        padding: 0.6rem 1rem 0.6rem 2.35rem;
        border: 1px solid #D4CEC2;
        border-radius: 0.375rem;
        background: #FAF8F2;
        color: #20201D;
        font-family: inherit;
        font-size: 0.85rem;
        transition:
            border-color 0.15s ease,
            background 0.15s ease,
            box-shadow 0.15s ease;
    }
    .table-search-input::placeholder {
        color: #918B82;
    }
    .table-search-input:hover {
        border-color: #BDB5A8;
    }
    .table-search-input:focus {
        outline: none;
        background: #FAF8F2;
        border-color: #B65335;
        box-shadow:
            0 0 0 3px rgba(182, 83, 53, 0.08);
    }
    .toolbar-action-btn {
        display: flex;
        align-items: center;
        gap: 0.5rem;
        padding: 0.6rem 0.9rem;
        border: 1px solid #D4CEC2;
        border-radius: 0.375rem;
        background: #FAF8F2;
        color: #68645C;
        font-family: inherit;
        font-size: 0.84rem;
        font-weight: 550;
        cursor: pointer;
        transition:
            background 0.15s ease,
            border-color 0.15s ease,
            color 0.15s ease;
    }
    .toolbar-action-btn svg {
        width: 1rem;
        height: 1rem;
    }
    .toolbar-action-btn:hover {
        background: #E8E1D4;
        border-color: #BDB5A8;
        color: #20201D;
    }
    .toolbar-action-btn:focus-visible {
        outline: 2px solid #B65335;
        outline-offset: 2px;
    }
    .export-btn {
        margin-left: auto;
    }
    .table-card-bounds {
        overflow: hidden;
        background: #FAF8F2;
        border: 1px solid #D4CEC2;
        border-radius: 0.5rem;
        background-image:
            radial-gradient(
                rgba(32, 32, 29, 0.018) 0.5px,
                transparent 0.5px
            );
        background-size: 5px 5px;
    }
    .products-matrix {
        width: 100%;
        border-collapse: collapse;
        text-align: left;
        font-size: 0.9rem;
    }
    .products-matrix th {
        padding: 0.8rem 1.25rem;
        background: #E8E1D4;
        border-bottom: 1px solid #D4CEC2;
        color: #68645C;
        font-size: 0.72rem;
        font-weight: 700;
        text-transform: uppercase;
        letter-spacing: 0.055em;
        white-space: nowrap;
    }
    .products-matrix td {
        padding: 0.95rem 1.25rem;
        border-bottom: 1px solid #E3DDD2;
        color: #68645C;
        vertical-align: middle;
        background: transparent;
    }
    .products-matrix tr:last-child td {
        border-bottom: none;
    }
    .product-name-cell {
        color: #20201D !important;
        font-weight: 650;
        letter-spacing: -0.012em;
    }
    .monospace-cell {
        font-family:
            ui-monospace,
            SFMono-Regular,
            Menlo,
            Monaco,
            Consolas,
            monospace;
        color: #68645C;
        font-size: 0.84rem;
        font-variant-numeric: tabular-nums;
    }
    .brand-cell {
        color: #4F4C46;
    }
    .units-cell {
        color: #4F4C46;
        font-variant-numeric: tabular-nums;
    }
    .footprint-cell {
        color: #34332F;
        font-variant-numeric: tabular-nums;
    }
    .total-footprint-cell {
        color: #34332F;
        font-size: 0.9rem;
        font-weight: 550;
        font-variant-numeric: tabular-nums;
    }
    .category-badge {
        display: inline-flex;
        align-items: center;
        padding: 0.25rem 0.6rem;
        border-radius: 0.25rem;
        font-size: 0.72rem;
        font-weight: 650;
        line-height: 1;
        white-space: nowrap;
        border: 1px solid transparent;
    }
    .badge-t-shirts {
        background: #EAD4CA;
        color: #8F3F2B;
        border-color: #DFC0B2;
    }
    .badge-jeans {
        background: #DDD2DA;
        color: #624A59;
        border-color: #CCBDC7;
    }
    .badge-hoodies {
        background: #E3D4D0;
        color: #774B42;
        border-color: #D5C0BA;
    }
    .badge-shorts {
        background: #DED9D0;
        color: #5F5A52;
        border-color: #CEC8BD;
    }
    .badge-knitwear {
        background: #E4D2D6;
        color: #754A57;
        border-color: #D4BEC4;
    }
    .badge-pants {
        background: #E9DCC2;
        color: #79571F;
        border-color: #DCCBA6;
    }
    .badge-footwear {
        background: #E8CECA;
        color: #8B3D32;
        border-color: #DDB8B2;
    }
    .badge-dresses {
        background: #DCD9C9;
        color: #5F6048;
        border-color: #C9C5B0;
    }
    [class*="badge-"] {
        transition:
            filter 0.15s ease,
            transform 0.15s ease;
    }
    .clickable-row:hover [class*="badge-"] {
        filter: saturate(1.08);
    }
    .clickable-row {
        cursor: pointer;
        transition:
            background-color 0.15s ease;
    }
    .clickable-row:hover {
        background: #EDE7DC;
    }
    .clickable-row:hover td {
        background: transparent;
    }
    .clickable-row:hover .product-name-cell {
        color: #8F3F2B !important;
    }
    .empty-fallback-row {
        padding: 3rem !important;
        color: #918B82 !important;
        text-align: center;
        font-size: 0.85rem;
    }
    .inline-row-link {
        display: block;
        width: 100%;
        height: 100%;
        color: #20201D;
        text-decoration: none;
    }
    .clickable-row:hover .inline-row-link {
        color: #B65335;
    }
    @media (max-width: 1100px) {
        .products-matrix {
            min-width: 900px;
        }
        .table-card-bounds {
            overflow-x: auto;
        }
    }
    @media (max-width: 700px) {
        .toolbar-wrapper {
            flex-wrap: wrap;
        }
        .inline-search-container {
            width: 100%;
        }
        .export-btn {
            margin-left: 0;
        }
    }
</style>