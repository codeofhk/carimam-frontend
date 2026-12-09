<script>
    let { alerts = [] } = $props();
</script>

<div class="view-card">
    <div class="card-head-row">
        <div>
            <h3>DPP & Supply Chain Action Center</h3>
            <p>Urgent compliance & verification items</p>
        </div>
        <span class="open-pill">{alerts.length} open</span>
    </div>

    {#if alerts.length === 0}
        <div class="all-clear">All compliance checks and energy bills are up to date.</div>
    {:else}
        <div class="alerts-list">
            {#each alerts as item}
                <a href={item.link} class="alert-row">
                    <div class="alert-main">
                        <span class="cat-badge {item.severity}">{item.category}</span>
                        <p class="alert-title">{item.title}</p>
                        <p class="alert-meta">{item.meta}</p>
                    </div>
                    <span class="arrow">→</span>
                </a>
            {/each}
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
    }

    .card-head-row {
        display: flex;
        align-items: flex-start;
        justify-content: space-between;
        gap: 12px;
        margin-bottom: 12px;
    }

    .card-head-row h3 {
        margin: 0;
        font-size: 14px;
        font-weight: 600;
        color: #20201d;
    }

    .card-head-row p {
        margin: 3px 0 0;
        font-size: 12px;
        color: #6b655e;
    }

    .open-pill {
        font-size: 11px;
        font-weight: 600;
        padding: 3px 8px;
        border-radius: 9999px;
        background: #faf8f2;
        border: 1px solid #e5e0d8;
        color: #6b655e;
        white-space: nowrap;
    }

    .all-clear {
        flex: 1;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 12px;
        color: #3d7a5a;
        padding: 24px 0;
    }

    .alerts-list {
        display: flex;
        flex-direction: column;
    }

    .alert-row {
        display: flex;
        align-items: flex-start;
        justify-content: space-between;
        gap: 12px;
        padding: 10px 0;
        border-bottom: 1px solid #f0ece4;
        text-decoration: none;
    }

    .alert-row:last-child {
        border-bottom: none;
        padding-bottom: 0;
    }

    .alert-main {
        min-width: 0;
    }

    .cat-badge {
        display: inline-block;
        font-size: 10px;
        font-weight: 700;
        text-transform: uppercase;
        letter-spacing: 0.04em;
        padding: 2px 6px;
        border-radius: 4px;
        border: 1px solid #e5e0d8;
        background: #faf8f2;
        color: #6b655e;
        margin-bottom: 4px;
    }

    .cat-badge.high {
        background: #fbeae6;
        color: #b65335;
        border-color: #f2cfc6;
    }

    .cat-badge.medium {
        background: #fdf4e3;
        color: #9a6b16;
        border-color: #f0dcba;
    }

    .alert-title {
        margin: 0;
        font-size: 12.5px;
        font-weight: 600;
        color: #20201d;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
    }

    .alert-row:hover .alert-title,
    .alert-row:hover .arrow {
        color: #b65335;
    }

    .alert-meta {
        margin: 2px 0 0;
        font-size: 11px;
        color: #6b655e;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
    }

    .arrow {
        color: #8a847a;
        font-size: 13px;
        margin-top: 6px;
        flex-shrink: 0;
    }

    @media (max-width: 640px) {
        .view-card {
            padding: 14px;
            box-sizing: border-box;
        }

        .card-head-row p,
        .open-pill,
        .all-clear {
            font-size: 13px;
        }

        .alert-row {
            min-height: 44px;
            align-items: center;
        }

        .cat-badge {
            font-size: 13px;
        }

        .alert-title {
            font-size: 13.5px;
            white-space: normal;
        }

        .alert-meta {
            font-size: 13px;
            white-space: normal;
        }
    }
</style>