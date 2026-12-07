<script>
  import { onMount } from 'svelte';
  import { api } from '$lib/api.js';

  let summary = $state({});
  let certs = $state([]);
  let suppliers = $state([]);
  let activeTab = $state('All');
  let search = $state('');
  let showUpload = $state(false);
  let selectedCert = $state(null);

  let cert_number = $state('');
  let type = $state('Scope Certificate (SC)');
  let standard = $state('GOTS');
  let supplier_id = $state('SUP-101');
  let expiry_date = $state('2027-10-01');
  let file = $state(null);

  async function loadAll() {
    const [sumRes, certRes, supRes] = await Promise.all([
      api.getCorporateSummary(),
      api.getCorpCertificates({ type: activeTab === 'All' ? '' : activeTab, search }),
      api.getCorpSuppliers(),
    ]);
    summary = sumRes;
    certs = certRes.certificates || [];
    suppliers = supRes.suppliers || [];
  }

  async function uploadCert() {
    if (!cert_number.trim()) return;
    const fd = new FormData();
    fd.append('cert_number', cert_number);
    fd.append('type', type);
    fd.append('standard', standard);
    fd.append('supplier_id', supplier_id);
    fd.append('expiry_date', expiry_date);
    fd.append('materials_json', JSON.stringify(['Organic Cotton']));
    if (file) fd.append('file', file);
    await api.uploadCorpCertificate(fd);
    showUpload = false;
    cert_number = '';
    file = null;
    await loadAll();
  }

  onMount(loadAll);
</script>

<div class="corp-page">
  <div class="head-row">
    <div>
      <h1>Certificate Vault</h1>
      <p class="sub">GOTS, GRS, OCS, OEKO-TEX, and Tier 1–4 facility audit repository.</p>
    </div>
    <button class="btn-accent" onclick={() => (showUpload = true)}>+ Upload Certificate</button>
  </div>

  <div class="kpi-grid">
    <div class="kpi-card"><span class="lbl">Active Certs</span><strong>{summary.active_certs ?? 0}</strong></div>
    <div class="kpi-card"><span class="lbl">Material Coverage</span><strong>{summary.material_coverage_pct ?? 0}%</strong></div>
    <div class="kpi-card"><span class="lbl">Expiring Soon</span><strong>{summary.expiring_soon_count ?? 0}</strong></div>
    <div class="kpi-card"><span class="lbl">Transaction Certs</span><strong>{summary.tc_count ?? 0}</strong></div>
  </div>

  <div class="tabs">
    {#each ['All', 'Scope Certificate (SC)', 'Transaction Certificate (TC)', 'Facility Audit'] as tab}
      <button class="tab" class:active={activeTab === tab} onclick={() => { activeTab = tab; loadAll(); }}>{tab}</button>
    {/each}
  </div>

  <div class="table-wrap">
    <table>
      <thead><tr><th>Cert #</th><th>Standard & Type</th><th>Supplier</th><th>Expiry</th><th>Status</th></tr></thead>
      <tbody>
        {#each certs as c (c.id)}
          <tr class="click-row" onclick={() => (selectedCert = c)}>
            <td class="mono"><strong>{c.cert_number}</strong></td>
            <td><strong>{c.standard}</strong><div class="sub">{c.type}</div></td>
            <td>{c.supplier_name}</td>
            <td>
              {c.expiry_date}
              {#if c.days_until_expiry !== null && c.days_until_expiry <= 60 && c.days_until_expiry >= 0}
                <span class="pill amber">{c.days_until_expiry}d left</span>
              {/if}
            </td>
            <td><span class="pill {c.status === 'Valid' ? 'green' : c.status === 'Expired' ? 'red' : 'amber'}">{c.status}</span></td>
          </tr>
        {/each}
      </tbody>
    </table>
  </div>
</div>

{#if selectedCert}
  <div class="backdrop" role="presentation" onclick={() => (selectedCert = null)}></div>
  <aside class="drawer">
    <div class="d-head"><h3>{selectedCert.standard} · {selectedCert.cert_number}</h3><button class="close-btn" onclick={() => (selectedCert = null)}>×</button></div>
    <div class="d-body">
      <iframe title="PDF" class="pdf" src={api.getCorpCertificateFileUrl(selectedCert.id)}></iframe>
    </div>
    <div class="d-foot">
      <a class="btn-accent" href={api.getCorpCertificateFileUrl(selectedCert.id, true)}>Download PDF</a>
    </div>
  </aside>
{/if}

{#if showUpload}
  <div class="backdrop" role="presentation" onclick={() => (showUpload = false)}></div>
  <div class="modal">
    <div class="d-head"><h3>Upload Certificate</h3><button class="close-btn" onclick={() => (showUpload = false)}>×</button></div>
    <div class="d-body grid2">
      <input class="ctrl" placeholder="Certificate Number *" bind:value={cert_number} />
      <select class="ctrl" bind:value={standard}>
        <option>GOTS</option><option>GRS</option><option>OCS</option><option>OEKO-TEX 100</option><option>RWS</option><option>LWG</option>
      </select>
      <select class="ctrl" bind:value={supplier_id}>
        {#each suppliers as s}<option value={s.id}>{s.name}</option>{/each}
      </select>
      <input class="ctrl" type="date" bind:value={expiry_date} />
      <input class="full" type="file" accept=".pdf" onchange={(e) => (file = e.currentTarget.files?.[0] || null)} />
    </div>
    <div class="d-foot">
      <button class="btn-accent" onclick={uploadCert}>Upload</button>
    </div>
  </div>
{/if}

<style>
  .corp-page { color: #1F1D1A; }
  .head-row { display: flex; justify-content: space-between; margin-bottom: 20px; }
  h1 { margin: 0; font-size: 24px; font-weight: 700; }
  .sub { font-size: 12px; color: #6E6A63; }
  .btn-accent { background: #A64B2A; color: #fff; border: none; padding: 8px 14px; border-radius: 6px; font-weight: 600; cursor: pointer; text-decoration: none; }
  .kpi-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 14px; margin-bottom: 18px; }
  .kpi-card { background: #fff; border: 1px solid #E6E2DA; border-radius: 12px; padding: 16px; display: flex; flex-direction: column; gap: 6px; }
  .lbl { font-size: 11px; text-transform: uppercase; color: #6E6A63; font-weight: 600; }
  .kpi-card strong { font-size: 24px; }
  .tabs { display: flex; gap: 8px; margin-bottom: 14px; }
  .tab { padding: 6px 12px; border: 1px solid #E6E2DA; border-radius: 6px; background: #fff; cursor: pointer; font-size: 13px; }
  .tab.active { background: #E8E3D9; font-weight: 600; }
  .table-wrap { background: #fff; border: 1px solid #E6E2DA; border-radius: 12px; overflow: hidden; }
  table { width: 100%; border-collapse: collapse; font-size: 13px; }
  th { background: #F5F3EE; padding: 10px 14px; text-align: left; font-size: 11px; text-transform: uppercase; color: #6E6A63; border-bottom: 1px solid #E6E2DA; }
  td { padding: 12px 14px; border-bottom: 1px solid #E6E2DA; }
  .click-row { cursor: pointer; }
  .mono { font-family: monospace; }
  .pill { padding: 2px 8px; border-radius: 99px; font-size: 11px; font-weight: 600; margin-left: 6px; }
  .pill.green { background: #E6F4EA; color: #1E7E34; }
  .pill.amber { background: #FEF3C7; color: #B45309; }
  .pill.red { background: #FEE2E2; color: #B91C1C; }
  .backdrop { position: fixed; inset: 0; background: rgba(31,29,26,.35); z-index: 60; }
  .drawer { position: fixed; top: 0; right: 0; bottom: 0; width: min(500px, 100vw); background: #fff; z-index: 61; display: flex; flex-direction: column; }
  .modal { position: fixed; top: 50%; left: 50%; transform: translate(-50%,-50%); width: min(520px, 95vw); background: #fff; border-radius: 12px; z-index: 61; }
  .d-head, .d-foot { padding: 16px 20px; border-bottom: 1px solid #E6E2DA; display: flex; justify-content: space-between; align-items: center; }
  .d-body { padding: 20px; flex: 1; }
  .grid2 { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
  .full { grid-column: 1 / -1; }
  .ctrl { height: 36px; padding: 0 10px; border: 1px solid #D8D3C8; border-radius: 6px; }
  .close-btn { border: 1px solid #E6E2DA; background: #fff; width: 30px; height: 30px; border-radius: 6px; cursor: pointer; }
  .pdf { width: 100%; height: 480px; border: 1px solid #E6E2DA; border-radius: 8px; }
</style>