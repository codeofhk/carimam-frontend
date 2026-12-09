<script>
    import { asset } from "$app/paths";
    let { image, alt } = $props();
</script>

<div class="hero-image">
    <img src={asset("/images/company/1.jpeg")} {alt} />
</div>

<style>
    .hero-image {
        overflow: hidden;
        border: 1px solid #e2e2e2;
        border-radius: 8px;
        background: #f5f5f5;
    }

    img {
        display: block;
        width: 100%;
        height: 470px;
        object-fit: cover;
    }

    @media (max-width: 720px) {
        img {
            height: 300px;
        }
    }

    @media (max-width: 640px) {
        img {
            height: 220px;
        }
    }

    @media (max-width: 400px) {
        img {
            height: 190px;
        }
    }
</style>
