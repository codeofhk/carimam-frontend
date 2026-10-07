<script>
    let { breakdown } = $props();
</script>

<div class="ribbon" aria-label="Impact breakdown">
    {#each breakdown as segment}
        <div
            class="segment"
            style={`width:${segment.percentage}%;background:${segment.color}`}
            title={`${segment.label}: ${segment.percentage}%`}
        ></div>
    {/each}
</div>

<div class="legend">
    {#each breakdown as segment}
        <div class="legend-item">
            <span class="swatch" style={`background:${segment.color}`}></span>
            <span>{segment.label} ({segment.percentage}%)</span>
        </div>
    {/each}
</div>

<style>
    .ribbon {
        display: flex;
        width: 100%;
        height: 13px;
        overflow: hidden;
        border-radius: 6px;
        background: #edf0f2;
    }

    .segment {
        min-width: 2px;
        border-right: 2px solid #fff;
    }

    .legend {
        display: flex;
        flex-wrap: wrap;
        gap: 10px 15px;
        margin-top: 16px;
    }

    .legend-item {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        color: #828487;
        font-size: 13px;
    }

    .swatch {
        width: 11px;
        height: 11px;
        border-radius: 3px;
        flex: 0 0 auto;
    }
</style>
