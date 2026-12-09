<script>
    import EnergyShare from "./EnergyShare.svelte";
    import EnergyBillsTable from "./EnergyBillsTable.svelte";

    let {
        factory = null,
        year = 2025,
        overview = null,
        loading = false,
        onClose = () => {},
        onYearChange = () => {},
        onAddBill = () => {},
        onVerifyBill = () => {},
        onRejectBill = () => {}
    } = $props();

    let profile = $derived(
        overview?.energy_profile || null
    );

    let sources = $derived(
        overview?.energy_sources || []
    );

    let bills = $derived(
        overview?.energy_bills || []
    );

    let processes = $derived(
        overview?.processes || []
    );

    let summary = $derived(
        overview?.summary || null
    );

    function sourceLabel(item) {
        return `${item.energy_type || "Energy"} · ${
            item.source || "Unknown source"
        }`;
    }
</script>

{#if factory}
    <div class="backdrop" role="presentation" onclick={onClose}></div>

    <aside class="drawer" aria-label={`${factory.name} details`}>
        <div class="drawer-header">
            <div>
                <div class="eyebrow">Factory</div>
                <h2>{factory.name}</h2>
                <div class="subline">
                    <span>{factory.country}</span>
                    {#if factory.city}<span>·</span><span>{factory.city}</span>{/if}
                </div>
            </div>

            <button class="icon-button" aria-label="Close" onclick={onClose}>×</button>
        </div>

        <div class="drawer-body">
            {#if loading}
                <div class="loading-panel">
                    <div class="spinner"></div>
                    Loading factory data…
                </div>
            {:else}
                <section>
                    <div class="section-heading">
                        <div>
                            <span class="section-title">Processes</span>
                            <span class="count">{processes.length}</span>
                        </div>
                    </div>

                    <div class="process-box">
                        {#if processes.length}
                            {#each processes as item}
                                <div class="process-row">
                                    <span class:primary={item.is_primary} class="process-dot"></span>
                                    <div>
                                        <div class="process-name">{item.process?.name || `Process #${item.process_id}`}</div>
                                        {#if item.process?.category}
                                            <div class="process-meta">{item.process.category}</div>
                                        {/if}
                                    </div>
                                </div>
                            {/each}
                        {:else}
                            <div class="muted">No processes linked to this factory.</div>
                        {/if}
                    </div>
                </section>

                <section>
                    <div class="section-heading">
                        <div>
                            <span class="section-title">Energy Share</span>
                        </div>
                            <select
                                aria-label="Energy year"
                                value={year}
                                onchange={(event) =>
                                    onYearChange(
                                        Number(event.currentTarget.value)
                                    )
                                }
                            >
                            {#each [2025, 2026, 2027] as option}
                                <option value={option}>{option}</option>
                            {/each}
                        </select>
                    </div>

                    <div class="factor-grid">
                        <div class="factor-card">
                            <div class="factor-label">Electricity</div>
                            <div class="factor-value">
                                {profile?.electricity_factor ?? '—'}
                                {#if profile?.electricity_factor !== null && profile?.electricity_factor !== undefined}
                                    <span>kgCO₂e/kWh</span>
                                {/if}
                            </div>
                        </div>
                        <div class="factor-card">
                            <div class="factor-label">Heat</div>
                            <div class="factor-value">
                                {profile?.heat_factor ?? '—'}
                                {#if profile?.heat_factor !== null && profile?.heat_factor !== undefined}
                                    <span>kgCO₂e/MJ</span>
                                {/if}
                            </div>
                        </div>
                    </div>

                    <EnergyShare sources={sources} />
                </section>

                <section>
                    <div class="section-heading">
                        <div>
                            <span class="section-title">Year Summary</span>
                        </div>
                        <span class="summary-status">
                            {summary?.calculation_status || profile?.status || 'No summary'}
                        </span>
                    </div>

                    <div class="summary-grid">
                        <div>
                            <div class="summary-label">Footprint</div>
                            <div class="summary-value">
                                {summary?.footprint_tco2e ?? '—'}
                                {#if summary?.footprint_tco2e !== null && summary?.footprint_tco2e !== undefined}
                                    <small>tCO₂e</small>
                                {/if}
                            </div>
                        </div>
                        <div>
                            <div class="summary-label">Units measured</div>
                            <div class="summary-value">
                                {summary?.units_measured ?? '—'}
                            </div>
                        </div>
                    </div>
                </section>

                <section>
                    <div class="section-heading">
                        <div>
                            <span class="section-title">Energy bills</span>
                            <span class="count">{bills.length}</span>
                        </div>

                        <button class="add-button" onclick={onAddBill}>
                            + Add bill
                        </button>
                    </div>

                    <EnergyBillsTable
                        bills={bills}
                        onVerify={onVerifyBill}
                        onReject={onRejectBill}
                    />
                </section>
            {/if}
        </div>
    </aside>
{/if}

<style>
    .backdrop {
        position: fixed;
        inset: 0;
        z-index: 40;
        background: rgba(19, 22, 27, .24);
    }

    .drawer {
        position: fixed;
        z-index: 41;
        top: 0;
        right: 0;
        bottom: 0;
        width: min(520px, 100vw);
        background: #fff;
        box-shadow: -16px 0 40px rgba(20, 24, 29, .13);
        display: flex;
        flex-direction: column;
    }

    .drawer-header {
        display: flex;
        justify-content: space-between;
        gap: 20px;
        padding: 24px 22px 18px;
        border-bottom: 1px solid #eceef0;
    }

    .eyebrow {
        color: #858a92;
        font-size: 11px;
        text-transform: uppercase;
        letter-spacing: .06em;
        margin-bottom: 5px;
    }

    h2 {
        margin: 0;
        font-size: 18px;
        font-weight: 600;
        color: #202328;
    }

    .subline {
        margin-top: 5px;
        color: #777c84;
        font-size: 12px;
        display: flex;
        gap: 7px;
    }

    .icon-button {
        width: 32px;
        height: 32px;
        border: 1px solid #e0e2e6;
        border-radius: 7px;
        background: #fff;
        color: #636871;
        font-size: 20px;
        cursor: pointer;
    }

    .drawer-body {
        padding: 20px 22px 28px;
        overflow-y: auto;
    }

    section {
        margin-bottom: 26px;
    }

    section:last-child {
        margin-bottom: 0;
    }

    .section-heading {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
        margin-bottom: 10px;
    }

    .section-heading > div {
        display: flex;
        align-items: center;
        gap: 7px;
    }

    .section-title {
        color: #363a40;
        font-size: 13px;
        font-weight: 600;
    }

    .count {
        min-width: 20px;
        height: 20px;
        padding: 0 6px;
        border-radius: 10px;
        display: inline-flex;
        justify-content: center;
        align-items: center;
        background: #f3f4f6;
        color: #777c84;
        font-size: 10px;
    }

    select {
        height: 30px;
        border: 1px solid #dfe2e6;
        border-radius: 6px;
        padding: 0 9px;
        background: #fff;
        color: #41454b;
        font-size: 12px;
    }

    .process-box {
        border: 1px solid #e8eaed;
        border-radius: 8px;
        overflow: hidden;
    }

    .process-row {
        display: flex;
        gap: 10px;
        padding: 11px 12px;
        border-bottom: 1px solid #f0f1f3;
    }

    .process-row:last-child {
        border-bottom: 0;
    }

    .process-dot {
        flex: 0 0 auto;
        margin-top: 4px;
        width: 7px;
        height: 7px;
        border-radius: 50%;
        background: #c8cbd0;
    }

    .process-dot.primary {
        background: #1a8a4b;
    }

    .process-name {
        color: #30343a;
        font-size: 12px;
        line-height: 1.35;
    }

    .process-meta {
        margin-top: 2px;
        color: #989da5;
        font-size: 10px;
    }

    .factor-grid {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 10px;
        margin-bottom: 14px;
    }

    .factor-card {
        border: 1px solid #e8eaed;
        border-radius: 8px;
        padding: 12px;
        background: #fbfbfc;
    }

    .factor-label {
        color: #82878f;
        font-size: 10px;
        margin-bottom: 5px;
    }

    .factor-value {
        color: #282c31;
        font-weight: 600;
        font-size: 15px;
    }

    .factor-value span {
        margin-left: 4px;
        color: #8b9098;
        font-size: 9px;
        font-weight: 400;
    }

    .summary-grid {
        display: grid;
        grid-template-columns: 1fr 1fr;
        border: 1px solid #e8eaed;
        border-radius: 8px;
        overflow: hidden;
    }

    .summary-grid > div {
        padding: 12px;
        background: #fbfbfc;
    }

    .summary-grid > div + div {
        border-left: 1px solid #e8eaed;
    }

    .summary-label {
        color: #848990;
        font-size: 10px;
        margin-bottom: 5px;
    }

    .summary-value {
        color: #2a2e33;
        font-size: 15px;
        font-weight: 600;
    }

    .summary-value small {
        color: #858b93;
        font-weight: 400;
        font-size: 10px;
    }

    .summary-status {
        font-size: 10px;
        color: #6c7179;
        background: #f2f3f5;
        border-radius: 5px;
        padding: 4px 7px;
    }

    .add-button {
        border: 1px solid #dfe2e6;
        border-radius: 6px;
        background: #fff;
        color: #34383e;
        font-size: 11px;
        padding: 6px 8px;
        cursor: pointer;
    }

    .add-button:hover {
        background: #f7f8f9;
    }

    .muted {
        color: #8a8f97;
        font-size: 12px;
        padding: 18px 12px;
    }

    .loading-panel {
        min-height: 240px;
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 10px;
        color: #777c84;
        font-size: 12px;
    }

    .spinner {
        width: 15px;
        height: 15px;
        border: 2px solid #e4e6e8;
        border-top-color: #636871;
        border-radius: 50%;
        animation: spin .8s linear infinite;
    }

    @keyframes spin {
        to { transform: rotate(360deg); }
    }

    @media (max-width: 680px) {
        .drawer-header,
        .drawer-body {
            padding-left: 16px;
            padding-right: 16px;
        }
    }

    @media (max-width: 640px) {
        .drawer {
            width: 100vw;
            max-width: 100%;
        }

        .drawer-header {
            padding: 16px;
            gap: 12px;
        }

        h2 {
            font-size: 17px;
            line-height: 1.3;
        }

        .subline {
            flex-wrap: wrap;
            font-size: 13px;
        }

        .icon-button {
            min-width: 44px;
            min-height: 44px;
            flex-shrink: 0;
        }

        .drawer-body {
            padding: 16px 16px 24px;
        }

        .section-heading {
            flex-wrap: wrap;
            gap: 8px;
        }

        .section-title {
            font-size: 14px;
        }

        .count {
            font-size: 13px;
        }

        select {
            min-height: 44px;
            font-size: 14px;
        }

        .process-name {
            font-size: 13.5px;
        }

        .process-meta {
            font-size: 13px;
        }

        .factor-grid {
            grid-template-columns: 1fr;
        }

        .factor-label,
        .summary-label {
            font-size: 13px;
        }

        .factor-value span,
        .summary-value small,
        .summary-status {
            font-size: 13px;
        }

        .summary-grid {
            grid-template-columns: 1fr;
        }

        .summary-grid > div + div {
            border-left: 0;
            border-top: 1px solid #e8eaed;
        }

        .add-button {
            min-height: 44px;
            padding: 0 12px;
            font-size: 13px;
        }

        .muted,
        .loading-panel {
            font-size: 13px;
        }
    }
</style>
