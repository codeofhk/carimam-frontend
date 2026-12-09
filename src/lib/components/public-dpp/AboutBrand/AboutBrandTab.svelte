<script>
    import BrandHeroImage from './BrandHeroImage.svelte';
    import BrandIntroduction from './BrandIntroduction.svelte';
    import BrandStory from './BrandStory.svelte';
    import BrandValues from './BrandValues.svelte';

    let { brand } = $props();
</script>

<section class="about-brand">
    <BrandHeroImage image={brand.heroImage} alt={brand.name} />
    <BrandIntroduction text={brand.introduction} />
    <BrandStory story={brand.story} />
    <BrandValues values={brand.values} />
    <section class="closing">
        <h2>{brand.closing.title}</h2>
        <p>{brand.closing.body}</p>
    </section>
</section>

<style>
    .about-brand {
        padding-top: 42px;
    }

    .closing {
        padding: 12px 0 44px;
    }

    .closing h2 {
        margin: 0 0 4px;
        font-size: 18px;
    }

    .closing p {
        margin: 0;
        font-size: 17px;
        line-height: 1.55;
    }

    @media (max-width: 640px) {
        .about-brand {
            padding-top: 24px;
        }

        .closing {
            padding: 8px 0 28px;
        }

        .closing h2 {
            font-size: 17px;
        }

        .closing p {
            font-size: 15px;
            line-height: 1.55;
        }
    }
</style>
