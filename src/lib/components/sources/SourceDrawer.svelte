<script>
	import {
		getDomainLabel,
		getProviderLabel,
		getMethodLabel,
		getStatusMeta,
		formatRelativeTime,
		formatNumber
	} from './sourceMeta.js';

	let {
		open = false,
		source = null,
		loading = false,
		syncing = false,
		onClose,
		onSync,
		onToggleDisconnect,
		onDelete
	} = $props();

	let expandedJobIds = $state(new Set());
	let confirmDelete = $state(false);

	$effect(() => {
		if (open && source?.recent_jobs?.length) {
			const withErrors = source.recent_jobs.find(
				(j) => j.validation_errors_json && j.validation_errors_json.length > 0
			);
			expandedJobIds = withErrors ? new Set([withErrors.id]) : new Set();
			confirmDelete = false;
		} else if (!open) {
			confirmDelete = false;
		}
	});

	function toggleJobErrors(jobId) {
		const next = new Set(expandedJobIds);
		if (next.has(jobId)) {
			next.delete(jobId);
		} else {
			next.add(jobId);
		}
		expandedJobIds = next;
	}

	function handleWindowKeydown(e) {
		if (open && e.key === 'Escape') {
			onClose?.();
		}
	}

	let primaryPct = $derived(
		source?.primary_data_share != null
			? Math.min(100, Math.max(0, Number(source.primary_data_share)))
			: 0
	);
	let missingPct = $derived(
		source?.status === 'error'
			? Math.min(25, +(100 - primaryPct).toFixed(1))
			: +Math.min(12, Math.max(0, (100 - primaryPct) * 0.15)).toFixed(1)
	);
	let estPct = $derived(Math.max(0, +(100 - primaryPct - missingPct).toFixed(1)));

	let badge = $derived(
		source
			? getStatusMeta(
					syncing ? 'syncing' : source.status,
					source.open_warnings_count || 0
				)
			: { label: 'Connected', tone: 'success' }
	);

	let isDisconnected = $derived(source?.status === 'disconnected');
</script>

<svelte:window onkeydown={handleWindowKeydown} />

{#if open}
	<div
		class="drawer-backdrop"
		role="presentation"
		onclick={() => onClose?.()}
	></div>

	<aside
		class="drawer-panel"
		role="dialog"
		aria-modal="true"
		aria-label={source ? `${source.name} details` : 'Source details'}
	>
		<header class="drawer-header">
			<div class="header-main">
				{#if source}
					<div class="title-row">
						<h2>{source.name}</h2>
						<span class="status-badge tone-{badge.tone}">
							<span class="dot"></span>
							{badge.label}
						</span>
					</div>
					<p class="subtitle">
						{getProviderLabel(source.provider)} · {getDomainLabel(source.data_domain)} ·
						{getMethodLabel(source.source_type, source.provider)}
					</p>
				{:else}
					<h2>Source Details</h2>
				{/if}
			</div>

			<button
				type="button"
				class="btn-close"
				aria-label="Close drawer"
				onclick={() => onClose?.()}
			>
				✕
			</button>
		</header>

		{#if loading && !source}
			<div class="drawer-body loading-state">
				<p>Loading source details and ingestion logs…</p>
			</div>
		{:else if source}
			<div class="drawer-body">
				<!-- Primary Actions -->
				<div class="action-bar">
					<button
						type="button"
						class="btn-primary"
						disabled={syncing || isDisconnected}
						onclick={() => onSync?.(source)}
					>
						{syncing ? 'Syncing…' : 'Sync Now'}
					</button>

					<button
						type="button"
						class="btn-outline"
						onclick={() => onToggleDisconnect?.(source)}
					>
						{isDisconnected ? 'Reconnect' : 'Disconnect'}
					</button>
				</div>

				<!-- Metadata Grid -->
				<section class="card-section">
					<h3 class="section-heading">Connection Overview</h3>
					<dl class="meta-grid">
						<div class="meta-item">
							<dt>Data Domain</dt>
							<dd>
								<span class="domain-pill">{getDomainLabel(source.data_domain)}</span>
							</dd>
						</div>
						<div class="meta-item">
							<dt>Records Ingested</dt>
							<dd class="tabular strong">{formatNumber(source.records_count)}</dd>
						</div>
						<div class="meta-item">
							<dt>Sync Cadence</dt>
							<dd class="capitalize">{source.sync_frequency || 'manual'}</dd>
						</div>
						<div class="meta-item">
							<dt>Last Synced</dt>
							<dd class="tabular">{formatRelativeTime(source.last_synced_at)}</dd>
						</div>
					</dl>
				</section>

				<!-- Data Quality Contribution (Matches Dashboard Completeness Bar) -->
				<section class="card-section">
					<div class="section-header-row">
						<h3 class="section-heading">Data Quality Contribution</h3>
						<span class="tabular pct-tag">{primaryPct.toFixed(1)}% Primary</span>
					</div>

					<div class="quality-bar" aria-label="Data quality breakdown">
						<div
							class="seg seg-primary"
							style="width: {primaryPct}%"
							title="Primary: {primaryPct.toFixed(1)}%"
						></div>
						<div
							class="seg seg-est"
							style="width: {estPct}%"
							title="Estimated: {estPct.toFixed(1)}%"
						></div>
						<div
							class="seg seg-missing"
							style="width: {missingPct}%"
							title="Missing: {missingPct.toFixed(1)}%"
						></div>
					</div>

					<div class="quality-legend">
						<div class="legend-item">
							<span class="legend-dot primary"></span>
							<span class="legend-label">Primary</span>
							<strong class="tabular">{primaryPct.toFixed(1)}%</strong>
						</div>
						<div class="legend-item">
							<span class="legend-dot est"></span>
							<span class="legend-label">Est.</span>
							<strong class="tabular">{estPct.toFixed(1)}%</strong>
						</div>
						<div class="legend-item">
							<span class="legend-dot missing"></span>
							<span class="legend-label">Missing</span>
							<strong class="tabular">{missingPct.toFixed(1)}%</strong>
						</div>
					</div>
				</section>

				<!-- Detected Columns / Config Metadata -->
				{#if source.config_json && Object.keys(source.config_json).length > 0}
					<section class="card-section">
						<h3 class="section-heading">Configuration &amp; Schema</h3>
						{#if Array.isArray(source.config_json.detected_columns) && source.config_json.detected_columns.length > 0}
							<div class="col-chips">
								{#each source.config_json.detected_columns as col (col)}
									<span class="col-chip">{col}</span>
								{/each}
							</div>
						{:else}
							<div class="config-list">
								{#each Object.entries(source.config_json) as [key, val] (key)}
									<div class="config-row">
										<span class="config-key">{key}</span>
										<span class="config-val">
											{typeof val === 'object' ? JSON.stringify(val) : String(val)}
										</span>
									</div>
								{/each}
							</div>
						{/if}
					</section>
				{/if}

				<!-- Ingestion Jobs History -->
				<section class="card-section">
					<div class="section-header-row">
						<h3 class="section-heading">Recent Ingestion Jobs</h3>
						<span class="muted-count tabular">
							{source.recent_jobs?.length || 0} runs
						</span>
					</div>

					{#if loading}
						<p class="muted-note">Refreshing job history…</p>
					{:else if !source.recent_jobs || source.recent_jobs.length === 0}
						<p class="muted-note">No sync or upload runs recorded yet.</p>
					{:else}
						<div class="jobs-list">
							{#each source.recent_jobs as job (job.id)}
								{@const jBadge = getStatusMeta(job.status)}
								{@const errors = job.validation_errors_json || []}
								{@const isExpanded = expandedJobIds.has(job.id)}

								<div class="job-card">
									<div class="job-top">
										<div class="job-info">
											<span class="job-name">
												{job.file_name || `Scheduled / Manual Sync #${job.id}`}
											</span>
											<span class="job-time tabular">
												{formatRelativeTime(job.completed_at || job.created_at)}
											</span>
										</div>
										<span class="status-badge tone-{jBadge.tone}">
											<span class="dot"></span>
											{jBadge.label}
										</span>
									</div>

									<div class="job-metrics tabular">
<span>
											Imported <strong>{formatNumber(job.rows_imported)}</strong> /
											{formatNumber(job.rows_total)} rows
										</span>
										{#if job.rows_failed > 0}
											<span class="failed-chip">{formatNumber(job.rows_failed)} failed</span>
										{/if}
									</div>

									{#if errors.length > 0}
										<button
											type="button"
											class="err-toggle"
											onclick={() => toggleJobErrors(job.id)}
										>
											<span>
												{isExpanded ? 'Hide' : 'Show'} Validation Errors ({errors.length})
											</span>
											<span class="chevron">{isExpanded ? '▴' : '▾'}</span>
										</button>

										{#if isExpanded}
											<div class="err-log">
												{#each errors as err, idx (idx)}
													<div class="err-item">
														<div class="err-loc tabular">
															{#if err.row != null}Row {err.row}{:else}File{/if}
															{#if err.column} · <code>{err.column}</code>{/if}
														</div>
														<div class="err-msg">{err.message}</div>
													</div>
												{/each}
											</div>
										{/if}
									{/if}
								</div>
							{/each}
						</div>
					{/if}
				</section>

				<!-- Archive / Danger Zone -->
				<section class="danger-zone">
					{#if !confirmDelete}
						<button
							type="button"
							class="btn-danger-ghost"
							onclick={() => (confirmDelete = true)}
						>
							Archive &amp; Remove Source
						</button>
					{:else}
						<div class="confirm-box">
							<span>Remove <strong>{source.name}</strong> from active sources?</span>
							<div class="confirm-actions">
								<button
									type="button"
									class="btn-outline sm"
									onclick={() => (confirmDelete = false)}
								>
									Cancel
								</button>
								<button
									type="button"
									class="btn-danger sm"
									onclick={() => onDelete?.(source)}
								>
									Confirm Archive
								</button>
							</div>
						</div>
					{/if}
				</section>
			</div>
		{/if}
	</aside>
{/if}

<style>
	.drawer-backdrop {
		position: fixed;
		inset: 0;
		background: rgba(32, 32, 29, 0.34);
		backdrop-filter: blur(2px);
		z-index: 90;
	}

	.drawer-panel {
		position: fixed;
		top: 0;
		right: 0;
		bottom: 0;
		width: min(520px, 94vw);
		background: #faf8f2;
		border-left: 1px solid #e5e0d5;
		box-shadow: -12px 0 32px rgba(32, 32, 29, 0.12);
		z-index: 100;
		display: flex;
		flex-direction: column;
	}

	.drawer-header {
		display: flex;
		align-items: flex-start;
		justify-content: space-between;
		gap: 12px;
		padding: 20px 22px 16px;
		background: #ffffff;
		border-bottom: 1px solid #e5e0d5;
	}

	.header-main {
		min-width: 0;
	}

	.title-row {
		display: flex;
		align-items: center;
		gap: 10px;
		flex-wrap: wrap;
	}

	.drawer-header h2 {
		margin: 0;
		font-size: 18px;
		font-weight: 700;
		color: #20201d;
	}

	.subtitle {
		margin: 4px 0 0;
		font-size: 13px;
		color: #68645c;
	}

	.btn-close {
		width: 32px;
		height: 32px;
		border-radius: 8px;
		border: 1px solid #e5e0d5;
		background: #ffffff;
		color: #68645c;
		cursor: pointer;
		flex-shrink: 0;
	}

	.btn-close:hover {
		background: #f3f0e8;
		color: #20201d;
	}

	.drawer-body {
		flex: 1;
		overflow-y: auto;
		padding: 18px 22px 28px;
		display: flex;
		flex-direction: column;
		gap: 16px;
	}

	.loading-state {
		align-items: center;
		justify-content: center;
		color: #68645c;
		font-size: 14px;
	}

	.action-bar {
		display: flex;
		gap: 10px;
	}

	.btn-primary {
		padding: 9px 16px;
		border-radius: 8px;
		border: none;
		background: #b65335;
		color: #ffffff;
		font-size: 13px;
		font-weight: 600;
		cursor: pointer;
	}

	.btn-primary:hover:not(:disabled) {
		background: #9e472d;
	}

	.btn-primary:disabled {
		opacity: 0.55;
		cursor: not-allowed;
	}

	.btn-outline {
		padding: 9px 14px;
		border-radius: 8px;
		border: 1px solid #d4cec2;
		background: #ffffff;
		color: #20201d;
		font-size: 13px;
		font-weight: 500;
		cursor: pointer;
	}

	.btn-outline:hover {
		background: #f3f0e8;
	}

	.card-section {
		background: #ffffff;
		border: 1px solid #e5e0d5;
		border-radius: 10px;
		padding: 16px;
		display: flex;
		flex-direction: column;
		gap: 12px;
	}

	.section-header-row {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 8px;
	}

	.section-heading {
		margin: 0;
		font-size: 12px;
		font-weight: 700;
		letter-spacing: 0.05em;
		text-transform: uppercase;
		color: #8a847a;
	}

	.meta-grid {
		margin: 0;
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 12px 16px;
	}

	.meta-item dt {
		font-size: 12px;
		color: #8a847a;
		margin-bottom: 3px;
	}

	.meta-item dd {
		margin: 0;
		font-size: 13.5px;
		color: #20201d;
	}

	.strong {
		font-weight: 600;
	}
	.capitalize {
		text-transform: capitalize;
	}
	.tabular {
		font-variant-numeric: tabular-nums;
	}

	.domain-pill {
		display: inline-flex;
		padding: 2px 9px;
		border-radius: 999px;
		background: #f3f0e8;
		border: 1px solid #e8e1d4;
		font-size: 12px;
		font-weight: 500;
		color: #4b473f;
	}

	.pct-tag,
	.muted-count {
		font-size: 12.5px;
		font-weight: 600;
		color: #68645c;
	}

	.quality-bar {
		height: 10px;
		border-radius: 999px;
		background: #ece7dc;
		overflow: hidden;
		display: flex;
	}

	.seg {
		height: 100%;
		transition: width 0.25s ease;
	}
	.seg-primary {
		background: #2f7a4c;
	}
	.seg-est {
		background: #c5953c;
	}
	.seg-missing {
		background: #d9cfc0;
	}

	.quality-legend {
		display: flex;
		justify-content: space-between;
		gap: 10px;
		font-size: 12.5px;
	}

	.legend-item {
		display: flex;
		align-items: center;
		gap: 6px;
		color: #68645c;
	}

	.legend-item strong {
		color: #20201d;
	}

	.legend-dot {
		width: 8px;
		height: 8px;
		border-radius: 50%;
	}
	.legend-dot.primary {
		background: #2f7a4c;
	}
	.legend-dot.est {
		background: #c5953c;
	}
	.legend-dot.missing {
		background: #c4b8a5;
	}

	.col-chips {
		display: flex;
		flex-wrap: wrap;
		gap: 6px;
	}

	.col-chip {
		padding: 3px 8px;
		border-radius: 6px;
		background: #faf8f2;
		border: 1px solid #e5e0d5;
		font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
		font-size: 11.5px;
		color: #4b473f;
	}

	.config-list {
		display: flex;
		flex-direction: column;
		gap: 6px;
	}

	.config-row {
		display: flex;
		justify-content: space-between;
		gap: 12px;
		font-size: 12.5px;
		padding: 4px 0;
		border-bottom: 1px dashed #efeae0;
	}

	.config-row:last-child {
		border-bottom: none;
	}
	.config-key {
		color: #8a847a;
	}
	.config-val {
		color: #20201d;
		font-weight: 500;
		text-align: right;
		word-break: break-word;
	}

	.jobs-list {
		display: flex;
		flex-direction: column;
		gap: 10px;
	}

	.job-card {
		border: 1px solid #ece7dc;
		background: #faf8f2;
		border-radius: 9px;
		padding: 12px;
		display: flex;
		flex-direction: column;
		gap: 8px;
	}

	.job-top {
		display: flex;
		align-items: flex-start;
		justify-content: space-between;
		gap: 10px;
	}

	.job-info {
		display: flex;
		flex-direction: column;
		gap: 2px;
		min-width: 0;
	}

	.job-name {
		font-size: 13px;
		font-weight: 600;
		color: #20201d;
		word-break: break-word;
	}

	.job-time {
		font-size: 11.5px;
		color: #8a847a;
	}

	.job-metrics {
		display: flex;
		align-items: center;
		gap: 10px;
		font-size: 12.5px;
		color: #68645c;
	}

	.failed-chip {
		padding: 1px 7px;
		border-radius: 999px;
		background: #fde9e9;
		color: #a33131;
		font-size: 11.5px;
		font-weight: 600;
	}

	.err-toggle {
		display: flex;
		align-items: center;
		justify-content: space-between;
		width: 100%;
		padding: 7px 10px;
		border-radius: 7px;
		border: 1px solid #f2cfcf;
		background: #fff6f6;
		color: #a33131;
		font-size: 12px;
		font-weight: 600;
		cursor: pointer;
	}

	.err-log {
		background: #ffffff;
		border: 1px solid #f0d7d7;
		border-radius: 7px;
		max-height: 210px;
		overflow-y: auto;
	}

	.err-item {
		padding: 8px 10px;
		border-bottom: 1px solid #f5ecec;
		font-size: 12px;
	}

	.err-item:last-child {
		border-bottom: none;
	}

	.err-loc {
		font-weight: 600;
		color: #a33131;
		margin-bottom: 2px;
	}

	.err-loc code {
		background: #fde9e9;
		padding: 1px 4px;
		border-radius: 4px;
		font-size: 11px;
	}

	.err-msg {
		color: #4b473f;
	}

	.status-badge {
		display: inline-flex;
		align-items: center;
		gap: 5px;
		padding: 2px 9px;
		border-radius: 999px;
		font-size: 11.5px;
		font-weight: 600;
		white-space: nowrap;
	}

	.dot {
		width: 6px;
		height: 6px;
		border-radius: 50%;
		background: currentColor;
	}

	.tone-success {
		background: #e4f6ea;
		color: #17753a;
	}
	.tone-warning {
		background: #fff4dc;
		color: #8a6100;
	}
	.tone-error {
		background: #fde9e9;
		color: #a33131;
	}
	.tone-neutral {
		background: #f1eee7;
		color: #68645c;
	}

	.muted-note {
		margin: 0;
		font-size: 13px;
		color: #8a847a;
	}

	.danger-zone {
		margin-top: auto;
		padding-top: 8px;
		border-top: 1px solid #e5e0d5;
	}

	.btn-danger-ghost {
		background: none;
		border: none;
		padding: 6px 0;
		color: #a33131;
		font-size: 13px;
		font-weight: 600;
		cursor: pointer;
	}

	.btn-danger-ghost:hover {
		text-decoration: underline;
	}

	.confirm-box {
		display: flex;
		flex-direction: column;
		gap: 10px;
		padding: 12px;
		border-radius: 9px;
		background: #fde9e9;
		border: 1px solid #f0c9c9;
		font-size: 13px;
		color: #6d2020;
	}

	.confirm-actions {
		display: flex;
		justify-content: flex-end;
		gap: 8px;
	}

	.btn-danger {
		padding: 7px 12px;
		border-radius: 7px;
		border: none;
		background: #a33131;
		color: #ffffff;
		font-size: 12.5px;
		font-weight: 600;
		cursor: pointer;
	}

	.btn-outline.sm {
		padding: 6px 11px;
		font-size: 12.5px;
	}

	@media (max-width: 640px) {
		.drawer-panel {
			width: 100vw;
			max-width: 100%;
		}

		.drawer-header {
			padding: 14px 16px;
		}

		.drawer-header h2 {
			font-size: 17px;
		}

		.btn-close {
			min-width: 44px;
			min-height: 44px;
			flex-shrink: 0;
		}

		.drawer-body {
			padding: 14px 16px 24px;
		}

		.action-bar {
			flex-direction: column;
			gap: 8px;
		}

		.btn-primary,
		.btn-outline {
			width: 100%;
			min-height: 44px;
			font-size: 14px;
		}

		.card-section {
			padding: 14px;
		}

		.section-heading {
			font-size: 13px;
		}

		.meta-grid {
			grid-template-columns: 1fr;
			gap: 10px;
		}

		.quality-legend {
			flex-wrap: wrap;
			gap: 8px 12px;
			font-size: 13px;
		}

		.config-row {
			flex-direction: column;
			gap: 2px;
		}

		.config-val {
			text-align: left;
		}

		.job-top {
			flex-wrap: wrap;
		}

		.err-toggle {
			min-height: 44px;
			font-size: 13px;
		}

		.err-item {
			font-size: 13px;
		}

		.btn-danger-ghost {
			width: 100%;
			min-height: 44px;
			text-align: left;
			font-size: 13.5px;
		}

		.confirm-actions {
			flex-direction: column-reverse;
			gap: 8px;
		}

		.confirm-actions .btn-outline,
		.confirm-actions .btn-danger {
			width: 100%;
			min-height: 44px;
			font-size: 13.5px;
		}
	}
</style>