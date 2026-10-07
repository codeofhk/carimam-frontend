<script>
    let { activeTab, onTabChange } = $props();
</script>
    <div class="view-tabs-navigation-strip">
        <button class="tab-nav-btn" class:active={activeTab === 'impact'} onclick={() => onTabChange('impact')}>Impact Breakdown</button>
        <button class="tab-nav-btn" class:active={activeTab === 'pef-indicators'} onclick={() => onTabChange('pef-indicators')}>PEF indicator breakdown</button>
        <button class="tab-nav-btn" class:active={activeTab === 'insights'} onclick={() => onTabChange('insights')}>Insights</button>
    </div>
