<script>
    let {
        items = [],
        selectedId = null,
        loading = false,
        onSelect = () => {},
        onArchive = () => {}
    } = $props();

    function number(value, digits = 2) {
        if (
            value === null ||
            value === undefined ||
            Number.isNaN(Number(value))
        ) {
            return "—";
        }

        return Number(value).toLocaleString(undefined, {
            minimumFractionDigits: 0,
            maximumFractionDigits: digits
        });
    }

    function footprint(value) {
        if (value === null || value === undefined) {
            return "—";
        }

        return `${number(value, 2)} tCO₂e`;
    }
</script>

<div class="table-shell">
    <div class="table-scroll">
        <table>
            <thead>
                <tr>
                    <th class="name-cell">Name</th>
                    <th>Location</th>
                    <th class="numeric">Footprint (tCO₂eq)</th>
                    <th class="numeric">Units measured</th>
                    <th class="numeric">Electricity (kgCO₂e/kWh)</th>
                    <th class="numeric">Heat (kgCO₂e/MJ)</th>
                    <th>Status</th>
                    <th class="action-cell"></th>
                </tr>
            </thead>

            <tbody>
                {#if loading}
                    {#each Array(6) as _}
                        <tr class="skeleton-row">
                            {#each Array(8) as __}
                                <td><span class="skeleton"></span></td>
                            {/each}
                        </tr>
                    {/each}
                {:else if items.length === 0}
                    <tr>
                        <td colspan="8" class="empty">
                            No factories found.
                        </td>
                    </tr>
                {:else}
                    {#each items as factory}
                        <tr
                            class:selected={selectedId === factory.id}
                            tabindex="0"
                            onclick={() => onSelect(factory)}
                            onkeydown={(event) => {
                                if (event.key === 'Enter' || event.key === ' ') onSelect(factory);
                            }}
                        >
                            <td class="name-cell">
                                <div class="factory-name">{factory.name}</div>
                                {#if factory.code}
                                    <div class="factory-code">{factory.code}</div>
                                {/if}
                            </td>

                            <td>
                                <div class="location">
                                    <span class="country-dot">{factory.country_code || factory.country?.slice(0, 2).toUpperCase() || '—'}</span>
                                    <span>{factory.country || '—'}</span>
                                </div>
                            </td>

                            <td class="numeric strong-value">
                                {footprint(factory.footprint_tco2e)}
                            </td>

                            <td class="numeric">
                                {factory.units_measured !== null && factory.units_measured !== undefined
                                    ? number(factory.units_measured, 0)
                                    : '—'}
                            </td>

                            <td class="numeric">
                                {number(factory.electricity_factor, 3)}
                            </td>

                            <td class="numeric">
                                {number(factory.heat_factor, 3)}
                            </td>

                            <td>
                                <span class:applied={factory.energy_status === 'applied'} class:pending={factory.energy_status !== 'applied'} class="status-pill">
                                    {factory.energy_status === 'applied' ? 'Applied' : (factory.energy_status || 'No profile')}
                                </span>
                            </td>

                            <td class="action-cell">
                                <button
                                    class="row-action"
                                    title="Open factory"
                                    aria-label={`Open ${factory.name}`}
                                    onclick={(event) => {
                                        event.stopPropagation();
                                        onSelect(factory);
                                    }}
                                >
                                    ↗
                                </button>
                            </td>
                        </tr>
                    {/each}
                {/if}
            </tbody>
        </table>
    </div>
</div>

<style>
    .table-shell {
        border: 1px solid #e7e8eb;
        border-radius: 10px;
        background: #fff;
        overflow: hidden;
    }

    .table-scroll {
        overflow-x: auto;
    }

    table {
        width: 100%;
        min-width: 1050px;
        border-collapse: collapse;
        font-size: 13px;
    }

    thead {
        background: #fafafa;
    }

    th {
        color: #757a82;
        font-weight: 500;
        text-align: left;
        padding: 13px 12px;
        border-bottom: 1px solid #e9eaed;
        white-space: nowrap;
    }

    td {
        padding: 13px 12px;
        border-bottom: 1px solid #f0f1f3;
        color: #31343a;
        vertical-align: middle;
    }

    tbody tr {
        cursor: pointer;
        transition: background .15s ease;
    }

    tbody tr:hover,
    tbody tr.selected {
        background: #fafbfc;
    }

    tbody tr:last-child td {
        border-bottom: none;
    }

    .name-cell {
        min-width: 260px;
    }

    .factory-name {
        font-weight: 500;
        color: #22252a;
        line-height: 1.35;
    }

    .factory-code {
        color: #969ba3;
        font-size: 11px;
        margin-top: 3px;
    }

    .location {
        display: flex;
        align-items: center;
        gap: 8px;
        white-space: nowrap;
    }

    .country-dot {
        min-width: 28px;
        height: 20px;
        border-radius: 4px;
        border: 1px solid #e0e2e5;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        font-size: 9px;
        color: #6f737a;
        background: #f7f8fa;
    }

    .numeric {
        text-align: right;
        font-variant-numeric: tabular-nums;
        white-space: nowrap;
    }

    .strong-value {
        color: #202328;
        font-weight: 500;
    }

    .status-pill {
        display: inline-flex;
        align-items: center;
        min-height: 22px;
        padding: 0 8px;
        border-radius: 5px;
        font-size: 11px;
        font-weight: 500;
        background: #f0f1f3;
        color: #6e737b;
    }

    .status-pill.applied {
        background: #e4f6ea;
        color: #17753a;
    }

    .status-pill.pending {
        background: #fff4dc;
        color: #8a6100;
    }

    .row-action {
        width: 28px;
        height: 28px;
        border: 1px solid #e1e3e7;
        border-radius: 6px;
        background: white;
        color: #61666e;
        cursor: pointer;
    }

    .row-action:hover {
        background: #f7f8fa;
    }

    .action-cell {
        width: 44px;
        text-align: right;
    }

    .empty {
        height: 170px;
        text-align: center;
        color: #8a8f97;
    }

    .skeleton {
        display: block;
        height: 13px;
        width: 70%;
        border-radius: 4px;
        background: linear-gradient(90deg, #f2f3f5, #e8e9ec, #f2f3f5);
        background-size: 200% 100%;
        animation: pulse 1.3s infinite;
    }

    .skeleton-row td:nth-child(2) .skeleton {
        width: 50%;
    }

    .skeleton-row td:nth-child(n + 3) .skeleton {
        margin-left: auto;
        width: 55%;
    }

    @keyframes pulse {
        0% { background-position: 200% 0; }
        100% { background-position: -200% 0; }
    }

    @media (max-width: 640px) {
        .table-shell {
            max-width: 100%;
            box-sizing: border-box;
        }

        th,
        td {
            padding: 10px;
        }

        .name-cell {
            min-width: 190px;
        }

        .factory-code {
            font-size: 13px;
        }

        .country-dot {
            padding: 0 4px;
            font-size: 13px;
        }

        .status-pill {
            font-size: 13px;
        }

        .row-action {
            min-width: 44px;
            min-height: 44px;
        }
    }
</style>
