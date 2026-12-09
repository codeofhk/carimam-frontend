<script lang="ts">
  import type { Snippet } from 'svelte';
  import { fade, scale } from 'svelte/transition';
  import { focusTrap } from '$lib/utils/actions';
  import { modalType,  closeModal} from '$lib/stores/modal.svelte'

  let { children }: { children: Snippet } = $props();
  let scrollY = 0;
  const isModalOpen = $derived($modalType !== null);

  // Lock body scroll while the modal is open
  $effect(() => {
    if (typeof document === 'undefined') return;

    if (isModalOpen) {
      scrollY = window.scrollY;

      document.body.style.position = 'fixed';
      document.body.style.top = `-${scrollY}px`;
      document.body.style.width = '100%';
    } else {
      document.body.style.position = '';
      document.body.style.top = '';
      document.body.style.width = '';

      window.scrollTo(0, scrollY);
    }

    // Cleanup is important if the component is destroyed
    return () => {
      document.body.style.position = '';
      document.body.style.top = '';
      document.body.style.width = '';
    };
  });

  function handleKeydown(e: KeyboardEvent) {
    if (e.key === 'Escape') {
      closeModal();
    }
  }
</script>

<svelte:window
  on:keydown={isModalOpen ? handleKeydown : undefined}
/>

{@render children()}

{#if isModalOpen}
  <div class="modal-container">

    <!-- Backdrop -->
    <div
      class="modal-backdrop"
      transition:fade={{ duration: 200 }}
      onclick={closeModal}
      onkeydown={(e) => e.key === 'Enter' && closeModal()}
      role="button"
      tabindex="-1"
      aria-label="Close modal"
    ></div>

    <!-- Modal -->
    <div
      use:focusTrap={true}
      class="modal"
      transition:scale={{ duration: 200, start: 0.95 }}
      role="dialog"
      aria-modal="true"
    >

      <!-- Close Button -->
      <button
        onclick={closeModal}
        class="close-button"
        aria-label="Close"
      >
        <svg
          class="close-icon"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
          aria-hidden="true"
        >
          <path
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="2"
            d="M6 18L18 6M6 6l12 12"
          />
        </svg>
      </button>

      {#if $modalType === 'demo'}
        <h2>Book a Demo</h2>

        <p class="modal-description">
          See how CARIMAN can map your carbon intelligence journey.
        </p>

        <form
          class="demo-form"
          onclick={(event)=>{
            event.preventDefault();
            closeModal();
          }}
        >
          <div class="form-field">
            <label for="work-email">
              Work Email
            </label>

            <input
              id="work-email"
              type="email"
              required
            />
          </div>

          <div class="form-field">
            <label for="company">
              Company
            </label>

            <input
              id="company"
              type="text"
              required
            />
          </div>

          <button
            type="submit"
            class="submit-button"
          >
            Request Access
          </button>
        </form>
      {/if}

    </div>
  </div>
{/if}

<style>
  .modal-container {
    position: fixed;
    inset: 0;
    z-index: 100;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 1rem;
  }
  .modal-backdrop {
    position: absolute;
    inset: 0;
    background-color: rgb(16 19 18 / 80%);
    backdrop-filter: blur(4px);
  }

  .modal {
    position: relative;
    z-index: 10;
    width: 100%;
    max-width: 28rem;
    padding: 2rem;
    background-color: var(--color-background);
    border-radius: 1rem;
    box-shadow:
      0 25px 50px -12px rgb(0 0 0 / 25%);
  }

  .modal h2 {
    margin: 0 0 0.5rem;
    color: var(--color-graphite);
    font-size: 1.5rem;
    line-height: 2rem;
    font-weight: 700;
  }

  .modal-description {
    margin: 0 0 1.5rem;
    color: var(--color-secondary);
    line-height: 1.5;
  }

  .close-button {
    position: absolute;
    top: 1rem;
    right: 1rem;
    padding: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    border: 0;
    background: transparent;
    color: var(--color-secondary);
    cursor: pointer;
    transition: color 150ms ease;
  }

  .close-button:hover {
    color: var(--color-primary);
  }

  .close-icon {
    width: 1.5rem;
    height: 1.5rem;
  }
  .demo-form {
    display: flex;
    flex-direction: column;
    gap: 1rem;
  }

  .form-field {
    display: flex;
    flex-direction: column;
  }

  .form-field label {
    display: block;
    margin-bottom: 0.25rem;
    color: var(--color-graphite);
    font-size: 0.875rem;
    line-height: 1.25rem;
    font-weight: 500;
  }

  .form-field input {
    width: 100%;
    box-sizing: border-box;
    padding: 0.5rem 1rem;
    border: 1px solid var(--color-border);
    border-radius: 0.5rem;
    outline: none;
    color: var(--color-primary);
    background-color: var(--color-background);
    font-family: inherit;
    font-size: 1rem;
    transition:
      border-color 150ms ease,
      box-shadow 150ms ease;
  }

  .form-field input:focus {
    border-color: transparent;
    box-shadow:
      0 0 0 2px var(--color-carbon-green);
  }
  .submit-button {
    width: 100%;
    padding: 0.75rem;
    border: 0;
    border-radius: 0.5rem;
    background-color: var(--color-graphite);
    color: var(--color-background);
    font-family: inherit;
    font-size: 1rem;
    line-height: 1.5rem;
    font-weight: 600;
    cursor: pointer;
    transition: background-color 150ms ease;
  }

  .submit-button:hover {
    background-color: var(--color-primary);
  }

  @media (max-width: 640px) {
    .modal-container {
      padding: 0.75rem;
      box-sizing: border-box;
    }

    .modal {
      max-width: 100%;
      max-height: calc(100vh - 1.5rem);
      overflow-y: auto;
      padding: 1.375rem 1.125rem;
      box-sizing: border-box;
    }

    .modal h2 {
      font-size: 1.25rem;
      line-height: 1.3;
      padding-right: 2.5rem;
    }

    .modal-description {
      margin-bottom: 1.125rem;
      font-size: 0.875rem;
    }

    .close-button {
      top: 0.75rem;
      right: 0.75rem;
      min-width: 44px;
      min-height: 44px;
    }

    .form-field input {
      min-height: 44px;
    }

    .submit-button {
      min-height: 44px;
    }
  }
</style>