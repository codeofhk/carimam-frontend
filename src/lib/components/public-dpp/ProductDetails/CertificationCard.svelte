<script>
    let { certification } = $props();
</script>

<article class="card">
    <div class="logo-box">
        <img src={certification.logo} alt={`${certification.name} logo`} />
    </div>

    <h3>{certification.name}</h3>
    <p>{certification.description}</p>

    <a href={certification.url} target="_blank" rel="noopener noreferrer">
        Learn more
    </a>
</article>

<style>
    .card {
        max-width: 520px;
    }

    .logo-box {
        display: grid;
        width: 150px;
        height: 150px;
        place-items: center;
        margin-bottom: 17px;
        border: 1px solid #dedede;
        border-radius: 9px;
        background: #fff;
    }

    .logo-box img {
        max-width: 116px;
        max-height: 116px;
        object-fit: contain;
    }

    h3 {
        margin: 0 0 9px;
        font-size: 22px;
    }

    p {
        margin: 0 0 4px;
        color: #36383b;
        font-size: 16px;
        line-height: 1.45;
    }

    a {
        color: #232527;
        font-weight: 600;
    }

    @media (max-width: 640px) {
        .card {
            max-width: 100%;
        }

        .logo-box {
            width: 112px;
            height: 112px;
            margin-bottom: 12px;
        }

        .logo-box img {
            max-width: 86px;
            max-height: 86px;
        }

        h3 {
            font-size: 18px;
        }

        p {
            font-size: 14.5px;
        }

        a {
            display: inline-flex;
            align-items: center;
            min-height: 44px;
            font-size: 14.5px;
        }
    }
</style>
