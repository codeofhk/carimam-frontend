<script lang="ts">
  import { fly, slide } from 'svelte/transition';
  import { flip } from 'svelte/animate';

  let open = false;
  let typing = false;

  let messages: {
    role: 'user' | 'ai';
    content: string;
    data?: any;
  }[] = [];

  const suggestions = [
    "Why did our footprint increase this quarter?",
    "Which suppliers contribute the most emissions?",
    "Show me our biggest reduction opportunities."
  ];

  function ask(question: string) {
    messages = [
      ...messages,
      {
        role: 'user',
        content: question
      }
    ];

    typing = true;

    setTimeout(() => {
      typing = false;

      messages = [
        ...messages,
        {
          role: 'ai',
          content:
            'Your footprint increased 12.4%. Main contributors: Cotton suppliers (+8.2%), Transportation (+2.1%). Top contributor: Supplier XYZ.',
          data: {
            reduction: '15.2%',
            hotspot: 'Cotton Farming'
          }
        }
      ];
    }, 1500);
  }
</script>

<div class="ai-widget">

  {#if open}
    <div
      transition:fly={{ y: 20, duration: 300 }}
      class="chat-window"
    >

      <!-- Header -->
      <div class="chat-header">

        <div class="chat-title">
          <span class="status-dot"></span>

          <h3>CARIMAN AI</h3>
        </div>

        <button
          on:click={() => open = false}
          class="close-button"
          aria-label="Close chat"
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

      </div>

      <!-- Messages -->
      <div class="messages">

        {#each messages as msg, i (i)}
          <div
            in:slide={{ duration: 300 }}
            animate:flip={{ duration: 200 }}
            class:user-message={msg.role === 'user'}
            class:ai-message={msg.role === 'ai'}
            class="message-row"
          >
            <div
              class:message-user={msg.role === 'user'}
              class:message-ai={msg.role === 'ai'}
              class="message-bubble"
            >
              {msg.content}

              {#if msg.data}
                <div class="message-data">

                  <div class="data-item">
                    <span class="data-label">
                      Reduction Opp.
                    </span>

                    <span class="data-value reduction">
                      {msg.data.reduction}
                    </span>
                  </div>

                  <div class="data-item">
                    <span class="data-label">
                      Hotspot
                    </span>

                    <span class="data-value">
                      {msg.data.hotspot}
                    </span>
                  </div>

                </div>
              {/if}
            </div>
          </div>
        {/each}

        <!-- Typing Indicator -->
        {#if typing}
          <div class="message-row ai-message">

            <div class="typing-indicator">
              <span style="animation-delay: 0ms"></span>
              <span style="animation-delay: 150ms"></span>
              <span style="animation-delay: 300ms"></span>
            </div>

          </div>
        {/if}

      </div>

      <!-- Suggestions / Input -->
      {#if messages.length === 0}

        <div class="suggestions">

          <p>Suggested questions:</p>

          <div class="suggestion-list">
            {#each suggestions as s}
              <button
                on:click={() => ask(s)}
                class="suggestion-button"
              >
                {s}
              </button>
            {/each}
          </div>

        </div>

      {:else}

        <form
          class="chat-form"
          on:submit|preventDefault={(e) =>
            ask(e.currentTarget.querySelector('input')?.value || '')}
        >
          <input
            type="text"
            placeholder="Ask CARIMAN..."
          />

          <button type="submit">
            Send
          </button>
        </form>

      {/if}

    </div>
  {/if}

  <!-- Floating Button -->
  <button
    on:click={() => open = !open}
    class="chat-trigger"
  >
    <svg
      class="trigger-icon"
      fill="none"
      stroke="currentColor"
      viewBox="0 0 24 24"
      aria-hidden="true"
    >
      <path
        stroke-linecap="round"
        stroke-linejoin="round"
        stroke-width="2"
        d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z"
      />
    </svg>

    <span>Ask CARIMAN</span>
  </button>

</div>

<style>
  .ai-widget {
    position: fixed;
    right: 1.5rem;
    bottom: 1.5rem;
    z-index: 50;
  }
  .chat-window {
    width: 360px;
    height: 500px;
    margin-bottom: 1rem;
    display: flex;
    flex-direction: column;
    overflow: hidden;
    background-color: var(--color-background);
    border: 1px solid var(--color-border);
    border-radius: 1rem;
    box-shadow:
      0 25px 50px -12px rgb(0 0 0 / 25%);
  }
  .chat-header {
    padding: 1rem;
    display: flex;
    align-items: center;
    justify-content: space-between;
    background-color: var(--color-graphite);
  }
  .chat-title {
    display: flex;
    align-items: center;
    gap: 0.5rem;
  }
  .chat-title h3 {
    margin: 0;
    color: var(--color-background);
    font-size: 1rem;
    line-height: 1.5rem;
    font-weight: 500;
  }
  .status-dot {
    width: 0.5rem;
    height: 0.5rem;
    flex-shrink: 0;
    background-color: var(--color-carbon-lime);
    border-radius: 9999px;
    animation: pulse 2s infinite;
  }
  .close-button {
    padding: 0;
    display: flex;
    align-items: center;
    border: 0;
    color: var(--color-secondary);
    cursor: pointer;
    transition: color 150ms ease;
  }
  .close-button:hover {
    color: var(--color-background);
  }
  .close-icon {
    width: 1.25rem;
    height: 1.25rem;
  }
  .messages {
    flex: 1;
    overflow-y: auto;
    padding: 1rem;
    display: flex;
    flex-direction: column;
    gap: 1rem;
    scrollbar-width: none;
  }
  .messages::-webkit-scrollbar {
    display: none;
  }
  .message-row {
    display: flex;
  }
  .message-row.user-message {
    justify-content: flex-end;
  }
  .message-row.ai-message {
    justify-content: flex-start;
  }
  .message-bubble {
    max-width: 80%;
    padding: 0.75rem;
    border-radius: 1rem;
    font-size: 0.875rem;
    line-height: 1.25rem;
  }
  .message-user {
    color: var(--color-background);
    background-color: var(--color-graphite);
  }
  .message-ai {
    color: var(--color-primary);
    background-color: var(--color-border);
  }
  .message-data {
    margin-top: 0.75rem;
    padding-top: 0.75rem;
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 0.5rem;
    border-top: 1px solid rgb(0 0 0 / 20%);
    font-size: 0.75rem;
    line-height: 1rem;
  }
  .data-item {
    display: flex;
    flex-direction: column;
  }
  .data-label {
    display: block;
    margin-bottom: 0.125rem;
    color: var(--color-secondary);
  }
  .data-value {
    font-weight: 700;
  }
  .data-value.reduction {
    color: var(--color-carbon-green);
  }
  .typing-indicator {
    padding: 0.75rem;
    display: flex;
    gap: 0.25rem;
    background-color: var(--color-border);
    border-radius: 1rem;
  }
  .typing-indicator span {
    width: 0.5rem;
    height: 0.5rem;
    display: block;
    background-color: var(--color-secondary);
    border-radius: 9999px;
    animation: bounce 1s infinite;
  }
  .suggestions {
    padding: 1rem;
    border-top: 1px solid var(--color-border);
  }
  .suggestions > p {
    margin: 0 0 0.5rem;
    color: var(--color-secondary);
    font-size: 0.75rem;
    line-height: 1rem;
  }
  .suggestion-list {
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
  }
  .suggestion-button {
    padding: 0.5rem;
    color: var(--color-primary);
    background: transparent;
    border: 1px solid var(--color-border);
    border-radius: 0.5rem;
    font-family: inherit;
    font-size: 0.75rem;
    line-height: 1rem;
    text-align: left;
    cursor: pointer;
    transition: background-color 150ms ease;
  }
  .suggestion-button:hover {
    background-color: var(--color-border);
  }
  .chat-form {
    padding: 1rem;
    display: flex;
    gap: 0.5rem;
    border-top: 1px solid var(--color-border);
  }
  .chat-form input {
    flex: 1;
    min-width: 0;
    padding: 0.5rem 0.75rem;
    color: var(--color-primary);
    background-color: var(--color-background);
    border: 1px solid var(--color-border);
    border-radius: 0.5rem;
    outline: none;
    font-family: inherit;
    font-size: 0.875rem;
    line-height: 1.25rem;
  }
  .chat-form input:focus {
    border-color: var(--color-carbon-green);
    box-shadow:
      0 0 0 1px var(--color-carbon-green);
  }
  .chat-form button {
    padding: 0 1rem;
    color: var(--color-background);
    background-color: var(--color-graphite);
    border: 0;
    border-radius: 0.5rem;
    font-family: inherit;
    font-size: 0.875rem;
    line-height: 1.25rem;
    cursor: pointer;
  }
  .chat-trigger {
    padding: 1rem 1.5rem;
    display: flex;
    align-items: center;
    gap: 0.5rem;
    color: var(--color-background);
    background-color: var(--color-carbon-green);
    border: 0;
    border-radius: 9999px;
    box-shadow:
      0 10px 15px -3px rgb(0 0 0 / 10%),
      0 4px 6px -4px rgb(0 0 0 / 10%);
    font-family: inherit;
    font-size: 0.875rem;
    font-weight: 600;
    cursor: pointer;
    transition:
      background-color 200ms ease,
      transform 200ms ease;
  }
  .chat-trigger:hover {
    background-color: color-mix(
      in srgb,
      var(--color-carbon-green) 90%,
      transparent
    );
  }
  .trigger-icon {
    width: 1.25rem;
    height: 1.25rem;
  }
  @keyframes pulse {
    0%,
    100% {
      opacity: 1;
    }
    50% {
      opacity: 0.5;
    }
  }
  @keyframes bounce {
    0%,
    100% {
      transform: translateY(0);
    }
    50% {
      transform: translateY(-25%);
    }
  }
  @media (max-width: 480px) {
    .ai-widget {
      right: 1rem;
      bottom: 1rem;
      left: 1rem;
    }
    .chat-window {
      width: 100%;
      height: min(500px, 70vh);
    }
    .chat-trigger {
      margin-left: auto;
    }
  }

  @media (max-width: 640px) {
    .ai-widget {
      right: 0.75rem;
      bottom: 0.75rem;
      left: 0.75rem;
    }

    .chat-window {
      width: 100%;
      height: min(500px, 72vh);
      box-sizing: border-box;
    }

    .close-button {
      min-width: 44px;
      min-height: 44px;
      justify-content: center;
    }

    .message-data,
    .suggestions > p,
    .suggestion-button {
      font-size: 0.8125rem;
    }

    .suggestion-button {
      min-height: 44px;
      display: flex;
      align-items: center;
      padding: 0.625rem 0.75rem;
    }

    .chat-form button {
      min-height: 44px;
    }

    .chat-trigger {
      min-height: 44px;
      margin-left: auto;
    }
  }
</style>