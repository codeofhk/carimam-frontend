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
		sources = [],
		loading = false,
		syncingIds = new Set(),
		onSelect,
		onSync,
		onAddClick
	} = $props();

	function handleRowKeydown(e, source) {
		if (e.key === 'Enter' || e.key === ' ') {
			e.preventDefault();
			onSelect?.(source);
		}
	}

	function getProviderGlyph(source) {
		if (source.source_type === 'file_upload') return 'CSV';
		if (source.provider === 'sap') return 'SAP';
		if (source.provider === 'netsuite') return 'NS';
		if (source.provider === 'centric_plm') return 'PLM';
		if (source.provider === 'trustrace') return 'TT';
		if (source.provider === 'higg_index') return 'HG';
		return 'API';
	}
</script>

<div class="table-card">
	{#if loading && sources.length === 0}
		<div class="table-scroll">
			<table class="sources-table">
				<thead>
					<tr>
						<th>Source</th>
						<th>Data Domain</th>
						<th>Method</th>
						<th class="num">Records</th>
						<th>Status</th>
						<th>Last Synced</th>
						<th class="actions-col">Actions</th>
					</tr>
				</thead>
				<tbody>
					{#each [0, 1, 2, 3, 4] as row (row)}
						<tr>
							<td><div class="skel skel-lg"></div></td>
							<td><div class="skel skel-sm"></div></td>
							<td><div class="skel skel-sm"></div></td>
							<td class="num"><div class="skel skel-xs"></div></td>
							<td><div class="skel skel-sm"></div></td>
							<td><div class="skel skel-sm"></div></td>
							<td class="actions-col"><div class="skel skel-sm"></div></td>
						</tr>
					{/each}
				</tbody>
			</table>
		</div>
	{:else if sources.length === 0}
		<div class="empty-state">
			<div class="empty-icon" aria-hidden="true">
				<svg width="24" height="24" viewBox="0 0 24 24" fill="none">
					<path
						d="M12 3L4 7.5L12 12L20 7.5L12 3Z"
						stroke="#8A847A"
						stroke-width="1.6"
						stroke-linejoin="round"
					/>
					<path
						d="M4 12L12 16.5L20 12"
						stroke="#8A847A"
						stroke-width="1.6"
						stroke-linecap="round"
						stroke-linejoin="round"
					/>
					<path
						d="M4 16.5L12 21L20 16.5"
						stroke="#8A847A"
						stroke-width="1.6"
						stroke-linecap="round"
						stroke-linejoin="round"
					/>
				</svg>
			</div>
			<h3>No data sources connected yet</h3>
			<p>
				Connect your ERP, PLM, or upload CSV/Excel sheets for BOMs, materials,
				and factory energy bills to calculate accurate LCAs and EU ESPR DPPs.
			</p>
			<button type="button" class="btn-primary" onclick={() => onAddClick?.()}>
				+ Add Source
			</button>
		</div>
	{:else}
		<div class="table-scroll">
			<table class="sources-table">
				<thead>
					<tr>
						<th>Source</th>
						<th>Data Domain</th>
						<th>Method</th>
						<th class="num">Records</th>
						<th>Status</th>
						<th>Last Synced</th>
						<th class="actions-col">Actions</th>
					</tr>
				</thead>
				<tbody>
					{#each sources as source (source.id)}
						{@const isSyncing = syncingIds.has(source.id) || source.status === 'syncing'}
						{@const badge = getStatusMeta(
							isSyncing ? 'syncing' : source.status,
							source.open_warnings_count || 0
						)}
						<tr
							class="clickable-row"
							tabindex="0"
							onclick={() => onSelect?.(source)}
							onkeydown={(e) => handleRowKeydown(e, source)}
						>
							<td>
								<div class="source-cell">
									<div
										class="provider-badge"
										class:file-badge={source.source_type === 'file_upload'}
									>
										{getProviderGlyph(source)}
									</div>
									<div class="source-text">
										<span class="source-name">{source.name}</span>
										<span class="source-sub">
											{getProviderLabel(source.provider)}
											{#if source.sync_frequency && source.sync_frequency !== 'manual'}
												· {source.sync_frequency}
											{/if}
										</span>
									</div>
								</div>
							</td>

							<td>
								<span class="domain-pill">
									{getDomainLabel(source.data_domain)}
								</span>
							</td>

							<td class="muted-cell">
								{getMethodLabel(source.source_type, source.provider)}
							</td>

							<td class="num tabular">
								{formatNumber(source.records_count)}
							</td>

							<td>
								<span class="status-badge tone-{badge.tone}">
									<span class="dot"></span>
									{badge.label}
								</span>
							</td>

							<td class="muted-cell tabular">
								{formatRelativeTime(source.last_synced_at)}
							</td>

							<td class="actions-col">
								<div class="row-actions">
									<button
										type="button"
										class="btn-sync"
										disabled={isSyncing || source.status === 'disconnected'}
										onclick={(e) => {
											e.stopPropagation();
											onSync?.(source);
										}}
									>
										{isSyncing ? 'Syncing…' : 'Sync now'}
									</button>
									<button
										type="button"
										class="btn-icon"
										title="Inspect source details"
										aria-label="Open {source.name} details"
										onclick={(e) => {
											e.stopPropagation();
											onSelect?.(source);
										}}
									>
										↗
									</button>
								</div>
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
		box-shadow: 0 1px 2px rgba(32, 32, 29, 0.02);
	}

	.table-scroll {
		width: 100%;
		overflow-x: auto;
	}

	.sources-table {
		width: 100%;
		border-collapse: collapse;
		text-align: left;
		font-size: 13.5px;
	}

	.sources-table thead th {
		background: #faf8f2;
		color: #68645c;
		font-size: 11.5px;
		font-weight: 600;
		text-transform: uppercase;
		letter-spacing: 0.04em;
		padding: 12px 16px;
		border-bottom: 1px solid #e5e0d5;
		white-space: nowrap;
	}

	.sources-table tbody td {
		padding: 14px 16px;
		border-bottom: 1px solid #f0ece3;
		color: #20201d;
		vertical-align: middle;
	}

	.sources-table tbody tr:last-child td {
		border-bottom: none;
	}

	.clickable-row {
		cursor: pointer;
		transition: background-color 0.14s ease;
	}

	.clickable-row:hover,
	.clickable-row:focus-visible {
		background: #faf8f2;
		outline: none;
	}

	.source-cell {
		display: flex;
		align-items: center;
		gap: 12px;
		min-width: 220px;
	}

	.provider-badge {
		width: 34px;
		height: 34px;
		border-radius: 8px;
		background: #f3f0e8;
		border: 1px solid #e5e0d5;
		color: #20201d;
		font-size: 10.5px;
		font-weight: 700;
		letter-spacing: 0.02em;
		display: flex;
		align-items: center;
		justify-content: center;
		flex-shrink: 0;
	}

	.provider-badge.file-badge {
		background: #faf4eb;
		border-color: #e8dcc8;
		color: #8a5628;
	}

	.source-text {
		display: flex;
		flex-direction: column;
		gap: 2px;
		min-width: 0;
	}

	.source-name {
		font-weight: 600;
		color: #20201d;
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}

	.source-sub {
		font-size: 12px;
		color: #8a847a;
		text-transform: capitalize;
	}

	.domain-pill {
		display: inline-flex;
		align-items: center;
		padding: 3px 10px;
		border-radius: 999px;
		background: #f3f0e8;
		border: 1px solid #e8e1d4;
		color: #4b473f;
		font-size: 12px;
		font-weight: 500;
		white-space: nowrap;
	}

	.muted-cell {
		color: #68645c;
		white-space: nowrap;
	}

	.num {
		text-align: right;
	}

	.tabular {
		font-variant-numeric: tabular-nums;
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

	.status-badge .dot {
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

	.actions-col {
		text-align: right;
		white-space: nowrap;
	}

	.row-actions {
		display: inline-flex;
		align-items: center;
		gap: 6px;
	}

	.btn-sync {
		padding: 5px 10px;
		border-radius: 7px;
		border: 1px solid #d4cec2;
		background: #ffffff;
		color: #20201d;
		font-size: 12px;
		font-weight: 500;
		cursor: pointer;
		transition: background-color 0.14s ease, border-color 0.14s ease;
	}

	.btn-sync:hover:not(:disabled) {
		background: #faf8f2;
		border-color: #bfb7a8;
	}

	.btn-sync:disabled {
		opacity: 0.55;
		cursor: not-allowed;
	}

	.btn-icon {
		width: 28px;
		height: 28px;
		border-radius: 7px;
		border: 1px solid #e5e0d5;
		background: #ffffff;
		color: #68645c;
		font-size: 13px;
		cursor: pointer;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		transition: all 0.14s ease;
	}

	.btn-icon:hover {
		background: #f3f0e8;
		color: #20201d;
	}

	.empty-state {
		padding: 56px 24px;
		text-align: center;
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 10px;
	}

	.empty-icon {
		width: 48px;
		height: 48px;
		border-radius: 12px;
		background: #faf8f2;
		border: 1px solid #e5e0d5;
		display: flex;
		align-items: center;
		justify-content: center;
		margin-bottom: 4px;
	}

	.empty-state h3 {
		margin: 0;
		font-size: 16px;
		font-weight: 600;
		color: #20201d;
	}

	.empty-state p {
		margin: 0 0 8px;
		max-width: 440px;
		font-size: 13.5px;
		line-height: 1.5;
		color: #68645c;
	}

	.btn-primary {
		padding: 9px 16px;
		border-radius: 8px;
		border: none;
		background: #b65335;
		color: #ffffff;
		font-size: 13.5px;
		font-weight: 500;
		cursor: pointer;
	}

	.btn-primary:hover {
		background: #9e472d;
	}

	.skel {
		height: 14px;
		border-radius: 5px;
		background: linear-gradient(90deg, #f3f0e8 25%, #ece7dc 50%, #f3f0e8 75%);
		background-size: 200% 100%;
		animation: shimmer 1.4s infinite linear;
	}

	.skel-lg {
		width: 190px;
	}
	.skel-sm {
		width: 78px;
	}
	.skel-xs {
		width: 44px;
		margin-left: auto;
	}

	@keyframes shimmer {
		0% {
			background-position: 200% 0;
		}
		100% {
			background-position: -200% 0;
		}
	}
</style>