<script>
    let { values } = $props();
</script>

<section class="values">
    <h2>Our Core Values</h2>

    {#each values as value, index}
        <article class="value">
            <h3>{index + 1}. {value.title}</h3>
            <p>{value.description}</p>
        </article>
    {/each}
</section>

<style>
    .values {
        margin-bottom: 32px;
    }

    h2 {
        margin: 0 0 10px;
        font-size: 18px;
    }

    .value {
        margin-bottom: 26px;
    }

    .value:last-child {
        margin-bottom: 0;
    }

    h3 {
        margin: 0 0 4px;
        font-size: 17px;
        font-weight: 500;
    }

    p {
        margin: 0;
        font-size: 17px;
        line-height: 1.55;
    }


    @media (max-width: 640px) {
        .values {
            margin-bottom: 24px;
        }

        h2 {
            font-size: 17px;
        }

        .value {
            margin-bottom: 18px;
        }

        h3 {
            font-size: 16px;
        }

        p {
            font-size: 15px;
            line-height: 1.55;
        }
    }
</style>
