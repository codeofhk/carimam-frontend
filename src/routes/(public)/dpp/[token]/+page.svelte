<script>
    import PublicDppHeader from '$lib/components/public-dpp/PublicDppHeader.svelte';
    import PublicDppHero from '$lib/components/public-dpp/PublicDppHero.svelte';
    import PublicDppTabs from '$lib/components/public-dpp/PublicDppTabs.svelte';
    import ProductDetailsTab from '$lib/components/public-dpp/ProductDetails/ProductDetailsTab.svelte';
    import CareInstructionsTab from '$lib/components/public-dpp/CareInstructions/CareInstructionsTab.svelte';
    import AboutBrandTab from '$lib/components/public-dpp/AboutBrand/AboutBrandTab.svelte';
    import PublicDppFooter from '$lib/components/public-dpp/PublicDppFooter.svelte';

    import { publicDppProduct } from '$lib/data/public-dpp/dummy-product.js';

    let { data } = $props()

    let activeTab = $state('product');

    const tabs = [
        { id: 'product', label: 'Product details' },
        { id: 'care', label: 'Care instructions' },
        { id: 'brand', label: 'About the brand' }
    ];

    const product = $derived(data);
</script>

<svelte:head>
    <title>{publicDppProduct.name} — Digital Product Passport</title>
    <meta
        name="description"
        content={`Public Digital Product Passport for ${publicDppProduct.name}`}
    />
</svelte:head>

<div class="public-dpp-page">
    <PublicDppHeader />

    <main class="public-dpp-container">
        <PublicDppHero product={product} />

        <PublicDppTabs
            {tabs}
            activeTab={activeTab}
            onTabChange={(tab) => activeTab = tab}
        />

        {#if activeTab === 'product'}
            <ProductDetailsTab product={product} />
        {:else if activeTab === 'care'}
            <CareInstructionsTab product={publicDppProduct} />
        {:else}
            <AboutBrandTab brand={publicDppProduct.brand} />
        {/if}

        <PublicDppFooter updatedAt={publicDppProduct.updatedAt} />
    </main>
</div>

<style>
    :global(html) {
        background: #fff;
    }

    :global(body) {
        margin: 0;
        background: #fff;
        color: #1f2328;
        font-family:
            Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont,
            "Segoe UI", sans-serif;
    }

    .public-dpp-page {
        min-height: 100vh;
        background: #fff;
    }

    .public-dpp-container {
        width: min(1060px, calc(100% - 40px));
        margin: 0 auto;
    }

    @media (max-width: 720px) {
        .public-dpp-container {
            width: min(100% - 24px, 1060px);
        }
    }
</style>
