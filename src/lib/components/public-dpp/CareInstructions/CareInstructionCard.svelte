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
</style>
