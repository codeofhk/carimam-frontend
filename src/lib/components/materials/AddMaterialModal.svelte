<script>
    let {
        open = false,
        suppliers = [],
        onClose = () => {},
        onSubmit = async () => {}
    } = $props();

    let saving = $state(false);
    let form = $state({
        name: '',
        category: 'Organic Cotton',
        composition: '',
        origin_country: 'India',
        annual_volume_kg: 10000,
        emission_factor_kg_co2e: 4.5,
        data_source_type: 'Secondary (Ecoinvent 3.10)',
        recycled_content_pct: 0,
        water_intensity_l_per_kg: 1500,
        required_cert_standard: 'GOTS',
        linked_supplier_id: ''
    });

    let liveFootprint = $derived(
        ((Number(form.annual_volume_kg) || 0) * (Number(form.emission_factor_kg_co2e) || 0) / 1000).toFixed(1)
    );

    async function handleSubmit(e) {
        e.preventDefault();
        saving = true;
        try {
            await onSubmit({
                ...form,
                linked_supplier_id: form.linked_supplier_id ? Number(form.linked_supplier_id) : null
            });
            onClose();
        } finally {
            saving = false;
        }
    }
</script>

{#if open}
    <div class="modal-backdrop" role="presentation" onclick={onClose}></div>
    <div class="modal-box" role="dialog" aria-modal="true">
        <div class="modal-head">
            <div>
                <h3>Add Raw Material</h3>
                <p>Register a new material with cradle-to-gate emission factor</p>
            </div>
            <button class="close-btn" onclick={onClose}>×</button>
        </div>

        <form class="modal-body" onsubmit={handleSubmit}>
            <div class="preview-banner">
                <span>Calculated Annual Footprint</span>
                <strong>{liveFootprint} tCO₂e</strong>
            </div>

            <div class="form-grid">
                <label class="field full">
                    <span>Material Name *</span>
                    <input type="text" bind:value={form.name} placeholder="e.g. GOTS Organic Combed Cotton 40s" required />
                </label>

                <label class="field">
                    <span>Category *</span>
                    <select bind:value={form.category}>
                        <option value="Organic Cotton">Organic Cotton</option>
                        <option value="Denim">Denim</option>
                        <option value="Recycled Polyester">Recycled Polyester</option>
                        <option value="Merino Wool">Merino Wool</option>
                        <option value="Leather">Leather</option>
                        <option value="Trims & Findings">Trims & Findings</option>
                    </select>
                </label>

                <label class="field">
                    <span>Country of Origin *</span>
                    <input type="text" bind:value={form.origin_country} required />
                </label>

                <label class="field full">
                    <span>Fiber Composition</span>
                    <input type="text" bind:value={form.composition} placeholder="e.g. 100% Organic Cotton" />
                </label>

                <label class="field">
                    <span>Annual Volume (kg) *</span>
                    <input type="number" step="1" min="0" bind:value={form.annual_volume_kg} required />
                </label>

                <label class="field">
                    <span>Emission Factor (kg CO₂e/kg) *</span>
                    <input type="number" step="0.01" min="0" bind:value={form.emission_factor_kg_co2e} required />
                </label>

                <label class="field">
                    <span>Data Source Type</span>
                    <select bind:value={form.data_source_type}>
                        <option value="Primary (Supplier EPD)">Primary (Supplier EPD)</option>
                        <option value="Secondary (Ecoinvent 3.10)">Secondary (Ecoinvent 3.10)</option>
                        <option value="Industry Avg (Higg MSI)">Industry Avg (Higg MSI)</option>
                    </select>
                </label>

                <label class="field">
                    <span>Linked Supplier</span>
                    <select bind:value={form.linked_supplier_id}>
                        <option value="">— Select Supplier —</option>
                        {#each suppliers as sup}
                            <option value={String(sup.id)}>{sup.name} ({sup.country})</option>
                        {/each}
                    </select>
                </label>

                <label class="field">
                    <span>Recycled Content (%)</span>
                    <input type="number" min="0" max="100" step="1" bind:value={form.recycled_content_pct} />
                </label>

                <label class="field">
                    <span>Water Intensity (L/kg)</span>
                    <input type="number" min="0" step="10" bind:value={form.water_intensity_l_per_kg} />
                </label>
            </div>

            <div class="modal-foot">
                <button type="button" class="btn-sec" onclick={onClose}>Cancel</button>
                <button type="submit" class="btn-pri" disabled={saving}>
                    {saving ? 'Saving...' : 'Add Material'}
                </button>
            </div>
        </form>
    </div>
{/if}

<style>
    .modal-backdrop { position: fixed; inset: 0; background: rgba(31, 29, 26, 0.35); z-index: 70; }
    .modal-box {
        position: fixed; top: 50%; left: 50%; transform: translate(-50%, -50%);
        width: min(620px, calc(100vw - 32px)); max-height: calc(100vh - 40px);
        background: #FFFFFF; border: 1px solid #E6E2DA; border-radius: 12px;
        z-index: 71; display: flex; flex-direction: column; overflow: hidden;
        box-shadow: 0 24px 60px rgba(31, 29, 26, 0.18);
    }
    .modal-head {
        padding: 18px 22px; border-bottom: 1px solid #E6E2DA;
        display: flex; justify-content: space-between; align-items: flex-start;
    }
    .modal-head h3 { margin: 0; font-size: 17px; color: #1F1D1A; }
    .modal-head p { margin: 4px 0 0; font-size: 12.5px; color: #6E6A63; }
    .close-btn {
        width: 30px; height: 30px; border-radius: 8px; border: 1px solid #E6E2DA;
        background: #F5F3EE; color: #1F1D1A; font-size: 18px; cursor: pointer;
    }
    .modal-body { padding: 20px 22px; overflow-y: auto; }
    .preview-banner {
        background: #F7EAE4; border: 1px solid #E8C7B8; border-radius: 10px;
        padding: 12px 16px; display: flex; justify-content: space-between; align-items: center;
        margin-bottom: 16px; color: #8C3D20; font-size: 13px;
    }
    .preview-banner strong { font-size: 18px; }
    .form-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; }
    .field { display: flex; flex-direction: column; gap: 5px; }
    .field.full { grid-column: 1 / -1; }
    .field span { font-size: 12px; font-weight: 600; color: #1F1D1A; }
    .field input, .field select {
        height: 38px; padding: 0 11px; border: 1px solid #D8D3C8;
        border-radius: 8px; font-size: 13px; color: #1F1D1A; background: #FFFFFF;
    }
    .modal-foot {
        margin-top: 20px; padding-top: 16px; border-top: 1px solid #E6E2DA;
        display: flex; justify-content: flex-end; gap: 10px;
    }
    .btn-sec {
        background: #F5F3EE; border: 1px solid #D8D3C8; color: #1F1D1A;
        padding: 9px 16px; border-radius: 8px; font-size: 13px; font-weight: 600; cursor: pointer;
    }
    .btn-pri {
        background: #A64B2A; border: none; color: #FFFFFF;
        padding: 9px 18px; border-radius: 8px; font-size: 13px; font-weight: 600; cursor: pointer;
    }
    .btn-pri:hover { background: #8C3D20; }
    @media (max-width: 640px) {
        .modal-box {
            width: calc(100vw - 24px);
            max-height: calc(100vh - 24px);
            box-sizing: border-box;
        }

        .modal-head {
            padding: 14px 16px;
            gap: 10px;
        }

        .modal-head h3 {
            font-size: 16px;
        }

        .modal-head p {
            font-size: 13px;
        }

        .close-btn {
            min-width: 44px;
            min-height: 44px;
            flex-shrink: 0;
        }

        .modal-body {
            padding: 16px;
        }

        .preview-banner {
            flex-direction: column;
            align-items: flex-start;
            gap: 4px;
            padding: 10px 12px;
        }

        .form-grid {
            grid-template-columns: 1fr;
            gap: 12px;
        }

        .field.full {
            grid-column: auto;
        }

        .field span {
            font-size: 13px;
        }

        .field input,
        .field select {
            width: 100%;
            height: 44px;
            box-sizing: border-box;
            font-size: 14px;
        }

        .modal-foot {
            flex-direction: column-reverse;
            gap: 8px;
        }

        .btn-sec,
        .btn-pri {
            width: 100%;
            min-height: 44px;
            font-size: 14px;
        }
    }
</style>