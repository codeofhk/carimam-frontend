<script>
    import TasksWidget from './TasksWidget.svelte';
    import QuickActions from './QuickActions.svelte';
</script>

<div class="bottom-grid">
    <TasksWidget />
    <QuickActions />
</div>

<style>
    .bottom-grid {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 1.25rem;
    }

    @media (max-width: 640px) {
        .bottom-grid {
            grid-template-columns: 1fr;
            gap: 1rem;
        }
    }
</style>