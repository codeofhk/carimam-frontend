<script>
    let { country, flag = '🌐' } = $props();
</script>

<span class="badge">
    <span aria-hidden="true">{flag}</span>
    {country}
</span>

<style>
    .badge {
        display: inline-flex;
        align-items: center;
        gap: 5px;
        padding: 3px 7px;
        border-radius: 4px;
        background: #eef0f2;
        color: #484c51;
        font-size: 13px;
        font-weight: 600;
    }
</style>
