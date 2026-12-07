<script>
	import { api } from '$lib/api.js';
	import SourcesKpiStrip from '$lib/components/sources/SourcesKpiStrip.svelte';
	import SourcesTable from '$lib/components/sources/SourcesTable.svelte';
	import IngestionJobsTable from '$lib/components/sources/IngestionJobsTable.svelte';
	import SourceDrawer from '$lib/components/sources/SourceDrawer.svelte';
	import AddSourceModal from '$lib/components/sources/AddSourceModal.svelte';
	import { DATA_DOMAINS, downloadCsvTemplate } from '$lib/components/sources/sourceMeta.js';

	// Core data state
	let summary = $state(null);
	let sources = $state([]);
	let jobs = $state([]);

	// Loading & error state
	let loadingSummary = $state(true);
	let loadingSources = $state(true);
	let loadingJobs = $state(false);
	let pageError = $state('');
	let toastMessage = $state('');

	// Toolbar filters & view mode
	let search = $state('');
	let domainFilter = $state('');
	let statusFilter = $state('');
	let activeView = $state('sources'); // 'sources' | 'history'

	// Drawer, modal & template menu state
	let drawerOpen = $state(false);
	let selectedSourceDetail = $state(null);
	let loadingDetail = $state(false);
	let addModalOpen = $state(false);
	let templatesMenuOpen = $state(false);
	let syncingIds = $state(new Set());

	let toastTimer = null;
	let searchDebounce = null;

	function showToast(msg) {
		toastMessage = msg;
		clearTimeout(toastTimer);
		toastTimer = setTimeout(() => {
			toastMessage = '';
		}, 3500);
	}

	async function fetchSummary() {
		loadingSummary = true;
		try {
			summary = await api.getSourcesSummary();
		} catch (err) {
			pageError = err?.message || 'Failed to load sources summary.';
		} finally {
			loadingSummary = false;
		}
	}

	async function fetchSources() {
		loadingSources = true;
		pageError = '';
		try {
			const params = {};
			if (search.trim()) params.search = search.trim();
			if (domainFilter) params.domain = domainFilter;
			if (statusFilter) params.status = statusFilter;
			sources = (await api.listSources(params)) || [];
		} catch (err) {
			pageError = err?.message || 'Failed to load data sources.';
		} finally {
			loadingSources = false;
		}
	}

	async function fetchJobs() {
		loadingJobs = true;
		try {
			jobs = (await api.listIngestionJobs({ limit: 50 })) || [];
		} catch (err) {
			pageError = err?.message || 'Failed to load import history.';
		} finally {
			loadingJobs = false;
		}
	}

	async function refreshAll() {
		await Promise.all([
			fetchSummary(),
			fetchSources(),
			activeView === 'history' ? fetchJobs() : Promise.resolve()
		]);
	}

	// Initial load & reactive filter updates
	$effect(() => {
		fetchSummary();
	});

	$effect(() => {
		// Track filter dependencies explicitly
		const _s = search;
		const _d = domainFilter;
		const _st = statusFilter;

		clearTimeout(searchDebounce);
		searchDebounce = setTimeout(() => {
			fetchSources();
		}, _s ? 220 : 0);

		return () => clearTimeout(searchDebounce);
	});

	$effect(() => {
		if (activeView === 'history') {
			fetchJobs();
		}
	});

	async function openSourceDrawer(sourceOrId) {
		const id = typeof sourceOrId === 'object' ? sourceOrId.id : sourceOrId;
		if (!id) return;

		drawerOpen = true;
		loadingDetail = true;
		if (typeof sourceOrId === 'object') {
			selectedSourceDetail = sourceOrId;
		}

		try {
			selectedSourceDetail = await api.getSourceDetail(id);
		} catch (err) {
			pageError = err?.message || 'Could not load source details.';
		} finally {
			loadingDetail = false;
		}
	}

	async function handleSyncSource(source) {
		if (!source?.id) return;
		const next = new Set(syncingIds);
		next.add(source.id);
		syncingIds = next;

		try {
			await api.syncSource(source.id);
			showToast(`Synced "${source.name}" successfully.`);
			await refreshAll();
			if (drawerOpen && selectedSourceDetail?.id === source.id) {
				selectedSourceDetail = await api.getSourceDetail(source.id);
			}
		} catch (err) {
			pageError = err?.message || `Failed to sync "${source.name}".`;
		} finally {
			const updated = new Set(syncingIds);
			updated.delete(source.id);
			syncingIds = updated;
		}
	}

	async function handleToggleDisconnect(source) {
		if (!source?.id) return;
		const nextStatus = source.status === 'disconnected' ? 'connected' : 'disconnected';
		try {
			await api.updateSource(source.id, { status: nextStatus });
			showToast(
				nextStatus === 'disconnected'
					? `Disconnected "${source.name}".`
					: `Reconnected "${source.name}".`
			);
			await refreshAll();
			if (drawerOpen && selectedSourceDetail?.id === source.id) {
				selectedSourceDetail = await api.getSourceDetail(source.id);
			}
		} catch (err) {
			pageError = err?.message || 'Could not update source status.';
		}
	}

	async function handleDeleteSource(source) {
		if (!source?.id) return;
		try {
			await api.deleteSource(source.id);
			drawerOpen = false;
			selectedSourceDetail = null;
			showToast(`Archived "${source.name}".`);
			await refreshAll();
		} catch (err) {
			pageError = err?.message || 'Could not archive source.';
		}
	}

	async function handleAddSuccess(payload) {
		await refreshAll();
		if (payload?.type === 'connect') {
			showToast(`Connected "${payload.source?.name}".`);
		} else if (payload?.type === 'upload') {
			showToast(`Processed "${payload.job?.file_name || 'file upload'}".`);
		}
	}
</script>

<svelte:window
	onclick={() => {
		if (templatesMenuOpen) templatesMenuOpen = false;
	}}
/>

<div class="sources-page">
	<!-- Header Row -->
	<header class="page-header">
		<div class="header-copy">
			<h1>Sources</h1>
			<p>
				Connect ERPs, PLMs, supplier portals, and spreadsheets to power your LCA &amp;
				DPP calculations.
			</p>
		</div>

		<div class="header-actions">
			<div class="dropdown-wrap" onclick={(e) => e.stopPropagation()}>
				<button
					type="button"
					class="btn-outline"
					aria-expanded={templatesMenuOpen}
					onclick={() => (templatesMenuOpen = !templatesMenuOpen)}
				>
					Download Templates ▾
				</button>

				{#if templatesMenuOpen}
					<div class="dropdown-menu" role="menu">
						<span class="dropdown-heading">CSV Import Templates</span>
						{#each DATA_DOMAINS as dom (dom.value)}
							<button
								type="button"
								class="dropdown-item"
								role="menuitem"
								onclick={() => {
									downloadCsvTemplate(dom.value);
									templatesMenuOpen = false;
									showToast(`Downloaded ${dom.label} CSV template.`);
								}}
							>
								<span>{dom.label}</span>
								<span class="csv-tag">.csv</span>
							</button>
						{/each}
					</div>
				{/if}
			</div>

			<button
				type="button"
				class="btn-primary"
				onclick={() => (addModalOpen = true)}
			>
				+ Add Source
			</button>
		</div>
	</header>

	<!-- Feedback Banners -->
	{#if pageError}
		<div class="banner banner-error" role="alert">
			<span>{pageError}</span>
			<button type="button" class="banner-close" onclick={() => (pageError = '')}>
				Dismiss
			</button>
		</div>
	{/if}

	{#if toastMessage}
		<div class="banner banner-success" role="status">
			<span>{toastMessage}</span>
		</div>
	{/if}

	<!-- KPI Strip -->
	<SourcesKpiStrip {summary} loading={loadingSummary} />

	<!-- Toolbar -->
	<section class="toolbar" aria-label="Filter and switch sources view">
		<div class="toolbar-left">
			{#if activeView === 'sources'}
				<div class="search-box">
					<span class="search-icon" aria-hidden="true">⌕</span>
					<input
						type="search"
						placeholder="Search sources..."
						bind:value={search}
					/>
				</div>

				<select
					class="filter-select"
					aria-label="Filter by data domain"
					bind:value={domainFilter}
				>
					<option value="">All Domains</option>
					{#each DATA_DOMAINS as dom (dom.value)}
						<option value={dom.value}>{dom.label}</option>
					{/each}
				</select>

				<select
					class="filter-select"
					aria-label="Filter by status"
					bind:value={statusFilter}
				>
					<option value="">All Statuses</option>
					<option value="connected">Connected</option>
					<option value="syncing">Syncing</option>
					<option value="error">Error</option>
					<option value="disconnected">Disconnected</option>
				</select>
			{:else}
				<span class="history-label">
					Showing latest ingestion runs across all connectors &amp; file uploads
				</span>
			{/if}
		</div>

		<div class="view-switcher" role="tablist" aria-label="Sources views">
			<button
				type="button"
				role="tab"
				aria-selected={activeView === 'sources'}
				class="switch-btn"
				class:active={activeView === 'sources'}
				onclick={() => (activeView = 'sources')}
			>
				All Sources
			</button>
			<button
				type="button"
				role="tab"
				aria-selected={activeView === 'history'}
				class="switch-btn"
				class:active={activeView === 'history'}
				onclick={() => (activeView = 'history')}
			>
				Import History
			</button>
		</div>
	</section>

	<!-- Main Content -->
	<main>
		{#if activeView === 'sources'}
			<SourcesTable
				{sources}
				loading={loadingSources}
				{syncingIds}
				onSelect={openSourceDrawer}
				onSync={handleSyncSource}
				onAddClick={() => (addModalOpen = true)}
			/>
		{:else}
			<IngestionJobsTable
				{jobs}
				loading={loadingJobs}
				onInspectSource={openSourceDrawer}
			/>
		{/if}
	</main>
</div>

<!-- Drawer & Modal -->
<SourceDrawer
	open={drawerOpen}
	source={selectedSourceDetail}
	loading={loadingDetail}
	syncing={selectedSourceDetail ? syncingIds.has(selectedSourceDetail.id) : false}
	onClose={() => (drawerOpen = false)}
	onSync={handleSyncSource}
	onToggleDisconnect={handleToggleDisconnect}
	onDelete={handleDeleteSource}
/>

<AddSourceModal
	open={addModalOpen}
	onClose={() => (addModalOpen = false)}
	onSuccess={handleAddSuccess}
/>

<style>
	.sources-page {
		min-height: 100%;
		background: #f6f4ee;
		color: #20201d;
		padding: 26px 32px 48px;
		display: flex;
		flex-direction: column;
		gap: 20px;
	}

	.page-header {
		display: flex;
		align-items: flex-start;
		justify-content: space-between;
		gap: 16px;
		flex-wrap: wrap;
	}

	.header-copy h1 {
		margin: 0;
		font-size: 26px;
		font-weight: 700;
		letter-spacing: -0.02em;
		color: #20201d;
	}

	.header-copy p {
		margin: 5px 0 0;
		font-size: 14px;
		color: #68645c;
		max-width: 640px;
	}

	.header-actions {
		display: flex;
		align-items: center;
		gap: 10px;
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
		transition: background-color 0.14s ease;
	}

	.btn-primary:hover {
		background: #9e472d;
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
		transition: background-color 0.14s ease, border-color 0.14s ease;
	}

	.btn-outline:hover {
		background: #faf8f2;
		border-color: #c4bdb0;
	}

	.dropdown-wrap {
		position: relative;
	}

	.dropdown-menu {
		position: absolute;
		top: calc(100% + 6px);
		right: 0;
		width: 220px;
		background: #ffffff;
		border: 1px solid #e5e0d5;
		border-radius: 10px;
		box-shadow: 0 10px 28px rgba(32, 32, 29, 0.1);
		padding: 6px;
		z-index: 40;
		display: flex;
		flex-direction: column;
		gap: 2px;
	}

	.dropdown-heading {
		padding: 6px 10px;
		font-size: 11px;
		font-weight: 700;
		text-transform: uppercase;
		letter-spacing: 0.05em;
		color: #8a847a;
	}

	.dropdown-item {
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding: 8px 10px;
		border: none;
		border-radius: 7px;
		background: transparent;
		color: #20201d;
		font-size: 13px;
		cursor: pointer;
		text-align: left;
	}

	.dropdown-item:hover {
		background: #faf8f2;
	}

	.csv-tag {
		font-size: 11px;
		color: #8a847a;
		font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
	}

	.banner {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 12px;
		padding: 10px 14px;
		border-radius: 9px;
		font-size: 13.5px;
	}

	.banner-error {
		background: #fde9e9;
		border: 1px solid #f0c9c9;
		color: #a33131;
	}

	.banner-success {
		background: #e4f6ea;
		border: 1px solid #bce3ca;
		color: #17753a;
	}

	.banner-close {
		background: none;
		border: none;
		color: inherit;
		font-size: 12.5px;
		font-weight: 600;
		cursor: pointer;
		text-decoration: underline;
	}

	.toolbar {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 12px;
		flex-wrap: wrap;
	}

	.toolbar-left {
		display: flex;
		align-items: center;
		gap: 10px;
		flex-wrap: wrap;
		flex: 1;
	}

	.search-box {
		position: relative;
		width: min(280px, 100%);
	}

	.search-icon {
		position: absolute;
		left: 11px;
		top: 50%;
		transform: translateY(-50%);
		color: #8a847a;
		font-size: 15px;
		pointer-events: none;
	}

	.search-box input {
		width: 100%;
		padding: 8px 12px 8px 32px;
		border-radius: 8px;
		border: 1px solid #d4cec2;
		background: #ffffff;
		color: #20201d;
		font-size: 13.5px;
	}

	.search-box input:focus,
	.filter-select:focus {
		outline: none;
		border-color: #b65335;
	}

	.filter-select {
		padding: 8px 12px;
		border-radius: 8px;
		border: 1px solid #d4cec2;
		background: #ffffff;
		color: #20201d;
		font-size: 13.5px;
		cursor: pointer;
	}

	.history-label {
		font-size: 13.5px;
		color: #68645c;
	}

	.view-switcher {
		display: inline-flex;
		padding: 3px;
		border-radius: 9px;
		background: #ece7dc;
		border: 1px solid #e1dacb;
	}

	.switch-btn {
		padding: 6px 13px;
		border-radius: 7px;
		border: none;
		background: transparent;
		color: #68645c;
		font-size: 13px;
		font-weight: 600;
		cursor: pointer;
		transition: all 0.14s ease;
	}

	.switch-btn.active {
		background: #ffffff;
		color: #20201d;
		box-shadow: 0 1px 2px rgba(32, 32, 29, 0.08);
	}

	@media (max-width: 760px) {
		.sources-page {
			padding: 18px 16px 36px;
		}
	}
</style>