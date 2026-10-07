<script>
    let { tabs, activeTab, onTabChange } = $props();
</script>

<nav class="tabs" aria-label="Digital Product Passport sections">
    {#each tabs as tab}
        <button
            class:active={activeTab === tab.id}
            type="button"
            aria-current={activeTab === tab.id ? 'page' : undefined}
            onclick={() => onTabChange(tab.id)}
        >
            {tab.label}
        </button>
    {/each}
</nav>

<style>
    .tabs {
        display: flex;
        gap: 38px;
        border-bottom: 1px solid #dedede;
    }

    button {
        position: relative;
        padding: 0 14px 14px;
        border: 0;
        background: transparent;
        color: #8a8c90;
        font-size: 16px;
        cursor: pointer;
    }

    button.active {
        color: #17191b;
        font-weight: 700;
    }

    button.active::after {
        content: "";
        position: absolute;
        right: 0;
        bottom: -1px;
        left: 0;
        height: 2px;
        background: #292c2f;
    }

    @media (max-width: 640px) {
        .tabs {
            gap: 6px;
            overflow-x: auto;
        }

        button {
            flex: 0 0 auto;
            padding-inline: 8px;
            font-size: 14px;
        }
    }
</style>
