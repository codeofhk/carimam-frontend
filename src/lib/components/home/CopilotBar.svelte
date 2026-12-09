<script>
    import { api } from '$lib/api.js';

    let prompt = $state('');
    let loading = $state(false);
    let response = $state(null);
    let error = $state('');

    const starterChips = [
        'How can I add a new factory energy bill?',
        'Which materials drive the highest CO₂e?',
        'What are the mandatory parameters for EU ESPR DPP?'
    ];

    async function submitPrompt(text = prompt) {
        const clean = text.trim();
        if (!clean || loading) return;

        prompt = clean;
        loading = true;
        error = '';

        try {
            response = await api.queryCopilot(clean);
        } catch (err) {
            error = err?.message || 'Copilot could not process your request right now.';
        } finally {
            loading = false;
        }
    }

    function handleKeydown(e) {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            submitPrompt();
        }
    }
</script>

<section class="copilot-card">
    <div class="input-row">
        <input
            type="text"
            bind:value={prompt}
            onkeydown={handleKeydown}
            placeholder="Ask Carimam Copilot anything..."
            disabled={loading}
        />
        <button
            type="button"
            class="submit-btn"
            onclick={() => submitPrompt()}
            disabled={loading || !prompt.trim()}
            aria-label="Ask Carimam Copilot"
        >
            {#if loading}
                <span class="spinner"></span>
            {:else}
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M12 19V5m0 0l-6 6m6-6l6 6" />
                </svg>
            {/if}
        </button>
    </div>

    <div class="chips-row">
        {#each starterChips as chip}
            <button type="button" class="chip" onclick={() => submitPrompt(chip)}>
                {chip}
            </button>
        {/each}
    </div>

    {#if error}
        <div class="error-box">{error}</div>
    {/if}

    {#if response}
        <div class="response-drawer">
            <div class="response-header">
                <span class="response-eyebrow">Carimam Copilot</span>
                <button type="button" class="dismiss-btn" onclick={() => (response = null)}>
                    Dismiss
                </button>
            </div>
            <p class="response-answer">{response.answer}</p>

            {#if response.citations?.length}
                <div class="citations-row">
                    {#each response.citations as c}
                        <span class="citation-pill">
                            <span>{c.label}:</span>
                            <strong>{c.value}</strong>
                        </span>
                    {/each}
                </div>
            {/if}

            {#if response.suggested_links?.length}
                <div class="links-row">
                    {#each response.suggested_links as link}
                        <a href={link.href} class="suggested-link">{link.label} →</a>
                    {/each}
                </div>
            {/if}
        </div>
    {/if}
</section>

<style>
    .copilot-card {
        background: #ffffff;
        border: 1px solid #e5e0d8;
        border-radius: 12px;
        padding: 16px;
        box-shadow: 0 1px 2px rgba(32, 32, 29, 0.04);
    }

    .input-row {
        display: flex;
        align-items: center;
        gap: 8px;
        border: 1px solid #e5e0d8;
        border-radius: 8px;
        padding: 8px 12px;
        background: #faf8f2;
        transition: border-color 0.15s ease, background 0.15s ease;
    }

    .input-row:focus-within {
        background: #ffffff;
        border-color: #b65335;
    }

    .input-row input {
        flex: 1;
        border: none;
        background: transparent;
        font-size: 14px;
        color: #20201d;
        outline: none;
        padding: 0;
    }

    .input-row input::placeholder {
        color: #8a847a;
    }

    .submit-btn {
        width: 28px;
        height: 28px;
        border-radius: 9999px;
        border: none;
        background: #20201d;
        color: #faf8f2;
        display: flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        flex-shrink: 0;
        transition: background 0.15s ease;
    }

    .submit-btn:hover:not(:disabled) {
        background: #b65335;
    }

    .submit-btn:disabled {
        background: #e5e0d8;
        color: #8a847a;
        cursor: not-allowed;
    }

    .submit-btn svg {
        width: 14px;
        height: 14px;
    }

    .spinner {
        width: 14px;
        height: 14px;
        border: 2px solid currentColor;
        border-top-color: transparent;
        border-radius: 50%;
        animation: spin 0.7s linear infinite;
    }

    .chips-row {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
        margin-top: 12px;
    }

    .chip {
        font-size: 12px;
        color: #6b655e;
        background: #faf8f2;
        border: 1px solid #e5e0d8;
        border-radius: 6px;
        padding: 6px 10px;
        cursor: pointer;
        transition: background 0.15s ease, color 0.15s ease;
    }

    .chip:hover {
        background: #f1ece2;
        color: #20201d;
    }

    .error-box {
        margin-top: 12px;
        padding: 10px 12px;
        border-radius: 8px;
        background: #fdf2f0;
        border: 1px solid #e8c5bd;
        color: #8f3f2b;
        font-size: 12px;
    }

    .response-drawer {
        margin-top: 12px;
        padding: 14px;
        border-radius: 8px;
        background: #faf8f2;
        border: 1px solid #e5e0d8;
    }

    .response-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 12px;
    }

    .response-eyebrow {
        font-size: 11px;
        font-weight: 700;
        text-transform: uppercase;
        letter-spacing: 0.06em;
        color: #b65335;
    }

    .dismiss-btn {
        background: none;
        border: none;
        font-size: 12px;
        color: #6b655e;
        cursor: pointer;
    }

    .dismiss-btn:hover {
        color: #20201d;
    }

    .response-answer {
        margin: 8px 0 0;
        font-size: 13.5px;
        line-height: 1.55;
        color: #20201d;
    }

    .citations-row {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
        margin-top: 12px;
    }

    .citation-pill {
        display: inline-flex;
        align-items: center;
        gap: 5px;
        font-size: 11px;
        padding: 3px 8px;
        border-radius: 5px;
        background: #ffffff;
        border: 1px solid #e5e0d8;
        color: #6b655e;
    }

    .citation-pill strong {
        color: #20201d;
    }

    .links-row {
        display: flex;
        flex-wrap: wrap;
        gap: 14px;
        margin-top: 12px;
        padding-top: 10px;
        border-top: 1px solid #e5e0d8;
    }

    .suggested-link {
        font-size: 12px;
        font-weight: 600;
        color: #b65335;
        text-decoration: none;
    }

    .suggested-link:hover {
        color: #8f3f2b;
    }

    @keyframes spin {
        to { transform: rotate(360deg); }
    }

    @media (max-width: 640px) {
        .copilot-card {
            padding: 12px;
            box-sizing: border-box;
        }

        .input-row {
            padding: 6px 8px 6px 12px;
        }

        .input-row input {
            min-width: 0;
            font-size: 14px;
        }

        .submit-btn {
            min-width: 44px;
            min-height: 44px;
        }

        .chips-row {
            flex-direction: column;
            gap: 6px;
        }

        .chip {
            width: 100%;
            min-height: 44px;
            box-sizing: border-box;
            text-align: left;
            font-size: 13px;
        }

        .error-box,
        .citation-pill {
            font-size: 13px;
        }

        .dismiss-btn {
            min-height: 44px;
            padding: 0 8px;
            font-size: 13px;
        }

        .suggested-link {
            min-height: 44px;
            display: inline-flex;
            align-items: center;
            font-size: 13px;
        }
    }
</style>