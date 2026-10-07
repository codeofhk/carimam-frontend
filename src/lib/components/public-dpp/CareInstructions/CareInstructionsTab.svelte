<script>
    import CareIntro from './CareIntro.svelte';
    import WashingInstructions from './WashingInstructions.svelte';
    import DryingInstructions from './DryingInstructions.svelte';
    import FinishingStorage from './FinishingStorage.svelte';

    let { product } = $props();
</script>

<section class="care-tab">
    <CareIntro text={product.careInstructions.intro} />
    <WashingInstructions items={product.careInstructions.washing} />
    <DryingInstructions items={product.careInstructions.drying} />
    <FinishingStorage items={product.careInstructions.finishing} />
</section>
