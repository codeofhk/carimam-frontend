<script>
    const tasks = [
        { 
            id: 1, 
            text: '15 suppliers pending emission data submission', 
            type: 'warning',
            deadline: 'Due: Jun 15, 2026',
            link: '/suppliers'
        },
        { 
            id: 2, 
            text: 'ESG Report Q2 2026 deadline approaching', 
            type: 'deadline',
            deadline: 'Due: Jul 1, 2026',
            link: '/esg-reporting'
        },
        { 
            id: 3, 
            text: 'CSRD compliance gap identified in Scope 3 reporting', 
            type: 'alert',
            deadline: 'Action required',
            link: '/carbon-accounting'
        },
        { 
            id: 4, 
            text: '3 products need LCA updates', 
            type: 'info',
            deadline: 'Updated: 2 days ago',
            link: '/product-lca'
        }
    ];
</script>

<div class="card">
    <div class="card-header">
        <h3>Tasks & Alerts</h3>
        <button class="view-all">View All</button>
    </div>
    <div class="tasks-list">
        {#each tasks as task}
            <div class="task-item {task.type}">
                <div class="task-indicator"></div>
                <div class="task-content">
                    <p class="task-text">{task.text}</p>
                    <span class="task-deadline">{task.deadline}</span>
                </div>
                <svg viewBox="0 0 20 20" fill="currentColor" class="task-arrow">
                    <path fill-rule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clip-rule="evenodd"/>
                </svg>
            </div>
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
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 1.25rem 1.5rem 0;
        margin-bottom: 1rem;
    }
    .card-header h3 {
        font-size: 0.9rem;
        font-weight: 600;
        color: #374151;
        margin: 0;
    }
    .view-all {
        background: none;
        border: none;
        color: #059669;
        font-size: 0.8rem;
        font-weight: 500;
        cursor: pointer;
    }
    .tasks-list {
        padding: 0 1.5rem 1.25rem;
    }
    .task-item {
        display: flex;
        align-items: center;
        gap: 0.75rem;
        padding: 0.75rem;
        border-radius: 0.5rem;
        margin-bottom: 0.5rem;
        cursor: pointer;
        transition: background 0.2s;
    }
    .task-item:hover {
        background: #f9fafb;
    }
    .task-indicator {
        width: 4px;
        height: 100%;
        min-height: 40px;
        border-radius: 2px;
    }
    .task-item.warning .task-indicator { background: #f59e0b; }
    .task-item.deadline .task-indicator { background: #ef4444; }
    .task-item.alert .task-indicator { background: #dc2626; }
    .task-item.info .task-indicator { background: #3b82f6; }
    .task-content {
        flex: 1;
    }
    .task-text {
        margin: 0;
        font-size: 0.85rem;
        color: #374151;
        line-height: 1.4;
    }
    .task-deadline {
        font-size: 0.75rem;
        color: #9ca3af;
        margin-top: 0.25rem;
        display: block;
    }
    .task-arrow {
        width: 1rem;
        height: 1rem;
        color: #9ca3af;
        flex-shrink: 0;
    }

    @media (max-width: 640px) {
        .card-header {
            padding: 1rem 1rem 0;
            margin-bottom: 0.75rem;
        }

        .view-all {
            min-height: 44px;
            padding: 0 0.5rem;
            display: inline-flex;
            align-items: center;
            font-size: 0.8125rem;
        }

        .tasks-list {
            padding: 0 1rem 1rem;
        }

        .task-item {
            min-height: 44px;
            padding: 0.75rem 0.625rem;
            box-sizing: border-box;
        }

        .task-text {
            font-size: 0.875rem;
        }

        .task-deadline {
            font-size: 0.8125rem;
        }
    }
</style>