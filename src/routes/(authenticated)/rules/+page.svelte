<script>
	import { onMount } from 'svelte';
	import { api } from '$lib/api'; // Adjust path if needed (e.g., '$lib/api')

	const SCOPES = [
		{ value: 'material', label: 'Material' },
		{ value: 'process', label: 'Process' },
		{ value: 'packaging', label: 'Packaging' },
		{ value: 'distribution', label: 'Distribution' },
		{ value: 'use', label: 'Consumer Use' },
		{ value: 'end_of_life', label: 'End of Life' }
	];

	const RULE_TYPES = [
		{ value: 'fallback', label: 'Data Fallback' },
		{ value: 'override', label: 'Override' },
		{ value: 'allocation', label: 'Allocation' },
		{ value: 'validation', label: 'Validation' }
	];

	let rules = $state([]);
	let loading = $state(true);
	let error = $state('');

	// Filters
	let search = $state('');
	let selectedScope = $state('');
	let selectedStatus = $state('');

	// Drawer & Modal
	let selectedRule = $state(null);
	let showModal = $state(false);
	let editingId = $state(null);
	let saving = $state(false);
	let modalError = $state('');

	let form = $state({
		name: '',
		code: '',
		description: '',
		scope: 'material',
		rule_type: 'fallback',
		priority: 50,
		status: 'active',
		cond_field: 'category',
		cond_operator: 'equals',
		cond_value: '',
		act_target: '',
		act_operation: 'set_default',
		act_value: ''
	});

	async function loadRules() {
		loading = true;
		error = '';
		try {
			const res = await api.getRules();
			rules = res?.rules ?? (Array.isArray(res) ? res : []);
		} catch (err) {
			console.error('Failed to load rules:', err);
			error = err?.message || 'Could not load rules.';
			rules = [];
		} finally {
			loading = false;
		}
	}

	function openCreateModal() {
		editingId = null;
		modalError = '';
		form = {
			name: '',
			code: '',
			description: '',
			scope: 'material',
			rule_type: 'fallback',
			priority: 50,
			status: 'active',
			cond_field: 'category',
			cond_operator: 'equals',
			cond_value: '',
			act_target: '',
			act_operation: 'set_default',
			act_value: ''
		};
		showModal = true;
	}

	function openEditModal(rule) {
		editingId = rule.id;
		modalError = '';
		form = {
			name: rule.name || '',
			code: rule.code || '',
			description: rule.description || '',
			scope: rule.scope || 'material',
			rule_type: rule.rule_type || 'fallback',
			priority: rule.priority ?? 50,
			status: rule.status || 'active',
			cond_field: rule.condition?.field || 'category',
			cond_operator: rule.condition?.operator || 'equals',
			cond_value: rule.condition?.value || '',
			act_target: rule.action?.target_field || '',
			act_operation: rule.action?.operation || 'set_default',
			act_value: rule.action?.value || ''
		};
		showModal = true;
	}

	async function handleSaveRule() {
		if (!form.name.trim()) return;
		saving = true;
		modalError = '';
		const payload = {
			name: form.name.trim(),
			code: form.code.trim() || null,
			description: form.description.trim() || null,
			scope: form.scope,
			rule_type: form.rule_type,
			priority: Number(form.priority) || 100,
			status: form.status,
			condition: {
				field: form.cond_field,
				operator: form.cond_operator,
				value: form.cond_value
			},
			action: {
				target_field: form.act_target,
				operation: form.act_operation,
				value: form.act_value
			}
		};

		try {
			if (editingId) {
				await api.updateRule(editingId, payload);
			} else {
				await api.createRule(payload);
			}
			showModal = false;
			await loadRules();
			if (selectedRule && editingId === selectedRule.id) {
				selectedRule = rules.find((r) => r.id === editingId) || null;
			}
		} catch (err) {
			modalError = err?.message || err?.error || 'Failed to save rule.';
		} finally {
			saving = false;
		}
	}

	async function handleToggle(rule) {
		try {
			const updated = await api.toggleRule(rule.id);
			rules = rules.map((r) => (r.id === rule.id ? updated : r));
			if (selectedRule?.id === rule.id) selectedRule = updated;
		} catch (err) {
			error = err?.message || 'Failed to toggle rule status.';
		}
	}

	async function handleDelete(rule) {
		try {
			await api.deleteRule(rule.id);
			if (selectedRule?.id === rule.id) selectedRule = null;
			await loadRules();
		} catch (err) {
			error = err?.message || 'Failed to archive rule.';
		}
	}

	let filteredRules = $derived.by(() => {
		const q = search.trim().toLowerCase();
		return rules.filter((r) => {
			const matchQ =
				!q ||
				r.name?.toLowerCase().includes(q) ||
				r.code?.toLowerCase().includes(q) ||
				r.description?.toLowerCase().includes(q);
			const matchScope = !selectedScope || r.scope === selectedScope;
			const matchStatus = !selectedStatus || r.status === selectedStatus;
			return matchQ && matchScope && matchStatus;
		});
	});

	let summary = $derived.by(() => {
		const total = rules.length;
		const active = rules.filter((r) => r.status === 'active').length;
		const fallbacks = rules.filter((r) => r.rule_type === 'fallback').length;
		const matchedSkus = rules
			.filter((r) => r.status === 'active')
			.reduce((sum, r) => sum + (Number(r.matched_skus) || 0), 0);
		return { total, active, fallbacks, matchedSkus };
	});

	function scopeLabel(val) {
		return SCOPES.find((s) => s.value === val)?.label || val;
	}

	function typeLabel(val) {
		return RULE_TYPES.find((t) => t.value === val)?.label || val;
	}

	onMount(loadRules);
</script>

<div class="rules-page">
	<!-- Header -->
	<div class="page-header">
		<div>
			<h1 class="page-title">Rules</h1>
			<p class="page-subtitle">
				Automate LCA data gap-filling, PEFCR fallbacks, loss-ratio overrides, and freight allocations
			</p>
		</div>
		<div class="header-actions">
			<button class="btn btn-primary" onclick={openCreateModal}>+ Add Rule</button>
		</div>
	</div>

	<!-- KPI Cards -->
	<div class="kpi-grid">
		<div class="kpi-card">
			<div class="kpi-label">Total Rules</div>
			<div class="kpi-value">{summary.total}</div>
			<div class="kpi-meta">Executed in ascending priority order</div>
		</div>
		<div class="kpi-card">
			<div class="kpi-label">Active Rules</div>
			<div class="kpi-value">{summary.active}</div>
			<div class="kpi-meta">{summary.total - summary.active} paused or draft</div>
		</div>
		<div class="kpi-card">
			<div class="kpi-label">Data Gap Fallbacks</div>
			<div class="kpi-value">{summary.fallbacks}</div>
			<div class="kpi-meta">Secondary PEFCR proxy assignments</div>
		</div>
		<div class="kpi-card">
			<div class="kpi-label">SKU Coverage</div>
			<div class="kpi-value">{summary.matchedSkus}</div>
			<div class="kpi-meta">Total active rule matches across SKUs</div>
		</div>
	</div>

	<!-- Filters -->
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
				placeholder="Search rule name, code, or description..."
				bind:value={search}
			/>
		</div>

		<select class="select" bind:value={selectedScope}>
			<option value="">All Scopes</option>
			{#each SCOPES as s}
				<option value={s.value}>{s.label}</option>
			{/each}
		</select>

		<select class="select" bind:value={selectedStatus}>
			<option value="">All Statuses</option>
			<option value="active">Active</option>
			<option value="paused">Paused</option>
			<option value="draft">Draft</option>
		</select>
	</div>

	{#if error}
		<div class="error-banner">{error}</div>
	{/if}

	<!-- Rules Table -->
	<div class="table-card">
		<div class="table-scroll">
			<table class="data-table">
				<thead>
					<tr>
						<th class="num">Priority</th>
						<th>Rule Name &amp; Code</th>
						<th>Scope</th>
						<th>Type</th>
						<th>Logic Preview</th>
						<th class="num">Matched SKUs</th>
						<th>Status</th>
						<th>Actions</th>
					</tr>
				</thead>
				<tbody>
					{#if loading}
						<tr><td colspan="8" class="empty-row">Loading rules...</td></tr>
					{:else if filteredRules.length === 0}
						<tr><td colspan="8" class="empty-row">No rules match your current filters.</td></tr>
					{:else}
						{#each filteredRules as rule (rule.id)}
							<tr
								class="clickable"
								class:selected={selectedRule?.id === rule.id}
								onclick={() => (selectedRule = rule)}
							>
								<td class="num mono">#{rule.priority}</td>
								<td>
									<strong class="rule-name">{rule.name}</strong>
									{#if rule.code}
										<div class="sub mono">{rule.code}</div>
									{/if}
								</td>
								<td><span class="scope-pill">{scopeLabel(rule.scope)}</span></td>
								<td>{typeLabel(rule.rule_type)}</td>
								<td>
									<div class="logic-preview mono">
										IF {rule.condition?.field || '—'} {rule.condition?.operator || ''} {rule.condition?.value || ''}
										→ {rule.action?.value || '—'}
									</div>
								</td>
								<td class="num mono"><strong>{rule.matched_skus ?? 0}</strong></td>
								<td onclick={(e) => e.stopPropagation()}>
									<button
										type="button"
										role="switch"
										aria-checked={rule.status === 'active'}
										class="toggle-switch"
										class:active={rule.status === 'active'}
										onclick={() => handleToggle(rule)}
									>
										<span class="toggle-knob"></span>
									</button>
								</td>
								<td onclick={(e) => e.stopPropagation()}>
									<button class="btn btn-secondary btn-sm" onclick={() => openEditModal(rule)}>
										Edit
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

<!-- Rule Detail Drawer -->
{#if selectedRule}
	<div class="backdrop" role="presentation" onclick={() => (selectedRule = null)}></div>
	<aside class="drawer">
		<div class="panel-head">
			<div>
				<div class="eyebrow">{scopeLabel(selectedRule.scope)} · {typeLabel(selectedRule.rule_type)}</div>
				<h2>{selectedRule.name}</h2>
				{#if selectedRule.code}
					<div class="sub mono">{selectedRule.code}</div>
				{/if}
			</div>
			<button class="close-btn" onclick={() => (selectedRule = null)}>×</button>
		</div>

		<div class="panel-body">
			{#if selectedRule.description}
				<p class="drawer-desc">{selectedRule.description}</p>
			{/if}

			<div class="logic-block">
				<div class="block-label">IF Condition</div>
				<div class="code-box mono">
					{selectedRule.condition?.field || '—'}
					<strong>{selectedRule.condition?.operator || ''}</strong>
					"{selectedRule.condition?.value || ''}"
				</div>
			</div>

			<div class="logic-block">
				<div class="block-label">THEN Action</div>
				<div class="code-box mono">
					{selectedRule.action?.operation || 'set'}(<strong>{selectedRule.action?.target_field || '—'}</strong>) =
					"{selectedRule.action?.value || ''}"
				</div>
			</div>

			<div class="meta-grid">
				<div class="meta-card">
					<span class="kpi-label">Priority</span>
					<strong class="mono">#{selectedRule.priority}</strong>
				</div>
				<div class="meta-card">
					<span class="kpi-label">Matched SKUs</span>
					<strong class="mono">{selectedRule.matched_skus ?? 0}</strong>
				</div>
			</div>
		</div>

		<div class="panel-foot">
			<button class="btn btn-danger" onclick={() => handleDelete(selectedRule)}>Archive</button>
			<button class="btn btn-primary" onclick={() => openEditModal(selectedRule)}>Edit Rule</button>
		</div>
	</aside>
{/if}

<!-- Create / Edit Rule Modal -->
{#if showModal}
	<div class="backdrop" role="presentation" onclick={() => (showModal = false)}></div>
	<div class="modal">
		<div class="panel-head">
			<div>
				<div class="eyebrow">{editingId ? 'Update Rule' : 'New Rule'}</div>
				<h3>{editingId ? 'Edit LCA Rule' : 'Create LCA Rule'}</h3>
			</div>
			<button class="close-btn" onclick={() => (showModal = false)}>×</button>
		</div>

		<div class="panel-body">
			{#if modalError}<div class="error-banner">{modalError}</div>{/if}

			<div class="form-grid">
				<label class="field full">
					<span>Rule Name *</span>
					<input class="input" bind:value={form.name} placeholder="e.g. Default Polybag Packaging for T-Shirts" />
				</label>

				<label class="field">
					<span>Code</span>
					<input class="input" bind:value={form.code} placeholder="RUL-PKG-007" />
				</label>

				<label class="field">
					<span>Priority (lower runs first)</span>
					<input class="input" type="number" bind:value={form.priority} />
				</label>

				<label class="field">
					<span>Lifecycle Scope</span>
					<select class="select" bind:value={form.scope}>
						{#each SCOPES as s}
							<option value={s.value}>{s.label}</option>
						{/each}
					</select>
				</label>

				<label class="field">
					<span>Rule Type</span>
					<select class="select" bind:value={form.rule_type}>
						{#each RULE_TYPES as t}
							<option value={t.value}>{t.label}</option>
						{/each}
					</select>
				</label>

				<label class="field full">
					<span>Description</span>
					<input class="input" bind:value={form.description} placeholder="Explain when and why this rule applies..." />
				</label>

				<div class="divider full">IF Condition</div>

				<label class="field">
					<span>Field</span>
					<input class="input" bind:value={form.cond_field} placeholder="category / material_name" />
				</label>

				<label class="field">
					<span>Operator</span>
					<select class="select" bind:value={form.cond_operator}>
						<option value="equals">equals</option>
						<option value="contains">contains</option>
						<option value="is_empty">is_empty</option>
						<option value="greater_than">greater_than</option>
					</select>
				</label>

				<label class="field full">
					<span>Match Value</span>
					<input class="input" bind:value={form.cond_value} placeholder="e.g. T-Shirts" />
				</label>

				<div class="divider full">THEN Action</div>

				<label class="field">
					<span>Target Field</span>
					<input class="input" bind:value={form.act_target} placeholder="e.g. loss_ratio / origin_country" />
				</label>

				<label class="field">
					<span>Operation</span>
					<select class="select" bind:value={form.act_operation}>
						<option value="set_default">set_default</option>
						<option value="override">override</option>
						<option value="allocate">allocate</option>
					</select>
				</label>

				<label class="field full">
					<span>Applied Value</span>
					<input class="input" bind:value={form.act_value} placeholder="e.g. 0.15 or India (IN)" />
				</label>
			</div>
		</div>

		<div class="panel-foot">
			<button class="btn btn-secondary" onclick={() => (showModal = false)}>Cancel</button>
			<button class="btn btn-primary" disabled={saving || !form.name.trim()} onclick={handleSaveRule}>
				{saving ? 'Saving...' : 'Save Rule'}
			</button>
		</div>
	</div>
{/if}

<style>
	.rules-page {
		width: 100%;
		color: #1F1D1A;
		font-family: 'Inter', 'Plus Jakarta Sans', system-ui, -apple-system, sans-serif;
	}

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

	.btn-danger {
		background: #FEE2E2;
		color: #B91C1C;
		border: 1px solid #FECACA;
	}

	.btn-sm {
		padding: 5px 10px;
		font-size: 12px;
	}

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

	.kpi-meta {
		font-size: 12px;
		color: #6E6A63;
	}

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

	.search-input {
		width: 100%;
		padding-left: 34px;
	}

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

	.clickable {
		cursor: pointer;
	}

	.clickable:hover,
	.clickable.selected {
		background: #FAF9F6;
	}

	.clickable:hover .rule-name {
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

	.scope-pill {
		display: inline-block;
		padding: 2px 8px;
		border-radius: 999px;
		background: #F5F3EE;
		border: 1px solid #E6E2DA;
		font-size: 11px;
		font-weight: 600;
		color: #6E6A63;
	}

	.logic-preview {
		max-width: 280px;
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
		font-size: 11.5px;
		color: #6E6A63;
	}

	.toggle-switch {
		width: 38px;
		height: 20px;
		border-radius: 999px;
		border: none;
		background: #D8D3C8;
		padding: 2px;
		cursor: pointer;
		display: flex;
		align-items: center;
		transition: background 0.2s ease;
	}

	.toggle-switch.active {
		background: #A64B2A;
	}

	.toggle-knob {
		width: 16px;
		height: 16px;
		border-radius: 50%;
		background: #FFFFFF;
		transition: transform 0.2s ease;
	}

	.toggle-switch.active .toggle-knob {
		transform: translateX(18px);
	}

	.empty-row {
		text-align: center;
		padding: 36px 16px !important;
		color: #6E6A63;
	}

	.error-banner {
		padding: 10px 14px;
		margin-bottom: 14px;
		border-radius: 8px;
		background: #FEE2E2;
		color: #B91C1C;
		font-size: 12.5px;
	}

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
		width: min(460px, 100vw);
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
		width: min(560px, calc(100vw - 32px));
		max-height: 90vh;
		background: #FFFFFF;
		border: 1px solid #E6E2DA;
		border-radius: 12px;
		z-index: 61;
		display: flex;
		flex-direction: column;
		overflow: hidden;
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
		justify-content: space-between;
		gap: 10px;
	}

	.drawer-desc {
		margin: 0 0 18px;
		font-size: 13px;
		color: #6E6A63;
		line-height: 1.5;
	}

	.logic-block {
		margin-bottom: 16px;
	}

	.block-label {
		font-size: 11px;
		font-weight: 700;
		text-transform: uppercase;
		letter-spacing: 0.05em;
		color: #6E6A63;
		margin-bottom: 6px;
	}

	.code-box {
		padding: 12px 14px;
		border-radius: 8px;
		background: #F5F3EE;
		border: 1px solid #E6E2DA;
		font-size: 12.5px;
		line-height: 1.45;
	}

	.meta-grid {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 10px;
		margin-top: 18px;
	}

	.meta-card {
		padding: 12px 14px;
		border-radius: 10px;
		background: #FAF9F6;
		border: 1px solid #E6E2DA;
		display: flex;
		flex-direction: column;
		gap: 4px;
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

	.field.full,
	.divider.full {
		grid-column: 1 / -1;
	}

	.field span {
		font-size: 11px;
		font-weight: 600;
		color: #6E6A63;
	}

	.divider {
		font-size: 11px;
		font-weight: 700;
		text-transform: uppercase;
		letter-spacing: 0.06em;
		color: #A64B2A;
		padding-top: 8px;
		border-top: 1px solid #E6E2DA;
	}

	@media (max-width: 1100px) {
		.kpi-grid {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}

	@media (max-width: 700px) {
		.kpi-grid,
		.form-grid {
			grid-template-columns: 1fr;
		}
	}
</style>