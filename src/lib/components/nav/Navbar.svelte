<script lang="ts">
  import { onMount } from 'svelte';
  import { fly } from 'svelte/transition';
  import MegaMenu from './MegaMenu.svelte';
  import ModalProvider from '$lib/components/common/ModalProvider.svelte';
  import { openModal } from '$lib/stores/modal.svelte';
  import { resolve } from '$app/paths';

  let scrolled = false;
  let menuOpen = false;

  onMount(() => {
    const onScroll = () => scrolled = window.scrollY > 20;
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  });

  const megaMenuItems = [
    { title: 'MEASURE', items: ['Carbon Accounting'] },
    { title: 'UNDERSTAND', items: ['Product LCA'] },
    { title: 'CONNECT', items: ['Digital Product Passport'] },
    { title: 'MANAGE', items: ['Suppliers', 'Supply Chain'] },
    { title: 'REDUCE', items: ['Decarbonization'] },
    { title: 'REPORT', items: ['CSRD / ESG Reporting'] },
    { title: 'INTELLIGENCE', items: ['AI Copilot'] },
  ];
</script>

<header class:scrolled class="site-header">
  <nav class="nav">
    <a href={resolve("/")} class="logo">CARIMAN</a>

    <div class="desktop-nav">
      <button
        on:click={() => menuOpen = !menuOpen}
        class="nav-link product-button"
      >
        Product

        <svg
          class:rotated={menuOpen}
          class="chevron"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
          aria-hidden="true"
        >
          <path
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="2"
            d="M19 9l-7 7-7-7"
          />
        </svg>
      </button>

      <a href="#solutions" class="nav-link">Solutions</a>
      <a href="#data" class="nav-link">Data</a>
      <a href="#resources" class="nav-link">Resources</a>
      <a href="#company" class="nav-link">Company</a>
    </div>

    <div class="actions">
      <button class="sign-in">Sign in</button>

      <button
        on:click={() => openModal('demo')}
        class="demo-button"
      >
        Book a demo
      </button>
    </div>
  </nav>

  {#if menuOpen}
    <div
      transition:fly={{ y: -10, duration: 200 }}
      class="mega-menu-wrapper"
    >
      <MegaMenu items={megaMenuItems} />
    </div>
  {/if}
</header>

<style>
  .site-header {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    z-index: 50;

    background: transparent;
    padding: 1.25rem 0;

    transition:
      background-color 300ms ease,
      backdrop-filter 300ms ease,
      border-color 300ms ease,
      padding 300ms ease;
  }

  .site-header.scrolled {
    background-color: rgb(255 255 255 / 80%);
    backdrop-filter: blur(12px);
    border-bottom: 1px solid var(--color-border);
    padding: 0.75rem 0;
  }

  .nav {
    width: 100%;
    max-width: 80rem;
    margin: 0 auto;
    padding: 0 1.5rem;

    display: flex;
    align-items: center;
    justify-content: space-between;
  }

  .logo {
    color: var(--color-graphite);
    font-size: 1.25rem;
    line-height: 1.75rem;
    font-weight: 700;
    letter-spacing: -0.025em;
    text-decoration: none;
  }

  .desktop-nav {
    display: none;
    align-items: center;
    gap: 2rem;
  }

  .nav-link {
    display: flex;
    align-items: center;
    gap: 0.25rem;

    padding: 0;
    border: 0;
    background: none;

    color: var(--color-secondary);
    font-size: 0.875rem;
    line-height: 1.25rem;
    font-weight: 500;

    text-decoration: none;
    cursor: pointer;

    transition: color 150ms ease;
  }

  .nav-link:hover {
    color: var(--color-primary);
  }

  .product-button {
    font-family: inherit;
  }

  .chevron {
    width: 1rem;
    height: 1rem;

    transition: transform 200ms ease;
  }

  .chevron.rotated {
    transform: rotate(180deg);
  }

  .actions {
    display: flex;
    align-items: center;
    gap: 1rem;
  }

  .sign-in {
    display: none;

    padding: 0;
    border: 0;
    background: none;

    color: var(--color-secondary);
    font-family: inherit;
    font-size: 0.875rem;
    line-height: 1.25rem;
    font-weight: 500;

    cursor: pointer;

    transition: color 150ms ease;
  }

  .sign-in:hover {
    color: var(--color-primary);
  }

  .demo-button {
    padding: 0.625rem 1.25rem;

    border: 0;
    border-radius: 9999px;

    background-color: var(--color-graphite);
    color: var(--color-background);

    font-family: inherit;
    font-size: 0.875rem;
    line-height: 1.25rem;
    font-weight: 600;

    cursor: pointer;

    transition: background-color 150ms ease;
  }

  .demo-button:hover {
    background-color: var(--color-primary);
  }

  .mega-menu-wrapper {
    position: absolute;
    top: 100%;
    left: 0;
    right: 0;

    display: none;
  }

  @media (min-width: 1024px) {
    .desktop-nav {
      display: flex;
    }

    .mega-menu-wrapper {
      display: block;
    }
  }

  @media (min-width: 640px) {
    .sign-in {
      display: block;
    }
  }

  @media (max-width: 640px) {
    .site-header {
      padding: 0.75rem 0;
    }

    .nav {
      padding: 0 1rem;
      box-sizing: border-box;
    }

    .actions {
      gap: 0.5rem;
    }

    .demo-button {
      min-height: 44px;
      padding: 0.5rem 1rem;
    }
  }

  @media (max-width: 400px) {
    .logo {
      font-size: 1.125rem;
    }

    .demo-button {
      padding: 0.5rem 0.875rem;
      font-size: 0.8125rem;
    }
  }
</style>