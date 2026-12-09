<script>
    let { indicators, selectedId = $bindable() } = $props();

    let open = $state(false);

    function select(id) {
        selectedId = id;
        open = false;
    }
</script>

<div class="select-wrap">
    <button
        class="select-button"
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        onclick={() => open = !open}
    >
        <span>
            {indicators.find((item) => item.id === selectedId)?.label ?? 'Select indicator'}
        </span>
        <span>⌄</span>
    </button>

    {#if open}
        <div class="options" role="listbox">
            {#each indicators as indicator}
                <button
                    class:selected={indicator.id === selectedId}
                    type="button"
                    role="option"
                    aria-selected={indicator.id === selectedId}
                    onclick={() => select(indicator.id)}
                >
                    {indicator.label}
                </button>
            {/each}
        </div>
    {/if}
</div>

<style>
    .select-wrap {
        position: relative;
        width: 270px;
    }

    .select-button {
        display: flex;
        width: 100%;
        justify-content: space-between;
        align-items: center;
        padding: 8px 11px;
        border: 1px solid #ddd;
        border-radius: 7px;
        background: #fff;
        color: #5b5f63;
        font-size: 15px;
        cursor: pointer;
    }

    .options {
        position: absolute;
        z-index: 20;
        top: calc(100% + 6px);
        right: 0;
        left: 0;
        max-height: 280px;
        overflow: auto;
        border: 1px solid #ddd;
        border-radius: 8px;
        background: #fff;
        box-shadow: 0 10px 28px rgba(0,0,0,.10);
    }

    .options button {
        display: block;
        width: 100%;
        padding: 12px 14px;
        border: 0;
        background: #fff;
        color: #27292b;
        text-align: left;
        cursor: pointer;
    }

    .options button:hover,
    .options button.selected {
        background: #f7f7f7;
    }

    @media (max-width: 640px) {
        .select-wrap {
            width: 100%;
        }

        .select-button {
            min-height: 44px;
            font-size: 14px;
        }

        .options button {
            min-height: 44px;
            font-size: 14px;
        }
    }
</style>
