<script>
	import {
		getDomainLabel,
		getStatusMeta,
		formatRelativeTime,
		formatNumber
	} from './sourceMeta.js';

	let { jobs = [], loading = false, onInspectSource } = $props();
</script>

<div class="table-card">
	{#if loading && jobs.length === 0}
		<div class="loading-box">Loading import history…</div>
	{:else if jobs.length === 0}
		<div class="empty-box">
			<p class="empty-title">No ingestion jobs recorded yet</p>
			<p class="empty-sub">
				Upload a CSV/Excel dataset or trigger a connector sync to see import logs here.
			</p>
		</div>
	{:else}
		<div class="table-scroll">
			<table class="jobs-table">
				<thead>
					<tr>
						<th>Source / File</th>
						<th>Domain</th>
						<th>Status</th>
						<th class="num">Imported</th>
						<th class="num">Errors</th>
						<th>Completed</th>
						<th class="actions-col">Inspect</th>
					</tr>
				</thead>
				<tbody>
					{#each jobs as job (job.id)}
						{@const badge = getStatusMeta(job.status)}
						{@const errCount = job.validation_errors_json?.length || 0}
						<tr class="clickable-row" onclick={() => onInspectSource?.(job.source_id)}>
							<td>
								<div class="job-title">
									<span class="name">{job.source_name || `Source #${job.source_id}`}</span>
									<span class="sub">{job.file_name || 'Connector Sync'}</span>
								</div>
							</td>
							<td>
								<span class="domain-pill">{getDomainLabel(job.source_domain)}</span>
							</td>
							<td>
								<span class="status-badge tone-{badge.tone}">
									<span class="dot"></span>
									{badge.label}
								</span>
							</td>
							<td class="num tabular">
								<strong>{formatNumber(job.rows_imported)}</strong>
								<span class="muted"> / {formatNumber(job.rows_total)}</span>
							</td>
							<td class="num tabular">
								{#if errCount > 0}
									<span class="err-count">{errCount}</span>
								{:else}
									<span class="muted">0</span>
								{/if}
							</td>
							<td class="muted tabular">
								{formatRelativeTime(job.completed_at || job.created_at)}
							</td>
							<td class="actions-col">
								<button
									type="button"
									class="btn-link"
									onclick={(e) => {
										e.stopPropagation();
										onInspectSource?.(job.source_id);
									}}
								>
									View log ↗
								</button>
							</td>
						</tr>
					{/each}
				</tbody>
			</table>
		</div>
	{/if}
</div>

<style>
	.table-card {
		background: #ffffff;
		border: 1px solid #e5e0d5;
		border-radius: 12px;
		overflow: hidden;
	}

	.table-scroll {
		overflow-x: auto;
	}

	.jobs-table {
		width: 100%;
		border-collapse: collapse;
		text-align: left;
		font-size: 13.5px;
	}

	.jobs-table thead th {
		background: #faf8f2;
		color: #68645c;
		font-size: 11.5px;
		font-weight: 600;
		text-transform: uppercase;
		letter-spacing: 0.04em;
		padding: 12px 16px;
		border-bottom: 1px solid #e5e0d5;
	}

	.jobs-table tbody td {
		padding: 13px 16px;
		border-bottom: 1px solid #f0ece3;
		color: #20201d;
	}

	.jobs-table tbody tr:last-child td {
		border-bottom: none;
	}

	.clickable-row {
		cursor: pointer;
	}

	.clickable-row:hover {
		background: #faf8f2;
	}

	.job-title {
		display: flex;
		flex-direction: column;
		gap: 2px;
	}

	.name {
		font-weight: 600;
		color: #20201d;
	}

	.sub {
		font-size: 12px;
		color: #8a847a;
	}

	.domain-pill {
		display: inline-flex;
		padding: 3px 10px;
		border-radius: 999px;
		background: #f3f0e8;
		border: 1px solid #e8e1d4;
		color: #4b473f;
		font-size: 12px;
		font-weight: 500;
	}

	.status-badge {
		display: inline-flex;
		align-items: center;
		gap: 6px;
		padding: 3px 10px;
		border-radius: 999px;
		font-size: 12px;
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

	.num {
		text-align: right;
	}
	.tabular {
		font-variant-numeric: tabular-nums;
	}
	.muted {
		color: #8a847a;
	}

	.err-count {
		display: inline-flex;
		padding: 2px 8px;
		border-radius: 999px;
		background: #fde9e9;
		color: #a33131;
		font-size: 12px;
		font-weight: 600;
	}

	.actions-col {
		text-align: right;
	}

	.btn-link {
		background: none;
		border: none;
		color: #b65335;
		font-size: 12.5px;
		font-weight: 600;
		cursor: pointer;
	}

	.btn-link:hover {
		text-decoration: underline;
	}

	.loading-box,
	.empty-box {
		padding: 48px 24px;
		text-align: center;
		color: #68645c;
	}

	.empty-title {
		margin: 0 0 4px;
		font-weight: 600;
		color: #20201d;
	}

	.empty-sub {
		margin: 0;
		font-size: 13px;
	}


	@media (max-width: 640px) {
		.table-card {
			max-width: 100%;
			box-sizing: border-box;
		}

		.jobs-table thead th,
		.jobs-table tbody td {
			padding: 10px 12px;
		}

		.jobs-table thead th,
		.domain-pill,
		.status-badge,
		.err-count {
			font-size: 13px;
		}

		.btn-link {
			min-height: 44px;
			display: inline-flex;
			align-items: center;
			font-size: 13px;
		}
	}
</style>