<script>
    import { onDestroy, onMount } from 'svelte';
    import { goto } from '$app/navigation';
    import Sidebar from '$lib/components/dashboard/Sidebar.svelte';
    import { isAuthenticated } from '$lib/stores/auth.js';
    import { clickOutside } from '$lib/actions/clickOutside';
    import { resolve } from '$app/paths';
    // Svelte 5 destructuring layout prop snippet injection
    let { children } = $props();
    let isSearchOpen = $state(false);
    let searchInputRef = $state(null);
    let globalQuery = $state('');
    function toggleSearch() {
        isSearchOpen = !isSearchOpen;
        if (isSearchOpen) {
            globalQuery = '';
            // Focus input element after modal renders
            setTimeout(() => searchInputRef?.focus(), 50);
        }
    }
    // Capture system hotkeys (⌘K or Ctrl+K) just like Apple Spotlight Search
    function handleKeyDown(e) {
        if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
            e.preventDefault();
            toggleSearch();
        }
        if (e.key === 'Escape' && isSearchOpen) {
            isSearchOpen = false;
        }
    }
    // Route Shield Guard Protection Layer
    onMount(() => {
        if (!localStorage.getItem('access_token')) {
            isAuthenticated.set(false);
            goto(resolve('/'));
        } else {
            isAuthenticated.set(true);
        }
        window.addEventListener('keydown', handleKeyDown);
    });
</script>
{#if $isAuthenticated}
    <div class="app-shell">
        <!-- Fixed left navigation -->
        <Sidebar onSearchTrigger={toggleSearch} />
        <!-- Everything to the right of the sidebar -->
        <div class="workspace">
            <main class="workspace-canvas">
                {@render children()}
            </main>
        </div>
        {#if isSearchOpen}
            <div class="spotlight-overlay">
                <div
                    class="spotlight-window"
                    use:clickOutside
                    onoutclick={() => isSearchOpen = false}
                >
                    <div class="spotlight-input-row">
                        <svg
                            class="spotlight-lens"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            stroke-width="2.5"
                        >
                            <path
                                stroke-linecap="round"
                                stroke-linejoin="round"
                                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                            />
                        </svg>
                        <input
                            bind:this={searchInputRef}
                            bind:value={globalQuery}
                            type="text"
                            placeholder="Search passports, batches, SKUs, or actions..."
                        />
                        <kbd class="esc-badge">ESC</kbd>
                    </div>
                    <div class="spotlight-results">
                        <div class="section-tag">Recent Passports</div>
                        <div class="result-row active">
                            <span class="result-text">
                                Circular Eco Parka Jacket
                            </span>
                            <span class="result-sub">
                                SKU-ECO-PARKA-M01
                            </span>
                        </div>
                        <div class="result-row">
                            <span class="result-text">
                                EU DPP Pilot Circular Sofa Bed
                            </span>
                            <span class="result-sub">
                                DPP-FURN-10C
                            </span>
                        </div>
                    </div>
                </div>
            </div>
        {/if}
    </div>
{/if}
<style>
    :global(*) {
        box-sizing: border-box;
    }
    :global(html),
    :global(body) {
        margin: 0;
        padding: 0;
        min-height: 100%;
    }
    :global(body) {
        font-family: 'Inter', sans-serif;
        background: #F3F0E8;
    }
    .app-shell {
        width: 100%;
        min-height: 100vh;
        background: #F3F0E8;
    }
    .workspace {
        margin-left: 16rem;
        width: calc(100% - 16rem);
        min-height: 100vh;
        overflow-x: hidden;
    }
    .workspace-canvas {
        width: 100%;
        min-height: 100vh;
        padding: 3rem;
        background: #F3F0E8;
        overflow-x: hidden;
        overflow-y: auto;
    }
    .spotlight-overlay {
        position: fixed;
        inset: 0;
        z-index: 1000;
        display: flex;
        justify-content: center;
        align-items: flex-start;
        padding-top: 15vh;
        background: rgba(15, 23, 42, 0.15);
        backdrop-filter: blur(8px);
    }
    .spotlight-window {
        width: min(640px, calc(100vw - 2rem));
        background: #ffffff;
        border: 1px solid #e2e8f0;
        border-radius: 1.25rem;
        overflow: hidden;
        box-shadow:
            0 25px 50px -12px rgba(0, 0, 0, 0.25),
            0 0 0 1px rgba(0, 0, 0, 0.05);
    }
    .spotlight-input-row {
        display: flex;
        align-items: center;
        gap: 1rem;
        padding: 1.25rem 1.5rem;
        border-bottom: 1px solid #f1f5f9;
    }
    .spotlight-lens {
        flex: 0 0 auto;
        width: 1.5rem;
        height: 1.5rem;
        color: #94a3b8;
    }
    .spotlight-input-row input {
        flex: 1;
        min-width: 0;
        border: none;
        outline: none;
        font-size: 1.2rem;
        color: #0f172a;
        background: transparent;
    }
    .esc-badge {
        flex: 0 0 auto;
        padding: 0.2rem 0.4rem;
        font-size: 0.7rem;
        font-weight: 700;
        color: #64748b;
        background: #f1f5f9;
        border: 1px solid #cbd5e1;
        border-radius: 0.375rem;
    }
    .spotlight-results {
        padding: 1rem;
        max-height: 320px;
        overflow-y: auto;
    }
    .section-tag {
        margin-bottom: 0.5rem;
        padding-left: 0.5rem;
        font-size: 0.75rem;
        font-weight: 700;
        letter-spacing: 0.05em;
        text-transform: uppercase;
        color: #94a3b8;
    }
    .result-row {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 1rem;
        padding: 0.75rem;
        border-radius: 0.75rem;
        cursor: pointer;
        transition: background 0.15s ease, color 0.15s ease;
    }
    .result-row:hover,
    .result-row.active {
        color: #ffffff;
        background: #059669;
    }
    .result-text {
        font-size: 0.95rem;
        font-weight: 500;
    }
    .result-sub {
        flex-shrink: 0;
        font-size: 0.8rem;
        color: #94a3b8;
    }
    .result-row:hover .result-sub,
    .result-row.active .result-sub {
        color: #e6f4ea;
    }
    @media (max-width: 900px) {
        .workspace {
            margin-left: 0;
            width: 100%;
        }
        .workspace-canvas {
            padding: 1.5rem;
        }
    }
</style>
