<script>
    let { selectedFramework, onChange } = $props();
</script>
    <div class="framework-selector-line">
        <span class="lbl">Framework:</span>
        <select class="framework-dropdown" value={selectedFramework} onchange={onChange}>
            <option value="CO₂eq (PEFCR)">CO₂eq (PEFCR)</option>
            <option value="PEF (PEFCR)">PEF (PEFCR)</option>
            <option value="Environmental cost (French eco-score)">Environmental cost (French eco-score)</option>
        </select>
    </div>
