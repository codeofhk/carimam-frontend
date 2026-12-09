<script>
    let {
        title,
        open = false,
        onToggle,
        children
    } = $props();
</script>

<section class="section">
    <button
        class="heading"
        type="button"
        aria-expanded={open}
        onclick={onToggle}
    >
        <span>{title}</span>
        <span>{open ? '⌃' : '⌄'}</span>
    </button>

    {#if open}
        <div class="body">
            {@render children?.()}
        </div>
    {/if}
</section>

<style>
    .section {
        border-bottom: 1px solid #e8e8e8;
    }

    .heading {
        display: flex;
        width: 100%;
        justify-content: space-between;
        align-items: center;
        padding: 30px 14px 17px;
        border: 0;
        background: transparent;
        color: #373a3d;
        font-size: 17px;
        font-weight: 700;
        text-align: left;
        cursor: pointer;
    }

    .body {
        padding: 0 14px;
    }

    @media (max-width: 720px) {
        .heading,
        .body {
            padding-inline: 0;
        }
    }

    @media (max-width: 640px) {
        .heading {
            min-height: 44px;
            padding: 18px 0 14px;
            gap: 12px;
            font-size: 16px;
        }
    }
</style>
