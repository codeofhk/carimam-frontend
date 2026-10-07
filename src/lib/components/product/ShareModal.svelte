<script>
    import { api } from '$lib/api';

    let {
        productId,
        variantId,
        onClose
    } = $props();

    let shareLoading = $state(false);
    let shareUpdating = $state(false);
    let shareError = $state('');
    let copied = $state(false);

    let shareData = $state({
        isPublished: false,
        publicUrl: null,
        token: null,
        publishedAt: null
    });

    async function loadShareStatus() {
        if (!productId || variantId == null) {
            return;
        }

        try {
            shareLoading = true;
            shareError = '';

            const response =
                await api.getShareStatus(productId, variantId);

            shareData = {
                isPublished: response.isPublished ?? false,
                publicUrl: response.publicUrl ?? null,
                token: response.token ?? null,
                publishedAt: response.publishedAt ?? null
            };
        } catch (error) {
            console.error(
                'Failed to load DPP share status',
                error
            );

            shareError =
                'Unable to load sharing information.';
        } finally {
            shareLoading = false;
        }
    }

    async function togglePublicVisibility() {
        try {
            shareUpdating = true;
            shareError = '';

            if (!productId || !variantId) {
                shareError = 'No SKU selected.';
                return;
            }

            if (shareData.isPublished) {
                // Unpublish this specific SKU / variant
                await api.unpublishProduct(
                    productId,
                    variantId
                );

                shareData = {
                    ...shareData,
                    isPublished: false,
                    publicUrl: null
                };
            } else {
                // Publish this specific SKU / variant
                const response =
                    await api.publishProduct(
                        productId,
                        variantId
                    );

                shareData = {
                    ...shareData,

                    isPublished: true,

                    publicUrl:
                        response.publicUrl ?? null,

                    token:
                        response.token ?? null,

                    publishedAt:
                        response.publishedAt ?? null
                };
            }
        } catch (error) {
            console.error(
                'Failed to update DPP visibility',
                error
            );

            shareError =
                'Unable to update public visibility.';
        } finally {
            shareUpdating = false;
        }
    }

    async function copyPublicUrl() {
        if (!shareData.publicUrl) {
            return;
        }

        try {
            await navigator.clipboard.writeText(
                shareData.publicUrl
            );

            copied = true;

            setTimeout(() => {
                copied = false;
            }, 2000);
        } catch (error) {
            console.error(
                'Failed to copy URL',
                error
            );

            shareError =
                'Unable to copy the public URL.';
        }
    }

    async function downloadQRCode() {
        if (!shareData.publicUrl) {
            return;
        }

        // Public URL is token-only:
        // /api/dpp/public/<token>
        // QR endpoint:
        // /api/dpp/public/<token>/qr
        const qrUrl =
            `${shareData.publicUrl}/qr`;

        try {
            const response =
                await fetch(qrUrl);

            if (!response.ok) {
                throw new Error(
                    `QR request failed: ${response.status}`
                );
            }

            const blob =
                await response.blob();

            const downloadUrl =
                URL.createObjectURL(blob);

            const link =
                document.createElement('a');

            link.href =
                downloadUrl;

            link.download =
                `dpp-${productId}-${variantId}-qr.png`;

            document.body.appendChild(link);

            link.click();

            link.remove();

            URL.revokeObjectURL(
                downloadUrl
            );
        } catch (error) {
            console.error(
                'Failed to download QR code',
                error
            );

            shareError =
                'Unable to download the QR code.';
        }
    }

    // Load current publication state when modal opens.
    $effect(() => {
        if (productId && variantId != null) {
            loadShareStatus();
        }
    });
</script>


<div
    class="share-modal-backdrop"
    role="presentation"
    onclick={(event) => {
        if (event.target === event.currentTarget) {
            onClose();
        }
    }}
>
    <div
        class="share-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="share-product-title"
    >
        <div class="share-modal-header">
            <h2 id="share-product-title">
                Share product
            </h2>

            <button
                class="share-close-btn"
                aria-label="Close"
                onclick={onClose}
            >
                ×
            </button>
        </div>


        {#if shareLoading}

            <div class="share-loading">
                Loading sharing settings...
            </div>

        {:else}

            <div class="share-visibility-section">
                <div class="share-visibility-row">

                    <div>
                        <div class="share-visibility-title">
                            Public visibility
                        </div>

                        <div class="share-visibility-description">
                            Turn this on to make your product public
                            and access its shareable link and QR code.
                        </div>
                    </div>

                    <button
                        class:enabled={shareData.isPublished}
                        class="visibility-toggle"
                        disabled={shareUpdating}
                        aria-label="Toggle public visibility"
                        aria-pressed={shareData.isPublished}
                        onclick={togglePublicVisibility}
                    >
                        <span class="toggle-knob"></span>
                    </button>

                </div>
            </div>


            {#if shareData.isPublished}

                <div class="share-url-section">

                    <div class="share-url-row">

                        <input
                            readonly
                            value={shareData.publicUrl || ''}
                            aria-label="Public DPP URL"
                        />

                        <button
                            class="share-icon-btn"
                            title="Copy link"
                            onclick={copyPublicUrl}
                        >
                            {#if copied}

                                ✓

                            {:else}

                                <svg
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    stroke-width="2"
                                >
                                    <rect
                                        x="9"
                                        y="9"
                                        width="13"
                                        height="13"
                                        rx="2"
                                    />

                                    <path
                                        d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"
                                    />
                                </svg>

                            {/if}
                        </button>


                        <a
                            class="share-icon-btn"
                            href={shareData.publicUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            title="Open public DPP"
                        >
                            <svg
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                stroke-width="2"
                            >
                                <path d="M14 3h7v7" />

                                <path d="M10 14L21 3" />

                                <path
                                    d="M21 14v5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5"
                                />
                            </svg>
                        </a>

                    </div>
                </div>


                <div class="share-qr-section">

                    <img
                        class="share-qr-code"
                        src={`${shareData.publicUrl}/qr`}
                        alt="Digital Product Passport QR code"
                    />

                    <button
                        class="download-qr-btn"
                        onclick={downloadQRCode}
                    >
                        <svg
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            stroke-width="2"
                        >
                            <path d="M12 3v12" />

                            <path d="m7 10 5 5 5-5" />

                            <path d="M5 21h14" />
                        </svg>

                        Download QR code
                    </button>

                </div>


            {:else}

                <div class="share-private-state">

                    <div class="private-icon">
                        🔒
                    </div>

                    <strong>
                        This product is private
                    </strong>

                    <p>
                        Turn on public visibility to generate a
                        shareable Digital Product Passport link
                        and QR code.
                    </p>

                </div>

            {/if}


            {#if shareError}

                <div class="share-error">
                    {shareError}
                </div>

            {/if}

        {/if}
    </div>
</div>