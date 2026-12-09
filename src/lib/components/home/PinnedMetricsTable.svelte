<script>
    import { resolve } from "$app/paths";
    let {
        metrics = [],
        currentVersion = 'v48',
        previousVersion = 'v47'
    } = $props();

    function formatValue(val, unit) {
        if (val === null || val === undefined) return '—';
        return `${Number(val).toLocaleString(undefined, { maximumFractionDigits: 2 })} ${unit}`;
    }

    function isGood(row) {
        if (row.evolution_pct === null || row.evolution_pct === undefined) return null;
        return row.lower_is_better ? row.evolution_pct <= 0 : row.evolution_pct >= 0;
    }
</script>

<section class="pinned-section">
    <div class="section-header">
        <h2>Pinned Metrics</h2>
        <a href={resolve("/explorer")} class="outline-link">View all metrics</a>
    </div>

    <div class="table-card">
        <div class="table-scroll">
            <table>
                <thead>
                    <tr>
                        <th>Category</th>
                        <th>Metric</th>
                        <th class="num">Version {currentVersion}</th>
                        <th class="num">Version {previousVersion}</th>
                        <th class="num">Evolution</th>
                    </tr>
                </thead>
                <tbody>
                    {#if metrics.length === 0}
                        <tr>
                            <td colspan="5" class="empty-row">
                                No pinned metrics configured for this release.
                            </td>
                        </tr>
                    {:else}
                        {#each metrics as row}
                            {@const good = isGood(row)}
                            <tr>
                                <td class="cat-cell">{row.category}</td>
                                <td class="metric-cell">{row.metric_name}</td>
                                <td class="num strong-cell">{formatValue(row.current_value, row.unit)}</td>
                                <td class="num muted-cell">{formatValue(row.previous_value, row.unit)}</td>
                                <td class="num">
                                    {#if row.evolution_pct !== null && row.evolution_pct !== undefined}
                                        <span class="evo-badge" class:good={good === true} class:bad={good === false}>
                                            {row.evolution_pct > 0 ? '+' : ''}{row.evolution_pct}%
                                        </span>
                                    {:else}
                                        <span class="muted-cell">—</span>
                                    {/if}
                                </td>
                            </tr>
                        {/each}
                    {/if}
                </tbody>
            </table>
        </div>
    </div>
</section>

<style>
    .pinned-section {
        margin-top: 28px;
    }

    .section-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        margin-bottom: 12px;
    }

    .section-header h2 {
        margin: 0;
        font-size: 16px;
        font-weight: 600;
        color: #20201d;
    }

    .outline-link {
        font-size: 12px;
        font-weight: 500;
        color: #6b655e;
        background: #ffffff;
        border: 1px solid #e5e0d8;
        border-radius: 8px;
        padding: 6px 12px;
        text-decoration: none;
        transition: color 0.15s ease, background 0.15s ease;
    }

    .outline-link:hover {
        color: #20201d;
        background: #faf8f2;
    }

    .table-card {
        background: #ffffff;
        border: 1px solid #e5e0d8;
        border-radius: 12px;
        overflow: hidden;
        box-shadow: 0 1px 2px rgba(32, 32, 29, 0.03);
    }

    .table-scroll {
        overflow-x: auto;
    }

    table {
        width: 100%;
        border-collapse: collapse;
        text-align: left;
    }

    thead tr {
        background: #faf8f2;
        border-bottom: 1px solid #e5e0d8;
    }

    th {
        padding: 12px 16px;
        font-size: 11px;
        font-weight: 600;
        text-transform: uppercase;
        letter-spacing: 0.05em;
        color: #6b655e;
        white-space: nowrap;
    }

    td {
        padding: 12px 16px;
        font-size: 13.5px;
        border-bottom: 1px solid #f0ece4;
    }

    tbody tr:last-child td {
        border-bottom: none;
    }

    tbody tr:hover {
        background: rgba(250, 248, 242, 0.6);
    }

    .num {
        text-align: right;
        font-variant-numeric: tabular-nums;
        white-space: nowrap;
    }

    .cat-cell {
        font-size: 12px;
        color: #6b655e;
    }

    .metric-cell,
    .strong-cell {
        font-weight: 500;
        color: #20201d;
    }

    .muted-cell {
        color: #6b655e;
    }

    .empty-row {
        text-align: center;
        padding: 28px 16px;
        font-size: 12.5px;
        color: #6b655e;
    }

    .evo-badge {
        display: inline-flex;
        align-items: center;
        padding: 2px 8px;
        border-radius: 6px;
        font-size: 12px;
        font-weight: 600;
    }

    .evo-badge.good {
        background: #e6f2ec;
        color: #3d7a5a;
    }

    .evo-badge.bad {
        background: #fbeae6;
        color: #b65335;
    }

    @media (max-width: 640px) {
        .pinned-section {
            margin-top: 20px;
        }

        .section-header {
            flex-wrap: wrap;
            gap: 8px;
        }

        .outline-link {
            min-height: 44px;
            display: inline-flex;
            align-items: center;
            font-size: 13px;
        }

        .table-card {
            max-width: 100%;
            box-sizing: border-box;
        }

        th,
        td,
        .cat-cell,
        .evo-badge {
            font-size: 13px;
        }

        th,
        td {
            padding: 10px 12px;
        }
    }
</style>