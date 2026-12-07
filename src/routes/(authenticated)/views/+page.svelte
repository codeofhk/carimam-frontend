<script>
	import { resolve } from '$app/paths';
	import UnderMaintenance from '$lib/components/UnderMaintenance.svelte';
</script>

<UnderMaintenance
	title="Custom Views & Reports"
	badge="Measure · In Development"
	subtitle="Saved analytical dashboards and custom stakeholder reporting views are currently under construction."
	backHref={resolve("/product")}
	backLabel="Back to Products"
	highlights={[
		'Save custom filtered slices for merchandising and sustainability teams',
		'Automated EU ESPR & French Eco-Score compliance summaries',
		'One-click CSV and audit-ready PDF exports'
	]}
/>