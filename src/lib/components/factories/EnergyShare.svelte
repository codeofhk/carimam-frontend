<script>
    let { sources = [] } = $props();

    let groups = $derived.by(() => {
        return sources.reduce((map, item) => {
            const type = item.energy_type || "energy";

            if (!map[type]) {
                map[type] = [];
            }

            map[type].push(item);

            return map;
        }, {});
    });

    function title(type) {
        return type.charAt(0).toUpperCase() + type.slice(1);
    }
</script>

<div class="shares">
    {#if sources.length === 0}
        <div class="empty">
            No energy-source shares recorded for this year.
        </div>
    {:else}
        {#each Object.entries(groups) as [type, items]}
            <div class="share-group">
                <div class="group-title">{title(type)}</div>

                {#each items as item}
                    <div class="share-row">
                        <div class="row-top">
                            <span>{item.source}</span>
                            <strong>{item.share_percentage ?? 0}%</strong>
                        </div>

                        <div class="bar">
                            <span
                                style={`width:${Math.max(0, Math.min(100, Number(item.share_percentage || 0)))}%`}
                            ></span>
                        </div>
                    </div>
                {/each}
            </div>
        {/each}
    {/if}
</div>

<style>
    .shares {
        border: 1px solid #e8eaed;
        border-radius: 8px;
        overflow: hidden;
    }

    .share-group + .share-group {
        border-top: 1px solid #eceef0;
    }

    .group-title {
        padding: 9px 12px 0;
        color: #82878f;
        font-size: 10px;
        text-transform: uppercase;
        letter-spacing: .05em;
    }

    .share-row {
        padding: 10px 12px 11px;
    }

    .row-top {
        display: flex;
        justify-content: space-between;
        gap: 10px;
        color: #44484f;
        font-size: 11px;
        margin-bottom: 7px;
    }

    .row-top strong {
        color: #2e3338;
        font-weight: 600;
        font-variant-numeric: tabular-nums;
    }

    .bar {
        height: 5px;
        background: #eceef0;
        border-radius: 3px;
        overflow: hidden;
    }

    .bar span {
        display: block;
        height: 100%;
        background: #2f353b;
        border-radius: inherit;
    }

    .empty {
        padding: 16px 12px;
        color: #8a8f97;
        font-size: 11px;
    }
    @media (max-width: 640px) {
        .group-title {
            padding: 10px 12px 0;
            font-size: 13px;
        }

        .share-row {
            padding: 10px 12px 12px;
        }

        .row-top {
            flex-wrap: wrap;
            gap: 6px;
            font-size: 13.5px;
        }

        .empty {
            font-size: 13px;
        }
    }
</style>
