<script>
    import { goto } from '$app/navigation';

    const actions = [
        { 
            name: 'Upload Data', 
            icon: 'M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12',
            color: '#3b82f6',
            path: '/carbon-accounting/data-entry'
        },
        { 
            name: 'Generate Report', 
            icon: 'M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z',
            color: '#059669',
            path: '/reports/builder'
        },
        { 
            name: 'Create LCA', 
            icon: 'M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253',
            color: '#8b5cf6',
            path: '/product-lca'
        },
        { 
            name: 'Generate DPP', 
            icon: 'M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zm0 0h12a2 2 0 002-2v-4a2 2 0 00-2-2h-2.343M11 7.343l1.657-1.657a2 2 0 012.828 0l2.829 2.829a2 2 0 010 2.828l-8.486 8.485M7 17h.01',
            color: '#f59e0b',
            path: '/dpp/builder'
        }
    ];
</script>

<div class="card">
    <div class="card-header">
        <h3>Quick Actions</h3>
    </div>
    <div class="actions-grid">
        {#each actions as action}
            <button 
                class="action-item"
                on:click={() => goto(action.path)}
            >
                <div class="action-icon" style="background: {action.color}15; color: {action.color}">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d={action.icon} stroke-linecap="round" stroke-linejoin="round"/>
                    </svg>
                </div>
                <span>{action.name}</span>
            </button>
        {/each}
    </div>
</div>

<style>
    .card {
        background: white;
        border-radius: 0.75rem;
        box-shadow: 0 1px 3px rgba(0,0,0,0.08);
    }
    .card-header {
        padding: 1.25rem 1.5rem 0;
        margin-bottom: 1rem;
    }
    .card-header h3 {
        font-size: 0.9rem;
        font-weight: 600;
        color: #374151;
        margin: 0;
    }
    .actions-grid {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 0.75rem;
        padding: 0 1.5rem 1.5rem;
    }
    .action-item {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 0.5rem;
        padding: 1rem;
        border: 1px solid #e5e7eb;
        border-radius: 0.5rem;
        background: white;
        cursor: pointer;
        transition: all 0.2s;
    }
    .action-item:hover {
        border-color: #059669;
        box-shadow: 0 2px 8px rgba(0,0,0,0.08);
    }
    .action-icon {
        width: 2.5rem;
        height: 2.5rem;
        border-radius: 0.5rem;
        display: flex;
        align-items: center;
        justify-content: center;
    }
    .action-icon svg {
        width: 1.25rem;
        height: 1.25rem;
    }
    .action-item span {
        font-size: 0.8rem;
        font-weight: 500;
        color: #374151;
    }

    @media (max-width: 640px) {
        .card-header {
            padding: 1rem 1rem 0;
            margin-bottom: 0.75rem;
        }

        .actions-grid {
            padding: 0 1rem 1rem;
            gap: 0.625rem;
        }

        .action-item {
            min-height: 44px;
            padding: 0.875rem 0.625rem;
            text-align: center;
        }

        .action-item span {
            font-size: 0.8125rem;
        }
    }

    @media (max-width: 400px) {
        .actions-grid {
            grid-template-columns: 1fr;
        }
    }
</style>