<script>
    import AccordionSection from '../shared/AccordionSection.svelte';

    let { composition } = $props();
    let open = $state(true);
</script>

<AccordionSection title="Composition" {open} onToggle={() => open = !open}>
    <div class="composition">
        <h4>Materials</h4>

        {#each composition?.materials ?? [] as material}
            <div class="item">
                <!-- <p>{material.name}</p> -->
                <p>{material.composition}</p>
                <!-- <p>Origin: {material.origin}</p>
                <p>Quantity: {material.quantity} {material.uom}</p>  -->
            </div>
        {/each}

        <h4>Packaging</h4>

        {#each composition?.packaging ?? [] as packageItem}
            <div class="item">
                <p>{packageItem.name}</p>
                <!-- <p>Origin: {packageItem.origin}</p>
                <p>Quantity: {packageItem.quantity} {packageItem.uom}</p> -->
            </div>
        {/each}
    </div>
</AccordionSection>

<style>
    .composition {
        padding-bottom: 28px;
    }

    h4 {
        margin: 0 0 16px;
        font-size: 16px;
    }

    .item {
        margin-bottom: 20px;
    }

    .item:last-child {
        margin-bottom: 28px;
    }

    p {
        margin: 0 0 6px;
        font-size: 16px;
        line-height: 1.45;
    }

    p:last-child {
        margin-bottom: 0;
    }


    @media (max-width: 640px) {
        .composition {
            padding-bottom: 18px;
        }

        h4 {
            margin-bottom: 10px;
            font-size: 15px;
        }

        .item {
            margin-bottom: 14px;
        }

        .item:last-child {
            margin-bottom: 20px;
        }

        p {
            font-size: 14.5px;
        }
    }
</style>