<script>
	import { onMount } from 'svelte';
	import { api } from '$lib/api';

	let factories = $state([]);
	let loading = $state(true);
	let error = $state('');

	// Filters
	let search = $state('');
	let selectedCountry = $state('');
	let selectedStatus = $state('');
	let selectedYear = $state(2026);

	// Drawer state
	let selectedFactory = $state(null);
	let overview = $state(null);
	let drawerLoading = $state(false);
	let drawerYear = $state(2026);

	// Modals
	let showAddFactory = $state(false);
	let showAddBill = $state(false);
	let saving = $state(false);
	let modalError = $state('');

	let factoryForm = $state({
		name: '',
		code: '',
		country: 'India',
		country_code: 'IN',
		state: '',
		city: '',
		address: '',
		postal_code: '',
		status: 'active',
		notes: ''
	});

	let billForm = $state({
		year: 2026,
		energy_type: 'electricity',
		source: 'grid',
		from_date: '2026-01-01',
		to_date: '2026-01-31',
		consumption: '',
		uom: 'kWh',
		supplier_name: '',
		bill_number: '',
		amount: '',
		currency: 'INR',
		evidence_url: ''
	});

	async function loadFactories() {
		loading = true;
		error = '';
		try {
			const res = await api.getFactories({ year: selectedYear });
			factories = res?.factories ?? res?.items ?? (Array.isArray(res) ? res : []);
		} catch (err) {
			console.error('Failed to load factories:', err);
			error = err?.message || 'Could not load factories.';
			factories = [];
		} finally {
			loading = false;
		}
	}

	async function openDrawer(factory) {
		selectedFactory = factory;
		drawerYear = selectedYear;
		await loadOverview(factory.id, drawerYear);
	}

	async function loadOverview(factoryId, year) {
		drawerLoading = true;
		try {
			overview = await api.getFactoryOverview(factoryId, year);
		} catch (err) {
			console.error('Failed to load factory overview:', err);
			overview = null;
		} finally {
			drawerLoading = false;
		}
	}

	async function handleCreateFactory() {
		if (!factoryForm.name.trim() || !factoryForm.country.trim()) return;
		saving = true;
		modalError = '';
		try {
			await api.createFactory({
				...factoryForm,
				name: factoryForm.name.trim(),
				country: factoryForm.country.trim()
			});
			showAddFactory = false;
			factoryForm = {
				name: '',
				code: '',
				country: 'India',
				country_code: 'IN',
				state: '',
				city: '',
				address: '',
				postal_code: '',
				status: 'active',
				notes: ''
			};
			await loadFactories();
		} catch (err) {
			modalError = err?.message || err?.error || 'Failed to create factory.';
		} finally {
			saving = false;
		}
	}

	async function handleCreateBill() {
		if (!selectedFactory || !billForm.consumption) return;
		saving = true;
		modalError = '';
		try {
			await api.createFactoryEnergyBill(selectedFactory.id, {
				...billForm,
				year: Number(billForm.year),
				energy_profile_id: overview?.energy_profile?.id ?? null,
				consumption: Number(billForm.consumption),
				amount: billForm.amount ? Number(billForm.amount) : null
			});
			showAddBill = false;
			billForm.consumption = '';
			billForm.bill_number = '';
			billForm.amount = '';
			await loadOverview(selectedFactory.id, drawerYear);
			await loadFactories();
		} catch (err) {
			modalError = err?.message || err?.error || 'Failed to save energy bill.';
		} finally {
			saving = false;
		}
	}

	async function handleVerifyBill(bill) {
		if (!selectedFactory) return;
		await api.verifyFactoryEnergyBill(selectedFactory.id, bill.id, {});
		await loadOverview(selectedFactory.id, drawerYear);
		await loadFactories();
	}

	async function handleRejectBill(bill) {
		if (!selectedFactory) return;
		await api.rejectFactoryEnergyBill(selectedFactory.id, bill.id, {});
		await loadOverview(selectedFactory.id, drawerYear);
		await loadFactories();
	}

	// Derived metrics
	let uniqueCountries = $derived(
		[...new Set(factories.map((f) => f.country).filter(Boolean))].sort()
	);

	let filteredFactories = $derived.by(() => {
		const q = search.trim().toLowerCase();
		return factories.filter((f) => {
			const matchSearch =
				!q ||
				f.name?.toLowerCase().includes(q) ||
				f.code?.toLowerCase().includes(q) ||
				f.country?.toLowerCase().includes(q) ||
				f.city?.toLowerCase().includes(q);
			const matchCountry = !selectedCountry || f.country === selectedCountry;
			const matchStatus =
				!selectedStatus ||
				(selectedStatus === 'applied' && f.energy_status === 'applied') ||
				(selectedStatus === 'pending' && f.energy_status !== 'applied');
			return matchSearch && matchCountry && matchStatus;
		});
	});

	let summary = $derived.by(() => {
		const total = factories.length;
		const appliedCount = factories.filter((f) => f.energy_status === 'applied').length;
		const totalFootprint = factories.reduce((sum, f) => sum + (Number(f.footprint_tco2e) || 0), 0);
		const elecValues = factories
			.map((f) => Number(f.electricity_factor))
			.filter((v) => Number.isFinite(v) && v > 0);
		const avgElec = elecValues.length
			? elecValues.reduce((a, b) => a + b, 0) / elecValues.length
			: 0;

		return {
			total,
			appliedCount,
			appliedPct: total ? Math.round((appliedCount / total) * 100) : 0,
			totalFootprint: Math.round(totalFootprint * 10) / 10,
			avgElec: avgElec ? avgElec.toFixed(3) : '—'
		};
	});

	function fmtNum(val, digits = 2) {
		if (val === null || val === undefined || Number.isNaN(Number(val))) return '—';
		return Number(val).toLocaleString(undefined, { maximumFractionDigits: digits });
	}

	function exportCsv() {
		const headers = [
			'Name',
			'Code',
			'Country',
			'Footprint (tCO2e)',
			'Units Measured',
			'Electricity (kgCO2e/kWh)',
			'Heat (kgCO2e/MJ)',
			'Energy Status'
		];
		const rows = filteredFactories.map((f) => [
			f.name,
			f.code || '',
			f.country || '',
			f.footprint_tco2e ?? '',
			f.units_measured ?? '',
			f.electricity_factor ?? '',
			f.heat_factor ?? '',
			f.energy_status || 'No profile'
		]);
		const csv = [headers, ...rows]
			.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(','))
			.join('\n');
		const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
		const url = URL.createObjectURL(blob);
		const a = document.createElement('a');
		a.href = url;
		a.download = `carimam_factories_${selectedYear}.csv`;
		a.click();
		URL.revokeObjectURL(url);
	}

	onMount(loadFactories);
</script>

<div class="factories-page">
	<!-- Header -->
	<div class="page-header">
		<div>
			<h1 class="page-title">Factories</h1>
			<p class="page-subtitle">
				Manage manufacturing facilities, Tier 1–2 energy profiles, and primary utility bill verification
			</p>
		</div>
		<div class="header-actions">
			<button class="btn btn-secondary" onclick={exportCsv} disabled={filteredFactories.length === 0}>
				Export Factories CSV
			</button>
			<button
				class="btn btn-primary"
				onclick={() => {
					modalError = '';
					showAddFactory = true;
				}}
			>
				+ Add Factory
			</button>
		</div>
	</div>

	<!-- 4 Top KPI Cards -->
	<div class="kpi-grid">
		<div class="kpi-card">
			<div class="kpi-label">Total Factories</div>
			<div class="kpi-value">{summary.total}</div>
			<div class="kpi-meta">{uniqueCountries.length} manufacturing regions</div>
		</div>

		<div class="kpi-card">
			<div class="kpi-label">Facility Footprint ({selectedYear})</div>
			<div class="kpi-value">
				{summary.totalFootprint.toLocaleString()} <span class="unit">tCO₂e</span>
			</div>
			<div class="kpi-meta">Aggregated Tier 1–2 manufacturing emissions</div>
		</div>

		<div class="kpi-card">
			<div class="kpi-label">Avg Electricity Factor</div>
			<div class="kpi-value">
				{summary.avgElec} <span class="unit">kgCO₂e/kWh</span>
			</div>
			<div class="kpi-meta">Grid &amp; onsite renewable blend</div>
		</div>

		<div class="kpi-card">
			<div class="kpi-label">Energy Profiles Applied</div>
			<div class="kpi-value">{summary.appliedPct}%</div>
			<div class="kpi-meta">{summary.appliedCount} of {summary.total} facilities verified</div>
		</div>
	</div>

	<!-- Filter Toolbar -->
	<div class="filter-bar">
		<div class="search-wrap">
			<svg class="search-icon" viewBox="0 0 20 20" fill="currentColor">
				<path
					fill-rule="evenodd"
					d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z"
					clip-rule="evenodd"
				/>
			</svg>
			<input
				class="input search-input"
				type="text"
				placeholder="Search factory name, code, city, or country..."
				bind:value={search}
			/>
		</div>

		<select class="select" bind:value={selectedCountry}>
			<option value="">All Countries</option>
			{#each uniqueCountries as country}
				<option value={country}>{country}</option>
			{/each}
		</select>

		<select class="select" bind:value={selectedStatus}>
			<option value="">All Statuses</option>
			<option value="applied">Applied</option>
			<option value="pending">Pending / No Profile</option>
		</select>

		<select
			class="select"
			bind:value={selectedYear}
			onchange={() => loadFactories()}
		>
			{#each [2025, 2026, 2027] as yr}
				<option value={yr}>Year: {yr}</option>
			{/each}
		</select>
	</div>

	{#if error}
		<div class="error-banner">{error}</div>
	{/if}

	<!-- Factories Table -->
	<div class="table-card">
		<div class="table-scroll">
			<table class="data-table">
				<thead>
					<tr>
						<th>Factory Name &amp; Code</th>
						<th>Location</th>
						<th class="num">Footprint (tCO₂e)</th>
						<th class="num">Units Measured</th>
						<th class="num">Electricity (kgCO₂e/kWh)</th>
						<th class="num">Heat (kgCO₂e/MJ)</th>
						<th>Status</th>
						<th>Actions</th>
					</tr>
				</thead>
				<tbody>
					{#if loading}
						<tr>
							<td colspan="8" class="empty-row">Loading factories...</td>
						</tr>
					{:else if filteredFactories.length === 0}
						<tr>
							<td colspan="8" class="empty-row">No factories match your current filters.</td>
						</tr>
					{:else}
						{#each filteredFactories as factory (factory.id)}
							<tr
								class="clickable"
								class:selected={selectedFactory?.id === factory.id}
								onclick={() => openDrawer(factory)}
							>
								<td>
									<strong class="factory-name">{factory.name}</strong>
									{#if factory.code}
										<div class="sub mono">{factory.code}</div>
									{/if}
								</td>
								<td>
									<div class="loc-cell">
										<span class="country-pill">
											{factory.country_code || factory.country?.slice(0, 2).toUpperCase() || '—'}
										</span>
										<span>{factory.country || '—'}</span>
									</div>
								</td>
								<td class="num mono">
									<strong>
										{factory.footprint_tco2e != null ? `${fmtNum(factory.footprint_tco2e, 2)} tCO₂e` : '—'}
									</strong>
								</td>
								<td class="num mono">{fmtNum(factory.units_measured, 0)}</td>
								<td class="num mono">{fmtNum(factory.electricity_factor, 3)}</td>
								<td class="num mono">{fmtNum(factory.heat_factor, 3)}</td>
								<td>
									{#if factory.energy_status === 'applied'}
										<span class="pill pill-green">Applied</span>
									{:else}
										<span class="pill pill-amber">{factory.energy_status || 'No profile'}</span>
									{/if}
								</td>
								<td onclick={(e) => e.stopPropagation()}>
									<button class="btn btn-secondary btn-sm" onclick={() => openDrawer(factory)}>
										Inspect
									</button>
								</td>
							</tr>
						{/each}
					{/if}
				</tbody>
			</table>
		</div>
	</div>
</div>

<!-- Factory Detail Slide-Over Drawer -->
{#if selectedFactory}
	<div class="backdrop" role="presentation" onclick={() => (selectedFactory = null)}></div>
	<aside class="drawer">
		<div class="panel-head">
			<div>
				<div class="eyebrow">Factory Details</div>
				<h2>{selectedFactory.name}</h2>
				<div class="sub">
					{selectedFactory.country}{selectedFactory.city ? ` · ${selectedFactory.city}` : ''}
				</div>
			</div>
			<button class="close-btn" onclick={() => (selectedFactory = null)}>×</button>
		</div>

		<div class="panel-body">
			{#if drawerLoading}
				<div class="empty-row">Loading factory overview...</div>
			{:else}
				<!-- Processes -->
				<div class="drawer-section">
					<div class="sec-head">
						<h3>Processes ({overview?.processes?.length ?? 0})</h3>
					</div>
					<div class="card-box">
						{#if overview?.processes?.length}
							{#each overview.processes as proc}
								<div class="proc-row">
									<span class="dot" class:primary={proc.is_primary}></span>
									<div>
										<strong>{proc.process?.name || `Process #${proc.process_id}`}</strong>
										{#if proc.process?.category}
											<div class="sub">{proc.process.category}</div>
										{/if}
									</div>
								</div>
							{/each}
						{:else}
							<div class="muted-pad">No processes linked to this factory.</div>
						{/if}
					</div>
				</div>

				<!-- Energy Profile & Share -->
				<div class="drawer-section">
					<div class="sec-head">
						<h3>Energy Profile</h3>
						<select
							class="select select-sm"
							bind:value={drawerYear}
							onchange={() => loadOverview(selectedFactory.id, drawerYear)}
						>
							{#each [2025, 2026, 2027] as yr}
								<option value={yr}>{yr}</option>
							{/each}
						</select>
					</div>

					<div class="factor-grid">
						<div class="factor-card">
							<span class="kpi-label">Electricity</span>
							<strong class="mono">
								{overview?.energy_profile?.electricity_factor ?? '—'}
								<small>kgCO₂e/kWh</small>
							</strong>
						</div>
						<div class="factor-card">
							<span class="kpi-label">Heat</span>
							<strong class="mono">
								{overview?.energy_profile?.heat_factor ?? '—'}
								<small>kgCO₂e/MJ</small>
							</strong>
						</div>
					</div>

					{#if overview?.energy_sources?.length}
						<div class="card-box pad-box">
							{#each overview.energy_sources as src}
								<div class="share-item">
									<div class="share-top">
										<span>{src.energy_type} · {src.source}</span>
										<strong class="mono">{src.share_percentage ?? 0}%</strong>
									</div>
									<div class="bar-track">
										<div
											class="bar-fill"
											style="width: {Math.min(100, Math.max(0, Number(src.share_percentage || 0)))}%;"
										></div>
									</div>
								</div>
							{/each}
						</div>
					{/if}
				</div>

				<!-- Energy Bills -->
				<div class="drawer-section">
					<div class="sec-head">
						<h3>Energy Bills ({overview?.energy_bills?.length ?? 0})</h3>
						<button
							class="btn btn-primary btn-sm"
							onclick={() => {
								modalError = '';
								billForm.year = drawerYear;
								billForm.from_date = `${drawerYear}-01-01`;
								billForm.to_date = `${drawerYear}-01-31`;
								showAddBill = true;
							}}
						>
							+ Add Bill
						</button>
					</div>

					<div class="card-box">
						{#if overview?.energy_bills?.length}
							{#each overview.energy_bills as bill (bill.id)}
								<div class="bill-row">
									<div>
										<strong class="cap">{bill.energy_type} · {bill.source}</strong>
										<div class="sub mono">{bill.from_date} → {bill.to_date}</div>
									</div>
									<div class="bill-right">
										<div class="mono"><strong>{fmtNum(bill.consumption)} {bill.uom}</strong></div>
										<div class="bill-actions">
											<span
												class="pill"
												class:pill-green={bill.verification_status === 'verified'}
												class:pill-red={bill.verification_status === 'rejected'}
												class:pill-amber={bill.verification_status === 'pending'}
											>
												{bill.verification_status}
											</span>
											{#if bill.verification_status === 'pending'}
												<button class="mini-btn ok" title="Verify" onclick={() => handleVerifyBill(bill)}>✓</button>
												<button class="mini-btn bad" title="Reject" onclick={() => handleRejectBill(bill)}>×</button>
											{/if}
										</div>
									</div>
								</div>
							{/each}
						{:else}
							<div class="muted-pad">No energy bills uploaded for {drawerYear}.</div>
						{/if}
					</div>
				</div>
			{/if}
		</div>
	</aside>
{/if}

<!-- Add Factory Modal -->
{#if showAddFactory}
	<div class="backdrop" role="presentation" onclick={() => (showAddFactory = false)}></div>
	<div class="modal">
		<div class="panel-head">
			<div>
				<div class="eyebrow">New Facility</div>
				<h3>Add Factory</h3>
			</div>
			<button class="close-btn" onclick={() => (showAddFactory = false)}>×</button>
		</div>

		<div class="panel-body">
			{#if modalError}<div class="error-banner">{modalError}</div>{/if}
			<div class="form-grid">
				<label class="field full">
					<span>Factory Name *</span>
					<input class="input" bind:value={factoryForm.name} placeholder="e.g. Tirupur Knitwear Unit 2" />
				</label>
				<label class="field">
					<span>Code</span>
					<input class="input" bind:value={factoryForm.code} placeholder="FAC-IN-002" />
				</label>
				<label class="field">
					<span>Status</span>
					<select class="select" bind:value={factoryForm.status}>
						<option value="active">Active</option>
						<option value="inactive">Inactive</option>
					</select>
				</label>
				<label class="field">
					<span>Country *</span>
					<input class="input" bind:value={factoryForm.country} placeholder="India" />
				</label>
				<label class="field">
					<span>Country Code</span>
					<input class="input" bind:value={factoryForm.country_code} placeholder="IN" />
				</label>
				<label class="field">
					<span>City</span>
					<input class="input" bind:value={factoryForm.city} placeholder="Tirupur" />
				</label>
				<label class="field">
					<span>State / Region</span>
					<input class="input" bind:value={factoryForm.state} placeholder="Tamil Nadu" />
				</label>
			</div>
		</div>

		<div class="panel-foot">
			<button class="btn btn-secondary" onclick={() => (showAddFactory = false)}>Cancel</button>
			<button
				class="btn btn-primary"
				disabled={saving || !factoryForm.name.trim() || !factoryForm.country.trim()}
				onclick={handleCreateFactory}
			>
				{saving ? 'Saving...' : 'Save Factory'}
			</button>
		</div>
	</div>
{/if}

<!-- Add Energy Bill Modal -->
{#if showAddBill}
	<div class="backdrop" role="presentation" onclick={() => (showAddBill = false)}></div>
	<div class="modal">
		<div class="panel-head">
			<div>
				<div class="eyebrow">Utility Data</div>
				<h3>Add Energy Bill</h3>
			</div>
			<button class="close-btn" onclick={() => (showAddBill = false)}>×</button>
		</div>

		<div class="panel-body">
			{#if modalError}<div class="error-banner">{modalError}</div>{/if}
			<div class="form-grid">
				<label class="field">
					<span>Energy Type</span>
					<select class="select" bind:value={billForm.energy_type}>
						<option value="electricity">Electricity</option>
						<option value="heat">Heat</option>
						<option value="fuel">Fuel</option>
					</select>
				</label>
				<label class="field">
					<span>Source</span>
					<input class="input" bind:value={billForm.source} placeholder="grid / solar / gas" />
				</label>
				<label class="field">
					<span>Consumption *</span>
					<input class="input" type="number" step="0.01" bind:value={billForm.consumption} placeholder="0.00" />
				</label>
				<label class="field">
					<span>Unit</span>
					<select class="select" bind:value={billForm.uom}>
						<option value="kWh">kWh</option>
						<option value="MWh">MWh</option>
						<option value="MJ">MJ</option>
						<option value="GJ">GJ</option>
					</select>
				</label>
				<label class="field">
					<span>From Date</span>
					<input class="input" type="date" bind:value={billForm.from_date} />
				</label>
				<label class="field">
					<span>To Date</span>
					<input class="input" type="date" bind:value={billForm.to_date} />
				</label>
				<label class="field full">
					<span>Supplier / Utility Provider</span>
					<input class="input" bind:value={billForm.supplier_name} placeholder="Utility provider name" />
				</label>
			</div>
		</div>

		<div class="panel-foot">
			<button class="btn btn-secondary" onclick={() => (showAddBill = false)}>Cancel</button>
			<button
				class="btn btn-primary"
				disabled={saving || !billForm.consumption}
				onclick={handleCreateBill}
			>
				{saving ? 'Saving...' : 'Save Bill'}
			</button>
		</div>
	</div>
{/if}

<style>
	.factories-page {
		width: 100%;
		color: #1F1D1A;
		font-family: 'Inter', 'Plus Jakarta Sans', system-ui, -apple-system, sans-serif;
	}

	/* Header */
	.page-header {
		display: flex;
		justify-content: space-between;
		align-items: flex-start;
		gap: 16px;
		margin-bottom: 20px;
	}

	.page-title {
		margin: 0;
		font-size: 24px;
		font-weight: 700;
		letter-spacing: -0.025em;
	}

	.page-subtitle {
		margin: 4px 0 0;
		font-size: 13px;
		color: #6E6A63;
	}

	.header-actions {
		display: flex;
		gap: 10px;
		flex-shrink: 0;
	}

	/* Buttons */
	.btn {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		padding: 8px 14px;
		border-radius: 6px;
		font-family: inherit;
		font-size: 13px;
		font-weight: 600;
		cursor: pointer;
		transition: background 0.15s ease, border-color 0.15s ease;
	}

	.btn:disabled {
		opacity: 0.55;
		cursor: not-allowed;
	}

	.btn-primary {
		background: #A64B2A;
		color: #FFFFFF;
		border: 1px solid #A64B2A;
	}

	.btn-primary:hover:not(:disabled) {
		background: #8C3D20;
	}

	.btn-secondary {
		background: #F5F3EE;
		color: #1F1D1A;
		border: 1px solid #D8D3C8;
	}

	.btn-secondary:hover:not(:disabled) {
		background: #E8E3D9;
	}

	.btn-sm {
		padding: 5px 10px;
		font-size: 12px;
	}

	/* KPIs */
	.kpi-grid {
		display: grid;
		grid-template-columns: repeat(4, minmax(0, 1fr));
		gap: 14px;
		margin-bottom: 18px;
	}

	.kpi-card {
		background: #FFFFFF;
		border: 1px solid #E6E2DA;
		border-radius: 12px;
		padding: 16px 18px;
		display: flex;
		flex-direction: column;
		gap: 6px;
	}

	.kpi-label {
		font-size: 11px;
		font-weight: 600;
		text-transform: uppercase;
		letter-spacing: 0.05em;
		color: #6E6A63;
	}

	.kpi-value {
		font-size: 24px;
		font-weight: 700;
		font-variant-numeric: tabular-nums;
	}

	.unit {
		font-size: 13px;
		font-weight: 500;
		color: #6E6A63;
	}

	.kpi-meta {
		font-size: 12px;
		color: #6E6A63;
	}

	/* Filters */
	.filter-bar {
		display: flex;
		flex-wrap: wrap;
		gap: 10px;
		margin-bottom: 16px;
	}

	.search-wrap {
		position: relative;
		flex: 1;
		min-width: 240px;
	}

	.search-icon {
		position: absolute;
		left: 11px;
		top: 50%;
		transform: translateY(-50%);
		width: 15px;
		height: 15px;
		color: #6E6A63;
		pointer-events: none;
	}

	.input,
	.select {
		height: 36px;
		padding: 0 12px;
		border: 1px solid #D8D3C8;
		border-radius: 6px;
		background: #FFFFFF;
		color: #1F1D1A;
		font-family: inherit;
		font-size: 13px;
		box-sizing: border-box;
	}

	.select-sm {
		height: 30px;
		font-size: 12px;
	}

	.search-input {
		width: 100%;
		padding-left: 34px;
	}

	.input:focus,
	.select:focus {
		outline: none;
		border-color: #A64B2A;
	}

	/* Table */
	.table-card {
		background: #FFFFFF;
		border: 1px solid #E6E2DA;
		border-radius: 12px;
		overflow: hidden;
	}

	.table-scroll {
		overflow-x: auto;
	}

	.data-table {
		width: 100%;
		border-collapse: collapse;
		text-align: left;
		font-size: 13px;
	}

	.data-table th {
		background: #F5F3EE;
		padding: 10px 14px;
		font-size: 11px;
		font-weight: 600;
		text-transform: uppercase;
		letter-spacing: 0.05em;
		color: #6E6A63;
		border-bottom: 1px solid #E6E2DA;
		white-space: nowrap;
	}

	.data-table td {
		padding: 12px 14px;
		border-bottom: 1px solid #E6E2DA;
		vertical-align: middle;
	}

	.data-table tbody tr:last-child td {
		border-bottom: none;
	}

	.clickable {
		cursor: pointer;
		transition: background 0.15s ease;
	}

	.clickable:hover,
	.clickable.selected {
		background: #FAF9F6;
	}

	.clickable:hover .factory-name {
		color: #A64B2A;
	}

	.num {
		text-align: right;
	}

	.mono {
		font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
		font-variant-numeric: tabular-nums;
	}

	.sub {
		font-size: 12px;
		color: #6E6A63;
		margin-top: 2px;
	}

	.loc-cell {
		display: inline-flex;
		align-items: center;
		gap: 8px;
	}

	.country-pill {
		padding: 2px 6px;
		border-radius: 4px;
		background: #F5F3EE;
		border: 1px solid #E6E2DA;
		font-size: 10px;
		font-weight: 700;
		color: #6E6A63;
	}

	.pill {
		display: inline-flex;
		align-items: center;
		padding: 2px 8px;
		border-radius: 999px;
		font-size: 11px;
		font-weight: 600;
		text-transform: capitalize;
	}

	.pill-green {
		background: #E6F4EA;
		color: #1E7E34;
	}

	.pill-amber {
		background: #FEF3C7;
		color: #B45309;
	}

	.pill-red {
		background: #FEE2E2;
		color: #B91C1C;
	}

	.empty-row {
		text-align: center;
		padding: 36px 16px !important;
		color: #6E6A63;
		font-size: 13px;
	}

	.error-banner {
		padding: 10px 14px;
		margin-bottom: 14px;
		border-radius: 8px;
		background: #FEE2E2;
		color: #B91C1C;
		font-size: 12.5px;
	}

	/* Drawer & Modals */
	.backdrop {
		position: fixed;
		inset: 0;
		background: rgba(31, 29, 26, 0.35);
		z-index: 60;
	}

	.drawer {
		position: fixed;
		top: 0;
		right: 0;
		bottom: 0;
		width: min(500px, 100vw);
		background: #FFFFFF;
		border-left: 1px solid #E6E2DA;
		z-index: 61;
		display: flex;
		flex-direction: column;
	}

	.modal {
		position: fixed;
		top: 50%;
		left: 50%;
		transform: translate(-50%, -50%);
		width: min(540px, calc(100vw - 32px));
		background: #FFFFFF;
		border: 1px solid #E6E2DA;
		border-radius: 12px;
		z-index: 61;
		overflow: hidden;
		display: flex;
		flex-direction: column;
	}

	.panel-head {
		padding: 18px 20px;
		border-bottom: 1px solid #E6E2DA;
		display: flex;
		justify-content: space-between;
		align-items: flex-start;
	}

	.panel-head h2,
	.panel-head h3 {
		margin: 0;
		font-size: 16px;
		font-weight: 700;
	}

	.eyebrow {
		font-size: 10px;
		font-weight: 700;
		text-transform: uppercase;
		letter-spacing: 0.06em;
		color: #A64B2A;
		margin-bottom: 3px;
	}

	.close-btn {
		width: 28px;
		height: 28px;
		border: 1px solid #E6E2DA;
		border-radius: 6px;
		background: #FFFFFF;
		color: #6E6A63;
		font-size: 18px;
		cursor: pointer;
	}

	.panel-body {
		padding: 20px;
		overflow-y: auto;
		flex: 1;
	}

	.panel-foot {
		padding: 14px 20px;
		border-top: 1px solid #E6E2DA;
		display: flex;
		justify-content: flex-end;
		gap: 10px;
	}

	.drawer-section {
		margin-bottom: 22px;
	}

	.sec-head {
		display: flex;
		justify-content: space-between;
		align-items: center;
		margin-bottom: 10px;
	}

	.sec-head h3 {
		margin: 0;
		font-size: 13.5px;
		font-weight: 700;
	}

	.card-box {
		border: 1px solid #E6E2DA;
		border-radius: 10px;
		overflow: hidden;
		background: #FAF9F6;
	}

	.pad-box {
		padding: 12px 14px;
		display: flex;
		flex-direction: column;
		gap: 10px;
	}

	.muted-pad {
		padding: 16px;
		font-size: 12.5px;
		color: #6E6A63;
		text-align: center;
	}

	.proc-row,
	.bill-row {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 12px;
		padding: 11px 14px;
		border-bottom: 1px solid #E6E2DA;
		font-size: 12.5px;
		background: #FFFFFF;
	}

	.proc-row {
		justify-content: flex-start;
	}

	.proc-row:last-child,
	.bill-row:last-child {
		border-bottom: none;
	}

	.dot {
		width: 8px;
		height: 8px;
		border-radius: 50%;
		background: #D8D3C8;
		flex-shrink: 0;
	}

	.dot.primary {
		background: #3B6E5C;
	}

	.factor-grid {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 10px;
		margin-bottom: 12px;
	}

	.factor-card {
		padding: 12px 14px;
		border: 1px solid #E6E2DA;
		border-radius: 10px;
		background: #FAF9F6;
		display: flex;
		flex-direction: column;
		gap: 4px;
	}

	.factor-card strong {
		font-size: 16px;
	}

	.factor-card small {
		font-size: 11px;
		font-weight: 400;
		color: #6E6A63;
	}

	.share-top {
		display: flex;
		justify-content: space-between;
		font-size: 12px;
		margin-bottom: 4px;
		text-transform: capitalize;
	}

	.bar-track {
		height: 6px;
		border-radius: 999px;
		background: #E6E2DA;
		overflow: hidden;
	}

	.bar-fill {
		height: 100%;
		background: #A64B2A;
		border-radius: 999px;
	}

	.cap {
		text-transform: capitalize;
	}

	.bill-right {
		text-align: right;
		display: flex;
		flex-direction: column;
		align-items: flex-end;
		gap: 4px;
	}

	.bill-actions {
		display: flex;
		align-items: center;
		gap: 6px;
	}

	.mini-btn {
		width: 22px;
		height: 22px;
		border-radius: 5px;
		border: 1px solid #D8D3C8;
		background: #FFFFFF;
		cursor: pointer;
		font-size: 12px;
	}

	.mini-btn.ok {
		color: #1E7E34;
	}

	.mini-btn.bad {
		color: #B91C1C;
	}

	.form-grid {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 12px;
	}

	.field {
		display: flex;
		flex-direction: column;
		gap: 5px;
	}

	.field.full {
		grid-column: 1 / -1;
	}

	.field span {
		font-size: 11px;
		font-weight: 600;
		color: #6E6A63;
	}

	@media (max-width: 1100px) {
		.kpi-grid {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}

	@media (max-width: 700px) {
		.page-header {
			flex-direction: column;
		}
		.kpi-grid,
		.form-grid {
			grid-template-columns: 1fr;
		}
	}
</style>