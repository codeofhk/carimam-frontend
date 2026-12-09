<script lang="ts">
  type Item = {
    q: string;
    a: string;
  };

  let { items = [] }: { items?: Item[] } = $props();

  let openIndex: number | null = 0;

  function toggle(i: number) {
    openIndex = openIndex === i ? null : i;
  }
</script>

<div class="accordion">
  {#each items as item, i}
    <div class="accordion-item">
      <button
        type="button"
        class="accordion-button"
        onclick={() => toggle(i)}
        aria-expanded={openIndex === i}
      >
        <span class="accordion-question">{item.q}</span>

        <svg
          class:open={openIndex === i}
          class="accordion-icon"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
          aria-hidden="true"
        >
          <path
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="2"
            d="M12 4v16m8-8H4"
          />
        </svg>
      </button>

      <div
        class:open={openIndex === i}
        class="accordion-content"
      >
        <div class="accordion-answer">
          {item.a}
        </div>
      </div>
    </div>
  {/each}
</div>

<style>
  .accordion {
    border-top: 1px solid var(--border);
  }

  .accordion-item {
    border-bottom: 1px solid var(--border);
  }

  .accordion-button {
    width: 100%;
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 1.5rem 0;
    text-align: left;
    background: none;
    border: 0;
    cursor: pointer;
    color: inherit;
  }

  .accordion-button:focus {
    outline: none;
  }

  .accordion-button:focus-visible {
    outline: 2px solid var(--carbon-green);
    outline-offset: 2px;
    border-radius: 0.375rem;
  }

  .accordion-question {
    padding-right: 1rem;
    font-size: 1.125rem;
    font-weight: 500;
    color: var(--primary);
  }

  .accordion-icon {
    width: 1.25rem;
    height: 1.25rem;
    flex-shrink: 0;
    color: var(--secondary);
    transition: transform 300ms ease-out;
  }

  .accordion-icon.open {
    transform: rotate(45deg);
  }

  /*
   * CSS-only replacement for Svelte's slide transition.
   * grid-template-rows lets the content animate from 0 → auto.
   */
  .accordion-content {
    display: grid;
    grid-template-rows: 0fr;
    transition: grid-template-rows 300ms cubic-bezier(0.22, 1, 0.36, 1);
  }

  .accordion-content.open {
    grid-template-rows: 1fr;
  }

  .accordion-answer {
    min-height: 0;
    overflow: hidden;
    padding-right: 2rem;
    color: var(--secondary);
    line-height: 1.625;
    opacity: 0;
    transition: opacity 200ms ease;
  }

  .accordion-content.open .accordion-answer {
    padding-bottom: 1.5rem;
    opacity: 1;
  }

  @media (max-width: 640px) {
    .accordion-button {
      padding: 1rem 0;
      min-height: 44px;
      gap: 0.75rem;
    }

    .accordion-question {
      padding-right: 0.5rem;
      font-size: 1rem;
      line-height: 1.4;
    }

    .accordion-answer {
      padding-right: 0.5rem;
      font-size: 0.9375rem;
      line-height: 1.6;
    }

    .accordion-content.open .accordion-answer {
      padding-bottom: 1.125rem;
    }
  }
</style>