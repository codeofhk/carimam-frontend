<script>
	import { formatNumber, formatRelativeTime } from './sourceMeta.js';

	let { summary = null, loading = false } = $props();

	let connectedSources = $derived(summary?.connected_sources ?? 0);
	let totalSources = $derived(summary?.total_sources ?? 0);
	let totalRecords = $derived(summary?.total_records_ingested ?? 0);
	let primaryPct = $derived(summary?.primary_data_pct ?? 0);
	let estPct = $derived(Math.max(0, +(100 - primaryPct).toFixed(1)));
	let openErrors = $derived(summary?.open_validation_errors ?? 0);
	let lastSyncText = $derived(formatRelativeTime(summary?.last_sync_at));
</script>

<section class="kpi-grid" aria-label="Sources summary metrics">
	{#if loading && !summary}
		{#each [0, 1, 2, 3] as idx (idx)}
			<div class="kpi-card skeleton-card">
				<div class="skel skel-label"></div>
				<div class="skel skel-value"></div>
				<div class="skel skel-sub"></div>
			</div>
		{/each}
	{:else}
		<article class="kpi-card">
			<span class="kpi-label">CONNECTED SOURCES</span>
			<div class="kpi-value-row">
				<span class="kpi-value">{formatNumber(connectedSources)}</span>
				<span class="kpi-denom">/ {formatNumber(totalSources)}</span>
			</div>
			<p class="kpi-meta">
				Last sync: <strong>{lastSyncText}</strong>
			</p>
		</article>

		<article class="kpi-card">
			<span class="kpi-label">RECORDS INGESTED</span>
			<div class="kpi-value-row">
				<span class="kpi-value">{formatNumber(totalRecords)}</span>
				<span class="kpi-unit">rows</span>
			</div>
			<p class="kpi-meta">Across BOMs, catalogs &amp; utilities</p>
		</article>

		<article class="kpi-card">
			<span class="kpi-label">PRIMARY DATA SHARE</span>
			<div class="kpi-value-row">
				<span class="kpi-value">{primaryPct.toFixed(1)}%</span>
				<span class="kpi-unit">Primary</span>
			</div>
			<p class="kpi-meta">
				Secondary / Est.: <strong>{estPct.toFixed(1)}%</strong>
			</p>
		</article>

		<article class="kpi-card">
			<span class="kpi-label">VALIDATION ALERTS</span>
			<div class="kpi-value-row">
				<span class="kpi-value">{formatNumber(openErrors)}</span>
				{#if openErrors === 0}
					<span class="pill pill-success">All clear</span>
				{:else}
					<span class="pill pill-warn">Needs review</span>
				{/if}
			</div>
			<p class="kpi-meta">
				{openErrors === 0
					? 'No schema or row warnings'
					: 'Open row-level import warnings'}
			</p>
		</article>
	{/if}
</section>

<style>
	.kpi-grid {
		display: grid;
		grid-template-columns: repeat(4, minmax(0, 1fr));
		gap: 14px;
	}

	.kpi-card {
		background: #ffffff;
		border: 1px solid #e5e0d5;
		border-radius: 12px;
		padding: 18px 20px;
		display: flex;
		flex-direction: column;
		gap: 8px;
		box-shadow: 0 1px 2px rgba(32, 32, 29, 0.02);
	}

	.kpi-label {
		font-size: 11px;
		font-weight: 600;
		letter-spacing: 0.06em;
		color: #8a847a;
		text-transform: uppercase;
	}

	.kpi-value-row {
		display: flex;
		align-items: baseline;
		gap: 8px;
		flex-wrap: wrap;
	}

	.kpi-value {
		font-size: 28px;
		font-weight: 700;
		line-height: 1.1;
		color: #20201d;
		font-variant-numeric: tabular-nums;
	}

	.kpi-denom,
	.kpi-unit {
		font-size: 14px;
		color: #68645c;
		font-variant-numeric: tabular-nums;
	}

	.kpi-meta {
		margin: 0;
		font-size: 12.5px;
		color: #68645c;
		font-variant-numeric: tabular-nums;
	}

	.kpi-meta strong {
		color: #20201d;
		font-weight: 600;
	}

	.pill {
		display: inline-flex;
		align-items: center;
		padding: 2px 8px;
		border-radius: 999px;
		font-size: 11.5px;
		font-weight: 600;
	}

	.pill-success {
		background: #e4f6ea;
		color: #17753a;
	}

	.pill-warn {
		background: #fff4dc;
		color: #8a6100;
	}

	.skeleton-card {
		min-height: 108px;
	}

	.skel {
		border-radius: 6px;
		background: linear-gradient(90deg, #f3f0e8 25%, #ece7dc 50%, #f3f0e8 75%);
		background-size: 200% 100%;
		animation: shimmer 1.4s infinite linear;
	}

	.skel-label {
		width: 55%;
		height: 11px;
	}

	.skel-value {
		width: 42%;
		height: 28px;
		margin: 4px 0;
	}

	.skel-sub {
		width: 72%;
		height: 13px;
	}

	@keyframes shimmer {
		0% {
			background-position: 200% 0;
		}
		100% {
			background-position: -200% 0;
		}
	}

	@media (max-width: 1080px) {
		.kpi-grid {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}

	@media (max-width: 580px) {
		.kpi-grid {
			grid-template-columns: 1fr;
		}
	}
</style>