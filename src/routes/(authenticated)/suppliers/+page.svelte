<script>
    import { onMount } from 'svelte';
    import { api } from '$lib/api.js';

    // Svelte 5 State Runes
    let suppliers = $state([]);
    let loading = $state(true);
    let errorMessage = $state('');

    // --- DRILL DOWN STATES ---
    let selectedSupplier = $state(null);
    let linkedProducts = $state([]);
    let productsLoading = $state(false);

    // Form Binding Runes
    let name = $state('');
    let code = $state('');
    let contactEmail = $state('');
    let country = $state('');
    let facilityType = $state('');
    let esgStatus = $state('Pending Assessment');

    async function loadSuppliers() {
        try {
            loading = true;
            const res = await api.getSuppliers();
            if (res && res.suppliers) {
                suppliers = res.suppliers;
            }
        } catch (err) {
            console.error("Failed loading vendor registry:", err);
            errorMessage = 'Could not sync records from the server ecosystem.';
        } finally {
            loading = false;
        }
    }

    // Triggered whenever an admin clicks a supplier row
    async function handleSupplierClick(vendor) {
        selectedSupplier = vendor;
        linkedProducts = [];
        productsLoading = true;
        try {
            const res = await api.getSupplierProducts(vendor.id);
            linkedProducts = res.passports;
        } catch (err) {
            console.error("Error pulling linked passports:", err);
        } finally {
            productsLoading = false;
        }
    }

    async function handleOnboardSubmit(e) {
        if (e) e.preventDefault();
        const payload = { name, code, contact_email: contactEmail, country, facility_type: facilityType, esg_status: esgStatus };
        try {
            await api.createSupplier(payload);
            name = ''; code = ''; contactEmail = ''; country = ''; facilityType = ''; esgStatus = 'Pending Assessment';
            await loadSuppliers();
        } catch (err) {
            alert(err.error || "Execution error compiling supplier profile.");
        }
    }

    onMount(() => { loadSuppliers(); });
</script>

<div class="suppliers-layout-grid">
    <div class="main-directory-column">
        <div class="view-header">
            <h1>Supply Chain Directory</h1>
            <p class="subtitle">Onboard, analyze, and manage upstream vendor facilities and compliance profiles</p>
        </div>

        <div class="form-container">
            <h3>Onboard New Supplier Entity</h3>
            <form onsubmit={handleOnboardSubmit} class="supplier-form">
                <div class="input-field"><label for="v-name">Company Legal Name</label><input id="v-name" type="text" bind:value={name} required /></div>
                <div class="input-field"><label for="v-code">Internal Supplier Code</label><input id="v-code" type="text" bind:value={code} required /></div>
                <div class="input-field"><label for="v-email">Contact Email Channel</label><input id="v-email" type="email" bind:value={contactEmail} required /></div>
                <div class="input-field"><label for="v-country">Country Region</label><input id="v-country" type="text" bind:value={country} required /></div>
                <div class="input-field"><label for="v-type">Facility Operations Class</label><input id="v-type" type="text" bind:value={facilityType} required /></div>
                <div class="input-field">
                    <label for="v-status">Initial Compliance Baseline</label>
                    <select id="v-status" bind:value={esgStatus}>
                        <option value="Pending Assessment">Pending Assessment</option>
                        <option value="Verified">Verified Audit</option>
                        <option value="Non-Compliant">High Risk</option>
                    </select>
                </div>
                <button type="submit" class="submit-action-btn">Commit Registration Profile</button>
            </form>
        </div>

        <div class="table-card">
            <h3>Registered Upstream Affiliates <small>(Click row to inspect supply catalogue)</small></h3>
            {#if loading}
                <p class="feedback-msg">Syncing database registries...</p>
            {:else if suppliers.length === 0}
                <p class="feedback-msg">No vendors onboarded yet.</p>
            {:else}
                <table class="vendor-grid">
                    <thead>
                        <tr>
                            <th>Supplier Details</th>
                            <th>Facility Code</th>
                            <th>Operational Vector</th>
                            <th>Compliance Index</th>
                        </tr>
                    </thead>
                    <tbody>
                        {#each suppliers as vendor}
                            <tr class="clickable-row" class:selected={selectedSupplier?.id === vendor.id} onclick={() => handleSupplierClick(vendor)}>
                                <td>
                                    <span class="vendor-title">{vendor.name}</span>
                                    <span class="vendor-mail">{vendor.contact_email}</span>
                                </td>
                                <td><code>{vendor.code}</code></td>
                                <td>{vendor.facility_type} ({vendor.country})</td>
                                <td><span class="status-badge {vendor.esg_status.toLowerCase().replace(' ', '-')}">{vendor.esg_status}</span></td>
                            </tr>
                        {/each}
                    </tbody>
                </table>
            {/if}
        </div>
    </div>

    <aside class="drill-down-panel" class:visible={selectedSupplier !== null}>
        {#if selectedSupplier}
            <div class="panel-header">
                <h3>Supply Catalogue</h3>
                <button class="close-btn" onclick={() => selectedSupplier = null}>×</button>
            </div>
            
            <div class="vendor-meta-summary">
                <h4>{selectedSupplier.name}</h4>
                <p>Facility Identifier: <code>{selectedSupplier.code}</code></p>
                <p>Operational Focus: <strong>{selectedSupplier.facility_type}</strong></p>
            </div>

            <hr class="panel-divider"/>

            <h4>Assigned Digital Product Passports (DPP)</h4>
            
            {#if productsLoading}
                <p class="panel-info">Loading verified asset linkages...</p>
            {:else if linkedProducts.length === 0}
                <p class="panel-info empty">This supplier isn't linked to any active product passports yet. Update passports via the PUT API to see them here.</p>
            {:else}
                <div class="product-mini-list">
                    {#each linkedProducts as product}
                        <div class="product-mini-card">
                            <div class="p-info">
                                <strong>{product.product_name}</strong>
                                <span class="p-sku">SKU: {product.sku}</span>
                            </div>
                            <span class="p-carbon">{product.co2_footprint_kg} kg CO2e</span>
                        </div>
                    {/each}
                </div>
            {/if}
        {:else}
            <div class="panel-placeholder">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" class="placeholder-icon">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M8.25 6.75h12M8.25 12h12m-12 5.25h12M3.75 6.75h.007v.008H3.75V6.75zm.375 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zM3.75 12h.007v.008H3.75V12zm.375 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm-3.375 5.25h.007v.008H3.75v-.008zm.375 0a.375.375 0 11-.75 0 .375.375 0 01.75 0z" />
                </svg>
                <p>Select a supplier from the directory table map to audit their output passports ledger stream.</p>
            </div>
        {/if}
    </aside>
</div>

<style>
    .suppliers-layout-grid { display: flex; gap: 2rem; max-width: 1400px; margin: 0 auto; align-items: flex-start; }
    .main-directory-column { flex: 1; min-width: 0; }
    .view-header { margin-bottom: 2rem; text-align: left; }
    .view-header h1 { font-size: 1.75rem; font-weight: 700; color: #111827; margin: 0; }
    .subtitle { color: #6b7280; margin: 0.25rem 0 0; font-size: 0.9rem; }
    
    /* Onboarding styles */
    .form-container { background: white; border: 1px solid #e2e8f0; border-radius: 0.5rem; padding: 1.5rem; margin-bottom: 2rem; }
    .form-container h3 { margin: 0 0 1.25rem 0; font-size: 1.1rem; color: #1e293b; text-align: left; }
    .supplier-form { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 1.25rem; }
    .input-field { display: flex; flex-direction: column; gap: 0.5rem; text-align: left; }
    .input-field label { font-size: 0.8rem; font-weight: 600; color: #475569; }
    .input-field input, .input-field select { padding: 0.625rem; border: 1px solid #cbd5e1; border-radius: 0.375rem; font-size: 0.9rem; background: white; }
    .submit-action-btn { grid-column: 1 / -1; background: #059669; color: white; border: none; padding: 0.75rem; border-radius: 0.375rem; font-weight: 600; cursor: pointer; transition: background 0.2s; }
    .submit-action-btn:hover { background: #047857; }

    /* Interactive Table Styles */
    .table-card { background: white; border: 1px solid #e2e8f0; border-radius: 0.5rem; padding: 1.5rem; }
    .table-card h3 { margin: 0 0 1rem 0; font-size: 1.1rem; color: #1e293b; text-align: left; }
    .table-card h3 small { font-size: 0.8rem; color: #6b7280; font-weight: 400; margin-left: 0.5rem; }
    .vendor-grid { width: 100%; border-collapse: collapse; }
    .vendor-grid th, .vendor-grid td { padding: 0.875rem 1rem; text-align: left; border-bottom: 1px solid #f1f5f9; font-size: 0.875rem; }
    .vendor-grid th { background: #f8fafc; font-weight: 600; color: #475569; }
    .clickable-row { cursor: pointer; transition: background 0.15s; }
    .clickable-row:hover { background: #f8fafc; }
    .clickable-row.selected { background: #ecfdf5; }
    .vendor-title { display: block; font-weight: 600; color: #0f172a; }
    .vendor-mail { font-size: 0.75rem; color: #64748b; display: block; }
    .vendor-grid code { background: #f1f5f9; padding: 0.125rem 0.375rem; border-radius: 0.25rem; color: #334155; font-family: monospace; }
    .status-badge { padding: 0.25rem 0.625rem; font-size: 0.75rem; font-weight: 600; border-radius: 1rem; display: inline-block; }
    .status-badge.verified { background: #d1fae5; color: #065f46; }
    .status-badge.pending-assessment { background: #fef3c7; color: #92400e; }
    .status-badge.non-compliant { background: #fee2e2; color: #991b1b; }

    /* DRILL DOWN ASIDE PANEL STYLES */
    .drill-down-panel { width: 400px; background: white; border: 1px solid #e2e8f0; border-radius: 0.5rem; padding: 1.5rem; height: calc(100vh - 150px); position: sticky; top: 2rem; display: flex; flex-direction: column; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.05); }
    .panel-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem; }
    .panel-header h3 { margin: 0; font-size: 1.1rem; color: #0f172a; }
    .close-btn { background: none; border: none; font-size: 1.5rem; color: #94a3b8; cursor: pointer; line-height: 1; }
    .close-btn:hover { color: #475569; }
    .vendor-meta-summary { text-align: left; }
    .vendor-meta-summary h4 { margin: 0 0 0.5rem 0; font-size: 1.3rem; color: #111827; }
    .vendor-meta-summary p { margin: 0 0 0.25rem 0; font-size: 0.85rem; color: #475569; }
    .panel-divider { border: 0; border-top: 1px solid #e2e8f0; margin: 1.25rem 0; }
    .drill-down-panel h4 { text-align: left; margin: 0 0 1rem 0; font-size: 0.9rem; text-transform: uppercase; color: #475569; letter-spacing: 0.05em; }
    .panel-info { color: #64748b; font-size: 0.875rem; text-align: center; padding: 2rem 0; margin: 0; }
    .panel-info.empty { background: #f8fafc; border: 1px dashed #cbd5e1; border-radius: 0.375rem; padding: 1.5rem; line-height: 1.5; }
    
    /* Nested Mini-Product Cards */
    .product-mini-list { display: flex; flex-direction: column; gap: 0.75rem; overflow-y: auto; flex: 1; }
    .product-mini-card { display: flex; justify-content: space-between; align-items: center; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 0.375rem; padding: 0.75rem 1rem; text-align: left; }
    .p-info { display: flex; flex-direction: column; }
    .p-info strong { font-size: 0.9rem; color: #0f172a; }
    .p-sku { font-size: 0.75rem; color: #64748b; font-family: monospace; }
    .p-carbon { font-size: 0.8rem; font-weight: 700; color: #2563eb; background: #eff6ff; padding: 0.25rem 0.5rem; border-radius: 0.25rem; }
    
    /* Placeholder state */
    .panel-placeholder { display: flex; flex-direction: column; align-items: center; justify-content: center; flex: 1; color: #94a3b8; text-align: center; padding: 2rem; }
    .placeholder-icon { width: 3.5rem; height: 3.5rem; margin-bottom: 1rem; color: #cbd5e1; }
    .panel-placeholder p { font-size: 0.875rem; line-height: 1.5; margin: 0; }
    .feedback-msg { text-align: center; color: #64748b; padding: 2rem 0; }
</style>