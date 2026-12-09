<script>
	import { api } from '$lib/api.js';
	import {
		DATA_DOMAINS,
		CONNECTORS,
		downloadCsvTemplate,
		formatNumber
	} from './sourceMeta.js';

	let { open = false, onClose, onSuccess } = $props();

	let activeTab = $state('upload'); // 'upload' | 'connect'

	// Tab 1: Upload File state
	let uploadDomain = $state('products');
	let uploadSourceName = $state('');
	let selectedFile = $state(null);
	let dragActive = $state(false);
	let uploading = $state(false);
	let uploadError = $state('');
	let uploadResult = $state(null);

	// Tab 2: Connect Integration state
	let selectedProvider = $state(CONNECTORS[0].provider);
	let connectorName = $state('');
	let connectorDomain = $state('bom');
	let syncFrequency = $state('daily');
	let workspaceHint = $state('');
	let connecting = $state(false);
	let connectError = $state('');

	let selectedConnector = $derived(
		CONNECTORS.find((c) => c.provider === selectedProvider) || CONNECTORS[0]
	);

	$effect(() => {
		if (!open) {
			resetState();
		}
	});

	function resetState() {
		activeTab = 'upload';
		uploadDomain = 'products';
		uploadSourceName = '';
		selectedFile = null;
		dragActive = false;
		uploading = false;
		uploadError = '';
		uploadResult = null;
		selectedProvider = CONNECTORS[0].provider;
		connectorName = '';
		connectorDomain = 'bom';
		syncFrequency = 'daily';
		workspaceHint = '';
		connecting = false;
		connectError = '';
	}

	function handleWindowKeydown(e) {
		if (open && e.key === 'Escape') {
			onClose?.();
		}
	}

	function handleFilePicked(file) {
		if (!file) return;
		const ext = file.name.split('.').pop()?.toLowerCase();
		if (!['csv', 'xlsx', 'xls'].includes(ext || '')) {
			uploadError = 'Please select a .csv or .xlsx file.';
			return;
		}
		uploadError = '';
		uploadResult = null;
		selectedFile = file;
		if (!uploadSourceName.trim()) {
			uploadSourceName = file.name.replace(/\.[^/.]+$/, '');
		}
	}

	function handleDrop(e) {
		e.preventDefault();
		dragActive = false;
		const file = e.dataTransfer?.files?.[0];
		handleFilePicked(file);
	}

	async function handleUploadSubmit(e) {
		e.preventDefault();
		if (!selectedFile) {
			uploadError = 'Choose a CSV or Excel file to upload.';
			return;
		}
		uploading = true;
		uploadError = '';

		try {
			const res = await api.uploadSourceFile({
				file: selectedFile,
				data_domain: uploadDomain,
				source_name: uploadSourceName.trim() || undefined
			});
			uploadResult = res;
			onSuccess?.({ type: 'upload', ...res });
		} catch (err) {
			uploadError = err?.message || 'File upload failed.';
		} finally {
			uploading = false;
		}
	}

	async function handleConnectSubmit(e) {
		e.preventDefault();
		const name = connectorName.trim() || `${selectedConnector.name} — ${connectorDomain.toUpperCase()}`;
		connecting = true;
		connectError = '';

		try {
			const source = await api.createSource({
				name,
				provider: selectedConnector.provider,
				source_type: selectedConnector.source_type,
				data_domain: connectorDomain,
				sync_frequency: syncFrequency,
				status: 'connected',
				config_json: workspaceHint.trim() ? { endpoint_or_workspace: workspaceHint.trim() } : {}
			});
			onSuccess?.({ type: 'connect', source });
			onClose?.();
		} catch (err) {
			connectError = err?.message || 'Could not connect integration.';
		} finally {
			connecting = false;
		}
	}
</script>

<svelte:window onkeydown={handleWindowKeydown} />

{#if open}
	<div
		class="modal-backdrop"
		role="presentation"
		onclick={() => onClose?.()}
	>
		<div
			class="modal-card"
			role="dialog"
			aria-modal="true"
			aria-labelledby="add-source-title"
			onclick={(e) => e.stopPropagation()}
		>
			<header class="modal-header">
				<div>
					<h2 id="add-source-title">Add Data Source</h2>
					<p class="modal-sub">
						Ingest apparel BOMs, material specs, supplier lists, or factory energy data.
					</p>
				</div>
				<button
					type="button"
					class="btn-close"
					aria-label="Close modal"
					onclick={() => onClose?.()}
				>
					✕
				</button>
			</header>

			<!-- Tabs -->
			<div class="tab-bar" role="tablist">
				<button
					type="button"
					role="tab"
					aria-selected={activeTab === 'upload'}
					class="tab-btn"
					class:active={activeTab === 'upload'}
					onclick={() => (activeTab = 'upload')}
				>
					Upload File (CSV / Excel)
				</button>
				<button
					type="button"
					role="tab"
					aria-selected={activeTab === 'connect'}
					class="tab-btn"
					class:active={activeTab === 'connect'}
					onclick={() => (activeTab = 'connect')}
				>
					Connect Integration
				</button>
			</div>

			<div class="modal-body">
				{#if activeTab === 'upload'}
					<form class="form-stack" onsubmit={handleUploadSubmit}>
						<div class="form-row-2">
							<label class="field">
								<span class="field-label">Data Domain</span>
								<select bind:value={uploadDomain} onchange={() => (uploadResult = null)}>
									{#each DATA_DOMAINS as dom (dom.value)}
										<option value={dom.value}>{dom.label}</option>
									{/each}
								</select>
							</label>

							<label class="field">
								<span class="field-label">Source Name (optional)</span>
								<input
									type="text"
									placeholder="e.g. FW26 Factory Energy Bills"
									bind:value={uploadSourceName}
								/>
							</label>
						</div>

						<div class="template-bar">
							<span>Need the expected columns for this domain?</span>
							<button
								type="button"
								class="link-btn"
								onclick={() => downloadCsvTemplate(uploadDomain)}
							>
								Download sample CSV template ↓
							</button>
						</div>

						<!-- Drag & Drop Zone -->
						<div
							class="dropzone"
							class:drag-active={dragActive}
							class:has-file={Boolean(selectedFile)}
							ondragover={(e) => {
								e.preventDefault();
								dragActive = true;
							}}
							ondragleave={() => (dragActive = false)}
							ondrop={handleDrop}
						>
							<input
								id="source-file-input"
								type="file"
								accept=".csv,.xlsx,.xls"
								class="sr-input"
								onchange={(e) => handleFilePicked(e.currentTarget.files?.[0])}
							/>

							{#if selectedFile}
								<div class="file-picked">
									<div class="file-badge">FILE</div>
									<div class="file-meta">
										<strong>{selectedFile.name}</strong>
										<span class="tabular">
											{(selectedFile.size / 1024).toFixed(1)} KB
										</span>
									</div>
									<label for="source-file-input" class="btn-outline sm">Replace</label>
								</div>
							{:else}
								<p class="drop-title">Drag and drop your CSV or Excel file here</p>
								<p class="drop-sub">Supports .csv and .xlsx up to 25 MB</p>
								<label for="source-file-input" class="btn-outline sm">Browse Files</label>
							{/if}
						</div>

						{#if uploadError}
							<div class="alert alert-error">{uploadError}</div>
						{/if}

						{#if uploadResult?.job}
							{@const job = uploadResult.job}
							{@const errs = job.validation_errors_json || []}
							<div
								class="result-box"
								class:result-warn={job.status === 'completed_with_warnings'}
								class:result-err={job.status === 'failed'}
							>
								<div class="result-head">
									<strong>
										{#if job.status === 'completed'}
											Import succeeded
										{:else if job.status === 'completed_with_warnings'}
											Imported with warnings
										{:else}
											Import failed validation
										{/if}
									</strong>
									<span class="tabular">
										{formatNumber(job.rows_imported)} / {formatNumber(job.rows_total)} rows imported
									</span>
								</div>

								{#if errs.length > 0}
									<ul class="result-errors">
										{#each errs.slice(0, 4) as err, i (i)}
											<li>
												<strong>
													{err.row != null ? `Row ${err.row}` : 'File'}{err.column
														? ` (${err.column})`
														: ''}:
												</strong>
												{err.message}
											</li>
										{/each}
										{#if errs.length > 4}
											<li class="more-note">
												+ {errs.length - 4} more warnings (view full log in Source Drawer)
											</li>
										{/if}
									</ul>
								{/if}
							</div>
						{/if}

						<footer class="modal-footer">
							<button type="button" class="btn-outline" onclick={() => onClose?.()}>
								{uploadResult ? 'Done' : 'Cancel'}
							</button>
							<button
								type="submit"
								class="btn-primary"
								disabled={uploading || !selectedFile}
							>
								{uploading ? 'Validating & Importing…' : 'Upload & Validate'}
							</button>
						</footer>
					</form>
				{:else}
					<form class="form-stack" onsubmit={handleConnectSubmit}>
						<div class="connector-grid">
							{#each CONNECTORS as conn (conn.provider)}
								<button
									type="button"
									class="connector-tile"
									class:selected={selectedProvider === conn.provider}
									onclick={() => {
										selectedProvider = conn.provider;
										connectError = '';
									}}
								>
									<div class="tile-top">
										<span class="tile-name">{conn.name}</span>
										<span class="tile-badge">{conn.badge}</span>
									</div>
									<p class="tile-desc">{conn.description}</p>
								</button>
							{/each}
						</div>

						<div class="form-row-2">
							<label class="field">
								<span class="field-label">Connection Name</span>
								<input
									type="text"
									placeholder="e.g. {selectedConnector.name} — Production"
									bind:value={connectorName}
								/>
							</label>

							<label class="field">
								<span class="field-label">Primary Data Domain</span>
								<select bind:value={connectorDomain}>
									{#each DATA_DOMAINS as dom (dom.value)}
										<option value={dom.value}>{dom.label}</option>
									{/each}
								</select>
							</label>
						</div>

						<div class="form-row-2">
							<label class="field">
								<span class="field-label">Sync Frequency</span>
								<select bind:value={syncFrequency}>
									<option value="realtime">Real-time (Webhook)</option>
									<option value="daily">Daily</option>
									<option value="weekly">Weekly</option>
									<option value="manual">Manual only</option>
								</select>
							</label>

							<label class="field">
								<span class="field-label">Workspace / Tenant ID (optional)</span>
								<input
									type="text"
									placeholder="e.g. eu-west-prod-01"
									bind:value={workspaceHint}
								/>
							</label>
						</div>

						{#if connectError}
							<div class="alert alert-error">{connectError}</div>
						{/if}

						<footer class="modal-footer">
							<button type="button" class="btn-outline" onclick={() => onClose?.()}>
								Cancel
							</button>
							<button type="submit" class="btn-primary" disabled={connecting}>
								{connecting ? 'Connecting…' : `Connect ${selectedConnector.name}`}
							</button>
						</footer>
					</form>
				{/if}
			</div>
		</div>
	</div>
{/if}

<style>
	.modal-backdrop {
		position: fixed;
		inset: 0;
		background: rgba(32, 32, 29, 0.4);
		backdrop-filter: blur(2px);
		display: flex;
		align-items: center;
		justify-content: center;
		padding: 20px;
		z-index: 110;
	}

	.modal-card {
		width: min(640px, 100%);
		max-height: 90vh;
		background: #ffffff;
		border: 1px solid #e5e0d5;
		border-radius: 14px;
		box-shadow: 0 20px 50px rgba(32, 32, 29, 0.16);
		display: flex;
		flex-direction: column;
		overflow: hidden;
	}

	.modal-header {
		display: flex;
		align-items: flex-start;
		justify-content: space-between;
		gap: 12px;
		padding: 20px 24px 14px;
	}

	.modal-header h2 {
		margin: 0;
		font-size: 18px;
		font-weight: 700;
		color: #20201d;
	}

	.modal-sub {
		margin: 4px 0 0;
		font-size: 13px;
		color: #68645c;
	}

	.btn-close {
		width: 30px;
		height: 30px;
		border-radius: 8px;
		border: 1px solid #e5e0d5;
		background: #ffffff;
		color: #68645c;
		cursor: pointer;
	}

	.btn-close:hover {
		background: #faf8f2;
		color: #20201d;
	}

	.tab-bar {
		display: flex;
		gap: 4px;
		padding: 0 24px;
		border-bottom: 1px solid #e5e0d5;
	}

	.tab-btn {
		padding: 10px 14px;
		background: none;
		border: none;
		border-bottom: 2px solid transparent;
		font-size: 13.5px;
		font-weight: 600;
		color: #68645c;
		cursor: pointer;
		margin-bottom: -1px;
	}

	.tab-btn.active {
		color: #b65335;
		border-bottom-color: #b65335;
	}

	.modal-body {
		padding: 20px 24px 22px;
		overflow-y: auto;
	}

	.form-stack {
		display: flex;
		flex-direction: column;
		gap: 16px;
	}

	.form-row-2 {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 12px;
	}

	.field {
		display: flex;
		flex-direction: column;
		gap: 6px;
	}

	.field-label {
		font-size: 12.5px;
		font-weight: 600;
		color: #4b473f;
	}

	.field input,
	.field select {
		padding: 9px 11px;
		border-radius: 8px;
		border: 1px solid #d4cec2;
		background: #ffffff;
		color: #20201d;
		font-size: 13.5px;
		font-family: inherit;
	}

	.field input:focus,
	.field select:focus {
		outline: none;
		border-color: #b65335;
		box-shadow: 0 0 0 3px rgba(182, 83, 53, 0.12);
	}

	.template-bar {
		display: flex;
		align-items: center;
		justify-content: space-between;
		flex-wrap: wrap;
		gap: 8px;
		padding: 10px 12px;
		border-radius: 8px;
		background: #faf8f2;
		border: 1px solid #ece7dc;
		font-size: 12.5px;
		color: #68645c;
	}

	.link-btn {
		background: none;
		border: none;
		padding: 0;
		color: #b65335;
		font-size: 12.5px;
		font-weight: 600;
		cursor: pointer;
	}

	.link-btn:hover {
		text-decoration: underline;
	}

	.dropzone {
		position: relative;
		border: 1.5px dashed #cfc7b8;
		border-radius: 10px;
		background: #faf8f2;
		padding: 26px 18px;
		text-align: center;
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 6px;
		transition: border-color 0.15s ease, background-color 0.15s ease;
	}

	.dropzone.drag-active {
		border-color: #b65335;
		background: #fdf6f2;
	}

	.dropzone.has-file {
		border-style: solid;
		background: #ffffff;
		padding: 14px 16px;
	}

	.sr-input {
		position: absolute;
		width: 1px;
		height: 1px;
		overflow: hidden;
		clip: rect(0 0 0 0);
	}

	.drop-title {
		margin: 0;
		font-size: 14px;
		font-weight: 600;
		color: #20201d;
	}

	.drop-sub {
		margin: 0 0 8px;
		font-size: 12.5px;
		color: #8a847a;
	}

	.file-picked {
		width: 100%;
		display: flex;
		align-items: center;
		gap: 12px;
		text-align: left;
	}

	.file-badge {
		padding: 6px 8px;
		border-radius: 7px;
		background: #faf4eb;
		border: 1px solid #e8dcc8;
		color: #8a5628;
		font-size: 11px;
		font-weight: 700;
	}

	.file-meta {
		flex: 1;
		min-width: 0;
		display: flex;
		flex-direction: column;
		gap: 2px;
	}

	.file-meta strong {
		font-size: 13.5px;
		color: #20201d;
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}

	.file-meta span {
		font-size: 12px;
		color: #8a847a;
	}

	.connector-grid {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 10px;
	}

	.connector-tile {
		text-align: left;
		padding: 12px 13px;
		border-radius: 10px;
		border: 1px solid #e5e0d5;
		background: #faf8f2;
		cursor: pointer;
		display: flex;
		flex-direction: column;
		gap: 6px;
		transition: all 0.14s ease;
	}

	.connector-tile:hover {
		border-color: #c7bfb0;
		background: #ffffff;
	}

	.connector-tile.selected {
		border-color: #b65335;
		background: #fffaf7;
		box-shadow: 0 0 0 2px rgba(182, 83, 53, 0.14);
	}

	.tile-top {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 8px;
	}

	.tile-name {
		font-size: 13.5px;
		font-weight: 700;
		color: #20201d;
	}

	.tile-badge {
		padding: 2px 7px;
		border-radius: 999px;
		background: #f0ebe0;
		color: #68645c;
		font-size: 11px;
		font-weight: 600;
	}

	.tile-desc {
		margin: 0;
		font-size: 12px;
		line-height: 1.4;
		color: #68645c;
	}

	.alert-error {
		padding: 10px 12px;
		border-radius: 8px;
		background: #fde9e9;
		border: 1px solid #f2c8c8;
		color: #a33131;
		font-size: 13px;
	}

	.result-box {
		padding: 12px 14px;
		border-radius: 9px;
		background: #e4f6ea;
		border: 1px solid #bce3ca;
		color: #17753a;
		font-size: 13px;
	}

	.result-box.result-warn {
		background: #fff4dc;
		border-color: #ecd39c;
		color: #8a6100;
	}

	.result-box.result-err {
		background: #fde9e9;
		border-color: #f2c8c8;
		color: #a33131;
	}

	.result-head {
		display: flex;
		justify-content: space-between;
		gap: 10px;
	}

	.result-errors {
		margin: 8px 0 0;
		padding-left: 18px;
		font-size: 12px;
		display: flex;
		flex-direction: column;
		gap: 4px;
	}

	.more-note {
		list-style: none;
		margin-left: -18px;
		font-style: italic;
	}

	.modal-footer {
		display: flex;
		justify-content: flex-end;
		gap: 10px;
		padding-top: 6px;
		border-top: 1px solid #f0ece3;
	}

	.btn-primary {
		padding: 9px 16px;
		border-radius: 8px;
		border: none;
		background: #b65335;
		color: #ffffff;
		font-size: 13.5px;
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
		font-size: 13.5px;
		font-weight: 500;
		cursor: pointer;
		display: inline-flex;
		align-items: center;
		justify-content: center;
	}

	.btn-outline:hover {
		background: #faf8f2;
	}

	.btn-outline.sm {
		padding: 6px 12px;
		font-size: 12.5px;
	}

	.tabular {
		font-variant-numeric: tabular-nums;
	}

	@media (max-width: 640px) {
		.modal-backdrop {
			padding: 12px;
		}

		.modal-card {
			width: 100%;
			max-height: calc(100vh - 24px);
			box-sizing: border-box;
		}

		.modal-header {
			padding: 14px 16px 12px;
		}

		.modal-header h2 {
			font-size: 16px;
		}

		.btn-close {
			min-width: 44px;
			min-height: 44px;
			flex-shrink: 0;
		}

		.tab-bar {
			padding: 0 16px;
			overflow-x: auto;
		}

		.tab-btn {
			min-height: 44px;
			padding: 10px 12px;
			white-space: nowrap;
			flex-shrink: 0;
		}

		.modal-body {
			padding: 16px;
		}

		.form-row-2,
		.connector-grid {
			grid-template-columns: 1fr;
		}

		.field-label {
			font-size: 13px;
		}

		.field input,
		.field select {
			width: 100%;
			min-height: 44px;
			box-sizing: border-box;
			font-size: 14px;
		}

		.link-btn {
			min-height: 44px;
			display: inline-flex;
			align-items: center;
			font-size: 13px;
		}

		.dropzone {
			padding: 20px 14px;
		}

		.file-picked {
			flex-wrap: wrap;
		}

		.connector-tile {
			min-height: 44px;
		}

		.tile-desc {
			font-size: 13px;
		}

		.result-head {
			flex-direction: column;
			gap: 4px;
		}

		.result-errors {
			font-size: 13px;
		}

		.modal-footer {
			flex-direction: column-reverse;
			gap: 8px;
		}

		.btn-primary,
		.btn-outline {
			width: 100%;
			min-height: 44px;
			font-size: 14px;
		}
	}

	
</style>