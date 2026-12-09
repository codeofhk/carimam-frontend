<script>
    let { text } = $props();
</script>

<p class="intro">{text}</p>

<style>
    .intro {
        margin: 40px 0 28px;
        font-size: 17px;
        line-height: 1.55;
    }


    @media (max-width: 640px) {
        .intro {
            margin: 24px 0 20px;
            font-size: 15px;
            line-height: 1.55;
        }
    }
</style>
