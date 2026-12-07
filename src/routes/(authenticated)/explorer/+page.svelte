<script>
	import { resolve } from '$app/paths';
	import UnderMaintenance from '$lib/components/UnderMaintenance.svelte';
</script>

<UnderMaintenance
	title="Impact Explorer"
	badge="Measure · In Development"
	subtitle="We are building the multi-dimensional LCA explorer so you can slice environmental footprints across SKUs, materials, factories, and PEFCR indicators."
	backHref={resolve("/product")}
	backLabel="Back to Products"
	highlights={[
		'Cross-SKU hotspot comparison across all 16 PEFCR indicators',
		'Filter by material family, tier-1/tier-2 factory, and origin country',
		'Interactive Sankey and waterfall impact attribution charts'
	]}
/>