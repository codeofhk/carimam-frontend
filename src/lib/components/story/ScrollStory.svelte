<script lang="ts">
  import { inView } from '$lib/utils/actions';

  const stages = [
    {
      id: '01',
      title: 'MEASURE',
      desc: 'Automate data collection across your entire operation and supply chain with primary and secondary inputs.'
    },
    {
      id: '02',
      title: 'UNDERSTAND',
      desc: 'Perform cradle-to-grave Life Cycle Assessments and pinpoint exact carbon hotspots down to the component level.'
    },
    {
      id: '03',
      title: 'CONNECT',
      desc: 'Engage suppliers, verify data, and generate Digital Product Passports that travel with your goods.'
    },
    {
      id: '04',
      title: 'REDUCE',
      desc: 'Model decarbonization scenarios, test material swaps, and execute your transition to net-zero.'
    },
  ];

  let activeStage = 0;
</script>

<section id="story" class="story-section">
  <div class="story-container">

    <!-- Sticky Visual -->
    <div class="visual-column">
      <div class="visual-card">
        <div class="visual-gradient"></div>

        <div class="visual-stage">
          <span>
            STAGE {stages[activeStage].id}
          </span>
        </div>

        <div class="visual-title">
          <h3>{stages[activeStage].title}</h3>
          <div class="visual-line"></div>
        </div>
      </div>
    </div>

    <!-- Scroll Sections -->
    <div class="scroll-sections">
      {#each stages as stage, i}
        <div
          use:inView={{ threshold: 0.5 }}
          on:inview={() => activeStage = i}
          class="stage-section"
        >
          <span class="stage-number">
            0{i + 1}
          </span>

          <h2>{stage.title}</h2>

          <p>{stage.desc}</p>
        </div>
      {/each}
    </div>

  </div>
</section>

<style>
  .story-section {
    position: relative;

    padding: 8rem 0;

    background-color: var(--color-background);
  }

  .story-container {
    width: 100%;
    max-width: 80rem;

    margin: 0 auto;
    padding: 0 1.5rem;

    display: grid;
    grid-template-columns: 1fr;
    gap: 4rem;
  }

  /* =========================
     Sticky Visual
     ========================= */

.visual-column {
  display: none;
}

.visual-card {
  position: relative;

  width: 100%;
  aspect-ratio: 1 / 1;

  padding: 3rem;

  display: flex;
  flex-direction: column;
  justify-content: space-between;

  overflow: hidden;

  background-color: var(--color-graphite);
  border-radius: 1.5rem;
} 

.visual-gradient {
    position: absolute;
    inset: 0;

    opacity: 0.2;

    background: radial-gradient(
      circle at 50% 50%,
      #5f8f68 0%,
      transparent 70%
    );
  }

  .visual-stage {
    position: relative;
    z-index: 10;
  }

  .visual-stage span {
    color: var(--color-carbon-lime);

    font-size: 0.875rem;
    line-height: 1.25rem;

    font-family: monospace;
  }

  .visual-title {
    position: relative;
    z-index: 10;
  }

  .visual-title h3 {
    margin: 0 0 1rem;

    color: var(--color-background);

    font-size: 3.75rem;
    line-height: 1;

    font-weight: 700;
  }

  .visual-line {
    width: 6rem;
    height: 0.25rem;

    background-color: var(--color-carbon-lime);

    border-radius: 9999px;
  }

  /* =========================
     Scroll Sections
     ========================= */

  .scroll-sections {
    display: flex;
    flex-direction: column;

    gap: 24rem;

    padding: 8rem 0;
  }

  .stage-section {
    display: flex;
    flex-direction: column;
    justify-content: center;
  }

  .stage-number {
    margin-bottom: 1rem;

    color: var(--color-carbon-green);

    font-size: 0.875rem;
    line-height: 1.25rem;

    font-family: monospace;
  }

  .stage-section h2 {
    margin: 0 0 1.5rem;

    color: var(--color-graphite);

    font-size: 2.25rem;
    line-height: 2.5rem;

    font-weight: 700;
  }

  .stage-section p {
    margin: 0;

    color: var(--color-secondary);

    font-size: 1.125rem;
    line-height: 1.625;
  }

  /* =========================
     Large screens
     ========================= */

  @media (min-width: 1024px) {
    .story-container {
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 4rem;
    }

    .visual-column {
      display: block;
      height: 100vh;
      position: sticky;
      top: 0;
    }

    .visual-card {
      margin-top: 50vh;
      transform: translateY(-50%);
    }
    
    .stage-section {
      height: 100vh;
    }

    .stage-section h2 {
      font-size: 3rem;
      line-height: 1;
    }
  }

  @media (min-width: 768px) {
    .stage-section h2 {
      font-size: 3rem;
      line-height: 1;
    }
  }
</style>