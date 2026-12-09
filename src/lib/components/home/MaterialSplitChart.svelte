<script>
    import Chart from 'chart.js/auto';

    let { data = [] } = $props();
    let canvas = $state(null);

    $effect(() => {
        if (!canvas || !data.length) return;

        const chart = new Chart(canvas, {
            type: 'doughnut',
            data: {
                labels: data.map((d) => d.material),
                datasets: [
                    {
                        data: data.map((d) => d.share_pct),
                        backgroundColor: data.map((d) => d.color),
                        borderColor: '#FFFFFF',
                        borderWidth: 2,
                        hoverOffset: 4
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                cutout: '58%',
                plugins: {
                    legend: { display: false },
                    tooltip: {
                        backgroundColor: '#20201D',
                        titleColor: '#FAF8F2',
                        bodyColor: '#FAF8F2',
                        padding: 10,
                        cornerRadius: 8,
                        callbacks: {
                            label: (ctx) => {
                                const item = data[ctx.dataIndex];
                                return ` ${item.material}: ${item.share_pct}% (${item.footprint_tco2e} tCO₂e)`;
                            }
                        }
                    }
                }
            }
        });

        return () => chart.destroy();
    });
</script>

<div class="view-card">
    <div class="card-head">
        <h3>Material footprint split – 2026</h3>
        <p>% share of total catalog CO₂e</p>
    </div>

    <div class="split-body">
        <div class="donut-wrap">
            {#if data.length > 0}
                <canvas bind:this={canvas}></canvas>
            {/if}
        </div>

        <ul class="legend-list">
            {#each data as item}
                <li>
                    <span class="legend-left">
                        <span class="swatch" style="background:{item.color}"></span>
                        <span class="mat-name">{item.material}</span>
                    </span>
                    <span class="mat-pct">{item.share_pct}%</span>
                </li>
            {/each}
        </ul>
    </div>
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

    .card-head {
        margin-bottom: 12px;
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

    .split-body {
        display: flex;
        align-items: center;
        gap: 18px;
        flex: 1;
    }

    .donut-wrap {
        position: relative;
        width: 180px;
        height: 180px;
        flex-shrink: 0;
    }

    .legend-list {
        list-style: none;
        margin: 0;
        padding: 0;
        flex: 1;
        min-width: 0;
        display: flex;
        flex-direction: column;
        gap: 8px;
    }

    .legend-list li {
        display: flex;
        align-items: center;
        justify-content: space-between;
        font-size: 12px;
        gap: 8px;
    }

    .legend-left {
        display: flex;
        align-items: center;
        gap: 8px;
        min-width: 0;
        color: #20201d;
    }

    .swatch {
        width: 10px;
        height: 10px;
        border-radius: 3px;
        flex-shrink: 0;
    }

    .mat-name {
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
    }

    .mat-pct {
        font-weight: 600;
        color: #6b655e;
        font-variant-numeric: tabular-nums;
    }

    @media (max-width: 560px) {
        .split-body {
            flex-direction: column;
        }
        .legend-list {
            width: 100%;
        }
    }

    @media (max-width: 640px) {
        .view-card {
            padding: 14px;
            box-sizing: border-box;
        }

        .card-head p {
            font-size: 13px;
        }

        .split-body {
            flex-direction: column;
            gap: 14px;
        }

        .donut-wrap {
            width: 160px;
            height: 160px;
            max-width: 100%;
        }

        .legend-list {
            width: 100%;
        }

        .legend-list li {
            font-size: 13px;
        }
    }
</style>