<script>
    import { asset } from "$app/paths";
    let { item } = $props();
</script>

<article class="card">
    <div class="icon-box">
        <img src={asset(item.icon)} alt="" aria-hidden="true" />
        <strong>{item.title}</strong>
    </div>

    <p>{item.description}</p>
</article>

<style>
    .card {
        text-align: center;
    }

    .icon-box {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 9px;
        min-height: 135px;
        margin-bottom: 14px;
    }

    .icon-box img {
        width: 82px;
        height: 82px;
        object-fit: contain;
    }

    .icon-box strong {
        font-size: 13px;
    }

    p {
        margin: 0;
        color: #27292c;
        font-size: 16px;
        line-height: 1.45;
    }


    @media (max-width: 640px) {
        .card {
            padding: 12px;
            border: 1px solid #ececec;
            border-radius: 8px;
        }

        .icon-box {
            min-height: auto;
            margin-bottom: 10px;
        }

        .icon-box img {
            width: 64px;
            height: 64px;
        }

        .icon-box strong {
            font-size: 14px;
        }

        p {
            font-size: 14.5px;
            line-height: 1.45;
        }
    }
</style>
