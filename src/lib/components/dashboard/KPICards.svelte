<script>
    let { kpis = [] } = $props();

    const defaultKpis = [
        { 
            title: 'Total Emissions', 
            value: '24,532', 
            unit: 'tCO₂e', 
            change: -8.2, 
            icon: 'M13 10V3L4 14h7v7l9-11h-7z',
            color: '#059669'
        },
        { 
            title: 'Scope 1', 
            value: '5,128', 
            unit: 'tCO₂e', 
            change: -3.5, 
            icon: 'M17.657 18.657A8 8 0 016.343 7.343S7 9 9 10c0-2 .5-5 2.986-7C14 5 16.09 5.777 17.656 7.343A7.975 7.975 0 0120 13a7.975 7.975 0 01-2.343 5.657z',
            color: '#3b82f6'
        },
        { 
            title: 'Scope 2', 
            value: '8,945', 
            unit: 'tCO₂e', 
            change: -12.1, 
            icon: 'M13 10V3L4 14h7v7l9-11h-7z',
            color: '#f59e0b'
        },
        { 
            title: 'Scope 3', 
            value: '10,459', 
            unit: 'tCO₂e', 
            change: -5.8, 
            icon: 'M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 01.553-.894L9 2m0 18l5.447-2.724A1 1 0 0015 16.382V5.618a1 1 0 00-.553-.894L9 2m0 18V2',
            color: '#8b5cf6'
        },
        { 
            title: 'Water Usage', 
            value: '892', 
            unit: 'Million L', 
            change: -2.3, 
            icon: 'M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4',
            color: '#06b6d4'
        },
        { 
            title: 'ESG Score', 
            value: '78', 
            unit: '/100', 
            change: 5.2, 
            icon: 'M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z',
            color: '#10b981'
        }
    ];

    let displayKpis = $derived(kpis.length > 0 ? kpis : defaultKpis);
</script>

<div class="kpi-grid">
    {#each displayKpis as kpi}
        <div class="kpi-card">
            <div class="kpi-header">
                <span class="kpi-title">{kpi.title}</span>
                <div class="kpi-icon" style="background: {kpi.color}20; color: {kpi.color}">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d={kpi.icon} stroke-linecap="round" stroke-linejoin="round"/>
                    </svg>
                </div>
            </div>
            <div class="kpi-value">
                {kpi.value}
                <span class="kpi-unit">{kpi.unit}</span>
            </div>
            <div class="kpi-change" class:positive={kpi.change > 0} class:negative={kpi.change < 0}>
                <svg viewBox="0 0 20 20" fill="currentColor" class="change-icon">
                    {#if kpi.change >= 0}
                        <path fill-rule="evenodd" d="M5.293 9.707a1 1 0 010-1.414l4-4a1 1 0 011.414 0l4 4a1 1 0 01-1.414 1.414L11 7.414V15a1 1 0 11-2 0V7.414L6.707 9.707a1 1 0 01-1.414 0z" clip-rule="evenodd"/>
                    {:else}
                        <path fill-rule="evenodd" d="M14.707 10.293a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 111.414-1.414L9 12.586V5a1 1 0 012 0v7.586l2.293-2.293a1 1 0 011.414 0z" clip-rule="evenodd"/>
                    {/if}
                </svg>
                {Math.abs(kpi.change)}%
                <span class="period">vs last month</span>
            </div>
        </div>
    {/each}
</div>

<style>
    .kpi-grid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
        gap: 1.25rem;
        margin-bottom: 2rem;
    }
    .kpi-card {
        background: white;
        border-radius: 0.75rem;
        padding: 1.5rem;
        box-shadow: 0 1px 3px rgba(0,0,0,0.08);
        transition: box-shadow 0.2s;
    }
    .kpi-card:hover {
        box-shadow: 0 4px 12px rgba(0,0,0,0.12);
    }
    .kpi-header {
        display: flex;
        justify-content: space-between;
        align-items: flex-start;
        margin-bottom: 1rem;
    }
    .kpi-title {
        font-size: 0.8rem;
        font-weight: 600;
        color: #6b7280;
        text-transform: uppercase;
        letter-spacing: 0.05em;
    }
    .kpi-icon {
        width: 2.5rem;
        height: 2.5rem;
        border-radius: 0.5rem;
        display: flex;
        align-items: center;
        justify-content: center;
    }
    .kpi-icon svg {
        width: 1.25rem;
        height: 1.25rem;
    }
    .kpi-value {
        font-size: 2rem;
        font-weight: 700;
        color: #111827;
        margin-bottom: 0.5rem;
    }
    .kpi-unit {
        font-size: 0.875rem;
        font-weight: 500;
        color: #9ca3af;
        margin-left: 0.25rem;
    }
    .kpi-change {
        display: flex;
        align-items: center;
        gap: 0.25rem;
        font-size: 0.8rem;
        font-weight: 600;
    }
    .positive { color: #059669; }
    .negative { color: #ef4444; }
    .change-icon {
        width: 1rem;
        height: 1rem;
    }
    .period {
        color: #9ca3af;
        font-weight: 400;
        margin-left: 0.25rem;
    }

    @media (max-width: 640px) {
        .kpi-grid {
            grid-template-columns: 1fr;
            gap: 0.875rem;
            margin-bottom: 1.25rem;
        }

        .kpi-card {
            padding: 1.125rem;
            box-sizing: border-box;
        }

        .kpi-title {
            font-size: 0.8125rem;
        }

        .kpi-value {
            font-size: 1.625rem;
        }

        .kpi-change {
            font-size: 0.8125rem;
        }
    }
</style>