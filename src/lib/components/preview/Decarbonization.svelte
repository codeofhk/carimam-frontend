<script lang="ts">
  let currentFootprint = 284.9;

  let scenarios = $state({
      supplier: 0,
      material: 0,
      transport: 0,
      energy: 0
    });

    let projectedFootprint = $derived(0);

    let reduction = $derived(
      (scenarios.supplier * 0.15) +
      (scenarios.material * 0.25) +
      (scenarios.transport * 0.08) +
      (scenarios.energy * 0.12)
    );

    let newVal = $derived(
      currentFootprint * (1 - reduction)
    );

    let reductionPct = $derived(
      ((currentFootprint - newVal) / currentFootprint * 100).toFixed(1)
    );

    $effect(() => {
      projectedFootprint = newVal;
    });
</script>

<section class="decarbonization-section">
  <div class="decarbonization-container">

    <div class="section-header">
      <h2>Model your decarbonization path</h2>

      <p>
        Test "What if?" scenarios and instantly see the impact on your footprint.
      </p>
    </div>

    <div class="decarbonization-grid">

      <!-- Controls -->
      <div class="controls-card">

        <div class="control-group">
          <label>
            <span>Supplier Change</span>
            <span class="control-value">
              {scenarios.supplier}%
            </span>
          </label>

          <input
            type="range"
            min="0"
            max="100"
            bind:value={scenarios.supplier}
          />
        </div>

        <div class="control-group">
          <label>
            <span>Material Change</span>
            <span class="control-value">
              {scenarios.material}%
            </span>
          </label>

          <input
            type="range"
            min="0"
            max="100"
            bind:value={scenarios.material}
          />
        </div>

        <div class="control-group">
          <label>
            <span>Transport Change</span>
            <span class="control-value">
              {scenarios.transport}%
            </span>
          </label>

          <input
            type="range"
            min="0"
            max="100"
            bind:value={scenarios.transport}
          />
        </div>

        <div class="control-group">
          <label>
            <span>Energy Change</span>
            <span class="control-value">
              {scenarios.energy}%
            </span>
          </label>

          <input
            type="range"
            min="0"
            max="100"
            bind:value={scenarios.energy}
          />
        </div>

      </div>

      <!-- Results -->
      <div class="results-card">

        <div class="metrics-grid">

          <div class="metric">
            <p class="metric-label">
              Current Footprint
            </p>

            <p class="metric-value">
              {currentFootprint}
              <span>tCO₂e</span>
            </p>
          </div>

          <div class="metric">
            <p class="metric-label">
              Projected Footprint
            </p>

            <p class="metric-value projected">
              {$projectedFootprint.toFixed(1)}
              <span>tCO₂e</span>
            </p>
          </div>

        </div>

        <div class="reduction-section">

          <div class="reduction-header">
            <span>Total Reduction</span>

            <span class="reduction-value">
              {reductionPct}%
            </span>
          </div>

          <div class="reduction-track">
            <div
              class="reduction-bar"
              style="width: {reductionPct}%"
            ></div>
          </div>

        </div>

      </div>

    </div>
  </div>
</section>

<style>
  .decarbonization-section {
    padding: 6rem 0;

    background-color: var(--color-background);
  }

  .decarbonization-container {
    width: 100%;
    max-width: 80rem;

    margin: 0 auto;
    padding: 0 1.5rem;
  }

  /* =========================
     Section Header
     ========================= */

  .section-header {
    margin-bottom: 4rem;

    text-align: center;
  }

  .section-header h2 {
    margin: 0 0 1rem;

    color: var(--color-graphite);

    font-size: 2.25rem;
    line-height: 2.5rem;
    font-weight: 700;
  }

  .section-header p {
    margin: 0;

    color: var(--color-secondary);
  }

  /* =========================
     Main Grid
     ========================= */

  .decarbonization-grid {
    display: grid;
    grid-template-columns: 1fr;

    gap: 3rem;

    align-items: start;
  }

  /* =========================
     Controls
     ========================= */

  .controls-card {
    padding: 2rem;

    display: flex;
    flex-direction: column;

    gap: 2rem;

    background-color: #ffffff;

    border: 1px solid var(--color-border);
    border-radius: 1rem;
  }

  .control-group label {
    display: flex;
    align-items: center;
    justify-content: space-between;

    margin-bottom: 0.5rem;

    color: var(--color-primary);

    font-size: 0.875rem;
    line-height: 1.25rem;
    font-weight: 500;
  }

  .control-value {
    color: var(--color-secondary);
  }

  /* =========================
     Range Inputs
     ========================= */

  .control-group input[type="range"] {
    width: 100%;

    margin: 0;

    accent-color: var(--color-carbon-green);

    cursor: pointer;
  }

  /* =========================
     Results
     ========================= */

  .results-card {
    padding: 2.5rem;

    color: var(--color-background);

    background-color: var(--color-graphite);

    border-radius: 1rem;
  }

  .metrics-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));

    gap: 2rem;

    margin-bottom: 2.5rem;
  }

  .metric-label {
    margin: 0 0 0.5rem;

    color: var(--color-secondary);

    font-size: 0.875rem;
    line-height: 1.25rem;
  }

  .metric-value {
    margin: 0;

    color: var(--color-background);

    font-size: 1.875rem;
    line-height: 2.25rem;
    font-weight: 700;
  }

  .metric-value span {
    color: var(--color-secondary);

    font-size: 1rem;
    line-height: 1.5rem;
    font-weight: 400;
  }

  .metric-value.projected {
    color: var(--color-carbon-lime);
  }

  /* =========================
     Reduction
     ========================= */

  .reduction-section {
    padding-top: 2rem;

    border-top: 1px solid rgb(255 255 255 / 20%);
  }

  .reduction-header {
    display: flex;
    align-items: flex-end;
    justify-content: space-between;

    margin-bottom: 1rem;
  }

  .reduction-header > span:first-child {
    color: var(--color-background);

    font-size: 1.125rem;
    line-height: 1.75rem;
    font-weight: 500;
  }

  .reduction-value {
    color: var(--color-carbon-lime);

    font-size: 3rem;
    line-height: 1;

    font-weight: 700;
  }

  .reduction-track {
    width: 100%;
    height: 0.75rem;

    overflow: hidden;

    background-color: rgb(255 255 255 / 30%);

    border-radius: 9999px;
  }

  .reduction-bar {
    height: 100%;

    background-color: var(--color-carbon-lime);

    border-radius: 9999px;

    transition: width 700ms ease;
  }

  /* =========================
     Responsive
     ========================= */

  @media (min-width: 1024px) {
    .decarbonization-grid {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
  }

  @media (max-width: 640px) {
    .decarbonization-section {
      padding: 3.5rem 0;
    }

    .decarbonization-container {
      padding: 0 1rem;
      box-sizing: border-box;
    }

    .section-header {
      margin-bottom: 2rem;
    }

    .section-header h2 {
      font-size: 1.75rem;
      line-height: 2.125rem;
    }

    .decarbonization-grid {
      gap: 1.5rem;
    }

    .controls-card {
      padding: 1.25rem;
      gap: 1.5rem;
    }

    .control-group input[type="range"] {
      min-height: 44px;
    }

    .results-card {
      padding: 1.5rem 1.25rem;
    }

    .metrics-grid {
      grid-template-columns: 1fr;
      gap: 1.25rem;
      margin-bottom: 1.75rem;
    }

    .metric-value {
      font-size: 1.5rem;
      line-height: 1.875rem;
    }

    .reduction-header {
      align-items: center;
      gap: 0.75rem;
    }

    .reduction-value {
      font-size: 2.25rem;
    }
  }

  @media (max-width: 400px) {
    .reduction-value {
      font-size: 1.875rem;
    }
  }
</style>