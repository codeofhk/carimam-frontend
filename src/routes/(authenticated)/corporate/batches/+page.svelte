<script>
  import { onMount } from 'svelte';
  import { api } from '$lib/api.js';

  let summary = $state({});
  let batches = $state([]);
  let serials = $state([]);
  let subTab = $state('batches');
  let lineageBatch = $state(null);
  let dppPassport = $state(null);

  async function loadAll() {
    const [sumRes, bRes, sRes] = await Promise.all([
      api.getCorporateSummary(),
      api.getCorpBatches(),
      api.getCorpSerials({ page: 1, per_page: 20 }),
    ]);
    summary = sumRes;
    batches = bRes.batches || [];
    serials = sRes.serials || [];
  }

  async function openDpp(batchId) {
    dppPassport = await api.getCorpPassport(batchId);
  }

  async function publishDpp(batchId) {
    await api.publishCorpBatchDpp(batchId);
    dppPassport = await api.getCorpPassport(batchId);
    await loadAll();
  }

  onMount(loadAll);
</script>

<div class="corp-page">
  <div class="head-row">
    <div>
      <h1>Batches &amp; Serials</h1>
      <p class="sub">Trace Tier 4→1 supply chain lineage, GS1 Digital Link UIDs, and EU ESPR DPPs.</p>
    </div>
  </div>

  <div class="kpi-grid">
    <div class="kpi-card"><span class="lbl">Production Batches</span><strong>{summary.total_batches ?? 0}</strong></div>
    <div class="kpi-card"><span class="lbl">Serialized Units</span><strong>{summary.total_serialized_units ?? 0}</strong></div>
    <div class="kpi-card"><span class="lbl">Published DPPs</span><strong>{summary.published_dpps ?? 0} / {summary.total_batches ?? 0}</strong></div>
    <div class="kpi-card"><span class="lbl">ESPR Readiness</span><strong>{summary.espr_readiness_pct ?? 0}%</strong></div>
  </div>

  <div class="tabs">
    <button class="tab" class:active={subTab === 'batches'} onclick={() => (subTab = 'batches')}>Production Batches</button>
    <button class="tab" class:active={subTab === 'serials'} onclick={() => (subTab = 'serials')}>Item Serials &amp; GS1</button>
  </div>

  {#if subTab === 'batches'}
    <div class="table-wrap">
      <table>
        <thead><tr><th>Batch &amp; SKU</th><th>Product</th><th>Qty / UIDs</th><th>CO₂e / Unit</th><th>DPP Status</th><th>Actions</th></tr></thead>
        <tbody>
          {#each batches as b (b.id)}
            <tr>
              <td class="mono"><strong>{b.id}</strong><div class="sub">{b.sku}</div></td>
              <td><strong>{b.product_name}</strong><div class="sub">{b.material_category}</div></td>
              <td>{b.quantity.toLocaleString()} ({b.serialized_count} UIDs)</td>
              <td class="mono">{b.footprint_per_unit_kg} kg</td>
              <td><span class="pill {b.dpp_status === 'Published QR' ? 'green' : b.dpp_status === 'Missing Data' ? 'red' : 'amber'}">{b.dpp_status}</span></td>
              <td>
                <button class="btn-outline" onclick={() => (lineageBatch = b)}>Lineage</button>
                <button class="btn-accent" onclick={() => openDpp(b.id)}>{b.dpp_status === 'Published QR' ? 'Preview QR' : 'Publish DPP'}</button>
              </td>
            </tr>
          {/each}
        </tbody>
      </table>
    </div>
  {:else}
    <div class="table-wrap">
      <table>
        <thead><tr><th>GS1 Digital Link UID</th><th>Batch</th><th>Product</th><th>Scans</th><th>Status</th></tr></thead>
        <tbody>
          {#each serials as sr (sr.uid)}
            <tr>
              <td class="mono"><strong>{sr.uid}</strong></td>
              <td class="mono">{sr.batch_id}</td>
              <td>{sr.product_name}</td>
              <td class="mono">{sr.scan_count}</td>
              <td><span class="pill green">{sr.status}</span></td>
            </tr>
          {/each}
        </tbody>
      </table>
    </div>
  {/if}
</div>

{#if lineageBatch}
  <div class="backdrop" role="presentation" onclick={() => (lineageBatch = null)}></div>
  <aside class="drawer">
    <div class="d-head"><h3>Lineage · {lineageBatch.id}</h3><button class="close-btn" onclick={() => (lineageBatch = null)}>×</button></div>
    <div class="d-body">
      {#each [['tier4','Tier 4 · Raw Material'], ['tier3','Tier 3 · Spinning'], ['tier2','Tier 2 · Mill & Dyeing'], ['tier1','Tier 1 · Cut & Sew']] as [k, label]}
        <div class="stage">
          <div class="lbl">{label}</div>
          <strong>{lineageBatch.lineage?.[k]?.name || '—'}</strong>
          <div class="sub mono">Lot: {lineageBatch.lineage?.[k]?.lot || '—'} · TC: {lineageBatch.lineage?.[k]?.tc || '—'}</div>
        </div>
      {/each}
    </div>
  </aside>
{/if}

{#if dppPassport}
  <div class="backdrop" role="presentation" onclick={() => (dppPassport = null)}></div>
  <div class="modal wide">
    <div class="d-head"><h3>EU ESPR Digital Product Passport · {dppPassport.batch_id}</h3><button class="close-btn" onclick={() => (dppPassport = null)}>×</button></div>
    <div class="d-body two-col">
      <div>
        <p><strong>Product:</strong> {dppPassport.product_name}</p>
        <p><strong>Composition:</strong> {dppPassport.composition}</p>
        <p><strong>Footprint:</strong> {dppPassport.footprint_per_unit_kg} kg CO₂e / unit</p>
        <p><strong>Origin:</strong> {dppPassport.origin}</p>
        <p><strong>Status:</strong> {dppPassport.dpp_status}</p>
        <button
          class="btn-accent"
          disabled={dppPassport.dpp_status === 'Published QR'}
          onclick={() => publishDpp(dppPassport.batch_id)}
        >
          {dppPassport.dpp_status === 'Published QR' ? 'Published QR Active' : 'Publish Digital Product Passport'}
        </button>
      </div>
      <div class="phone">
        <div class="lbl">CARIMAM · EU ESPR PASSPORT</div>
        <h4>{dppPassport.product_name}</h4>
        <div class="mono sub">{dppPassport.gs1_uid}</div>
        <div class="qr-box"><strong>{dppPassport.footprint_per_unit_kg} kg CO₂e</strong><div class="sub">{dppPassport.care_and_repair.wash}</div></div>
      </div>
    </div>
  </div>
{/if}

<style>
  .corp-page { color: #1F1D1A; }
  .head-row { margin-bottom: 20px; }
  h1 { margin: 0; font-size: 24px; font-weight: 700; }
  .sub { font-size: 12px; color: #6E6A63; }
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
  .mono { font-family: monospace; }
  .btn-accent { background: #A64B2A; color: #fff; border: none; padding: 6px 12px; border-radius: 6px; font-weight: 600; cursor: pointer; font-size: 12px; }
  .btn-outline { background: #fff; color: #1F1D1A; border: 1px solid #D8D3C8; padding: 6px 12px; border-radius: 6px; font-weight: 600; cursor: pointer; font-size: 12px; margin-right: 6px; }
  .pill { padding: 2px 8px; border-radius: 99px; font-size: 11px; font-weight: 600; }
  .pill.green { background: #E6F4EA; color: #1E7E34; }
  .pill.amber { background: #FEF3C7; color: #B45309; }
  .pill.red { background: #FEE2E2; color: #B91C1C; }
  .backdrop { position: fixed; inset: 0; background: rgba(31,29,26,.35); z-index: 60; }
  .drawer { position: fixed; top: 0; right: 0; bottom: 0; width: min(460px, 100vw); background: #fff; z-index: 61; display: flex; flex-direction: column; }
  .modal.wide { position: fixed; top: 50%; left: 50%; transform: translate(-50%,-50%); width: min(760px, 95vw); background: #fff; border-radius: 12px; z-index: 61; }
  .d-head { padding: 16px 20px; border-bottom: 1px solid #E6E2DA; display: flex; justify-content: space-between; align-items: center; }
  .d-body { padding: 20px; }
  .close-btn { border: 1px solid #E6E2DA; background: #fff; width: 30px; height: 30px; border-radius: 6px; cursor: pointer; }
  .stage { padding: 12px; background: #F5F3EE; border: 1px solid #E6E2DA; border-radius: 8px; margin-bottom: 10px; }
  .two-col { display: grid; grid-template-columns: 1fr 260px; gap: 20px; }
  .phone { border: 5px solid #1F1D1A; border-radius: 22px; padding: 14px; background: #F7F5F0; }
  .qr-box { margin-top: 12px; padding: 12px; background: #fff; border: 1px solid #E6E2DA; border-radius: 8px; }
</style>