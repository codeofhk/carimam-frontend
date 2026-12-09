<script>
    import AccordionSection from '../shared/AccordionSection.svelte';
    import ProductJourneyMap from './ProductJourneyMap.svelte';
    import ProductJourneyTimeline from './ProductJourneyTimeline.svelte';

    let { journey } = $props();
    let open = $state(true);

    let productJourney = $derived(
        (journey?.product?.productJourney ?? [])
            .filter((stage) => stage.countries?.length > 0)
    );
</script>

<AccordionSection title="Product journey" {open} onToggle={() => open = !open}>
    {#if open}
        <div class="journey">
            <ProductJourneyMap journey={productJourney} />
            <ProductJourneyTimeline journey={productJourney} />
        </div>
    {/if}
</AccordionSection>

<style>
    .journey {
        display: grid;
        grid-template-columns: 1.15fr 0.95fr;
        gap: 58px;
        align-items: start;
        padding-bottom: 32px;
    }

    @media (max-width: 800px) {
        .journey {
            grid-template-columns: 1fr;
            gap: 25px;
        }
    }


    @media (max-width: 640px) {
        .journey {
            gap: 18px;
            padding-bottom: 20px;
        }
    }
</style>
