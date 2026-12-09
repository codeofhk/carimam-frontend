<script>
    let {
        open = false,
        saving = false,
        error = "",
        onClose = () => {},
        onSave = () => {},
        initial = null
    } = $props();

    let form = $state({
        name: "",
        code: "",
        country: "",
        country_code: "",
        state: "",
        city: "",
        address: "",
        postal_code: "",
        status: "active",
        notes: ""
    });

    $effect(() => {
        form.name = initial?.name || "";
        form.code = initial?.code || "";
        form.country = initial?.country || "";
        form.country_code = initial?.country_code || "";
        form.state = initial?.state || "";
        form.city = initial?.city || "";
        form.address = initial?.address || "";
        form.postal_code = initial?.postal_code || "";
        form.status = initial?.status || "active";
        form.notes = initial?.notes || "";
    });

    function update(field, value) {
        form[field] = value;
    }

    function submit() {
        if (
            !form.name.trim() ||
            !form.country.trim()
        ) {
            return;
        }

        onSave({
            ...form,
            name: form.name.trim(),
            country: form.country.trim()
        });
    }
</script>

{#if open}
    <div class="backdrop" role="presentation" onclick={onClose}></div>

    <div class="modal" role="dialog" aria-modal="true" aria-labelledby="factory-form-title">
        <div class="header">
            <div>
                <div class="eyebrow">{initial ? 'Edit' : 'New'} factory</div>
                <h3 id="factory-form-title">{initial ? 'Edit factory' : 'Add factory'}</h3>
            </div>
            <button class="close" aria-label="Close" onclick={onClose}>×</button>
        </div>

        <div class="body">
            {#if error}
                <div class="error">{error}</div>
            {/if}

            <div class="grid">
                <label class="wide">
                    <span>Factory name *</span>
                    <input value={form.name} oninput={(e) => update('name', e.currentTarget.value)} placeholder="Factory name" />
                </label>

                <label>
                    <span>Code</span>
                    <input value={form.code} oninput={(e) => update('code', e.currentTarget.value)} placeholder="FACTORY-001" />
                </label>

                <label>
                    <span>Status</span>
                    <select value={form.status} onchange={(e) => update('status', e.currentTarget.value)}>
                        <option value="active">Active</option>
                        <option value="inactive">Inactive</option>
                        <option value="archived">Archived</option>
                    </select>
                </label>

                <label>
                    <span>Country *</span>
                    <input value={form.country} oninput={(e) => update('country', e.currentTarget.value)} placeholder="India" />
                </label>

                <label>
                    <span>Country code</span>
                    <input value={form.country_code} oninput={(e) => update('country_code', e.currentTarget.value)} placeholder="IN" />
                </label>

                <label>
                    <span>State / region</span>
                    <input value={form.state} oninput={(e) => update('state', e.currentTarget.value)} />
                </label>

                <label>
                    <span>City</span>
                    <input value={form.city} oninput={(e) => update('city', e.currentTarget.value)} />
                </label>

                <label class="wide">
                    <span>Address</span>
                    <input value={form.address} oninput={(e) => update('address', e.currentTarget.value)} />
                </label>

                <label>
                    <span>Postal code</span>
                    <input value={form.postal_code} oninput={(e) => update('postal_code', e.currentTarget.value)} />
                </label>

                <label class="wide">
                    <span>Notes</span>
                    <textarea value={form.notes} oninput={(e) => update('notes', e.currentTarget.value)} rows="3"></textarea>
                </label>
            </div>
        </div>

        <div class="footer">
            <button class="secondary" onclick={onClose} disabled={saving}>Cancel</button>
            <button class="primary" onclick={submit} disabled={saving || !form.name.trim() || !form.country.trim()}>
                {saving ? 'Saving…' : initial ? 'Save changes' : 'Add factory'}
            </button>
        </div>
    </div>
{/if}

<style>
    .backdrop {
        position: fixed;
        inset: 0;
        z-index: 60;
        background: rgba(19, 22, 27, .30);
    }

    .modal {
        position: fixed;
        z-index: 61;
        left: 50%;
        top: 50%;
        transform: translate(-50%, -50%);
        width: min(620px, calc(100vw - 32px));
        max-height: calc(100vh - 40px);
        background: white;
        border: 1px solid #e5e7ea;
        border-radius: 10px;
        box-shadow: 0 24px 60px rgba(18, 21, 26, .16);
        display: flex;
        flex-direction: column;
    }

    .header,
    .footer {
        padding: 18px 20px;
    }

    .header {
        display: flex;
        justify-content: space-between;
        border-bottom: 1px solid #eceef0;
    }

    .eyebrow {
        text-transform: uppercase;
        color: #92979f;
        font-size: 9px;
        letter-spacing: .05em;
        margin-bottom: 4px;
    }

    h3 {
        margin: 0;
        color: #24282d;
        font-size: 16px;
        font-weight: 600;
    }

    .close {
        width: 30px;
        height: 30px;
        border: 1px solid #e1e3e7;
        border-radius: 6px;
        background: #fff;
        color: #646971;
        font-size: 18px;
        cursor: pointer;
    }

    .body {
        padding: 20px;
        overflow-y: auto;
    }

    .grid {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 13px;
    }

    .wide {
        grid-column: 1 / -1;
    }

    label {
        display: flex;
        flex-direction: column;
        gap: 6px;
    }

    label span {
        color: #737880;
        font-size: 10px;
    }

    input,
    select,
    textarea {
        width: 100%;
        box-sizing: border-box;
        padding: 9px 10px;
        border: 1px solid #dfe2e6;
        border-radius: 6px;
        background: #fff;
        color: #2f3338;
        font-size: 12px;
        outline: none;
        resize: vertical;
    }

    input,
    select {
        height: 36px;
    }

    .error {
        padding: 9px 10px;
        margin-bottom: 14px;
        border-radius: 6px;
        background: #fff0f0;
        color: #a33131;
        font-size: 11px;
    }

    .footer {
        display: flex;
        justify-content: flex-end;
        gap: 8px;
        border-top: 1px solid #eceef0;
    }

    .secondary,
    .primary {
        height: 34px;
        padding: 0 13px;
        border-radius: 6px;
        font-size: 11px;
        cursor: pointer;
    }

    .secondary {
        border: 1px solid #dfe2e6;
        background: #fff;
        color: #555a61;
    }

    .primary {
        border: 1px solid #2f3338;
        background: #2f3338;
        color: white;
    }

    button:disabled {
        opacity: .55;
        cursor: not-allowed;
    }

    @media (max-width: 620px) {
        .grid {
            grid-template-columns: 1fr;
        }

        .wide {
            grid-column: auto;
        }
    }

    @media (max-width: 640px) {
        .modal {
            width: calc(100vw - 24px);
            max-height: calc(100vh - 24px);
            box-sizing: border-box;
        }

        .header,
        .footer {
            padding: 14px 16px;
        }

        .eyebrow {
            font-size: 13px;
        }

        .close {
            min-width: 44px;
            min-height: 44px;
            flex-shrink: 0;
        }

        .body {
            padding: 16px;
        }

        .grid {
            grid-template-columns: 1fr;
        }

        .wide {
            grid-column: auto;
        }

        label span {
            font-size: 13px;
        }

        input,
        select {
            height: 44px;
            font-size: 14px;
        }

        textarea {
            font-size: 14px;
        }

        .error {
            font-size: 13px;
        }

        .footer {
            flex-direction: column-reverse;
            gap: 8px;
        }

        .secondary,
        .primary {
            width: 100%;
            height: 44px;
            font-size: 14px;
        }
    }
</style>
