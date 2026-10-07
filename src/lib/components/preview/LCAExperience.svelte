<script lang="ts">
  import { lcaStages } from '$lib/data/lca';

  let activeStage = $state(0);
  const current = $derived(lcaStages[activeStage]);
</script>

<section class="py-24 bg-background border-t border-border">
  <div class="max-w-7xl mx-auto px-6">
    <div class="text-center mb-16">
      <h2 class="text-4xl font-bold text-graphite mb-4">
        Cradle-to-Grave Visibility
      </h2>

      <p class="text-secondary max-w-2xl mx-auto">
        Understand your product's lifecycle stages and pinpoint exactly where emissions occur.
      </p>
    </div>

    <div class="flex flex-col lg:flex-row gap-12 items-center">
      <!-- Timeline / Stages -->
      <div class="w-full lg:w-2/3 flex flex-wrap gap-4 justify-center">
        {#each lcaStages as stage, i}
          <button
            on:click={() => activeStage = i}
            class="px-5 py-3 rounded-full border transition-all duration-200 {activeStage === i
              ? 'bg-graphite text-background border-graphite'
              : 'bg-white text-primary border-border hover:border-carbon-green'}"
          >
            {stage.name}
          </button>
        {/each}
      </div>

      <!-- Detail Card -->
      <div class="w-full lg:w-1/3 bg-white border border-border rounded-2xl p-8 shadow-sm detail-card">
        <h3 class="text-xl font-semibold text-graphite mb-2">
          {current.name} Emissions
        </h3>

        <p class="text-5xl font-bold text-carbon-green mb-4">
          {current.co2e}
          <span class="text-lg text-secondary font-normal">tCO₂e</span>
        </p>

        <div class="w-full bg-border h-2 rounded-full overflow-hidden mb-4">
          <div
            class="h-full bg-carbon-green rounded-full contribution-bar"
            style="width: {current.contribution}%"
          ></div>
        </div>

        <p class="text-sm text-secondary">
          Contributes to {current.contribution}% of the total product footprint.
        </p>
      </div>
    </div>
  </div>
</section>

<style>
  .detail-card {
    animation: cardFade 300ms ease-out;
  }

  .contribution-bar {
    transition: width 500ms ease-out;
  }

  @keyframes cardFade {
    from {
      opacity: 0;
      transform: translateY(6px);
    }

    to {
      opacity: 1;
      transform: translateY(0);
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .detail-card {
      animation: none;
    }

    .contribution-bar {
      transition: none;
    }
  }
</style>