<script>
    import CompositionSection from './CompositionSection.svelte';
    import ProductJourneySection from './ProductJourneySection.svelte';
    import ImpactSection from './ImpactSection.svelte';
    import CertificationSection from './CertificationSection.svelte';

    let { product } = $props();
</script>

<CompositionSection composition={product.product.composition} />
<ProductJourneySection journey={product} />
<ImpactSection impact={product} />
<CertificationSection certifications={product.certifications} />
