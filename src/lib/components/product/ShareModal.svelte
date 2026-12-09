<script>
	import { untrack } from 'svelte';
	import { browser } from '$app/environment';
	import { api } from '$lib/api';
	import { resolve } from '$app/paths';

	let {
		open = $bindable(false),
		productId = null,
		variantId = null,
		productName = '',
		onClose = () => {}
	} = $props();

	let loading = $state(false);
	let toggling = $state(false);
	let error = $state('');
	let isPublished = $state(false);
	let publicToken = $state('');
	let copied = $state(false);
	let requestId = 0;

	let publicPath = $derived(
		publicToken ? resolve('/dpp/[token]', { token: publicToken }) : ''
	);

	let publicUrl = $derived.by(() => {
		if (!publicPath) return '';
		const origin = browser ? window.location.origin : 'http://localhost:5173';
		return `${origin}${publicPath}`;
		});

	let qrUrl = $derived(publicToken ? api.getPassportQRUrl(publicToken) : '');

	$effect(() => {
		const isOpen = open;
		const pid = productId;
		const vid = variantId;

		if (isOpen && pid && vid) {
			untrack(() => {
				loadShareStatus(pid, vid);
			});
		} else if (!isOpen) {
			untrack(() => {
				requestId++;
				loading = false;
				toggling = false;
				error = '';
				copied = false;
			});
		}
	});

	function closeModal() {
		open = false;
		onClose();
	}

	function applyShareResponse(res, fallbackPublished = false) {
		const payload = res?.data ?? res ?? {};
		isPublished = Boolean(
			payload.is_published ?? payload.isPublished ?? payload.published ?? fallbackPublished
		);
		publicToken =
			payload.public_token ||
			payload.publicToken ||
			payload.token ||
			payload.uuid ||
			'';

		const rawUrl = payload.public_url || payload.publicUrl || payload.share_url || payload.url || '';
		if (!publicToken && rawUrl) {
			publicToken = rawUrl.split('/').filter(Boolean).pop() || '';
		}
	}

	async function loadShareStatus(pid = productId, vid = variantId) {
		const currentRequest = ++requestId;
		loading = true;
		error = '';

		try {
			const res = await api.getShareStatus(pid, vid);
			if (currentRequest !== requestId) return;
			applyShareResponse(res);
		} catch (err) {
			if (currentRequest !== requestId) return;
			error = err?.message || err?.error || 'Could not load share settings.';
		} finally {
			if (currentRequest === requestId) {
				loading = false;
			}
		}
	}

	async function handleToggleVisibility() {
		if (toggling || !productId || !variantId) return;
		toggling = true;
		error = '';
		const nextState = !isPublished;

		try {
			const res = await api.setPublicVisibility(productId, variantId, nextState);
			applyShareResponse(res, nextState);

			if (isPublished && !publicToken) {
				const statusRes = await api.getShareStatus(productId, variantId);
				applyShareResponse(statusRes, true);
			}
		} catch (err) {
			error = err?.message || err?.error || 'Failed to update public visibility.';
		} finally {
			toggling = false;
		}
	}

	async function copyLink() {
		if (!publicUrl || !browser) return;
		try {
			await navigator.clipboard.writeText(publicUrl);
			copied = true;
			setTimeout(() => (copied = false), 2000);
		} catch {
			error = 'Failed to copy link to clipboard.';
		}
	}

	async function downloadQr() {
		if (!qrUrl) return;
		try {
			const res = await fetch(qrUrl);
			if (!res.ok) throw new Error('QR download failed');
			const blob = await res.blob();
			const url = URL.createObjectURL(blob);
			const a = document.createElement('a');
			a.href = url;
			a.download = `dpp-qr-${publicToken || productId}.png`;
			a.click();
			URL.revokeObjectURL(url);
		} catch {
			window.open(qrUrl, '_blank', 'noopener,noreferrer');
		}
	}
</script>

{#if open}
	<div class="backdrop" role="presentation" onclick={onClose}></div>

	<div class="modal" role="dialog" aria-modal="true" aria-labelledby="share-modal-title">
		<div class="modal-header">
			<div>
				<h2 id="share-modal-title">Share product</h2>
				{#if productName}
					<p class="sub">{productName}</p>
				{/if}
			</div>
			<button class="close-btn" aria-label="Close" onclick={onClose}>×</button>
		</div>

		<div class="modal-body">
			{#if error}
				<div class="error-banner">{error}</div>
			{/if}

			{#if loading}
				<div class="loading-state">Loading share status...</div>
			{:else}
				<div class="visibility-row">
					<div>
						<div class="vis-title">Public visibility</div>
						<p class="vis-desc">
							Turn this on to make your product public and access its shareable link and QR code.
						</p>
					</div>

					<button
						type="button"
						role="switch"
						aria-checked={isPublished}
						aria-label="Toggle public visibility"
						class="toggle-switch"
						class:active={isPublished}
						disabled={toggling}
						onclick={handleToggleVisibility}
					>
						<span class="toggle-knob"></span>
					</button>
				</div>

				{#if isPublished && publicToken}
					<div class="warning-box">
						<svg viewBox="0 0 20 20" fill="currentColor" class="warn-icon">
							<path
								fill-rule="evenodd"
								d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z"
								clip-rule="evenodd"
							/>
						</svg>
						<span>
							Disabling public visibility will deactivate the link and QR code. A previously printed
							QR code will no longer work.
						</span>
					</div>

					<div class="link-row">
						<input class="link-input mono" type="text" readonly value={publicUrl} />
						<button class="icon-action" title="Copy link" onclick={copyLink}>
							{#if copied}
								<svg viewBox="0 0 20 20" fill="currentColor">
									<path
										fill-rule="evenodd"
										d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
										clip-rule="evenodd"
									/>
								</svg>
							{:else}
								<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
									<rect x="9" y="9" width="13" height="13" rx="2" />
									<path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1" />
								</svg>
							{/if}
						</button>
						<a
							class="icon-action"
							href={publicUrl}
							target="_blank"
							rel="noopener noreferrer"
							title="Open public passport"
						>
							<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
								<path d="M18 13v6a2 2 0 01-2 2H5a2 2 0 01-2-2V8a2 2 0 012-2h6" />
								<polyline points="15 3 21 3 21 9" />
								<line x1="10" y1="14" x2="21" y2="3" />
							</svg>
						</a>
					</div>

					<div class="qr-section">
						<div class="qr-frame">
							<img src={qrUrl} alt="Digital Product Passport QR Code" />
						</div>

						<button type="button" class="btn-download" onclick={downloadQr}>
							<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
								<path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4" />
								<polyline points="7 10 12 15 17 10" />
								<line x1="12" y1="15" x2="12" y2="3" />
							</svg>
							<span>Download QR code</span>
						</button>
					</div>
				{/if}
			{/if}
		</div>
	</div>
{/if}

<style>
	.backdrop {
		position: fixed;
		inset: 0;
		background: rgba(31, 29, 26, 0.35);
		backdrop-filter: blur(2px);
		z-index: 60;
	}

	.modal {
		position: fixed;
		top: 50%;
		left: 50%;
		transform: translate(-50%, -50%);
		width: min(460px, calc(100vw - 32px));
		background: #FFFFFF;
		border: 1px solid #E6E2DA;
		border-radius: 12px;
		box-shadow: 0 20px 50px rgba(31, 29, 26, 0.18);
		z-index: 61;
		overflow: hidden;
		font-family: 'Inter', 'Plus Jakarta Sans', system-ui, -apple-system, sans-serif;
		color: #1F1D1A;
	}

	.modal-header {
		display: flex;
		justify-content: space-between;
		align-items: flex-start;
		padding: 18px 20px;
		border-bottom: 1px solid #E6E2DA;
	}

	.modal-header h2 {
		margin: 0;
		font-size: 16px;
		font-weight: 700;
		color: #1F1D1A;
	}

	.sub {
		margin: 2px 0 0;
		font-size: 12px;
		color: #6E6A63;
	}

	.close-btn {
		width: 28px;
		height: 28px;
		border: 1px solid #E6E2DA;
		border-radius: 6px;
		background: #FFFFFF;
		color: #6E6A63;
		font-size: 18px;
		line-height: 1;
		cursor: pointer;
	}

	.close-btn:hover {
		background: #F5F3EE;
		color: #1F1D1A;
	}

	.modal-body {
		padding: 20px;
		display: flex;
		flex-direction: column;
		gap: 16px;
	}

	.error-banner {
		padding: 10px 12px;
		border-radius: 8px;
		background: #FEE2E2;
		color: #B91C1C;
		font-size: 12.5px;
	}

	.loading-state {
		padding: 24px 0;
		text-align: center;
		font-size: 13px;
		color: #6E6A63;
	}

	.visibility-row {
		display: flex;
		justify-content: space-between;
		align-items: flex-start;
		gap: 16px;
	}

	.vis-title {
		font-size: 14px;
		font-weight: 600;
		color: #1F1D1A;
	}

	.vis-desc {
		margin: 4px 0 0;
		font-size: 12.5px;
		line-height: 1.45;
		color: #6E6A63;
	}

	.toggle-switch {
		width: 44px;
		height: 24px;
		border-radius: 999px;
		border: none;
		background: #D8D3C8;
		padding: 2px;
		cursor: pointer;
		flex-shrink: 0;
		transition: background 0.2s ease;
		display: flex;
		align-items: center;
	}

	.toggle-switch.active {
		background: #A64B2A;
	}

	.toggle-knob {
		width: 20px;
		height: 20px;
		border-radius: 50%;
		background: #FFFFFF;
		box-shadow: 0 1px 3px rgba(0, 0, 0, 0.2);
		transition: transform 0.2s ease;
	}

	.toggle-switch.active .toggle-knob {
		transform: translateX(20px);
	}

	.warning-box {
		display: flex;
		align-items: flex-start;
		gap: 10px;
		padding: 12px 14px;
		border-radius: 8px;
		background: #FEF3E6;
		border: 1px solid #F0D5B8;
		color: #8C4A1F;
		font-size: 12px;
		line-height: 1.45;
	}

	.warn-icon {
		width: 16px;
		height: 16px;
		flex-shrink: 0;
		margin-top: 1px;
		color: #C88A36;
	}

	.link-row {
		display: flex;
		align-items: center;
		gap: 6px;
	}

	.link-input {
		flex: 1;
		height: 36px;
		padding: 0 10px;
		border: 1px solid #D8D3C8;
		border-radius: 6px;
		background: #F5F3EE;
		color: #1F1D1A;
		font-size: 12px;
		min-width: 0;
	}

	.mono {
		font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
	}

	.icon-action {
		width: 36px;
		height: 36px;
		border: 1px solid #D8D3C8;
		border-radius: 6px;
		background: #FFFFFF;
		color: #6E6A63;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		cursor: pointer;
		text-decoration: none;
		flex-shrink: 0;
	}

	.icon-action:hover {
		background: #F5F3EE;
		color: #1F1D1A;
	}

	.icon-action svg {
		width: 16px;
		height: 16px;
	}

	.qr-section {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 14px;
		padding-top: 4px;
	}

	.qr-frame {
		width: 168px;
		height: 168px;
		padding: 10px;
		border: 1px solid #E6E2DA;
		border-radius: 10px;
		background: #FFFFFF;
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.qr-frame img {
		width: 100%;
		height: 100%;
		object-fit: contain;
	}

	.btn-download {
		display: inline-flex;
		align-items: center;
		gap: 8px;
		padding: 8px 14px;
		border: 1px solid #D8D3C8;
		border-radius: 6px;
		background: #F5F3EE;
		color: #1F1D1A;
		font-family: inherit;
		font-size: 12.5px;
		font-weight: 600;
		cursor: pointer;
	}

	.btn-download:hover {
		background: #E8E3D9;
	}

	.btn-download svg {
		width: 15px;
		height: 15px;
	}

	@media (max-width: 640px) {
		.modal {
			width: calc(100vw - 24px);
			max-height: calc(100vh - 24px);
			overflow-y: auto;
			box-sizing: border-box;
		}

		.modal-header {
			padding: 14px 16px;
			gap: 10px;
		}

		.sub {
			font-size: 13px;
		}

		.close-btn {
			min-width: 44px;
			min-height: 44px;
			flex-shrink: 0;
		}

		.modal-body {
			padding: 16px;
			gap: 14px;
		}

		.error-banner,
		.vis-desc,
		.warning-box {
			font-size: 13px;
		}

		.visibility-row {
			align-items: center;
			gap: 12px;
		}

		.toggle-switch {
			min-width: 48px;
			min-height: 28px;
		}

		.link-row {
			flex-wrap: wrap;
		}

		.link-input {
			flex: 1 1 100%;
			height: 44px;
			font-size: 13px;
		}

		.icon-action {
			flex: 1;
			min-width: 44px;
			height: 44px;
		}

		.btn-download {
			width: 100%;
			min-height: 44px;
			justify-content: center;
			font-size: 13.5px;
		}
	}
</style>