<script>
    let {
        isPefFramework,
        showPefDetails,
        product,
        isHydrated,
        impactSegments,
        formatNumber,
        displayImpactUnit,
        onToggleDetails
    } = $props();
</script>
{#if isPefFramework}
    <div class="pef-total-summary-card" class:skeleton-pulse={!isHydrated}>
        <div class="pef-total-summary-copy">
            <span class="pef-summary-eyebrow">Total PEF score</span>
            <strong>{formatNumber(product.totalImpact, 3)} μPt</strong>
            <span class="pef-summary-caption">
                Full lifecycle and component detail is kept collapsed until you open it.
            </span>
        </div>

        <button
            class="pef-details-toggle"
            type="button"
            aria-expanded={showPefDetails}
            onclick={onToggleDetails}
        >
            {showPefDetails ? 'Hide details' : 'View details'}
            <span class:rotated={showPefDetails}>⌄</span>
        </button>
    </div>
{/if}

{#if !isPefFramework || showPefDetails}
<div class="carbon-mass-summary-container" class:skeleton-pulse={!isHydrated}>
    <div class="left-stat">
        Mass:
        <span class="dark-val">
            {formatNumber(product.massGrams, 1)} grams
        </span>
    </div>
    <div class="right-stat">
        Impact:
        <span class="dark-val">
            {formatNumber(product.totalImpact)}
            {product.impactUnit}
        </span>
    </div>
</div>
<div
    class="proportional-scale-ribbon-track"
    style="background-color: #f1f5f9;"
>
    {#each impactSegments as segment}
        {#if segment.percentage > 0}
            <div
                class="ribbon-slice"
                style="
                    width: {segment.percentage}%;
                    background-color: rgb({segment.color.join(',')});
                    border-right: 3px solid #ffffff;
                    border-radius: 4px;
                    box-sizing: border-box;
                "
                title="{segment.label}: {segment.percentage}%"
            ></div>
        {/if}
    {/each}
</div>
<div class="legend-callout-grid">
    {#each impactSegments as segment}
        {#if segment.percentage > 0}
            <div class="legend-item">
                <span
                    class="square"
                    style="background-color: rgb({segment.color.join(',')});"
                ></span>
                <span class="label-txt">
                    {segment.label}
                    <strong class="dark-pct">
                        ({segment.percentage}%)
                    </strong>
                </span>
            </div>
        {/if}
    {/each}
</div>
<div class="section-title-toolbar-row">
    <h3>Materials & processing breakdown</h3>
</div>
<div class="component-ledger-stack">
    {#each product.components as component}
        <div class="component-card-node">
            <div class="component-card-header-row">
                <div class="part-meta-title flex items-center gap-2">
                    <strong class="text-slate-900">
                        {component.partName}
                    </strong>
                    <span class="weight-distribution-ratio">
                        ({component.weightPercentage}% •
                        {formatNumber(component.partMassGrams, 1)} g)
                    </span>
                </div>
                <div class="part-absolute-calculated-impact">
                    <span>
                        {formatNumber(component.totalPartImpact)}
                        {product.impactUnit}
                    </span>
                </div>
            </div>
            <div class="yield-parameters-bar">
                <span>
                    Loss ratio index:
                    <strong>{component.lossRatio}</strong>
                </span>
            </div>
            <div class="nested-pipeline-steps-container">
                {#each component.steps as step}
                    {#each step.items as lineItem}
                        <div
                            class="pipeline-step-row-line"
                            style="position: relative; padding-left: 1.25rem;"
                        >
                            <div
                                class="row-phase-indicator"
                                style="
                                    position: absolute;
                                    left: 0;
                                    top: 0;
                                    bottom: 0;
                                    width: 4px;
                                    background-color: rgb({step.color.join(',')});
                                "
                            ></div>
                            <div class="phase-category-column">
                                {step.type}
                            </div>
                            <div class="phase-specification-column">
                                <span class="specification-main-title-text">
                                    {lineItem.label}
                                </span>
                                {#if lineItem.origin && lineItem.origin !== '—'}
                                    <span class="geography-flag-badge-pill">
                                        {lineItem.origin}
                                    </span>
                                {/if}
                            </div>
                            <div class="phase-impact-value-column">
                                {formatNumber(lineItem.quantity, 4)}
                                {lineItem.uom}
                                {#if lineItem.impact !== null && lineItem.impact !== undefined}
                                    ·
                                    {formatNumber(lineItem.impactTotal)}
                                    {displayImpactUnit}
                                {/if}
                            </div>
                        </div>
                    {/each}
                {/each}
            </div>
        </div>
    {/each}
    {#if !isHydrated}
        <div class="table-skeleton-loader">
            <div class="skeleton-line-row"></div>
            <div class="skeleton-line-row"></div>
            <div class="skeleton-line-row"></div>
        </div>
    {/if}
    {#if isHydrated && product.components.length === 0}
        <div class="loading-state-fullscreen-box">
            No component data is available for this product.
        </div>
    {/if}
</div>
{/if}
