<script>
    import { resolve } from "$app/paths";
    let { data = null } = $props();
</script>

<div class="view-card">
    <div class="card-head">
        <h3>Certification & Compliance KPI</h3>
        <p>GOTS, GRS & OEKO-TEX material coverage</p>
    </div>

    {#if !data?.has_data}
        <div class="empty-state">
            <div class="empty-icon">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M12 3l8 4.5-8 4.5-8-4.5L12 3zm0 9l8 4.5-8 4.5-8-4.5" />
                </svg>
            </div>
            <p class="empty-title">No data</p>
            <p class="empty-sub">Link material scope certificates to track compliance coverage.</p>
            <a href={resolve("/corporate/certificates")} class="cta-btn">Add certificates</a>
        </div>
    {:else}
        <div class="cert-body">
            <div class="cert-top">
                <span class="cert-pct">{data.certified_coverage_pct}%</span>
                <span class="cert-count">
                    {data.certified_materials} of {data.total_materials} materials certified
                </span>
            </div>

            <div class="bars">
                {#each data.standards as std}
                    <div class="bar-item">
                        <div class="bar-label">
                            <span>{std.name}</span>
                            <span>{std.pct}%</span>
                        </div>
                        <div class="bar-track">
                            <div class="bar-fill" style="width: {std.pct}%"></div>
                        </div>
                    </div>
                {/each}
            </div>
        </div>
    {/if}
</div>

<style>
    .view-card {
        background: #ffffff;
        border: 1px solid #e5e0d8;
        border-radius: 12px;
        padding: 20px;
        box-shadow: 0 1px 2px rgba(32, 32, 29, 0.03);
        display: flex;
        flex-direction: column;
        justify-content: space-between;
        min-height: 240px;
    }

    .card-head h3 {
        margin: 0;
        font-size: 14px;
        font-weight: 600;
        color: #20201d;
    }

    .card-head p {
        margin: 3px 0 0;
        font-size: 12px;
        color: #6b655e;
    }

    .empty-state {
        flex: 1;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        text-align: center;
        padding: 20px 0;
    }

    .empty-icon {
        width: 40px;
        height: 40px;
        border-radius: 8px;
        background: #faf8f2;
        border: 1px solid #e5e0d8;
        color: #6b655e;
        display: flex;
        align-items: center;
        justify-content: center;
        margin-bottom: 10px;
    }

    .empty-icon svg {
        width: 20px;
        height: 20px;
    }

    .empty-title {
        margin: 0;
        font-size: 14px;
        font-weight: 600;
        color: #20201d;
    }

    .empty-sub {
        margin: 4px 0 0;
        font-size: 12px;
        color: #6b655e;
        max-width: 220px;
    }

    .cta-btn {
        margin-top: 14px;
        display: inline-flex;
        align-items: center;
        padding: 7px 12px;
        border-radius: 8px;
        font-size: 12px;
        font-weight: 500;
        color: #20201d;
        background: #faf8f2;
        border: 1px solid #e5e0d8;
        text-decoration: none;
        transition: background 0.15s ease;
    }

    .cta-btn:hover {
        background: #efeae0;
    }

    .cert-body {
        margin-top: 16px;
        display: flex;
        flex-direction: column;
        gap: 16px;
    }

    .cert-top {
        display: flex;
        align-items: baseline;
        justify-content: space-between;
    }

    .cert-pct {
        font-size: 28px;
        font-weight: 650;
        color: #20201d;
        font-variant-numeric: tabular-nums;
    }

    .cert-count {
        font-size: 12px;
        color: #6b655e;
    }

    .bars {
        display: flex;
        flex-direction: column;
        gap: 10px;
    }

    .bar-label {
        display: flex;
        justify-content: space-between;
        font-size: 12px;
        margin-bottom: 4px;
        color: #20201d;
    }

    .bar-track {
        height: 6px;
        border-radius: 9999px;
        background: #f1ece2;
        overflow: hidden;
    }

    .bar-fill {
        height: 100%;
        border-radius: 9999px;
        background: #3d7a5a;
    }

    @media (max-width: 640px) {
        .view-card {
            padding: 14px;
            min-height: auto;
            box-sizing: border-box;
        }

        .card-head p,
        .empty-sub,
        .cert-count,
        .bar-label {
            font-size: 13px;
        }

        .cta-btn {
            width: 100%;
            min-height: 44px;
            justify-content: center;
            box-sizing: border-box;
            font-size: 13.5px;
        }

        .cert-top {
            flex-wrap: wrap;
            gap: 4px 10px;
        }

        .cert-pct {
            font-size: 24px;
        }
    }
</style>