<script lang="ts">
  import { suppliers, dataQuality } from '$lib/data/suppliers';
</script>

<section class="supply-chain">
  <div class="container supply-chain-grid">
    <div class="supply-chain-main">
      <h2>Connect your supply chain</h2>

      <p class="intro">
        Map your tier 1 to n suppliers, track data completeness, and verify
        carbon intensity at every step.
      </p>

      <div class="supplier-table-wrapper">
        <table class="supplier-table">
          <thead>
            <tr>
              <th>Supplier</th>
              <th>Country</th>
              <th class="desktop-only">Completeness</th>
              <th class="desktop-only">Status</th>
            </tr>
          </thead>

          <tbody>
            {#each suppliers as s}
              <tr>
                <td class="supplier-name">{s.name}</td>
                <td>{s.country}</td>

                <td class="desktop-only">
                  <div class="progress-track dark">
                    <div
                      class="progress-fill lime"
                      style="width: {s.completeness}%"
                    ></div>
                  </div>
                </td>

                <td class="desktop-only">
                  {#if s.verified}
                    <span class="status verified">Verified</span>
                  {:else}
                    <span class="status pending">Pending</span>
                  {/if}
                </td>
              </tr>
            {/each}
          </tbody>
        </table>
      </div>
    </div>

    <!-- Data Quality -->
    <div class="quality-card">
      <h3>Data Quality Overview</h3>

      <div class="quality-list">
        <div class="quality-item">
          <div class="quality-label">
            <span>Verified</span>
            <span class="secondary">{dataQuality.verified}%</span>
          </div>

          <div class="progress-track">
            <div
              class="progress-fill green"
              style="width: {dataQuality.verified}%"
            ></div>
          </div>
        </div>

        <div class="quality-item">
          <div class="quality-label">
            <span>Estimated</span>
            <span class="secondary">{dataQuality.estimated}%</span>
          </div>

          <div class="progress-track">
            <div
              class="progress-fill warning"
              style="width: {dataQuality.estimated}%"
            ></div>
          </div>
        </div>

        <div class="quality-item">
          <div class="quality-label">
            <span>Missing</span>
            <span class="secondary">{dataQuality.missing}%</span>
          </div>

          <div class="progress-track">
            <div
              class="progress-fill critical"
              style="width: {dataQuality.missing}%"
            ></div>
          </div>
        </div>
      </div>
    </div>
  </div>
</section>

<style>
  .supply-chain {
    padding: 6rem 0;
    background: var(--graphite);
    color: var(--background);
  }

  .container {
    width: min(100% - 3rem, 80rem);
    margin: 0 auto;
  }

  .supply-chain-grid {
    display: grid;
    grid-template-columns: minmax(0, 2fr) minmax(280px, 1fr);
    gap: 4rem;
    align-items: start;
  }

  .supply-chain h2 {
    margin: 0 0 1.5rem;
    font-size: 2.25rem;
    line-height: 1.1;
    font-weight: 700;
  }

  .intro {
    max-width: 42rem;
    margin: 0 0 2rem;
    color: var(--secondary);
  }

  /* Supplier table */

  .supplier-table-wrapper {
    overflow-x: auto;
    border: 1px solid rgb(255 255 255 / 0.12);
    border-radius: 0.75rem;
    background: rgb(255 255 255 / 0.06);
  }

  .supplier-table {
    width: 100%;
    min-width: 500px;
    border-collapse: collapse;
    text-align: left;
  }

  .supplier-table th,
  .supplier-table td {
    padding: 1rem;
  }

  .supplier-table thead tr {
    border-bottom: 1px solid rgb(255 255 255 / 0.12);
  }

  .supplier-table th {
    color: var(--secondary);
    font-size: 0.875rem;
    font-weight: 500;
  }

  .supplier-table tbody tr {
    border-bottom: 1px solid rgb(255 255 255 / 0.08);
    transition: background-color 200ms ease;
  }

  .supplier-table tbody tr:hover {
    background: rgb(255 255 255 / 0.05);
  }

  .supplier-table tbody tr:last-child {
    border-bottom: 0;
  }

  .supplier-name {
    color: var(--background);
    font-weight: 500;
  }

  /* Progress bars */

  .progress-track {
    width: 100%;
    height: 0.5rem;
    overflow: hidden;
    border-radius: 999px;
    background: var(--border);
  }

  .progress-track.dark {
    height: 0.375rem;
    background: rgb(255 255 255 / 0.18);
  }

  .progress-fill {
    height: 100%;
    border-radius: inherit;
  }

  .progress-fill.green {
    background: var(--carbon-green);
  }

  .progress-fill.lime {
    background: var(--carbon-lime);
  }

  .progress-fill.warning {
    background: var(--warning);
  }

  .progress-fill.critical {
    background: var(--critical);
  }

  /* Status */

  .status {
    display: inline-block;
    padding: 0.25rem 0.5rem;
    border-radius: 999px;
    font-size: 0.75rem;
  }

  .status.verified {
    background: rgb(0 128 0 / 0.2);
    color: var(--carbon-lime);
  }

  .status.pending {
    background: rgb(255 165 0 / 0.2);
    color: var(--warning);
  }

  /* Data quality card */

  .quality-card {
    position: sticky;
    top: 6rem;
    padding: 2rem;
    border-radius: 1rem;
    background: var(--background);
    color: var(--primary);
  }

  .quality-card h3 {
    margin: 0 0 1.5rem;
    font-size: 1.25rem;
    font-weight: 700;
  }

  .quality-list {
    display: flex;
    flex-direction: column;
    gap: 1.5rem;
  }

  .quality-label {
    display: flex;
    justify-content: space-between;
    margin-bottom: 0.25rem;
    font-size: 0.875rem;
    font-weight: 500;
  }

  .secondary {
    color: var(--secondary);
    font-weight: 400;
  }

  /* Responsive */

  @media (max-width: 1024px) {
    .supply-chain-grid {
      grid-template-columns: 1fr;
    }

    .quality-card {
      position: static;
    }
  }

  @media (max-width: 768px) {
    .supply-chain {
      padding: 4rem 0;
    }

    .container {
      width: min(100% - 2rem, 80rem);
    }

    .supply-chain h2 {
      font-size: 2rem;
    }

    .desktop-only {
      display: none;
    }
  }


  @media (max-width: 640px) {
    .supply-chain {
      padding: 3rem 0;
    }

    .container {
      width: calc(100% - 2rem);
    }

    .supply-chain-grid {
      gap: 2rem;
    }

    .supply-chain h2 {
      margin-bottom: 1rem;
      font-size: 1.625rem;
      line-height: 1.2;
    }

    .supplier-table {
      min-width: 0;
    }

    .supplier-table th,
    .supplier-table td {
      padding: 0.75rem;
      font-size: 0.875rem;
    }

    .quality-card {
      padding: 1.25rem;
      box-sizing: border-box;
    }
  }
</style>