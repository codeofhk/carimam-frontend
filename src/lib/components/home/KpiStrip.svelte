<script>
    let { kpis = null } = $props();

    const footprintDelta = $derived(kpis?.footprint_change_pct ?? 0);
    const isFootprintDown = $derived(footprintDelta <= 0);
</script>

<section class="kpi-strip">
    <div class="kpi-card">
        <div class="kpi-label">Total Footprint</div>
        <div class="kpi-value-row">
            <span class="kpi-value">{(kpis?.total_footprint_tco2e ?? 0).toLocaleString()}</span>
            <span class="kpi-unit">tCO₂e</span>
        </div>
        <div class="kpi-meta">
            <span class="delta-badge" class:good={isFootprintDown} class:bad={!isFootprintDown}>
                {footprintDelta > 0 ? '+' : ''}{footprintDelta}%
            </span>
            <span>vs previous release</span>
        </div>
    </div>

    <div class="kpi-card">
        <div class="kpi-label">Products Measured</div>
        <div class="kpi-value-row">
            <span class="kpi-value">{kpis?.products_measured ?? 0}</span>
            <span class="kpi-unit">/ {kpis?.catalog_total ?? 0}</span>
        </div>
        <div class="kpi-meta">
            <strong>{kpis?.catalog_coverage_pct ?? 0}%</strong> of catalog covered
        </div>
    </div>

    <div class="kpi-card">
        <div class="kpi-label">Published DPPs</div>
        <div class="kpi-value-row">
            <span class="kpi-value">{kpis?.published_dpps ?? 0}</span>
            <span class="kpi-unit">Active QR</span>
        </div>
        <div class="kpi-meta">
            ESPR Readiness:
            <strong class="sage">{kpis?.espr_readiness_pct ?? 0}%</strong>
        </div>
    </div>

    <div class="kpi-card">
        <div class="kpi-label">Data Quality Score</div>
        <div class="kpi-value-row">
            <span class="kpi-value">{kpis?.primary_data_pct ?? 0}%</span>
            <span class="kpi-unit">Primary</span>
        </div>
        <div class="kpi-meta">
            Secondary / Est.: <strong>{kpis?.secondary_data_pct ?? 0}%</strong>
        </div>
    </div>
</section>

<style>
    .kpi-strip {
        display: grid;
        grid-template-columns: repeat(4, minmax(0, 1fr));
        gap: 14px;
    }

    .kpi-card {
        background: #ffffff;
        border: 1px solid #e5e0d8;
        border-radius: 12px;
        padding: 16px;
        box-shadow: 0 1px 2px rgba(32, 32, 29, 0.03);
    }

    .kpi-label {
        font-size: 11px;
        font-weight: 600;
        text-transform: uppercase;
        letter-spacing: 0.05em;
        color: #6b655e;
    }

    .kpi-value-row {
        display: flex;
        align-items: baseline;
        gap: 6px;
        margin-top: 6px;
    }

    .kpi-value {
        font-size: 24px;
        font-weight: 650;
        color: #20201d;
        font-variant-numeric: tabular-nums;
    }

    .kpi-unit {
        font-size: 12px;
        color: #6b655e;
    }

    .kpi-meta {
        display: flex;
        align-items: center;
        flex-wrap: wrap;
        gap: 6px;
        margin-top: 8px;
        font-size: 12px;
        color: #6b655e;
    }

    .kpi-meta strong {
        color: #20201d;
        font-weight: 600;
    }

    .kpi-meta strong.sage {
        color: #3d7a5a;
    }

    .delta-badge {
        display: inline-flex;
        align-items: center;
        padding: 2px 6px;
        border-radius: 5px;
        font-size: 11px;
        font-weight: 600;
        font-variant-numeric: tabular-nums;
    }

    .delta-badge.good {
        background: #e6f2ec;
        color: #3d7a5a;
    }

    .delta-badge.bad {
        background: #fbeae6;
        color: #b65335;
    }

    @media (max-width: 1100px) {
        .kpi-strip {
            grid-template-columns: repeat(2, minmax(0, 1fr));
        }
    }

    @media (max-width: 600px) {
        .kpi-strip {
            grid-template-columns: 1fr;
        }
    }

    @media (max-width: 640px) {
        .kpi-strip {
            grid-template-columns: 1fr;
            gap: 10px;
        }

        .kpi-card {
            padding: 14px;
            box-sizing: border-box;
        }

        .kpi-label,
        .kpi-unit,
        .kpi-meta,
        .delta-badge {
            font-size: 13px;
        }

        .kpi-value {
            font-size: 22px;
        }
    }
</style>