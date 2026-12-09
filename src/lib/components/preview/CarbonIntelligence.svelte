<script lang="ts">
  import { fade } from 'svelte/transition';
  import { carbonBreakdown } from '$lib/data/carbon';

  let hovered: number | null = null;

  const colors = {
    low: '#5F8F68',
    medium: '#B9E769',
    high: '#D7A84D',
    critical: '#C96B5B'
  };
</script>

<section class="hotspots-section">
  <div class="hotspots-container">

    <div class="hotspots-content">
      <h2>Identify your carbon hotspots</h2>

      <p class="hotspots-description">
        CARIMAN breaks down your product footprint across its entire lifecycle,
        highlighting exactly where interventions matter most.
      </p>

      <div class="carbon-categories">
        {#each carbonBreakdown as cat, i}
          <div
            class="carbon-category"
            on:mouseenter={() => hovered = i}
            on:mouseleave={() => hovered = null}
          >
            <div class="category-header">
              <span class="category-name">
                {cat.name}
              </span>

              <span class="category-percentage">
                {cat.percentage}%
              </span>
            </div>

            <div class="progress-track">
              <div
                class="progress-bar"
                style="
                  width: {cat.percentage}%;
                  background-color: {colors[cat.level]};
                "
              ></div>
            </div>
          </div>
        {/each}
      </div>
    </div>

    <!-- Tooltip / Detail Card -->
    <div class="detail-card">
      {#if hovered !== null}
        {@const cat = carbonBreakdown[hovered]}

        <div in:fade={{ duration: 200 }} class="detail-content">
          <span
            class="impact-badge"
            style="
              background-color: {colors[cat.level]};
              color: #101312;
            "
          >
            {cat.level} impact
          </span>

          <h3>{cat.name}</h3>

          <p class="emissions">
            {cat.emissions}
            <span>tCO₂e</span>
          </p>

          <p class="detail-description">
            {cat.description}
          </p>
        </div>
      {:else}
        <div class="empty-detail">
          <p>Hover over a category to explore emissions data</p>
        </div>
      {/if}
    </div>

  </div>
</section>

<style>
  .hotspots-section {
    padding: 6rem 0;

    background-color: var(--color-graphite);
  }

  .hotspots-container {
    width: 100%;
    max-width: 80rem;

    margin: 0 auto;
    padding: 0 1.5rem;

    display: grid;
    grid-template-columns: 1fr;

    gap: 4rem;

    align-items: center;
  }

  /* =========================
     Left Content
     ========================= */

  .hotspots-content h2 {
    margin: 0 0 1.5rem;

    color: var(--color-background);

    font-size: 2.25rem;
    line-height: 2.5rem;
    font-weight: 700;
  }

  .hotspots-description {
    margin: 0 0 2rem;

    color: var(--color-secondary);

    line-height: 1.625;
  }

  .carbon-categories {
    display: flex;
    flex-direction: column;

    gap: 1rem;
  }

  .carbon-category {
    cursor: pointer;

    transition: all 200ms ease;
  }

  .category-header {
    display: flex;
    align-items: center;
    justify-content: space-between;

    margin-bottom: 0.25rem;
  }

  .category-name {
    color: var(--color-background);

    font-size: 0.875rem;
    line-height: 1.25rem;
    font-weight: 500;
  }

  .category-percentage {
    color: var(--color-secondary);

    font-size: 0.875rem;
    line-height: 1.25rem;

    font-family: monospace;
  }

  /* =========================
     Progress Bar
     ========================= */

  .progress-track {
    height: 0.5rem;

    overflow: hidden;

    background-color: rgb(255 255 255 / 20%);

    border-radius: 9999px;
  }

  .progress-bar {
    height: 100%;

    border-radius: 9999px;

    transition:
      width 500ms ease,
      background-color 500ms ease;
  }

  /* =========================
     Detail Card
     ========================= */

  .detail-card {
    min-height: 300px;

    padding: 2rem;

    display: flex;
    flex-direction: column;
    justify-content: center;

    background-color: rgb(255 255 255 / 20%);
    backdrop-filter: blur(4px);

    border: 1px solid rgb(255 255 255 / 30%);
    border-radius: 1rem;

    transition: all 200ms ease;
  }

  .detail-content {
    display: block;
  }

  .impact-badge {
    display: inline-block;

    padding: 0.25rem 0.75rem;

    border-radius: 9999px;

    font-size: 0.75rem;
    line-height: 1rem;

    text-transform: uppercase;
    letter-spacing: 0.05em;
  }

  .detail-content h3 {
    margin: 1rem 0 0.5rem;

    color: var(--color-background);

    font-size: 1.875rem;
    line-height: 2.25rem;
    font-weight: 700;
  }

  .emissions {
    margin: 0 0 0.25rem;

    color: var(--color-carbon-lime);

    font-size: 2.25rem;
    line-height: 2.5rem;
    font-weight: 700;
  }

  .emissions span {
    color: var(--color-secondary);

    font-size: 1.25rem;
    line-height: 1.75rem;
  }

  .detail-description {
    margin: 1rem 0 0;

    color: var(--color-secondary);

    line-height: 1.625;
  }

  .empty-detail {
    text-align: center;

    color: var(--color-secondary);
  }

  .empty-detail p {
    margin: 0;
  }

  /* =========================
     Responsive
     ========================= */

  @media (min-width: 1024px) {
    .hotspots-container {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
  }

  @media (max-width: 640px) {
    .hotspots-section {
      padding: 3.5rem 0;
    }

    .hotspots-container {
      padding: 0 1rem;
      gap: 2rem;
      box-sizing: border-box;
    }

    .hotspots-content h2 {
      margin-bottom: 1rem;
      font-size: 1.75rem;
      line-height: 2.125rem;
    }

    .hotspots-description {
      margin-bottom: 1.5rem;
      font-size: 0.9375rem;
    }

    .carbon-category {
      min-height: 44px;
      display: flex;
      flex-direction: column;
      justify-content: center;
    }

    .detail-card {
      min-height: 220px;
      padding: 1.25rem;
      box-sizing: border-box;
    }

    .impact-badge {
      font-size: 0.8125rem;
    }

    .detail-content h3 {
      font-size: 1.375rem;
      line-height: 1.75rem;
    }

    .emissions {
      font-size: 1.75rem;
      line-height: 2rem;
    }
  }
</style>