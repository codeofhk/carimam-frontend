<script>
    import AccordionSection from '../shared/AccordionSection.svelte';
    import CertificationCard from './CertificationCard.svelte';

    let { certifications } = $props();
    let open = $state(true);
</script>

<AccordionSection title="Certification" {open} onToggle={() => open = !open}>
    <div class="certifications">
        {#each certifications as certification}
            <CertificationCard {certification} />
        {/each}
    </div>
</AccordionSection>

<style>
    .certifications {
        display: grid;
        gap: 30px;
        padding-bottom: 30px;
    }

    @media (max-width: 640px) {
        .certifications {
            gap: 20px;
            padding-bottom: 20px;
        }
    }
</style>
