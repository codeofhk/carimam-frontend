<script>
    let {
        open = false,
        factoryId = null,
        year = 2025,
        profileId = null,
        saving = false,
        error = "",
        onClose = () => {},
        onSave = () => {}
    } = $props();

    let form = $state({
        year: 2025,
        energy_type: "electricity",
        source: "grid",
        from_date: "2025-01-01",
        to_date: "2025-01-31",
        consumption: "",
        uom: "kWh",
        supplier_name: "",
        bill_number: "",
        currency: "",
        amount: "",
        evidence_url: ""
    });

    $effect(() => {
        if (year && form.year !== Number(year)) {
            form.year = Number(year);
            form.from_date = `${year}-01-01`;
            form.to_date = `${year}-01-31`;
        }
    });

    function submit() {
        if (
            !form.consumption ||
            !form.from_date ||
            !form.to_date
        ) {
            return;
        }

        onSave({
            ...form,
            energy_profile_id: profileId,
            consumption: Number(form.consumption),
            amount: form.amount
                ? Number(form.amount)
                : null
        });
    }
</script>

{#if open}
    <div class="backdrop" role="presentation" onclick={onClose}></div>

    <div class="modal" role="dialog" aria-modal="true" aria-labelledby="add-bill-title">
        <div class="modal-header">
            <div>
                <h3 id="add-bill-title">Add energy bill</h3>
                <p>Record utility consumption for the selected factory.</p>
            </div>
            <button class="close" aria-label="Close" onclick={onClose}>×</button>
        </div>

        <div class="modal-body">
            {#if error}
                <div class="error">{error}</div>
            {/if}

            <div class="form-grid two">
                <label>
                    <span>Year</span>
                    <select bind:value={form.year}>
                        {#each [2025, 2026, 2027] as option}
                            <option value={option}>{option}</option>
                        {/each}
                    </select>
                </label>

                <label>
                    <span>Type</span>
                    <select bind:value={form.energy_type}>
                        <option value="electricity">Electricity</option>
                        <option value="heat">Heat</option>
                        <option value="fuel">Fuel</option>
                    </select>
                </label>

                <label>
                    <span>Source</span>
                    <input bind:value={form.source} placeholder="grid / natural gas / solar" />
                </label>

                <label>
                    <span>Unit</span>
                    <select bind:value={form.uom}>
                        <option value="kWh">kWh</option>
                        <option value="MWh">MWh</option>
                        <option value="m³">m³</option>
                        <option value="MJ">MJ</option>
                        <option value="GJ">GJ</option>
                    </select>
                </label>

                <label class="full">
                    <span>Consumption</span>
                    <input
                        type="number"
                        min="0"
                        step="0.001"
                        bind:value={form.consumption}
                        placeholder="0.00"
                    />
                </label>

                <label>
                    <span>From date</span>
                    <input type="date" bind:value={form.from_date} />
                </label>

                <label>
                    <span>To date</span>
                    <input type="date" bind:value={form.to_date} />
                </label>

                <label>
                    <span>Supplier</span>
                    <input bind:value={form.supplier_name} placeholder="Utility provider" />
                </label>

                <label>
                    <span>Bill number</span>
                    <input bind:value={form.bill_number} placeholder="Invoice / bill ID" />
                </label>

                <label>
                    <span>Amount</span>
                    <input type="number" min="0" step="0.01" bind:value={form.amount} placeholder="Optional" />
                </label>

                <label>
                    <span>Currency</span>
                    <input bind:value={form.currency} maxlength="10" placeholder="INR / EUR / USD" />
                </label>

                <label class="full">
                    <span>Evidence URL</span>
                    <input bind:value={form.evidence_url} placeholder="Optional link to uploaded evidence" />
                </label>
            </div>
        </div>

        <div class="modal-footer">
            <button class="secondary" onclick={onClose} disabled={saving}>Cancel</button>
            <button class="primary" onclick={submit} disabled={saving || !form.consumption}>
                {saving ? 'Saving…' : 'Save bill'}
            </button>
        </div>
    </div>
{/if}

<style>
    .backdrop {
        position: fixed;
        inset: 0;
        z-index: 60;
        background: rgba(19, 22, 27, .32);
    }

    .modal {
        position: fixed;
        z-index: 61;
        left: 50%;
        top: 50%;
        transform: translate(-50%, -50%);
        width: min(640px, calc(100vw - 32px));
        max-height: calc(100vh - 40px);
        background: #fff;
        border: 1px solid #e4e6e9;
        border-radius: 10px;
        box-shadow: 0 24px 60px rgba(18, 21, 26, .18);
        display: flex;
        flex-direction: column;
    }

    .modal-header,
    .modal-footer {
        padding: 18px 20px;
    }

    .modal-header {
        display: flex;
        justify-content: space-between;
        border-bottom: 1px solid #eceef0;
    }

    h3 {
        margin: 0;
        color: #25292e;
        font-size: 16px;
    }

    p {
        margin: 4px 0 0;
        color: #858a92;
        font-size: 11px;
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

    .modal-body {
        padding: 20px;
        overflow-y: auto;
    }

    .form-grid {
        display: grid;
        gap: 13px;
    }

    .form-grid.two {
        grid-template-columns: 1fr 1fr;
    }

    label {
        display: flex;
        flex-direction: column;
        gap: 6px;
    }

    label.full {
        grid-column: 1 / -1;
    }

    label span {
        color: #737880;
        font-size: 10px;
    }

    input,
    select {
        width: 100%;
        height: 36px;
        box-sizing: border-box;
        padding: 0 10px;
        border: 1px solid #dfe2e6;
        border-radius: 6px;
        background: #fff;
        color: #2f3338;
        font-size: 12px;
        outline: none;
    }

    input:focus,
    select:focus {
        border-color: #9da2a9;
    }

    .error {
        padding: 9px 10px;
        margin-bottom: 14px;
        border-radius: 6px;
        background: #fff0f0;
        color: #a33131;
        font-size: 11px;
    }

    .modal-footer {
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
        color: #fff;
    }

    button:disabled {
        opacity: .55;
        cursor: not-allowed;
    }

    @media (max-width: 620px) {
        .form-grid.two {
            grid-template-columns: 1fr;
        }

        label.full {
            grid-column: auto;
        }
    }

    @media (max-width: 640px) {
        .modal {
            width: calc(100vw - 24px);
            max-height: calc(100vh - 24px);
            box-sizing: border-box;
        }

        .modal-header,
        .modal-footer {
            padding: 14px 16px;
        }

        .modal-header {
            align-items: flex-start;
            gap: 12px;
        }

        p {
            font-size: 13px;
        }

        .close {
            min-width: 44px;
            min-height: 44px;
            flex-shrink: 0;
        }

        .modal-body {
            padding: 16px;
        }

        .form-grid.two {
            grid-template-columns: 1fr;
        }

        label.full {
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

        .error {
            font-size: 13px;
        }

        .modal-footer {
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
