<script>
    let { story } = $props();
</script>

<section class="story">
    <h2>{story.title}</h2>
    <p>{story.body}</p>
</section>

<style>
    .story {
        margin-bottom: 28px;
    }

    h2 {
        margin: 0 0 5px;
        font-size: 18px;
    }

    p {
        margin: 0;
        font-size: 17px;
        line-height: 1.55;
    }

    @media (max-width: 640px) {
        .story {
            margin-bottom: 22px;
        }

        h2 {
            font-size: 17px;
        }

        p {
            font-size: 15px;
            line-height: 1.55;
        }
    }
</style>
