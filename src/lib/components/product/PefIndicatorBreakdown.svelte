<script>
    let {
        isPefFramework,
        hasProvidedPefScores,
        pefIndicatorRows,
        pefScoreTotal,
        asNumber,
        formatNumber,
        formatIndicatorImpact
    } = $props();
</script>
        {#if !isPefFramework}
            <div class="pef-indicator-empty-state">
                <strong>PEF indicator breakdown</strong>
                <p>
                    Switch the framework to <span>PEF (PEFCR)</span> to view the
                    16 PEF impact indicators for this product.
                </p>
            </div>
        {:else}
            <div class="pef-indicator-table-card">
                {#if hasProvidedPefScores}
                    <div class="pef-indicator-ribbon">
                        {#each pefIndicatorRows as row}
                            {@const share = pefScoreTotal > 0
                                ? (asNumber(row.score) / pefScoreTotal) * 100
                                : 0}
                            {#if share > 0}
                                <div
                                    class="pef-indicator-ribbon-slice"
                                    style="width: {share}%; background-color: {row.color};"
                                    title="{row.label}: {formatNumber(share, 1)}%"
                                ></div>
                            {/if}
                        {/each}
                    </div>
                {:else}
                    <div class="pef-indicator-data-note">
                        The backend provides both normalized μPt scores and raw
                        characterized values for the PEF indicator breakdown.
                    </div>
                {/if}

                <div class="pef-indicator-table-head">
                    <div>Indicator</div>
                    <div>PEF Score</div>
                    <div>Share of PEF Score</div>
                    <div>Impact</div>
                </div>

                <div class="pef-indicator-table-body">
                    {#each pefIndicatorRows as row}
                        {@const share = hasProvidedPefScores && pefScoreTotal > 0
                            ? (asNumber(row.score) / pefScoreTotal) * 100
                            : null}

                        <div class="pef-indicator-table-row">
                            <div class="pef-indicator-name-cell">
                                <span
                                    class="pef-indicator-dot"
                                    style="background-color: {row.color};"
                                ></span>
                                <span>{row.label}</span>
                            </div>

                            <div class="pef-indicator-score-cell">
                                {#if row.score !== null}
                                    {formatNumber(row.score, 3)} μPt
                                {:else}
                                    <span class="muted-dash">—</span>
                                {/if}
                            </div>

                            <div class="pef-indicator-share-cell">
                                {#if share !== null}
                                    {formatNumber(share, 1)}%
                                {:else}
                                    <span class="muted-dash">—</span>
                                {/if}
                            </div>

                            <div class="pef-indicator-impact-cell">
                                {formatIndicatorImpact(row.impact)}
                                <span class="pef-indicator-unit">{row.impactUnit}</span>
                            </div>
                        </div>
                    {/each}
                </div>
            </div>
        {/if}
