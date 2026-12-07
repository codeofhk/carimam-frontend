<script>
  import { onMount } from 'svelte';
  import { api } from '$lib/api.js';

  let summary = $state({});
  let suppliers = $state([]);
  let search = $state('');
  let tier = $state('');
  let status = $state('');
  let selectedDetail = $state(null);
  let showAddModal = $state(false);
  let toast = $state('');

  let form = $state({
    name: '', tier: 'Tier 1 - Cut & Sew', city: '', country: 'India',
    contact_name: '', contact_email: '', facility_id: '', primary_data_pct: 45,
    co2e_contribution: 120, materials: ['Organic Cotton']
  });

  function notify(msg) {
    toast = msg;
    setTimeout(() => (toast = ''), 3200);
  }

  async function loadAll() {
    const [sumRes, supRes] = await Promise.all([
      api.getCorporateSummary(),
      api.getCorpSuppliers({ search, tier, status }),
    ]);
    summary = sumRes;
    suppliers = supRes.suppliers || [];
  }

  async function openDrawer(id) {
    selectedDetail = await api.getCorpSupplierDetail(id);
  }

  async function requestData(id) {
    const res = await api.requestCorpSupplierData(id);
    notify(res.message);
    selectedDetail = await api.getCorpSupplierDetail(id);
  }

  async function submitSupplier() {
    if (!form.name.trim()) return;
    await api.createCorpSupplier(form);
    showAddModal = false;
    notify(`Supplier "${form.name}" added.`);
    form.name = '';
    await loadAll();
  }

  onMount(loadAll);
</script>

<div class="corp-page">
  <div class="head-row">
    <div>
      <h1>Supplier Registry</h1>
      <p class="sub">Manage Tier 1–4 textile mills, primary data quality, and ESG audit readiness.</p>
    </div>
    <div class="actions">
      <a class="btn-outline" href={api.exportCorpSuppliersUrl}>Export CSV</a>
      <button class="btn-accent" onclick={() => (showAddModal = true)}>+ Add Supplier</button>
    </div>
  </div>

  <div class="kpi-grid">
    <div class="kpi-card"><span class="lbl">Total Suppliers</span><strong>{summary.total_suppliers ?? 0}</strong></div>
    <div class="kpi-card"><span class="lbl">Avg Primary Data</span><strong>{summary.avg_primary_data ?? 0}%</strong></div>
    <div class="kpi-card"><span class="lbl">Verified</span><strong>{summary.verified_suppliers ?? 0}</strong></div>
    <div class="kpi-card"><span class="lbl">High Risk</span><strong>{summary.high_risk_suppliers ?? 0}</strong></div>
  </div>

  <div class="filters">
    <input class="ctrl" placeholder="Search supplier, city, facility..." bind:value={search} oninput={loadAll} />
    <select class="ctrl" bind:value={tier} onchange={loadAll}>
      <option value="">All Tiers</option>
      <option>Tier 1 - Cut & Sew</option>
      <option>Tier 2 - Fabric Mill & Dyeing</option>
      <option>Tier 3 - Spinning</option>
      <option>Tier 4 - Raw Material</option>
    </select>
    <select class="ctrl" bind:value={status} onchange={loadAll}>
      <option value="">All Statuses</option>
      <option>Verified</option>
      <option>Pending</option>
      <option>High Risk</option>
    </select>
  </div>

  <div class="table-wrap">
    <table>
      <thead>
        <tr>
          <th>Supplier</th><th>Tier</th><th>Location</th><th>Primary Data</th><th>Certificates</th><th>Status</th>
        </tr>
      </thead>
      <tbody>
        {#each suppliers as s (s.id)}
          <tr class="click-row" onclick={() => openDrawer(s.id)}>
            <td><strong>{s.name}</strong><div class="sub mono">{s.id} · {s.facility_id}</div></td>
            <td>{s.tier}</td>
            <td>{s.city}, {s.country}</td>
            <td>
              <div class="bar"><span style="width:{s.primary_data_pct}%"></span></div>
              <small>{s.primary_data_pct}% Primary</small>
            </td>
            <td>
              {#each s.active_standards as std}<span class="pill neutral">{std}</span>{/each}
            </td>
            <td><span class="pill {s.compliance_status.toLowerCase().replace(' ', '-')}">{s.compliance_status}</span></td>
          </tr>
        {/each}
      </tbody>
    </table>
  </div>
</div>

{#if selectedDetail}
  <div class="backdrop" role="presentation" onclick={() => (selectedDetail = null)}></div>
  <aside class="drawer">
    <div class="d-head">
      <div>
        <h2>{selectedDetail.supplier.name}</h2>
        <span class="sub">{selectedDetail.supplier.tier} · {selectedDetail.supplier.facility_id}</span>
      </div>
      <button class="close-btn" onclick={() => (selectedDetail = null)}>×</button>
    </div>
    <div class="d-body">
      <p><strong>Contact:</strong> {selectedDetail.supplier.contact_name} ({selectedDetail.supplier.contact_email})</p>
      <p><strong>Location:</strong> {selectedDetail.supplier.city}, {selectedDetail.supplier.country}</p>
      {#if selectedDetail.supplier.last_data_request_at}
        <p class="ok">Last requested: {selectedDetail.supplier.last_data_request_at}</p>
      {/if}
      <h4>Linked Certificates ({selectedDetail.certificates.length})</h4>
      {#each selectedDetail.certificates as c}
        <div class="mini"><span><strong>{c.standard}</strong> · {c.cert_number}</span><span>{c.status}</span></div>
      {/each}
    </div>
    <div class="d-foot">
      <button class="btn-outline" onclick={() => (selectedDetail = null)}>Close</button>
      <button class="btn-accent" onclick={() => requestData(selectedDetail.supplier.id)}>Request Primary Data</button>
    </div>
  </aside>
{/if}

{#if showAddModal}
  <div class="backdrop" role="presentation" onclick={() => (showAddModal = false)}></div>
  <div class="modal">
    <div class="d-head"><h3>Add Supplier</h3><button class="close-btn" onclick={() => (showAddModal = false)}>×</button></div>
    <div class="d-body grid2">
      <input class="ctrl full" placeholder="Legal Entity Name *" bind:value={form.name} />
      <select class="ctrl" bind:value={form.tier}>
        <option>Tier 1 - Cut & Sew</option><option>Tier 2 - Fabric Mill & Dyeing</option>
        <option>Tier 3 - Spinning</option><option>Tier 4 - Raw Material</option>
      </select>
      <input class="ctrl" placeholder="Facility ID" bind:value={form.facility_id} />
      <input class="ctrl" placeholder="City" bind:value={form.city} />
      <input class="ctrl" placeholder="Country" bind:value={form.country} />
      <input class="ctrl" placeholder="Contact Email" bind:value={form.contact_email} />
      <input class="ctrl" type="number" placeholder="Primary Data %" bind:value={form.primary_data_pct} />
    </div>
    <div class="d-foot">
      <button class="btn-outline" onclick={() => (showAddModal = false)}>Cancel</button>
      <button class="btn-accent" onclick={submitSupplier}>Save Supplier</button>
    </div>
  </div>
{/if}

{#if toast}<div class="toast">{toast}</div>{/if}

<style>
  .corp-page { color: #1F1D1A; }
  .head-row { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 20px; }
  h1 { margin: 0; font-size: 24px; font-weight: 700; }
  .sub { font-size: 12.5px; color: #6E6A63; margin: 4px 0 0; }
  .actions { display: flex; gap: 10px; }
  .btn-accent { background: #A64B2A; color: #fff; border: 1px solid #A64B2A; padding: 8px 14px; border-radius: 6px; font-weight: 600; cursor: pointer; }
  .btn-outline { background: #fff; color: #1F1D1A; border: 1px solid #D8D3C8; padding: 8px 14px; border-radius: 6px; font-weight: 600; cursor: pointer; text-decoration: none; font-size: 13px; }
  .kpi-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 14px; margin-bottom: 20px; }
  .kpi-card { background: #fff; border: 1px solid #E6E2DA; border-radius: 12px; padding: 16px; display: flex; flex-direction: column; gap: 6px; }
  .lbl { font-size: 11px; text-transform: uppercase; color: #6E6A63; font-weight: 600; }
  .kpi-card strong { font-size: 24px; }
  .filters { display: flex; gap: 10px; margin-bottom: 16px; }
  .ctrl { height: 36px; padding: 0 10px; border: 1px solid #D8D3C8; border-radius: 6px; background: #fff; font-size: 13px; }
  .table-wrap { background: #fff; border: 1px solid #E6E2DA; border-radius: 12px; overflow: hidden; }
  table { width: 100%; border-collapse: collapse; font-size: 13px; }
  th { background: #F5F3EE; padding: 10px 14px; text-align: left; font-size: 11px; text-transform: uppercase; color: #6E6A63; border-bottom: 1px solid #E6E2DA; }
  td { padding: 12px 14px; border-bottom: 1px solid #E6E2DA; }
  .click-row { cursor: pointer; }
  .click-row:hover { background: #FAF9F6; }
  .mono { font-family: monospace; font-size: 12px; }
  .bar { height: 6px; width: 120px; background: #E6E2DA; border-radius: 99px; overflow: hidden; }
  .bar span { display: block; height: 100%; background: #1E7E34; }
  .pill { display: inline-block; padding: 2px 8px; border-radius: 99px; font-size: 11px; font-weight: 600; margin-right: 4px; }
  .pill.verified { background: #E6F4EA; color: #1E7E34; }
  .pill.pending { background: #FEF3C7; color: #B45309; }
  .pill.high-risk { background: #FEE2E2; color: #B91C1C; }
  .pill.neutral { background: #F5F3EE; color: #6E6A63; border: 1px solid #E6E2DA; }
  .backdrop { position: fixed; inset: 0; background: rgba(31,29,26,.35); z-index: 60; }
  .drawer { position: fixed; top: 0; right: 0; bottom: 0; width: min(480px, 100vw); background: #fff; z-index: 61; display: flex; flex-direction: column; }
  .modal { position: fixed; top: 50%; left: 50%; transform: translate(-50%,-50%); width: min(560px, 95vw); background: #fff; border-radius: 12px; z-index: 61; overflow: hidden; }
  .d-head, .d-foot { padding: 16px 20px; border-bottom: 1px solid #E6E2DA; display: flex; justify-content: space-between; align-items: center; }
  .d-foot { border-bottom: none; border-top: 1px solid #E6E2DA; justify-content: flex-end; gap: 10px; }
  .d-body { padding: 20px; overflow-y: auto; flex: 1; }
  .grid2 { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
  .full { grid-column: 1 / -1; }
  .close-btn { border: 1px solid #E6E2DA; background: #fff; width: 30px; height: 30px; border-radius: 6px; cursor: pointer; }
  .mini { display: flex; justify-content: space-between; padding: 8px 10px; background: #F5F3EE; border-radius: 6px; margin-bottom: 6px; font-size: 12.5px; }
  .ok { color: #1E7E34; font-weight: 600; }
  .toast { position: fixed; right: 24px; bottom: 24px; background: #1F1D1A; color: #fff; padding: 10px 16px; border-radius: 8px; z-index: 90; font-size: 13px; }
</style>