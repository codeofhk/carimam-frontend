<script>
	import { resolve } from '$app/paths';
	import UnderMaintenance from '$lib/components/UnderMaintenance.svelte';
</script>

<UnderMaintenance
	title="Company Decarbonization Targets"
	badge="Reduce · In Development"
	subtitle="Organization-wide reduction pathways, Scope 3 tracking, and science-based target forecasting are currently being built."
	backHref={resolve("/rules")}
	backLabel="Back to Rules"
	highlights={[
		'Portfolio-wide Scope 3 Category 1 emissions trajectory tracking',
		'Target setting aligned with SBTi apparel & textile pathways',
		'Factory-level abatement tracking and supplier transition milestones'
	]}
/>