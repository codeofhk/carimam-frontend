<script lang="ts">
  import CarbonCanvas from './CarbonCanvas.svelte';
  import { openModal } from '$lib/stores/modal.svelte';
</script>

<section class="hero">
  <div class="hero-background">
    <CarbonCanvas />
  </div>

  <div class="hero-content">
    <div class="eyebrow">
      <span>Product Carbon Intelligence</span>
    </div>

    <h1>
      Carbon intelligence for every product.
    </h1>

    <p class="hero-description">
      Measure product footprints, understand your supply chain, and turn
      sustainability data into action.
    </p>

    <div class="hero-actions">
      <button
        on:click={() =>
          document
            .getElementById('story')
            ?.scrollIntoView({ behavior: 'smooth' })}
        class="primary-button"
      >
        Explore CARIMAN
      </button>

      <button
        on:click={() => openModal('demo')}
        class="secondary-button"
      >
        Book a demo
      </button>
    </div>
  </div>
</section>

<style>
  .hero {
    position: relative;

    min-height: 100vh;

    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;

    overflow: hidden;

    padding-top: 5rem;
  }

  .hero-background {
    position: absolute;
    inset: 0;

    z-index: 0;
  }

  .hero-content {
    position: relative;

    z-index: 10;

    width: 100%;
    max-width: 56rem;

    margin: 0 auto;
    padding: 0 1.5rem;

    text-align: center;
  }

  .eyebrow {
    display: inline-block;

    margin-bottom: 1.5rem;
    padding: 0.375rem 1rem;

    background-color: rgb(255 255 255 / 50%);
    backdrop-filter: blur(4px);

    border: 1px solid var(--color-border);
    border-radius: 9999px;
  }

  .eyebrow span {
    color: var(--color-carbon-green);

    font-size: 0.75rem;
    line-height: 1rem;
    font-weight: 500;

    text-transform: uppercase;
    letter-spacing: 0.05em;
  }

  .hero h1 {
    margin: 0 0 1.5rem;

    color: var(--color-graphite);

    font-size: 3rem;
    line-height: 1.25;
    font-weight: 700;

    letter-spacing: -0.025em;
  }

  .hero-description {
    max-width: 42rem;

    margin: 0 auto 2.5rem;

    color: var(--color-secondary);

    font-size: 1.125rem;
    line-height: 1.625;

  }

  .hero-actions {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;

    gap: 1rem;
  }

  .primary-button,
  .secondary-button {
    width: 100%;

    padding: 1rem 2rem;

    border-radius: 9999px;

    font-family: inherit;
    font-size: 1rem;
    line-height: 1.5rem;
    font-weight: 600;

    cursor: pointer;

    transition:
      background-color 200ms ease,
      color 200ms ease,
      transform 200ms ease;
  }

  .primary-button {
    background-color: var(--color-graphite);
    color: var(--color-background);

    border: 1px solid var(--color-graphite);
  }

  .primary-button:hover {
    background-color: var(--color-primary);
    transform: scale(1.05);
  }

  .secondary-button {
    background-color: var(--color-background);
    color: var(--color-primary);

    border: 1px solid var(--color-border);
  }

  .secondary-button:hover {
    background-color: var(--color-border);
    transform: scale(1.05);
  }

  @media (min-width: 640px) {
    .hero-actions {
      flex-direction: row;
    }

    .primary-button,
    .secondary-button {
      width: auto;
    }
  }

  @media (min-width: 768px) {
    .hero h1 {
      font-size: 4.5rem;
      line-height: 1;
    }

    .hero-description {
      font-size: 1.25rem;
      line-height: 1.75rem;
    }
  }

  @media (max-width: 640px) {
    .hero {
      min-height: 100svh;
      padding: 5.5rem 0 3rem;
    }

    .hero-content {
      padding: 0 1rem;
      box-sizing: border-box;
    }

    .eyebrow span {
      font-size: 0.8125rem;
    }

    .hero h1 {
      margin-bottom: 1rem;
      font-size: 2.125rem;
      line-height: 1.15;
    }

    .hero-description {
      margin-bottom: 1.75rem;
      font-size: 1rem;
      line-height: 1.55;
    }

    .hero-actions {
      flex-direction: column;
      width: 100%;
    }

    .primary-button,
    .secondary-button {
      width: 100%;
      min-height: 44px;
      padding: 0.875rem 1.5rem;
      box-sizing: border-box;
    }
  }

  @media (max-width: 400px) {
    .hero h1 {
      font-size: 1.875rem;
    }
  }
</style>