<script>
    import { onMount } from 'svelte';
    import { api } from '$lib/api.js';
    import { setAuth } from '$lib/stores/auth.js';
    import { goto } from '$app/navigation';
    import { resolve, asset } from '$app/paths';
    onMount(() => {
        const access_token = localStorage.getItem('access_token');
        if (access_token) {
            goto(resolve('/dashboard'), { replaceState: true });
        }
    });
    let email = $state('');
    let password = $state('');
    let loading = $state(false);
    let error = $state('');

    let showForgotModal = $state(false);
    let forgotEmail = $state('');
    let forgotLoading = $state(false);
    let forgotMessage = $state('');
    let forgotError = $state('');
    async function handleLogin() {
        if (!email || !password) {
            error = 'Please fill in all fields.';
            return;
        }
        loading = true;
        error = '';
        try {
            const res = await api.login(email, password);
            setAuth(res.access_token, res.refresh_token);
            goto(resolve('/dashboard'));
        } catch (err) {
            error = err.error || 'Login failed. Please check your credentials.';
        } finally {
            loading = false;
        }
    }
    async function handleForgotPassword() {
        forgotLoading = true;
        forgotError = '';
        forgotMessage = '';
        try {
            await api.forgotPassword(forgotEmail);
            forgotMessage = 'If that email is registered, a reset link has been sent.';
        } catch (err) {
            forgotError = err.error || 'Something went wrong.';
        } finally {
            forgotLoading = false;
        }
    }
    function closeForgotModal() {
        showForgotModal = false;
        forgotEmail = '';
        forgotMessage = '';
        forgotError = '';
    }
</script>
<div class="login-container">
    <div class="login-card">
        <h2>Sign in</h2>
        {#if error}
            <div class="alert alert-error">{error}</div>
        {/if}
        <form onsubmit={(e) => { e.preventDefault(); handleLogin(); }}>
            <div class="form-group">
                <label for="email">Email</label>
                <input
                    id="email"
                    type="email"
                    bind:value={email}
                    placeholder="you@company.com"
                    required
                    disabled={loading}
                />
            </div>
            <div class="form-group">
                <label for="password">Password</label>
                <input
                    id="password"
                    type="password"
                    bind:value={password}
                    placeholder="Enter your password"
                    required
                    disabled={loading}
                />
            </div>
            <button type="submit" class="btn primary" disabled={loading}>
                {loading ? 'Signing in...' : 'Login'}
            </button>
        </form>
        <div class="forgot-link">
            <button onclick={() => (showForgotModal = true)}>
                Forgot Password?
            </button>
        </div>
        <div class="divider">
            <span>or continue with</span>
        </div>
        <div class="sso-buttons">
            <a href={api.googleLoginUrl} class="sso-btn google">
                <img src={asset("/images/logos/google-icon.svg")} alt="" />Google</a>
            <!-- <a href={api.microsoftLoginUrl} class="sso-btn microsoft">
                <img src={asset("/images/logos/microsoft-icon.svg")} alt="" />Microsoft</a> -->
        </div>
    </div>
</div>
{#if showForgotModal}
    <div
        class="modal-overlay"
        role="presentation"
        onclick={(e) => { if (e.target === e.currentTarget) closeForgotModal(); }}
    >
    <div class="modal" role="dialog" aria-modal="true">
            <h3>Reset Password</h3>
            {#if forgotMessage}
                <div class="alert alert-success">{forgotMessage}</div>
            {/if}
            {#if !forgotMessage}
                <div class="form-group">
                    <label for="forgotEmail">Enter your email</label>
                    <input
                        id="forgotEmail"
                        type="email"
                        bind:value={forgotEmail}
                        placeholder="you@company.com"
                    />
                </div>
                {#if forgotError}
                    <div class="alert alert-error">{forgotError}</div>
                {/if}
                <div class="modal-actions">
                    <button class="btn secondary" onclick={closeForgotModal}>Cancel</button>
                    <button class="btn primary" onclick={handleForgotPassword} disabled={forgotLoading}>
                        {forgotLoading ? 'Sending...' : 'Send Reset Link'}
                    </button>
                </div>
            {/if}
        </div>
    </div>
{/if}
<style>
    :global(*) {
        box-sizing: border-box;
    }
    :global(html),
    :global(body) {
        margin: 0;
        padding: 0;
        min-height: 100%;
    }
    :global(body) {
        font-family:
            -apple-system,
            BlinkMacSystemFont,
            "Segoe UI",
            Roboto,
            Helvetica,
            Arial,
            sans-serif;
        color: #1b1b18;
        background: #f2f0e9;
        -webkit-font-smoothing: antialiased;
        overflow-x: hidden;
    }
    /* =========================
       PAGE
    ========================= */
    .login-container {
        position: relative;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        min-height: 100vh;
        min-height: 100svh;
        padding: 32px 20px;
        background: #f2f0e9;
        /*
         * Very subtle paper grain.
         * Keep this extremely low contrast.
         */
        background-image:
            radial-gradient(
                circle at 20% 20%,
                rgba(0, 0, 0, 0.025) 0.5px,
                transparent 0.8px
            ),
            radial-gradient(
                circle at 80% 70%,
                rgba(0, 0, 0, 0.018) 0.5px,
                transparent 0.8px
            );
        background-size: 9px 9px, 13px 13px;
    }
    /* =========================
       LOGO
    ========================= */
    .logo {
        position: absolute;
        top: 28px;
        left: 32px;
        z-index: 2;
    }
    .logo img {
        display: block;
        height: 38px;
        width: auto;
    }
    /* =========================
       LOGIN CARD
    ========================= */
    .login-card {
        position: relative;
        width: 100%;
        max-width: 410px;
        padding: 40px;
        background: #f8f6f0;
        border: 1px solid #d8d4ca;
        border-radius: 14px;
        /*
         * Very soft shadow.
         * The card should feel like paper,
         * not like a floating SaaS modal.
         */
        box-shadow:
            0 1px 2px rgba(0, 0, 0, 0.035),
            0 8px 24px rgba(0, 0, 0, 0.035);
        background-image:
            radial-gradient(
                circle at 25% 30%,
                rgba(0, 0, 0, 0.015) 0.5px,
                transparent 0.8px
            );
        background-size: 10px 10px;
    }
    .login-card h2 {
        margin: 0 0 30px;
        color: #181816;
        font-size: 28px;
        line-height: 1.15;
        font-weight: 650;
        letter-spacing: -0.035em;
    }
    /* =========================
       FORM
    ========================= */
    .form-group {
        margin-bottom: 18px;
    }
    label {
        display: block;
        margin-bottom: 7px;
        color: #35342f;
        font-size: 14px;
        line-height: 1.4;
        font-weight: 500;
    }
    input {
        width: 100%;
        height: 48px;
        padding: 0 14px;
        border: 1px solid #cbc7bd;
        border-radius: 8px;
        background: #fbfaf6;
        color: #1c1b18;
        font-family: inherit;
        font-size: 15px;
        outline: none;
        transition:
            border-color 150ms ease,
            background 150ms ease;
    }
    input::placeholder {
        color: #98948b;
    }
    input:hover {
        border-color: #b9b5ab;
    }
    input:focus {
        border-color: #77736a;
        background: #fffefa;
        box-shadow: none;
    }
    input:disabled {
        opacity: 0.6;
        cursor: not-allowed;
    }
    /* =========================
       BUTTONS
    ========================= */
    .btn {
        width: 100%;
        height: 48px;
        border: 0;
        border-radius: 8px;
        font-family: inherit;
        font-size: 15px;
        font-weight: 600;
        cursor: pointer;
        transition:
            background 150ms ease,
            transform 100ms ease;
    }
    .btn.primary {
        background: #07966d;
        color: #ffffff;
    }
    .btn.primary:hover {
        background: #078760;
    }
    .btn.primary:active {
        transform: translateY(1px);
    }
    .btn.primary:disabled {
        background: #aaa79f;
        cursor: not-allowed;
    }
    .btn.secondary {
        width: auto;
        padding: 0 18px;
        background: #e7e4dc;
        color: #383630;
    }
    .btn.secondary:hover {
        background: #ddd9d0;
    }
    /* =========================
       FORGOT PASSWORD
    ========================= */
    .forgot-link {
        margin-top: 15px;
        text-align: center;
    }
    .forgot-link button {
        padding: 4px;
        border: none;
        background: none;
        color: #087f60;
        font-family: inherit;
        font-size: 14px;
        font-weight: 500;
        cursor: pointer;
    }
    .forgot-link button:hover {
        color: #05694f;
        text-decoration: underline;
    }
    /* =========================
       DIVIDER
    ========================= */
    .divider {
        display: flex;
        align-items: center;
        margin: 26px 0;
        color: #969188;
        font-size: 12px;
    }
    .divider::before,
    .divider::after {
        content: "";
        flex: 1;
        border-bottom: 1px solid #d8d4ca;
    }
    .divider span {
        margin: 0 12px;
        white-space: nowrap;
    }
    /* =========================
       SSO
    ========================= */
    .sso-buttons {
        display: flex;
        gap: 10px;
    }
    .sso-btn {
        flex: 1;
        height: 44px;
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 8px;
        border: 1px solid #cecac1;
        border-radius: 8px;
        background: #fbfaf6;
        color: #3d3b36;
        text-decoration: none;
        font-family: inherit;
        font-size: 14px;
        font-weight: 500;
        transition:
            background 150ms ease,
            border-color 150ms ease;
    }
    .sso-btn:hover {
        background: #f1efe8;
        border-color: #bbb7ad;
    }
    .sso-btn img {
        width: 18px;
        height: 18px;
        object-fit: contain;
    }
    /* =========================
       ALERTS
    ========================= */
    .alert {
        padding: 11px 13px;
        margin-bottom: 18px;
        border-radius: 7px;
        font-size: 13px;
        line-height: 1.45;
    }
    .alert-error {
        background: #f5e5e2;
        border: 1px solid #e5c9c4;
        color: #9b3b31;
    }
    .alert-success {
        background: #e5efe8;
        border: 1px solid #c8ddcf;
        color: #2d6a47;
    }
    /* =========================
       MODAL
    ========================= */
    .modal-overlay {
        position: fixed;
        inset: 0;
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 20px;
        background: rgba(29, 28, 24, 0.42);
        z-index: 100;
    }
    .modal {
        width: 100%;
        max-width: 400px;
        padding: 32px;
        background: #f8f6f0;
        border: 1px solid #d8d4ca;
        border-radius: 12px;
        box-shadow:
            0 8px 30px rgba(0, 0, 0, 0.1);
    }
    .modal h3 {
        margin: 0 0 22px;
        color: #181816;
        font-size: 22px;
        line-height: 1.2;
        font-weight: 650;
        letter-spacing: -0.025em;
    }
    .modal-actions {
        display: flex;
        justify-content: flex-end;
        gap: 10px;
        margin-top: 22px;
    }
    /* =========================
       MOBILE
    ========================= */
    @media (max-width: 600px) {
        .login-container {
            padding: 80px 20px 30px;
        }
        .logo {
            top: 22px;
            left: 22px;
        }
        .logo img {
            height: 32px;
        }
        .login-card {
            padding: 28px 22px;
            border-radius: 12px;
        }
        .login-card h2 {
            font-size: 25px;
        }
        .sso-buttons {
            flex-direction: column;
        }
        .sso-btn {
            flex: none;
        }
    }
</style>