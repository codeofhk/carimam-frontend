<script>
	import { browser } from '$app/environment';
	import { api } from '$lib/api';

	let days = $state(30);
	let loading = $state(true);
	let error = $state('');

	let kpis = $state({
		total_scans: 0,
		unique_visitors: 0,
		active_passports: 0,
		total_passports: 0,
		avg_dwell_sec: 0
	});
	let trend = $state([]);
	let topCountries = $state([]);
	let deviceBreakdown = $state([]);
	let tabEngagement = $state([]);
	let passports = $state([]);

	// Filters & Preview Modal
	let search = $state('');
	let statusFilter = $state('');
	let previewPassport = $state(null);
	let copiedToken = $state('');

	const DEVICE_COLORS = ['#7D4E45', '#5C806B', '#C49A76', '#5A7D8C'];

	$effect(() => {
		loadOverview(days);
	});

	async function loadOverview(rangeDays) {
		loading = true;
		error = '';
		try {
			const res = await api.getQrHubOverview(rangeDays);
			kpis = res?.kpis || kpis;
			trend = res?.trend || [];
			topCountries = res?.top_countries || [];
			deviceBreakdown = res?.device_breakdown || [];
			tabEngagement = res?.tab_engagement || [];
			passports = res?.passports || [];
		} catch (err) {
			console.error('Failed to load QR Hub overview:', err);
			error = err?.message || 'Could not load QR Hub analytics.';
		} finally {
			loading = false;
		}
	}

	async function handleToggle(p) {
		try {
			const updated = await api.toggleQrPassport(p.id);
			passports = passports.map((item) => (item.id === p.id ? updated : item));
			kpis.active_passports = passports.filter((x) => x.is_published).length;
		} catch (err) {
			error = err?.message || 'Failed to update passport visibility.';
		}
	}

	function getPublicUrl(token) {
		const origin = browser ? window.location.origin : 'http://localhost:5173';
		return `${origin}/dpp/${token}`;
	}

	async function copyLink(token) {
		if (!browser) return;
		await navigator.clipboard.writeText(getPublicUrl(token));
		copiedToken = token;
		setTimeout(() => (copiedToken = ''), 1800);
	}

	async function downloadQr(token) {
		const qrUrl = api.getPassportQRUrl(token);
		try {
			const res = await fetch(qrUrl);
			const blob = await res.blob();
			const url = URL.createObjectURL(blob);
			const a = document.createElement('a');
			a.href = url;
			a.download = `carimam-qr-${token}.png`;
			a.click();
			URL.revokeObjectURL(url);
		} catch {
			window.open(qrUrl, '_blank', 'noopener,noreferrer');
		}
	}

	const filteredPassports = $derived.by(() => {
		const q = search.trim().toLowerCase();
		return passports.filter((p) => {
			const matchQ =
				!q ||
				p.product_name?.toLowerCase().includes(q) ||
				p.sku?.toLowerCase().includes(q) ||
				p.placement?.toLowerCase().includes(q);
			const matchStatus =
				!statusFilter ||
				(statusFilter === 'live' && p.is_published) ||
				(statusFilter === 'paused' && !p.is_published);
			return matchQ && matchStatus;
		});
	});

	const maxTrend = $derived(Math.max(10, ...trend.map((t) => t.scans)));

	const trendPoints = $derived.by(() => {
		if (trend.length === 0) return '';
		const stepX = trend.length > 1 ? 660 / (trend.length - 1) : 0;
		return trend
			.map((pt, i) => {
				const x = 40 + i * stepX;
				const y = 190 - (pt.scans / maxTrend) * 155;
				return `${x},${y}`;
			})
			.join(' ');
	});

	const trendArea = $derived.by(() => {
		if (!trendPoints || trend.length === 0) return '';
		const lastX = trend.length > 1 ? 700 : 40;
		return `40,190 ${trendPoints} ${lastX},190`;
	});
</script>

<div class="qr-hub-page">
	<!-- Header -->
	<div class="page-header">
		<div>
			<h1 class="page-title">QR Hub &amp; Analytics</h1>
			<p class="page-subtitle">
				Monitor Digital Product Passport scan engagement, regional reach, and live QR codes
			</p>
		</div>
		<div class="header-actions">
			<select class="select" bind:value={days}>
				<option value={7}>Last 7 Days</option>
				<option value={30}>Last 30 Days</option>
				<option value={90}>Last 90 Days</option>
			</select>
		</div>
	</div>

	{#if error}
		<div class="error-banner">{error}</div>
	{/if}

	<!-- KPI Row -->
	<div class="kpi-grid">
		<div class="kpi-card">
			<div class="kpi-label">Total QR Scans</div>
			<div class="kpi-value">{kpis.total_scans.toLocaleString()}</div>
			<div class="kpi-meta">Across all published DPP links</div>
		</div>
		<div class="kpi-card">
			<div class="kpi-label">Unique Visitors</div>
			<div class="kpi-value">{kpis.unique_visitors.toLocaleString()}</div>
			<div class="kpi-meta">
				{kpis.total_scans ? Math.round((kpis.unique_visitors / kpis.total_scans) * 100) : 0}% unique scan rate
			</div>
		</div>
		<div class="kpi-card">
			<div class="kpi-label">Active QR Passports</div>
			<div class="kpi-value">
				{kpis.active_passports} <span class="unit">/ {kpis.total_passports}</span>
			</div>
			<div class="kpi-meta">EU ESPR compliant public pages</div>
		</div>
		<div class="kpi-card">
			<div class="kpi-label">Avg. Engagement Time</div>
			<div class="kpi-value">{kpis.avg_dwell_sec} <span class="unit">sec</span></div>
			<div class="kpi-meta">Time spent on passport tabs</div>
		</div>
	</div>

	<!-- Charts Grid -->
	<div class="charts-grid">
		<!-- Scan Trend Area Chart -->
		<div class="card">
			<div class="card-head">
				<h3>Scan Activity Trend</h3>
				<span class="sub">Last {days} days</span>
			</div>
			{#if trend.length === 0}
				<div class="empty-box">No scan events recorded in this period.</div>
			{:else}
				<svg viewBox="0 0 720 220" class="trend-svg">
					{#each [0, 0.5, 1] as step}
						{@const gy = 190 - step * 155}
						<line x1="40" y1={gy} x2="700" y2={gy} stroke="#E6E2DA" stroke-dasharray="3 3" />
						<text x="32" y={gy + 4} text-anchor="end" fill="#6E6A63" font-size="10">
							{Math.round(step * maxTrend)}
						</text>
					{/each}
					<polygon points={trendArea} fill="rgba(166, 75, 42, 0.12)" />
					<polyline fill="none" stroke="#A64B2A" stroke-width="2.5" points={trendPoints} />
					{#each trend as pt, idx}
						{#if idx === 0 || idx === trend.length - 1 || idx % Math.max(1, Math.floor(trend.length / 5)) === 0}
							{@const x = trend.length > 1 ? 40 + idx * (660 / (trend.length - 1)) : 40}
							<text x={x} y="210" text-anchor="middle" fill="#6E6A63" font-size="10">
								{pt.label}
							</text>
						{/if}
					{/each}
				</svg>
			{/if}
		</div>

		<!-- Geo & Device Breakdown -->
		<div class="card">
			<div class="card-head">
				<h3>Top Scan Regions</h3>
				<span class="sub">By share</span>
			</div>
			<div class="metric-list">
				{#each topCountries as c}
					<div class="metric-row">
						<div class="m-top">
							<span>{c.name}</span>
							<strong class="mono">{c.share}%</strong>
						</div>
						<div class="bar-track">
							<div class="bar-fill" style="width:{c.share}%; background:#5C806B;"></div>
						</div>
					</div>
				{/each}
			</div>

			<div class="divider-head">Device &amp; Tab Engagement</div>
			<div class="pill-strip">
				{#each deviceBreakdown as d, idx}
					<span class="stat-pill">
						<span class="dot" style="background:{DEVICE_COLORS[idx % DEVICE_COLORS.length]};"></span>
						{d.name}: <strong>{d.share}%</strong>
					</span>
				{/each}
			</div>
			<div class="pill-strip" style="margin-top:8px;">
				{#each tabEngagement as t}
					<span class="stat-pill light">{t.name}: <strong>{t.share}%</strong></span>
				{/each}
			</div>
		</div>
	</div>

	<!-- QR Passport Directory -->
	<div class="table-card">
		<div class="table-toolbar">
			<h3>Published QR Passports</h3>
			<div class="toolbar-right">
				<input
					class="input"
					type="text"
					placeholder="Search product, SKU, or placement..."
					bind:value={search}
				/>
				<select class="select" bind:value={statusFilter}>
					<option value="">All Statuses</option>
					<option value="live">Live</option>
					<option value="paused">Paused</option>
				</select>
			</div>
		</div>

		<div class="table-scroll">
			<table class="data-table">
				<thead>
					<tr>
						<th>Product &amp; SKU</th>
						<th>Placement</th>
						<th class="num">Total Scans</th>
						<th class="num">Unique Visitors</th>
						<th class="num">Avg. Dwell</th>
						<th>Public Status</th>
						<th>Actions</th>
					</tr>
				</thead>
				<tbody>
					{#if loading}
						<tr><td colspan="7" class="empty-row">Loading QR passports...</td></tr>
					{:else if filteredPassports.length === 0}
						<tr><td colspan="7" class="empty-row">No QR passports match your filter.</td></tr>
					{:else}
						{#each filteredPassports as p (p.id)}
							<tr>
								<td>
									<strong>{p.product_name}</strong>
									<div class="sub mono">{p.sku} · {p.category || 'Apparel'}</div>
								</td>
								<td><span class="place-pill">{p.placement}</span></td>
								<td class="num mono"><strong>{p.total_scans.toLocaleString()}</strong></td>
								<td class="num mono">{p.unique_visitors.toLocaleString()}</td>
								<td class="num mono">{p.avg_dwell_sec}s</td>
								<td>
									<button
										type="button"
										role="switch"
										aria-checked={p.is_published}
										class="toggle-switch"
										class:active={p.is_published}
										onclick={() => handleToggle(p)}
									>
										<span class="toggle-knob"></span>
									</button>
								</td>
								<td>
									<div class="action-group">
										<button class="btn btn-secondary btn-sm" onclick={() => (previewPassport = p)}>
											QR Code
										</button>
										<button class="btn btn-secondary btn-sm" onclick={() => copyLink(p.public_token)}>
											{copiedToken === p.public_token ? 'Copied' : 'Copy Link'}
										</button>
										<a
											class="btn btn-primary btn-sm"
											href={getPublicUrl(p.public_token)}
											target="_blank"
											rel="noopener noreferrer"
										>
											Open DPP
										</a>
									</div>
								</td>
							</tr>
						{/each}
					{/if}
				</tbody>
			</table>
		</div>
	</div>
</div>

<!-- QR Preview Modal -->
{#if previewPassport}
	<div class="backdrop" role="presentation" onclick={() => (previewPassport = null)}></div>
	<div class="modal">
		<div class="panel-head">
			<div>
				<div class="eyebrow">DIGITAL PRODUCT PASSPORT QR</div>
				<h3>{previewPassport.product_name}</h3>
				<div class="sub mono">{previewPassport.sku}</div>
			</div>
			<button class="close-btn" onclick={() => (previewPassport = null)}>×</button>
		</div>
		<div class="panel-body center">
			<div class="qr-box">
				<img
					src={api.getPassportQRUrl(previewPassport.public_token)}
					alt="QR Code for {previewPassport.product_name}"
				/>
			</div>
			<div class="url-box mono">{getPublicUrl(previewPassport.public_token)}</div>
			<div class="modal-actions">
				<button class="btn btn-secondary" onclick={() => copyLink(previewPassport.public_token)}>
					{copiedToken === previewPassport.public_token ? 'Copied!' : 'Copy Public URL'}
				</button>
				<button class="btn btn-primary" onclick={() => downloadQr(previewPassport.public_token)}>
					Download PNG
				</button>
			</div>
		</div>
	</div>
{/if}

<style>
	.qr-hub-page {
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

	.error-banner {
		padding: 10px 14px;
		margin-bottom: 14px;
		border-radius: 8px;
		background: #FEE2E2;
		color: #B91C1C;
		font-size: 12.5px;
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

	.unit {
		font-size: 13px;
		font-weight: 500;
		color: #6E6A63;
	}

	.kpi-meta {
		font-size: 12px;
		color: #6E6A63;
	}

	.charts-grid {
		display: grid;
		grid-template-columns: 1.5fr 1fr;
		gap: 16px;
		margin-bottom: 18px;
	}

	.card,
	.table-card {
		background: #FFFFFF;
		border: 1px solid #E6E2DA;
		border-radius: 12px;
		padding: 18px 20px;
	}

	.table-card {
		padding: 0;
		overflow: hidden;
	}

	.card-head {
		display: flex;
		justify-content: space-between;
		align-items: center;
		margin-bottom: 14px;
	}

	.card-head h3,
	.table-toolbar h3 {
		margin: 0;
		font-size: 14.5px;
		font-weight: 700;
	}

	.trend-svg {
		width: 100%;
		height: auto;
		display: block;
	}

	.metric-list {
		display: flex;
		flex-direction: column;
		gap: 10px;
	}

	.m-top {
		display: flex;
		justify-content: space-between;
		font-size: 12.5px;
		margin-bottom: 4px;
	}

	.bar-track {
		height: 6px;
		border-radius: 999px;
		background: #F5F3EE;
		overflow: hidden;
	}

	.bar-fill {
		height: 100%;
		border-radius: 999px;
	}

	.divider-head {
		margin: 16px 0 8px;
		padding-top: 12px;
		border-top: 1px solid #F0ECE4;
		font-size: 11px;
		font-weight: 700;
		text-transform: uppercase;
		color: #6E6A63;
	}

	.pill-strip {
		display: flex;
		flex-wrap: wrap;
		gap: 6px;
	}

	.stat-pill {
		display: inline-flex;
		align-items: center;
		gap: 6px;
		padding: 4px 9px;
		border-radius: 999px;
		background: #F5F3EE;
		border: 1px solid #E6E2DA;
		font-size: 11.5px;
	}

	.stat-pill.light {
		background: #FAF9F6;
	}

	.dot {
		width: 8px;
		height: 8px;
		border-radius: 50%;
	}

	.table-toolbar {
		padding: 14px 18px;
		border-bottom: 1px solid #E6E2DA;
		display: flex;
		justify-content: space-between;
		align-items: center;
		gap: 12px;
		flex-wrap: wrap;
	}

	.toolbar-right {
		display: flex;
		gap: 8px;
		flex-wrap: wrap;
	}

	.input,
	.select {
		height: 34px;
		padding: 0 12px;
		border: 1px solid #D8D3C8;
		border-radius: 6px;
		background: #FFFFFF;
		color: #1F1D1A;
		font-family: inherit;
		font-size: 12.5px;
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
	}

	.data-table td {
		padding: 12px 14px;
		border-bottom: 1px solid #E6E2DA;
		vertical-align: middle;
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
	}

	.place-pill {
		padding: 2px 8px;
		border-radius: 999px;
		background: #F5F3EE;
		border: 1px solid #E6E2DA;
		font-size: 11px;
		font-weight: 600;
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

	.action-group {
		display: flex;
		gap: 6px;
		flex-wrap: wrap;
	}

	.btn {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		padding: 8px 14px;
		border-radius: 6px;
		font-family: inherit;
		font-size: 12.5px;
		font-weight: 600;
		cursor: pointer;
		text-decoration: none;
	}

	.btn-primary {
		background: #A64B2A;
		color: #FFFFFF;
		border: 1px solid #A64B2A;
	}

	.btn-secondary {
		background: #F5F3EE;
		color: #1F1D1A;
		border: 1px solid #D8D3C8;
	}

	.btn-sm {
		padding: 5px 10px;
		font-size: 11.5px;
	}

	.empty-row,
	.empty-box {
		text-align: center;
		padding: 32px 16px;
		color: #6E6A63;
		font-size: 13px;
	}

	/* Modal */
	.backdrop {
		position: fixed;
		inset: 0;
		background: rgba(31, 29, 26, 0.35);
		z-index: 60;
	}

	.modal {
		position: fixed;
		top: 50%;
		left: 50%;
		transform: translate(-50%, -50%);
		width: min(420px, calc(100vw - 32px));
		background: #FFFFFF;
		border: 1px solid #E6E2DA;
		border-radius: 12px;
		z-index: 61;
		overflow: hidden;
	}

	.panel-head {
		padding: 16px 20px;
		border-bottom: 1px solid #E6E2DA;
		display: flex;
		justify-content: space-between;
		align-items: flex-start;
	}

	.panel-head h3 {
		margin: 0;
		font-size: 16px;
	}

	.eyebrow {
		font-size: 10px;
		font-weight: 700;
		color: #A64B2A;
		margin-bottom: 3px;
	}

	.close-btn {
		width: 28px;
		height: 28px;
		border: 1px solid #E6E2DA;
		border-radius: 6px;
		background: #FFFFFF;
		cursor: pointer;
	}

	.panel-body.center {
		padding: 22px 20px;
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 14px;
	}

	.qr-box {
		width: 180px;
		height: 180px;
		padding: 10px;
		border: 1px solid #E6E2DA;
		border-radius: 10px;
		background: #FFFFFF;
	}

	.qr-box img {
		width: 100%;
		height: 100%;
		object-fit: contain;
	}

	.url-box {
		width: 100%;
		padding: 8px 10px;
		border-radius: 6px;
		background: #F5F3EE;
		border: 1px solid #E6E2DA;
		font-size: 11.5px;
		text-align: center;
		word-break: break-all;
		box-sizing: border-box;
	}

	.modal-actions {
		display: flex;
		gap: 10px;
	}

	@media (max-width: 1024px) {
		.kpi-grid {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
		.charts-grid {
			grid-template-columns: 1fr;
		}
	}

	@media (max-width: 640px) {
		.kpi-grid {
			grid-template-columns: 1fr;
		}
	}
</style>