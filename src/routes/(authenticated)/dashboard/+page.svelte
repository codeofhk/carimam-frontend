<script>
    import { onMount } from 'svelte';
    import { goto } from '$app/navigation';
    import { user } from '$lib/stores/auth.js';
    import { api } from '$lib/api.js';
    import { resolve, asset } from '$app/paths';

    import CopilotBar from '$lib/components/home/CopilotBar.svelte';
    import KpiStrip from '$lib/components/home/KpiStrip.svelte';
    import QuarterlyEvolutionChart from '$lib/components/home/QuarterlyEvolutionChart.svelte';
    import MaterialSplitChart from '$lib/components/home/MaterialSplitChart.svelte';
    import CertificationKpiCard from '$lib/components/home/CertificationKpiCard.svelte';
    import ActionAlertsCard from '$lib/components/home/ActionAlertsCard.svelte';
    import PinnedMetricsTable from '$lib/components/home/PinnedMetricsTable.svelte';
    import ContextRail from '$lib/components/home/ContextRail.svelte';

    let homeData = $state(null);
    let loading = $state(true);
    let error = $state('');

    const greeting = $derived.by(() => {
        const hour = new Date().getHours();
        const salutation =
            hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
        const firstName = $user?.first_name
            ? $user.first_name.charAt(0).toUpperCase() + $user.first_name.slice(1).toLowerCase()
            : 'there';
        return `${salutation}, ${firstName}`;
    });

    async function loadHome() {
        loading = true;
        error = '';
        try {
            homeData = await api.getHomeData();
        } catch (err) {
            error = err?.message || 'Unable to load your workspace overview.';
        } finally {
            loading = false;
        }
    }

    function exportSummary() {
        if (!homeData) return;
        const blob = new Blob([JSON.stringify(homeData, null, 2)], {
            type: 'application/json'
        });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `carimam-summary-${homeData.workspace?.active_release_version || 'v48'}.json`;
        a.click();
        URL.revokeObjectURL(url);
    }

    onMount(() => {
        loadHome();
    });
</script>

<div class="home-canvas">
    <div class="home-shell">
        <header class="greeting-header">
            <h1>{greeting}</h1>

            <div class="header-actions">
                <button
                    type="button"
                    class="btn-secondary"
                    onclick={exportSummary}
                    disabled={loading || !homeData}
                >
                    Export Summary
                </button>
                <button type="button" class="btn-primary" onclick={() => goto(resolve('/product'))}>
                    + New LCA
                </button>
            </div>
        </header>

        {#if error}
            <div class="error-card">
                <p>{error}</p>
                <button type="button" class="btn-dark" onclick={loadHome}>Retry</button>
            </div>
        {:else if loading}
            <div class="workspace-grid">
                <div class="main-col">
                    <div class="skeleton h-28"></div>
                    <div class="skeleton-kpi-grid">
                        <div class="skeleton h-28"></div>
                        <div class="skeleton h-28"></div>
                        <div class="skeleton h-28"></div>
                        <div class="skeleton h-28"></div>
                    </div>
                    <div class="views-grid">
                        <div class="skeleton h-64"></div>
                        <div class="skeleton h-64"></div>
                        <div class="skeleton h-64"></div>
                        <div class="skeleton h-64"></div>
                    </div>
                </div>
                <div class="rail-skeleton">
                    <div class="skeleton h-36"></div>
                    <div class="skeleton h-32"></div>
                    <div class="skeleton h-40"></div>
                </div>
            </div>
        {:else if homeData}
            <div class="workspace-grid">
                <div class="main-col">
                    <CopilotBar />

                    <KpiStrip kpis={homeData.kpis} />

                    <section class="views-section">
                        <div class="views-header">
                            <h2>Views</h2>
                            <a href={resolve("/views")} class="manage-btn">Manage views</a>
                        </div>

                        <div class="views-grid">
                            <QuarterlyEvolutionChart data={homeData.quarterlyEvolution} />
                            <MaterialSplitChart data={homeData.materialSplit} />
                            <CertificationKpiCard data={homeData.certificationKpi} />
                            <ActionAlertsCard alerts={homeData.actionAlerts} />
                        </div>
                    </section>

                    <PinnedMetricsTable
                        metrics={homeData.pinnedMetrics}
                        currentVersion={homeData.workspace?.active_release_version}
                        previousVersion={homeData.workspace?.previous_release_version}
                    />
                </div>

                <ContextRail
                    workspace={homeData.workspace}
                    projects={homeData.projects}
                    contacts={homeData.contacts}
                    dataQuality={homeData.dataQuality}
                />
            </div>
        {/if}
    </div>
</div>

<style>
    .home-canvas {
        margin: -3.5rem;
        min-height: 100vh;
        background: #f6f4ef;
        padding: 32px 40px 48px;
        box-sizing: border-box;
        font-family: 'Inter', system-ui, -apple-system, sans-serif;
    }

    .home-shell {
        max-width: 1440px;
        margin: 0 auto;
    }

    .greeting-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 16px;
        margin-bottom: 24px;
    }

    .greeting-header h1 {
        margin: 0;
        font-size: 24px;
        font-weight: 650;
        letter-spacing: -0.02em;
        color: #20201d;
    }

    .header-actions {
        display: flex;
        align-items: center;
        gap: 10px;
    }

    .btn-secondary,
    .btn-primary,
    .btn-dark {
        padding: 8px 14px;
        border-radius: 8px;
        font-size: 12.5px;
        font-weight: 500;
        cursor: pointer;
        transition: background 0.15s ease;
    }

    .btn-secondary {
        background: #ffffff;
        color: #20201d;
        border: 1px solid #e5e0d8;
    }

    .btn-secondary:hover:not(:disabled) {
        background: #faf8f2;
    }

    .btn-secondary:disabled {
        opacity: 0.5;
        cursor: not-allowed;
    }

    .btn-primary {
        background: #b65335;
        color: #faf8f2;
        border: 1px solid #b65335;
    }

    .btn-primary:hover {
        background: #8f3f2b;
    }

    .btn-dark {
        background: #20201d;
        color: #faf8f2;
        border: none;
    }

    .workspace-grid {
        display: grid;
        grid-template-columns: minmax(0, 1fr) minmax(280px, 26%);
        gap: 24px;
        align-items: start;
    }

    .main-col {
        min-width: 0;
        display: flex;
        flex-direction: column;
        gap: 24px;
    }

    .views-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        margin-bottom: 12px;
    }

    .views-header h2 {
        margin: 0;
        font-size: 16px;
        font-weight: 600;
        color: #20201d;
    }

    .manage-btn {
        font-size: 12px;
        font-weight: 500;
        color: #6b655e;
        background: #ffffff;
        border: 1px solid #e5e0d8;
        border-radius: 8px;
        padding: 6px 12px;
        text-decoration: none;
    }

    .manage-btn:hover {
        color: #20201d;
        background: #faf8f2;
    }

    .views-grid {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 16px;
    }

    .error-card {
        background: #ffffff;
        border: 1px solid #e8c5bd;
        border-radius: 12px;
        padding: 28px;
        text-align: center;
        max-width: 460px;
        margin: 48px auto;
    }

    .error-card p {
        margin: 0 0 16px;
        font-size: 14px;
        color: #8f3f2b;
    }

    /* Skeletons */
    .skeleton-kpi-grid {
        display: grid;
        grid-template-columns: repeat(4, minmax(0, 1fr));
        gap: 14px;
    }

    .rail-skeleton {
        display: flex;
        flex-direction: column;
        gap: 16px;
    }

    .skeleton {
        background: rgba(255, 255, 255, 0.75);
        border: 1px solid #e5e0d8;
        border-radius: 12px;
        animation: pulse 1.4s ease-in-out infinite;
    }

    .h-28 { height: 112px; }
    .h-32 { height: 128px; }
    .h-36 { height: 144px; }
    .h-40 { height: 160px; }
    .h-64 { height: 256px; }

    @keyframes pulse {
        0%, 100% { opacity: 0.6; }
        50% { opacity: 1; }
    }

    @media (max-width: 1024px) {
        .workspace-grid {
            grid-template-columns: 1fr;
        }
    }

    @media (max-width: 768px) {
        .home-canvas {
            padding: 20px;
        }
        .greeting-header {
            flex-direction: column;
            align-items: flex-start;
        }
        .views-grid {
            grid-template-columns: 1fr;
        }
    }
</style>