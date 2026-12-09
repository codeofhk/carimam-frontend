<script lang="ts">
  type MenuSection = {
    title : string,
    items : string[];
  };

  let {
    items = [],
    onclose
  }:{
    items?: MenuSection[];
    onclose?: () => void;
  } = $props();

  function close(){
    onclose?.();
  }
  function handleKeydown(e: KeyboardEvent){
    if (e.key == 'Escape'){
      close();
    }
  }
  
</script>

<svelte:window
  on:keydown={handleKeydown}
  on:click={close}
/>

<div
  class="mega-menu"
  on:click|stopPropagation
>
  {#each items as category}
    <div class="category">
      <h3 class="category-title">
        {category.title}
      </h3>

      <ul class="category-list">
        {#each category.items as item}
          <li>
            <a href="#" class="category-link">
              {item}
            </a>
          </li>
        {/each}
      </ul>
    </div>
  {/each}
</div>

<style>
  .mega-menu {
    margin: 0 1.5rem;
    padding: 2rem;

    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 2rem;

    background-color: var(--color-background);
    border: 1px solid var(--color-border);
    border-radius: 0.75rem;

    box-shadow:
      0 20px 25px -5px rgb(0 0 0 / 10%),
      0 8px 10px -6px rgb(0 0 0 / 10%);
  }

  .category-title {
    margin: 0 0 0.75rem;

    color: var(--color-secondary);

    font-size: 0.75rem;
    line-height: 1rem;
    font-weight: 600;

    text-transform: uppercase;
    letter-spacing: 0.05em;
  }

  .category-list {
    display: flex;
    flex-direction: column;
    gap: 0.5rem;

    margin: 0;
    padding: 0;

    list-style: none;
  }

  .category-link {
    display: block;

    padding: 0.25rem 0;

    color: var(--color-primary);

    font-size: 0.875rem;
    line-height: 1.25rem;

    text-decoration: none;

    transition: color 150ms ease;
  }

  .category-link:hover {
    color: var(--color-carbon-green);
  }
  @media (max-width: 640px) {
    .mega-menu {
      margin: 0 0.75rem;
      padding: 1.25rem;
      grid-template-columns: 1fr;
      gap: 1.25rem;
      max-height: 75vh;
      overflow-y: auto;
      box-sizing: border-box;
    }

    .category-title {
      font-size: 0.8125rem;
    }

    .category-link {
      min-height: 44px;
      display: flex;
      align-items: center;
      font-size: 0.9375rem;
    }
  }
</style>