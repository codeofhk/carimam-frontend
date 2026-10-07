<script>
    let {
        activeTab,
        pefDemo,
        formatNumber,
        displayImpactUnit,
        onTabChange
    } = $props();
</script>
        <!--
            PEF-only presentation layer.
            The original CO₂eq UI above remains intact; CSS below hides
            only the original PEF/impact body while this layer is active.
        -->
        <div class="pef-demo-shell">
            <div class="pef-demo-tab-strip">
                <button
                    class="pef-demo-tab"
                    class:active={activeTab === 'impact'}
                    type="button"
                    onclick={() => onTabChange('impact')}
                >
                    Impact Breakdown
                </button>
                <button
                    class="pef-demo-tab"
                    class:active={activeTab === 'pef-indicators'}
                    type="button"
                    onclick={() => onTabChange('pef-indicators')}
                >
                    PEF Indicators Breakdown
                </button>
                <button
                    class="pef-demo-tab"
                    class:active={activeTab === 'insights'}
                    type="button"
                    onclick={() => onTabChange('insights')}
                >
                    Insights
                </button>
            </div>

            {#if activeTab === 'impact'}
                <section class="pef-demo-impact-section">
                    <div class="pef-demo-summary-row">
                        <div>
                            Mass:
                            <strong>{formatNumber(pefDemo.massGrams, 1)} grams</strong>
                        </div>
                        <div>
                            Impact:
                            <strong>{formatNumber(pefDemo.totalScore, 3)} {displayImpactUnit}</strong>
                        </div>
                    </div>

                    <div class="pef-demo-ribbon-track" aria-label="PEF lifecycle contribution">
                        {#each pefDemo.lifecycle as segment}
                            <div
                                class="pef-demo-ribbon-segment"
                                style={`width:${segment.percentage}%; background:${segment.color};`}
                                title={`${segment.label}: ${formatNumber(segment.percentage, 2)}%`}
                            ></div>
                        {/each}
                    </div>

                    <div class="pef-demo-legend-grid">
                        {#each pefDemo.lifecycle as segment}
                            <div class="pef-demo-legend-item">
                                <span class="pef-demo-legend-dot" style={`background:${segment.color};`}></span>
                                <span>{segment.label} <strong>({formatNumber(segment.percentage, 2)}%)</strong></span>
                            </div>
                        {/each}
                    </div>

                    {#each pefDemo.components as component, componentIndex}
                        {#if componentIndex === 0 || component.section !== pefDemo.components[componentIndex - 1]?.section}
                            <h3 class="pef-demo-section-title">{component.section}</h3>
                        {/if}

                        <div class="pef-demo-component-card">
                            <div class="pef-demo-component-header">
                                <div>
                                    <strong>{component.title}</strong>
                                    <span>({formatNumber(component.weight, 2)}% • {formatNumber(component.mass, 1)} g)</span>
                                </div>
                                <strong>{formatNumber(component.impact, 4)} {displayImpactUnit}</strong>
                            </div>

                            {#if component.lossRatio !== null}
                                <div class="pef-demo-loss-row">
                                    Loss ratio: <strong>{formatNumber(component.lossRatio, 2)}</strong>
                                </div>
                            {/if}

                            <div class="pef-demo-step-list">
                                {#each component.steps as step}
                                    <div class="pef-demo-step-row">
                                        <div class="pef-demo-step-kind">{step.type}</div>
                                        <div class="pef-demo-step-name">
                                            <span>{step.name}</span>
                                            {#if step.origin}
                                                <span class="pef-demo-origin-badge">{step.origin}</span>
                                            {/if}
                                        </div>
                                        <div class="pef-demo-step-value">{step.value}</div>
                                    </div>
                                {/each}
                            </div>
                        </div>
                    {/each}
                </section>

            {:else if activeTab === 'pef-indicators'}
                <section class="pef-demo-indicator-card">
                    {#if pefDemo.hasWeightedIndicatorScores}
                        <div class="pef-demo-indicator-ribbon">
                            {#each pefDemo.indicators as indicator}
                                {#if indicator.share !== null && indicator.share > 0}
                                    <div
                                        class="pef-demo-indicator-slice"
                                        style={`width:${indicator.share}%; background:${indicator.color};`}
                                        title={`${indicator.label}: ${formatNumber(indicator.share, 1)}%`}
                                    ></div>
                                {/if}
                            {/each}
                        </div>
                    {:else}
                        <div class="pef-demo-indicator-data-note">
                            The backend provides both the normalized μPt score and the raw
                            characterized value for each indicator.
                        </div>
                    {/if}

                    <div class="pef-demo-indicator-table-head">
                        <div>Indicator</div>
                        <div>PEF Score</div>
                        <div>Share of PEF Score</div>
                        <div>Impact</div>
                    </div>

                    <div class="pef-demo-indicator-table-body">
                        {#each pefDemo.indicators as indicator}
                            <div class="pef-demo-indicator-row">
                                <div class="pef-demo-indicator-name">
                                    <span class="pef-demo-indicator-dot" style={`background:${indicator.color};`}></span>
                                    <span>{indicator.label}</span>
                                </div>
                                <div class="pef-demo-number strong">
                                    {#if indicator.score !== null}
                                        {formatNumber(indicator.score, 3)} {displayImpactUnit}
                                    {:else}
                                        <span class="muted-dash">—</span>
                                    {/if}
                                </div>
                                <div class="pef-demo-number">
                                    {#if indicator.share !== null}
                                        {formatNumber(indicator.share, 1)}%
                                    {:else}
                                        <span class="muted-dash">—</span>
                                    {/if}
                                </div>
                                <div class="pef-demo-impact-number">
                                    {indicator.impact}
                                    <span>{indicator.unit}</span>
                                </div>
                            </div>
                        {/each}
                    </div>
                </section>

            {:else}
                {@const topLifecycle = pefDemo.lifecycle.reduce(
                    (top, segment) => !top || segment.percentage > top.percentage ? segment : top,
                    null
                )}
                <section class="pef-demo-insights-grid">
                    <div class="pef-demo-insight-card">
                        <span class="pef-demo-insight-kicker">Top contributor</span>
                        <strong>{topLifecycle?.label || '—'}</strong>
                        <span class="pef-demo-insight-value">
                            {topLifecycle ? `${formatNumber(topLifecycle.percentage, 2)}% of total PEF score` : 'No lifecycle data'}
                        </span>
                    </div>
                    <div class="pef-demo-insight-card">
                        <span class="pef-demo-insight-kicker">Indicators available</span>
                        <strong>{pefDemo.indicators.length}</strong>
                        <span class="pef-demo-insight-value">Characterized indicator impacts are available from the backend payload.</span>
                    </div>
                    <div class="pef-demo-insight-card">
                        <span class="pef-demo-insight-kicker">Data state</span>
                        <strong>Backend data</strong>
                        <span class="pef-demo-insight-value">PEF values are read from the active product response.</span>
                    </div>
                </section>
            {/if}
        </div>
