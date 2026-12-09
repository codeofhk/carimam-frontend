<script>
    import EmissionsTrend from './Charts/EmissionsTrend.svelte';
    // import EmissionsByCategory from './Charts/EmissionsByCategory.svelte';
    // import SupplierPerformance from './Charts/SupplierPerformance.svelte';
</script>

<div class="charts-section">
    <div class="chart-card large">
        <h3>Monthly Emissions Trend</h3>
        <EmissionsTrend />
    </div>
    <!-- <div class="chart-card">
        <h3>Emissions by Category</h3>
        <EmissionsByCategory />
    </div>
    <div class="chart-card">
        <h3>Supplier Performance</h3>
        <SupplierPerformance />
    </div> -->
</div>

<style>
    .charts-section {
        display: grid;
        grid-template-columns: 2fr 1fr;
        gap: 1.25rem;
        margin-bottom: 2rem;
    }
    .chart-card {
        background: white;
        border-radius: 0.75rem;
        padding: 1.5rem;
        box-shadow: 0 1px 3px rgba(0,0,0,0.08);
    }
    .chart-card h3 {
        font-size: 0.9rem;
        font-weight: 600;
        color: #374151;
        margin: 0 0 1rem;
    }
    .chart-card.large {
        grid-row: span 2;
    }

    @media (max-width: 640px) {
        .charts-section {
            grid-template-columns: 1fr;
            gap: 1rem;
            margin-bottom: 1.25rem;
        }

        .chart-card {
            padding: 1rem;
            min-width: 0;
            max-width: 100%;
            box-sizing: border-box;
        }

        .chart-card.large {
            grid-row: auto;
        }
    }
</style>