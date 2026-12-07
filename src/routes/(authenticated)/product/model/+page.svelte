<script>
	import { resolve } from '$app/paths';
	import UnderMaintenance from '$lib/components/UnderMaintenance.svelte';
</script>

<UnderMaintenance
	title="Product Eco-Design & Modeling"
	badge="Reduce · In Development"
	subtitle="The interactive eco-design simulator is being calibrated so you can model material swaps, supplier shifts, and packaging changes before production."
	backHref={resolve("/product")}
	backLabel="Back to Products"
	highlights={[
		'Side-by-side baseline vs. alternative BOM scenario modeling',
		'Real-time CO₂eq, PEF Single Score, and French Eco-Score delta previews',
		'Supplier energy mix and transport mode substitution testing'
	]}
/>