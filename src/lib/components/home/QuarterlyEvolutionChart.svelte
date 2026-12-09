<script>
    import Chart from 'chart.js/auto';

    let { data = [] } = $props();
    let canvas = $state(null);

    $effect(() => {
        if (!canvas || !data.length) return;

        const chart = new Chart(canvas, {
            type: 'line',
            data: {
                labels: data.map((d) => d.quarter_label),
                datasets: [
                    {
                        label: 'Footprint (tCO₂eq)',
                        data: data.map((d) => d.footprint_tco2e),
                        borderColor: '#4A4640',
                        backgroundColor: 'rgba(182, 83, 53, 0.08)',
                        borderWidth: 2,
                        pointRadius: 3,
                        pointHoverRadius: 5,
                        pointBackgroundColor: '#20201D',
                        pointBorderColor: '#FFFFFF',
                        pointBorderWidth: 1.5,
                        tension: 0.25,
                        fill: true
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                interaction: { mode: 'index', intersect: false },
                plugins: {
                    legend: { display: false },
                    tooltip: {
                        backgroundColor: '#20201D',
                        titleColor: '#FAF8F2',
                        bodyColor: '#FAF8F2',
                        padding: 10,
                        cornerRadius: 8,
                        callbacks: {
                            label: (ctx) => `${ctx.parsed.y.toLocaleString()} tCO₂eq`
                        }
                    }
                },
                scales: {
                    x: {
                        grid: { display: false },
                        ticks: {
                            color: '#6B655E',
                            font: { size: 11 },
                            maxRotation: 0,
                            autoSkip: true,
                            maxTicksLimit: 6
                        },
                        border: { color: '#E5E0D8' }
                    },
                    y: {
                        grid: { color: '#F0ECE4' },
                        ticks: {
                            color: '#6B655E',
                            font: { size: 11 },
                            callback: (val) => (val >= 1000 ? `${(val / 1000).toFixed(1)}k` : val)
                        },
                        border: { display: false }
                    }
                }
            }
        });

        return () => chart.destroy();
    });
</script>

<div class="view-card">
    <div class="card-head">
        <h3>Quarterly footprint evolution</h3>
        <p>↑ Footprint (tCO₂eq)</p>
    </div>

    <div class="chart-wrap">
        {#if data.length === 0}
            <div class="empty-msg">No quarterly footprint history available.</div>
        {:else}
            <canvas bind:this={canvas}></canvas>
        {/if}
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

    .chart-wrap {
        position: relative;
        height: 224px;
        width: 100%;
    }

    .empty-msg {
        height: 100%;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 12px;
        color: #6b655e;
    }
    @media (max-width: 640px) {
        .view-card {
            padding: 14px;
            max-width: 100%;
            box-sizing: border-box;
        }

        .card-head p,
        .empty-msg {
            font-size: 13px;
        }

        .chart-wrap {
            height: 190px;
        }
    }
</style>