<script lang="ts">
  let isPublic = true;
</script>

<section class="dpp-section">
  <div class="dpp-container">
    <div class="dpp-copy">
      <span class="dpp-badge">
        Digital Product Passport
      </span>

      <h2>A premium identity for every product</h2>

      <p class="dpp-description">
        Generate shareable, compliant Digital Product Passports that travel
        with your physical goods. Enable transparency, traceability, and
        circularity instantly.
      </p>

      <ul class="dpp-features">
        <li>
          <span class="bullet"></span>
          <span>QR Code & API access for full traceability</span>
        </li>

        <li>
          <span class="bullet"></span>
          <span>Repairability & Recyclability scores</span>
        </li>

        <li>
          <span class="bullet"></span>
          <span>Material composition & supplier origins</span>
        </li>
      </ul>
    </div>

    <div class="passport-card">
      <div class="card-decoration"></div>

      <div class="card-header">
        <div>
          <p class="label">Product ID</p>
          <p class="product-id">DPP-9847-2024</p>
        </div>

        <button
          on:click={() => isPublic = !isPublic}
          class:public={isPublic}
          class:private={!isPublic}
          class="visibility-button"
        >
          {isPublic ? 'Public' : 'Private'}
        </button>
      </div>

      <h3>Eco-Tech Hoodie</h3>

      <p class="product-description">
        Organic Cotton / Recycled Poly Blend
      </p>

      <div class="metrics">
        <div class="metric">
          <p class="label">Carbon Footprint</p>
          <p class="metric-value">8.4 kgCO₂e</p>
        </div>

        <div class="metric">
          <p class="label">Recyclability</p>
          <p class="metric-value">92%</p>
        </div>
      </div>

      <div class="card-footer">
        <div class="qr-container">
          <div class="qr-code">
            {#each Array(25) as _, i}
              <div
                class="qr-cell"
                style="opacity: {Math.random() > 0.4 ? 1 : 0.1}"
              ></div>
            {/each}
          </div>
        </div>

        <div class="actions">
          <button class="icon-button" aria-label="Share">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z"
              />
            </svg>
          </button>

          <button class="icon-button" aria-label="Download">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
              />
            </svg>
          </button>
        </div>
      </div>
    </div>
  </div>
</section>

<style>
  .dpp-section {
    padding: 6rem 0;
    background: var(--background);
  }

  .dpp-container {
    width: min(100% - 3rem, 72rem);
    margin: 0 auto;
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 4rem;
    align-items: center;
  }

  /* Left content */

  .dpp-copy h2 {
    margin: 0 0 1.5rem;
    color: var(--graphite);
    font-size: 2.25rem;
    line-height: 1.1;
    font-weight: 700;
  }

  .dpp-badge {
    display: inline-block;
    margin-bottom: 1rem;
    padding: 0.25rem 0.75rem;
    border-radius: 999px;
    background: rgb(180 220 80 / 0.2);
    color: var(--carbon-green);
    font-size: 0.75rem;
    line-height: 1rem;
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 0.08em;
  }

  .dpp-description {
    max-width: 42rem;
    margin: 0 0 2rem;
    color: var(--secondary);
    line-height: 1.6;
  }

  .dpp-features {
    display: flex;
    flex-direction: column;
    gap: 1rem;
    margin: 0;
    padding: 0;
    list-style: none;
  }

  .dpp-features li {
    display: flex;
    align-items: center;
    gap: 0.75rem;
    color: var(--primary);
  }

  .bullet {
    width: 0.5rem;
    height: 0.5rem;
    flex-shrink: 0;
    border-radius: 50%;
    background: var(--carbon-green);
  }

  /* Passport card */

  .passport-card {
    position: relative;
    overflow: hidden;
    padding: 2rem;
    border: 1px solid var(--border);
    border-radius: 1.5rem;
    background: white;
    box-shadow: 0 20px 25px -5px rgb(0 0 0 / 0.1);
  }

  .card-decoration {
    position: absolute;
    top: 0;
    right: 0;
    width: 8rem;
    height: 8rem;
    border-bottom-left-radius: 100%;
    background: rgb(180 220 80 / 0.1);
  }

  .card-header {
    position: relative;
    z-index: 1;
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    margin-bottom: 1.5rem;
  }

  .label {
    margin: 0;
    color: var(--secondary);
    font-size: 0.75rem;
  }

  .product-id {
    margin: 0.125rem 0 0;
    color: var(--graphite);
    font-family: monospace;
    font-size: 0.875rem;
    font-weight: 700;
  }

  .visibility-button {
    padding: 0.25rem 0.75rem;
    border: 0;
    border-radius: 999px;
    font-size: 0.75rem;
    cursor: pointer;
  }

  .visibility-button.public {
    background: rgb(0 128 0 / 0.15);
    color: var(--carbon-green);
  }

  .visibility-button.private {
    background: var(--border);
    color: var(--secondary);
  }

  .passport-card h3 {
    margin: 0 0 0.25rem;
    color: var(--graphite);
    font-size: 1.5rem;
    font-weight: 700;
  }

  .product-description {
    margin: 0 0 2rem;
    color: var(--secondary);
    font-size: 0.875rem;
  }

  /* Metrics */

  .metrics {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 1.5rem;
    margin-bottom: 2rem;
  }

  .metric {
    padding-left: 1rem;
    border-left: 2px solid var(--carbon-green);
  }

  .metric-value {
    margin: 0.25rem 0 0;
    color: var(--graphite);
    font-size: 1.25rem;
    font-weight: 700;
  }

  /* Footer */

  .card-footer {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding-top: 1.5rem;
    border-top: 1px solid var(--border);
  }

  .qr-container {
    padding: 0.5rem;
    border: 1px solid var(--border);
    border-radius: 0.5rem;
    background: white;
  }

  .qr-code {
    width: 4rem;
    height: 4rem;
    display: grid;
    grid-template-columns: repeat(5, 1fr);
    grid-template-rows: repeat(5, 1fr);
    gap: 1px;
  }

  .qr-cell {
    background: var(--graphite);
  }

  .actions {
    display: flex;
    gap: 0.5rem;
  }

  .icon-button {
    width: 2.5rem;
    height: 2.5rem;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 0.5rem;
    border: 1px solid var(--border);
    border-radius: 0.5rem;
    background: white;
    color: var(--secondary);
    cursor: pointer;
    transition: background-color 200ms ease;
  }

  .icon-button:hover {
    background: var(--background);
  }

  .icon-button svg {
    width: 1.25rem;
    height: 1.25rem;
  }

  /* Responsive */

  @media (max-width: 1024px) {
    .dpp-container {
      grid-template-columns: 1fr;
    }
  }

  @media (max-width: 640px) {
    .dpp-section {
      padding: 4rem 0;
    }

    .dpp-container {
      width: min(100% - 2rem, 72rem);
      gap: 3rem;
    }

    .dpp-copy h2 {
      font-size: 2rem;
    }

    .passport-card {
      padding: 1.5rem;
    }
  }

  @media (max-width: 640px) {
    .dpp-section {
      padding: 3rem 0;
    }

    .dpp-container {
      width: min(100% - 2rem, 72rem);
      gap: 2rem;
    }

    .dpp-badge {
      font-size: 0.8125rem;
    }

    .dpp-copy h2 {
      font-size: 1.75rem;
      line-height: 1.2;
    }

    .passport-card {
      padding: 1.25rem;
      box-sizing: border-box;
    }

    .visibility-button {
      min-height: 44px;
      padding: 0.5rem 1rem;
      font-size: 0.8125rem;
    }

    .label {
      font-size: 0.8125rem;
    }

    .icon-button {
      min-width: 44px;
      min-height: 44px;
    }
  }

  @media (max-width: 400px) {
    .dpp-copy h2 {
      font-size: 1.5rem;
    }

    .metrics {
      grid-template-columns: 1fr;
      gap: 1rem;
    }
  }
</style>