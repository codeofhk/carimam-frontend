<script>
    let {
        product,
        isHydrated,
        filters,
        selectedSku,
        selectedPeriod,
        selectedFactory,
        onSkuChange,
        onPeriodChange,
        onFactoryChange
    } = $props();
</script>
    <div class="product-identity-badge-card" class:skeleton-pulse={!isHydrated}>
        <div class="mock-product-thumbnail-box">
            <svg viewBox="0 0 24 24" fill="none" stroke="#64748b" stroke-width="1.5"><path stroke-linecap="round" stroke-linejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12c0 1.268-.63 2.39-1.593 3.068a3.745 3.745 0 01-1.043 3.296 3.745 3.745 0 01-3.296 1.043A3.745 3.745 0 0112 21c-1.268 0-2.39-.63-3.068-1.593a3.746 3.746 0 01-3.296-1.043 3.745 3.745 0 01-1.043-3.296A3.745 3.745 0 013 12c0-1.268.63-2.39 1.593-3.068a3.745 3.745 0 011.043-3.296 3.746 3.746 0 013.296-1.043A3.746 3.746 0 0112 3c1.268 0 2.39.63 3.068 1.593a3.746 3.746 0 013.296 1.043 3.746 3.746 0 011.043 3.296A3.745 3.745 0 0121 12z"/></svg>
        </div>
        <div class="identity-text-stack">
            <div class="row-flex-align">
                <h2 class="product-header-title">{product.name}</h2>
                <span class="category-tag-pill">{product.category}</span>
            </div>
            <p class="sub-measurements-label">
                {product.skusMeasured} {product.skusMeasured === 1 ? 'SKU' : 'SKUs'} measured
            </p>
            <div class="inline-dropdown-filter-strip">
                <div class="custom-select-wrapper">
                    <span class="select-prefix-lbl">Product SKU:</span>
                    <select value={selectedSku} onchange={onSkuChange}>
                        <!-- <option value="all">All SKUs</option> -->
                        {#each filters.skus as sku}
                            <option value={sku}>{sku}</option>
                        {/each}
                    </select>
                </div>
                <div class="custom-select-wrapper">
                    <span class="select-prefix-lbl">Period:</span>
                    <select value={selectedPeriod} onchange={onPeriodChange}>
                        <!-- <option value="all">All periods</option> -->
                        {#each filters.periods as period}
                            <option value={period}>{period}</option>
                        {/each}
                    </select>
                </div>
                <div class="custom-select-wrapper">
                    <span class="select-prefix-lbl">Factory:</span>
                    <select value={selectedFactory} onchange={onFactoryChange}>
                        <!-- <option value="all">All factories</option> -->
                        {#each filters.factories as factory}
                            <option value={factory}>{factory}</option>
                        {/each}
                    </select>
                </div>
            </div>
        </div>
    </div>
