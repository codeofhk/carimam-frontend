<script>
    import { materialsApi } from '$lib/api_materials.js';

    let {
        material = null,
        certificates = [],
        onClose = () => {},
        onSave = async () => {}
    } = $props();

    let activeTab = $state('profile'); // 'profile' | 'simulator'
    let saving = $state(false);
    let saveMessage = $state('');

    // Tab A: Upgrade to Primary Data / Link Certificate
    let editDataSource = $state('');
    let editEf = $state(0);
    let editQuality = $state(3);
    let editCertId = $state('');
    let editCertLabel = $state('');

    // Tab B: Eco-Design Substitution Simulator
    const alternatives = [
        { name: 'Mechanically Recycled Cotton', ef: 1.8 },
        { name: 'GRS Recycled Polyester (rPET)', ef: 2.1 },
        { name: 'Tencel™ Lyocell Closed-Loop', ef: 2.6 },
        { name: 'Recycled Merino Wool Blend', ef: 6.4 },
        { name: 'Bio-Based Mycelium Leather', ef: 4.9 }
    ];
    let selectedAltName = $state(alternatives[0].name);
    let customAltEf = $state(alternatives[0].ef);
    let switchPct = $state(50);
    let simResult = $state(null);

    $effect(() => {
        if (material) {
            editDataSource = material.data_source_type;
            editEf = material.emission_factor_kg_co2e;
            editQuality = material.data_quality_score;
            editCertId = material.linked_cert_id ? String(material.linked_cert_id) : '';
            editCertLabel = material.cert_name || '';
            saveMessage = '';
            runSimulation();
        }
    });

    function handleAltSelect(e) {
        const found = alternatives.find((a) => a.name === e.target.value);
        if (found) {
            selectedAltName = found.name;
            customAltEf = found.ef;
            runSimulation();
        }
    }

    async function runSimulation() {
        if (!material) return;
        try {
            simResult = await materialsApi.simulateSubstitution({
                material_id: material.id,
                replacement_material_name: selectedAltName,
                new_emission_factor_kg_co2e: Number(customAltEf),
                switch_pct: Number(switchPct)
            });
        } catch (err) {
            console.error('Simulation failed', err);
        }
    }

    async function handleProfileUpdate(e) {
        e.preventDefault();
        saving = true;
        saveMessage = '';
        try {
            await onSave(material.id, {
                data_source_type: editDataSource,
                emission_factor_kg_co2e: Number(editEf),
                data_quality_score: Number(editQuality),
                linked_cert_id: editCertId ? Number(editCertId) : null,
                cert_label_fallback: editCertLabel || null
            });
            saveMessage = 'Material LCA & compliance record updated.';
        } finally {
            saving = false;
        }
    }
</script>

{#if material}
    <div class="drawer-backdrop" role="presentation" onclick={onClose}></div>
    <aside class="drawer-panel" aria-label="Material details">
        <div class="drawer-head">
            <div>
                <div class="head-eyebrow">
                    <span class="cat-dot" style="background: {material.category_color}"></span>
                    <span>{material.id} · {material.category}</span>
                </div>
                <h2>{material.name}</h2>
                <p class="head-sub">{material.composition} · {material.origin_country}</p>
            </div>
            <button class="close-btn" onclick={onClose} aria-label="Close">×</button>
        </div>

        <div class="drawer-tabs">
            <button class:active={activeTab === 'profile'} onclick={() => (activeTab = 'profile')}>
                LCA & Compliance Profile
            </button>
            <button class:active={activeTab === 'simulator'} onclick={() => { activeTab = 'simulator'; runSimulation(); }}>
                Eco-Design Simulator
            </button>
        </div>

        <div class="drawer-body">
            {#if activeTab === 'profile'}
                <div class="metrics-grid">
                    <div class="metric-box">
                        <span class="m-label">Emission Factor</span>
                        <strong>{material.emission_factor_kg_co2e} <small>kg CO₂e/kg</small></strong>
                    </div>
                    <div class="metric-box">
                        <span class="m-label">Water Intensity</span>
                        <strong>{material.water_intensity_l_per_kg.toLocaleString()} <small>L/kg</small></strong>
                    </div>
                    <div class="metric-box">
                        <span class="m-label">Recycled Content</span>
                        <strong>{material.recycled_content_pct}%</strong>
                    </div>
                    <div class="metric-box">
                        <span class="m-label">Pedigree Score</span>
                        <strong>{material.data_quality_score} / 5</strong>
                    </div>
                </div>

                <form class="upgrade-card" onsubmit={handleProfileUpdate}>
                    <h3>Upgrade to Primary Data / Link Certificate</h3>
                    <p class="card-desc">
                        Switch from secondary database estimates to verified supplier EPD data or link an active Scope Certificate.
                    </p>

                    <label class="field">
                        <span>Data Source Type</span>
                        <select bind:value={editDataSource}>
                            <option value="Primary (Supplier EPD)">Primary (Supplier EPD)</option>
                            <option value="Secondary (Ecoinvent 3.10)">Secondary (Ecoinvent 3.10)</option>
                            <option value="Industry Avg (Higg MSI)">Industry Avg (Higg MSI)</option>
                        </select>
                    </label>

                    <div class="two-col">
                        <label class="field">
                            <span>Verified EF (kg CO₂e/kg)</span>
                            <input type="number" step="0.01" min="0" bind:value={editEf} required />
                        </label>
                        <label class="field">
                            <span>Pedigree Quality (1–5)</span>
                            <input type="number" min="1" max="5" bind:value={editQuality} required />
                        </label>
                    </div>

                    <label class="field">
                        <span>Link Scope Certificate (Certificate Vault)</span>
                        {#if certificates.length > 0}
                            <select bind:value={editCertId}>
                                <option value="">— No linked certificate —</option>
                                {#each certificates as cert}
                                    <option value={String(cert.id)}>{cert.name} (Exp: {cert.expiry_date || 'N/A'})</option>
                                {/each}
                            </select>
                        {:else}
                            <input
                                type="text"
                                bind:value={editCertLabel}
                                placeholder="e.g. GOTS-2026-IND-9912"
                            />
                        {/if}
                    </label>

                    {#if saveMessage}
                        <div class="save-toast">{saveMessage}</div>
                    {/if}

                    <button type="submit" class="btn-primary full" disabled={saving}>
                        {saving ? 'Updating...' : 'Save LCA & Compliance Changes'}
                    </button>
                </form>
            {:else}
                <div class="sim-section">
                    <h3>What-If Material Substitution</h3>
                    <p class="card-desc">
                        Model annual carbon savings by replacing a share of <strong>{material.name}</strong> ({material.emission_factor_kg_co2e} kg CO₂e/kg) with a lower-impact alternative.
                    </p>

                    <label class="field">
                        <span>Preset Sustainable Alternative</span>
                        <select value={selectedAltName} onchange={handleAltSelect}>
                            {#each alternatives as alt}
                                <option value={alt.name}>{alt.name} ({alt.ef} kg CO₂e/kg)</option>
                            {/each}
                        </select>
                    </label>

                    <label class="field">
                        <span>Alternative Emission Factor (kg CO₂e/kg)</span>
                        <input
                            type="number"
                            step="0.1"
                            min="0"
                            bind:value={customAltEf}
                            oninput={runSimulation}
                        />
                    </label>

                    <div class="slider-block">
                        <div class="slider-top">
                            <span>Volume Switch Share</span>
                            <strong>{switchPct}% ({Math.round(material.annual_volume_kg * (switchPct / 100)).toLocaleString()} kg)</strong>
                        </div>
                        <input
                            type="range"
                            min="0"
                            max="100"
                            step="5"
                            bind:value={switchPct}
                            oninput={runSimulation}
                        />
                    </div>

                    {#if simResult}
                        <div class="terracotta-result">
                            <div class="res-row">
                                <span>Projected Annual Carbon Savings</span>
                                <strong class="big-val">-{simResult.savings_tco2e} tCO₂e</strong>
                            </div>
                            <div class="res-divider"></div>
                            <div class="res-meta">
                                <div>
                                    <span>New Catalog Footprint</span>
                                    <strong>{simResult.new_catalog_footprint_tco2e.toLocaleString()} tCO₂e</strong>
                                </div>
                                <div>
                                    <span>Catalog Reduction</span>
                                    <strong>-{simResult.catalog_reduction_pct}%</strong>
                                </div>
                            </div>
                        </div>
                    {/if}
                </div>
            {/if}
        </div>
    </aside>
{/if}

<style>
    .drawer-backdrop {
        position: fixed;
        inset: 0;
        background: rgba(31, 29, 26, 0.32);
        z-index: 60;
    }
    .drawer-panel {
        position: fixed;
        top: 0;
        right: 0;
        bottom: 0;
        width: min(500px, 100vw);
        background: #FFFFFF;
        border-left: 1px solid #E6E2DA;
        z-index: 61;
        display: flex;
        flex-direction: column;
        box-shadow: -12px 0 36px rgba(31, 29, 26, 0.12);
    }
    .drawer-head {
        padding: 20px 24px 16px;
        border-bottom: 1px solid #E6E2DA;
        display: flex;
        justify-content: space-between;
        align-items: flex-start;
        gap: 12px;
    }
    .head-eyebrow {
        display: flex;
        align-items: center;
        gap: 8px;
        font-size: 12px;
        font-weight: 600;
        color: #6E6A63;
        margin-bottom: 6px;
    }
    .cat-dot { width: 9px; height: 9px; border-radius: 50%; }
    .drawer-head h2 { margin: 0; font-size: 18px; color: #1F1D1A; }
    .head-sub { margin: 4px 0 0; font-size: 12.5px; color: #6E6A63; }
    .close-btn {
        width: 32px; height: 32px; border-radius: 8px;
        border: 1px solid #E6E2DA; background: #F5F3EE;
        color: #1F1D1A; font-size: 18px; cursor: pointer;
    }
    .drawer-tabs {
        display: flex;
        border-bottom: 1px solid #E6E2DA;
        padding: 0 24px;
        gap: 20px;
        background: #FAF8F4;
    }
    .drawer-tabs button {
        background: none; border: none; padding: 12px 0;
        font-size: 13px; font-weight: 600; color: #6E6A63;
        cursor: pointer; position: relative;
    }
    .drawer-tabs button.active { color: #A64B2A; }
    .drawer-tabs button.active::after {
        content: ''; position: absolute; left: 0; right: 0; bottom: -1px;
        height: 2px; background: #A64B2A;
    }
    .drawer-body { padding: 20px 24px; overflow-y: auto; flex: 1; }
    .metrics-grid {
        display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-bottom: 20px;
    }
    .metric-box {
        background: #F7F5F0; border: 1px solid #E6E2DA; border-radius: 10px; padding: 12px 14px;
    }
    .m-label { display: block; font-size: 11px; text-transform: uppercase; color: #6E6A63; margin-bottom: 4px; }
    .metric-box strong { font-size: 18px; color: #1F1D1A; }
    .metric-box small { font-size: 11px; font-weight: 500; color: #6E6A63; }
    .upgrade-card, .sim-section {
        background: #FFFFFF; border: 1px solid #E6E2DA; border-radius: 12px; padding: 16px;
        display: flex; flex-direction: column; gap: 14px;
    }
    h3 { margin: 0; font-size: 14.5px; color: #1F1D1A; }
    .card-desc { margin: -6px 0 0; font-size: 12.5px; color: #6E6A63; line-height: 1.45; }
    .field { display: flex; flex-direction: column; gap: 6px; }
    .field span { font-size: 12px; font-weight: 600; color: #1F1D1A; }
    .field input, .field select {
        height: 38px; padding: 0 12px; border: 1px solid #D8D3C8;
        border-radius: 8px; font-size: 13px; color: #1F1D1A; background: #FFFFFF;
    }
    .two-col { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
    .btn-primary {
        background: #A64B2A; color: #FFFFFF; border: none; border-radius: 8px;
        padding: 10px 16px; font-size: 13px; font-weight: 600; cursor: pointer;
    }
    .btn-primary:hover { background: #8C3D20; }
    .btn-primary.full { width: 100%; }
    .save-toast {
        background: #E6F2EC; color: #3B6E5C; padding: 9px 12px; border-radius: 8px; font-size: 12.5px; font-weight: 600;
    }
    .slider-block { display: flex; flex-direction: column; gap: 8px; }
    .slider-top { display: flex; justify-content: space-between; font-size: 12.5px; color: #1F1D1A; }
    .slider-block input[type='range'] { accent-color: #A64B2A; cursor: pointer; }
    .terracotta-result {
        background: #A64B2A; color: #FFFFFF; border-radius: 12px; padding: 18px;
    }
    .res-row { display: flex; flex-direction: column; gap: 4px; }
    .res-row span { font-size: 12px; opacity: 0.9; }
    .big-val { font-size: 28px; font-weight: 700; }
    .res-divider { height: 1px; background: rgba(255, 255, 255, 0.25); margin: 14px 0; }
    .res-meta { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
    .res-meta span { display: block; font-size: 11px; opacity: 0.85; }
    .res-meta strong { font-size: 15px; }

    @media (max-width: 640px) {
        .drawer-panel {
            width: 100vw;
            max-width: 100%;
        }

        .drawer-head {
            padding: 16px;
        }

        .head-eyebrow,
        .head-sub {
            font-size: 13px;
        }

        .drawer-head h2 {
            font-size: 17px;
        }

        .close-btn {
            min-width: 44px;
            min-height: 44px;
            flex-shrink: 0;
        }

        .drawer-tabs {
            padding: 0 16px;
            gap: 16px;
            overflow-x: auto;
        }

        .drawer-tabs button {
            min-height: 44px;
            white-space: nowrap;
            flex-shrink: 0;
        }

        .drawer-body {
            padding: 16px;
        }

        .metrics-grid,
        .two-col,
        .res-meta {
            grid-template-columns: 1fr;
        }

        .m-label,
        .card-desc,
        .field span,
        .save-toast,
        .slider-top,
        .res-row span,
        .res-meta span {
            font-size: 13px;
        }

        .field input,
        .field select {
            width: 100%;
            height: 44px;
            box-sizing: border-box;
            font-size: 14px;
        }

        .btn-primary {
            min-height: 44px;
            font-size: 14px;
        }

        .big-val {
            font-size: 24px;
        }
    }
</style>