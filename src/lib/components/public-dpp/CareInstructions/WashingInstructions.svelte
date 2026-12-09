<script>
    import CareInstructionCard from './CareInstructionCard.svelte';

    let { items } = $props();
</script>

<section class="care-group">
    <h2>Washing instructions</h2>

    <div class="grid">
        {#each items as item}
            <CareInstructionCard {item} />
        {/each}
    </div>
</section>

<style>
    .care-group {
        margin-bottom: 38px;
    }

    h2 {
        margin: 0 0 25px;
        font-size: 18px;
    }

    .grid {
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        gap: 38px;
    }

    @media (max-width: 720px) {
        .grid {
            grid-template-columns: 1fr;
            gap: 28px;
        }
    }

    @media (max-width: 640px) {
        .care-group {
            margin-bottom: 26px;
        }

        h2 {
            margin-bottom: 16px;
            font-size: 17px;
        }

        .grid {
            gap: 20px;
        }
    }
</style>