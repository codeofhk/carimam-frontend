<script>
    import { resolve } from "$app/paths";
    let { onShare } = $props();
</script>
<div class="dpp-detail-canvas">
    <div class="breadcrumb-header-row">
        <a href={resolve("/product")} class="back-link-btn">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="15 18 9 12 15 6"/></svg>
            <span>Products</span>
        </a>
        <div class="action-right-cluster">
            <button
                class="secondary-utility-btn"
                onclick={onShare}
            >
                Share
            </button>

            <button class="primary-accent-btn">
                Model changes
            </button>
        </div>
    </div>

</div>