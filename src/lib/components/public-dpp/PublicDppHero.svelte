<script>
    import { publicDppProduct } from '$lib/data/public-dpp/dummy-product.js';
    import { asset } from '$app/paths';

    let { product } = $props();

    /*
     * Temporary fallback values until the backend provides these fields.
     * Once the API returns them, these fallbacks can be removed.
     */

    const impactUncertainty = $derived(
        product?.impact?.uncertainty ?? 0.94
    );

    const environmentalScoreValue = $derived(
        product?.environmentalScore?.value ?? 988
    );

    const environmentalScoreNormalized = $derived(
        product?.environmentalScore?.normalized ?? 475
    );

    const environmentalScoreNormalizedUnit = $derived(
        product?.environmentalScore?.normalizedUnit ?? 'pts/100g'
    );

    
    const climateChangeImpact = $derived.by(() => {
        const components = product.product?.activeVariant?.components ?? [];
        
        return components
            .flatMap(component => component.pipelineItems ?? [])
            .reduce((total, item) => {
                const value = Number(item?.impact?.climate_change?.[1]);
                return Number.isFinite(value) ? total + value : total;
            }, 0);
    });

    // TODO BACKEND:
    // Once the backend exposes the calculated total directly,
    // use product.impact.value instead of calculating it here.
    // const climateChangeImpact = $derived(product?.impact?.value ?? 0);

    // BACKEND: this is the field to use once the API provides impact uncertainty.
    // const impactUncertainty = product?.impact?.uncertainty;

    // BACKEND: fetch/use the French environmental score from the API.
    // const environmentalScoreValue = product?.environmentalScore?.value;
    // const environmentalScoreNormalized = product?.environmentalScore?.normalized;
    // const environmentalScoreNormalizedUnit = product?.environmentalScore?.normalizedUnit;
</script>



<section class="hero">
    <div class="product-image-wrap">
        <img
            src={asset("/images/product/1.png")}
            alt={product.name}
            class="product-image"
        />
    </div>

    <div class="hero-copy">
        <div class="brand-row">
            <div class="brand-logo">
                <span>{publicDppProduct.brand.logoMark}</span>
            </div>
            <strong>{publicDppProduct.brand.name}</strong>
        </div>

        <h2>{product.productName}</h2>

        <div class="hero-metrics">
            <div class="impact-card">
                <div class="metric-label">Impact</div>

                <div class="metric-value">
                    {climateChangeImpact.toFixed(2)}
                </div>

                <div class="metric-sub">
                    (± {impactUncertainty}) kgCO2eq
                </div>
            </div>

            <div
                class="french-score-card"
                aria-label="French environmental score"
            >
                <div class="score-top">
                    <div class="score-mark"></div>
                    <span>COÛT ENVIRONNEMENTAL</span>
                </div>

                <strong>{environmentalScoreValue}</strong>

                <div class="score-label">
                    points d'impact
                </div>

                <div class="score-bottom">
                    {environmentalScoreNormalized}
                    {environmentalScoreNormalizedUnit}
                </div>
            </div>
        </div>
    </div>
</section>

<style>
    .hero {
        display: grid;
        grid-template-columns: minmax(0, 1.15fr) minmax(360px, 0.85fr);
        gap: 58px;
        align-items: center;
        padding: 56px 2px 58px;
    }

    .product-image-wrap {
        overflow: hidden;
        min-height: 355px;
        background: #f7f7f7;
    }

    .product-image {
        display: block;
        width: 100%;
        height: 100%;
        min-height: 355px;
        object-fit: cover;
    }

    .brand-row {
        display: flex;
        align-items: center;
        gap: 9px;
        color: #25282b;
        font-size: 16px;
    }

    .brand-logo {
        display: grid;
        width: 38px;
        height: 38px;
        place-items: center;
        border-radius: 10px;
        border: 1px solid #e4ddc4;
        background: #fffdf1;
        color: #4e4d2f;
        font-size: 18px;
    }

    h2 {
        margin: 10px 0 26px;
        color: #111315;
        font-size: 38px;
        line-height: 1.05;
        font-weight: 700;
    }

    .hero-metrics {
        display: flex;
        align-items: stretch;
        gap: 14px;
    }

    .impact-card {
        min-width: 225px;
        padding: 20px 20px 18px;
        border: 1px solid #dedede;
        border-radius: 11px;
        background: #fff;
    }

    .metric-label {
        margin-bottom: 17px;
        font-size: 17px;
        font-weight: 700;
    }

    .metric-value {
        color: #111315;
        font-size: 29px;
        line-height: 1;
        font-weight: 700;
    }

    .metric-sub {
        margin-top: 12px;
        color: #8a8c90;
        font-size: 15px;
    }

    .french-score-card {
        min-width: 225px;
        padding: 9px 13px 10px;
        border: 2px solid #1e1f20;
        border-left: 0;
        border-radius: 0 12px 12px 28px;
        background: #fff;
        text-align: right;
        position: relative;
    }

    .score-top {
        display: flex;
        align-items: center;
        justify-content: flex-end;
        gap: 6px;
        font-size: 11px;
        font-weight: 700;
        white-space: nowrap;
    }

    .score-mark {
        width: 31px;
        height: 31px;
        border-radius: 50%;
        background:
            radial-gradient(circle at center, #000 0 4px, transparent 5px),
            conic-gradient(from 10deg, #000 0 11deg, transparent 11deg 20deg, #000 20deg 32deg, transparent 32deg 42deg, #000 42deg 54deg, transparent 54deg);
    }

    .french-score-card > strong {
        display: block;
        margin-top: 2px;
        color: #050505;
        font-size: 42px;
        line-height: 0.95;
    }

    .score-label {
        color: #1a1b1c;
        font-size: 13px;
        font-weight: 600;
    }

    .score-bottom {
        display: inline-block;
        margin-top: 2px;
        padding: 2px 6px;
        border-radius: 4px;
        background: #656565;
        color: #fff;
        font-size: 11px;
    }

    @media (max-width: 900px) {
        .hero {
            grid-template-columns: 1fr;
            gap: 28px;
        }

        h2 {
            font-size: 31px;
        }

        .product-image-wrap,
        .product-image {
            min-height: 0;
            height: auto;
        }
    }

    @media (max-width: 520px) {
        .hero-metrics {
            flex-direction: column;
        }

        .impact-card,
        .french-score-card {
            min-width: 0;
        }
    }

    @media (max-width: 640px) {
        .hero {
            padding: 28px 0 32px;
            gap: 20px;
        }

        h2 {
            margin: 8px 0 18px;
            font-size: 26px;
            line-height: 1.15;
        }

        .hero-metrics {
            flex-direction: column;
            gap: 10px;
        }

        .impact-card,
        .french-score-card {
            min-width: 0;
            width: 100%;
            box-sizing: border-box;
        }

        .impact-card {
            padding: 16px;
        }

        .french-score-card > strong {
            font-size: 34px;
        }
    }

    @media (max-width: 400px) {
        h2 {
            font-size: 23px;
        }

        .metric-value {
            font-size: 24px;
        }

        .french-score-card > strong {
            font-size: 30px;
        }
    }
</style>
