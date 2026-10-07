<script>
    import { onMount } from 'svelte';

    import FactoryTable from '$lib/components/factories/FactoryTable.svelte';
    import FactoryDrawer from '$lib/components/factories/FactoryDrawer.svelte';
    import FactoryModal from '$lib/components/factories/FactoryModal.svelte';
    import AddEnergyBillModal from '$lib/components/factories/AddEnergyBillModal.svelte';

    import { api } from '$lib/api';

    let factories = $state([]);
    let total = $state(0);
    let page = $state(1);
    let perPage = $state(20);
    let pages = $state(1);

    let selectedFactory = $state(null);
    let overview = $state(null);
    let selectedYear = $state(2025);

    let search = $state('');
    let country = $state('');
    let status = $state('');

    let loading = $state(false);
    let overviewLoading = $state(false);
    let error = $state('');

    let showFactoryModal = $state(false);
    let editingFactory = $state(null);
    let savingFactory = $state(false);
    let factoryModalError = $state('');

    let showBillModal = $state(false);
    let savingBill = $state(false);
    let billError = $state('');

    let searchTimer;

    const years = [2025, 2026, 2027];

    onMount(() => {
        loadFactories();
    });

    function getErrorMessage(err, fallback) {
        if (typeof err === 'string' && err.trim()) {
            return err;
        }

        if (err?.message) {
            return err.message;
        }

        if (err?.error) {
            return err.error;
        }

        if (err?.detail) {
            return err.detail;
        }

        return fallback;
    }

    // ---------------------------------------------------------
    // Factory list
    // ---------------------------------------------------------

    async function loadFactories() {
        loading = true;
        error = '';

        try {
            const result = await api.getFactories({
                page,
                per_page: perPage,
                search,
                country,
                status,
                year: selectedYear
            });

            factories = result?.items ?? [];

            const pagination = result?.pagination ?? {};

            page = Number(pagination.page ?? page);
            perPage = Number(pagination.per_page ?? perPage);
            total = Number(pagination.total ?? factories.length);
            pages = Number(
                pagination.pages ??
                Math.max(1, Math.ceil(total / Math.max(perPage, 1)))
            );
        } catch (err) {
            console.error(err);

            factories = [];
            total = 0;
            pages = 1;

            error = getErrorMessage(
                err,
                'Unable to load factories.'
            );
        } finally {
            loading = false;
        }
    }

    // ---------------------------------------------------------
    // Search
    // ---------------------------------------------------------

    function debouncedSearch() {
        clearTimeout(searchTimer);

        page = 1;

        searchTimer = setTimeout(() => {
            loadFactories();
        }, 280);
    }

    // ---------------------------------------------------------
    // Factory details
    // ---------------------------------------------------------

    async function openFactory(factory) {
        selectedFactory = factory;

        await loadOverview(
            factory.id,
            selectedYear
        );
    }

    async function loadOverview(
        factoryId,
        year = selectedYear
    ) {
        overviewLoading = true;
        error = '';

        try {
            overview = await api.getFactoryOverview(
                factoryId,
                year
            );
        } catch (err) {
            console.error(err);

            overview = null;

            error = getErrorMessage(
                err,
                'Unable to load factory details.'
            );
        } finally {
            overviewLoading = false;
        }
    }

    // ---------------------------------------------------------
    // Year
    // ---------------------------------------------------------

    async function changeYear(year) {
        selectedYear = Number(year);
        page = 1;

        await loadFactories();

        if (selectedFactory) {
            await loadOverview(
                selectedFactory.id,
                selectedYear
            );
        }
    }

    // ---------------------------------------------------------
    // Drawer
    // ---------------------------------------------------------

    function closeDrawer() {
        selectedFactory = null;
        overview = null;
        showBillModal = false;
        billError = '';
    }

    // ---------------------------------------------------------
    // Factory create / edit
    // ---------------------------------------------------------

    function openCreateFactory() {
        editingFactory = null;
        factoryModalError = '';
        showFactoryModal = true;
    }

    function openEditFactory() {
        if (!selectedFactory) return;

        editingFactory = selectedFactory;
        factoryModalError = '';
        showFactoryModal = true;
    }

    async function saveFactory(payload) {
        savingFactory = true;
        factoryModalError = '';

        try {
            let savedFactory;

            if (editingFactory?.id) {
                savedFactory = await api.updateFactory(
                    editingFactory.id,
                    payload
                );
            } else {
                savedFactory = await api.createFactory(
                    payload
                );
            }

            showFactoryModal = false;

            await loadFactories();

            if (
                editingFactory?.id &&
                selectedFactory?.id === editingFactory.id
            ) {
                const updatedFactory =
                    savedFactory?.factory ??
                    savedFactory?.data ??
                    savedFactory;

                if (
                    updatedFactory &&
                    typeof updatedFactory === 'object' &&
                    updatedFactory.id
                ) {
                    selectedFactory = updatedFactory;
                } else {
                    const refreshedFactory =
                        factories.find(
                            (item) =>
                                Number(item.id) ===
                                Number(editingFactory.id)
                        );

                    if (refreshedFactory) {
                        selectedFactory = refreshedFactory;
                    }
                }

                await loadOverview(
                    editingFactory.id,
                    selectedYear
                );
            }
        } catch (err) {
            console.error(err);

            factoryModalError = getErrorMessage(
                err,
                'Unable to save factory.'
            );
        } finally {
            savingFactory = false;
        }
    }

    // ---------------------------------------------------------
    // Archive factory
    // ---------------------------------------------------------

    async function archiveSelected() {
        if (!selectedFactory) return;

        const confirmed = window.confirm(
            `Archive "${selectedFactory.name}"?`
        );

        if (!confirmed) return;

        try {
            await api.archiveFactory(
                selectedFactory.id
            );

            closeDrawer();

            await loadFactories();
        } catch (err) {
            console.error(err);

            error = getErrorMessage(
                err,
                'Unable to archive factory.'
            );
        }
    }

    // ---------------------------------------------------------
    // Factory processes
    // ---------------------------------------------------------

    async function getFactoryProcesses(factoryId) {
        return await api.getFactoryProcesses(
            factoryId
        );
    }

    async function addFactoryProcess(
        factoryId,
        payload
    ) {
        return await api.addFactoryProcess(
            factoryId,
            payload
        );
    }

    async function updateFactoryProcess(
        factoryId,
        factoryProcessId,
        payload
    ) {
        return await api.updateFactoryProcess(
            factoryId,
            factoryProcessId,
            payload
        );
    }

    async function removeFactoryProcess(
        factoryId,
        factoryProcessId
    ) {
        return await api.removeFactoryProcess(
            factoryId,
            factoryProcessId
        );
    }

    // ---------------------------------------------------------
    // Energy profiles
    // ---------------------------------------------------------

    async function getFactoryEnergyProfiles(
        factoryId,
        year = selectedYear
    ) {
        return await api.getFactoryEnergyProfiles(
            factoryId,
            year
        );
    }

    async function createFactoryEnergyProfile(
        factoryId,
        payload
    ) {
        return await api.createFactoryEnergyProfile(
            factoryId,
            payload
        );
    }

    async function getFactoryEnergyProfile(
        factoryId,
        profileId
    ) {
        return await api.getFactoryEnergyProfile(
            factoryId,
            profileId
        );
    }

    async function updateFactoryEnergyProfile(
        factoryId,
        profileId,
        payload
    ) {
        return await api.updateFactoryEnergyProfile(
            factoryId,
            profileId,
            payload
        );
    }

    // ---------------------------------------------------------
    // Energy sources
    // ---------------------------------------------------------

    async function getFactoryEnergySources(
        factoryId,
        profileId
    ) {
        return await api.getFactoryEnergySources(
            factoryId,
            profileId
        );
    }

    async function addFactoryEnergySource(
        factoryId,
        profileId,
        payload
    ) {
        return await api.addFactoryEnergySource(
            factoryId,
            profileId,
            payload
        );
    }

    async function updateFactoryEnergySource(
        factoryId,
        profileId,
        sourceId,
        payload
    ) {
        return await api.updateFactoryEnergySource(
            factoryId,
            profileId,
            sourceId,
            payload
        );
    }

    async function removeFactoryEnergySource(
        factoryId,
        profileId,
        sourceId
    ) {
        return await api.removeFactoryEnergySource(
            factoryId,
            profileId,
            sourceId
        );
    }

    // ---------------------------------------------------------
    // Energy bills
    // ---------------------------------------------------------

    function openAddBill() {
        billError = '';
        showBillModal = true;
    }

    async function saveBill(payload) {
        if (!selectedFactory) return;

        savingBill = true;
        billError = '';

        try {
            await api.createFactoryEnergyBill(
                selectedFactory.id,
                payload
            );

            showBillModal = false;

            await loadOverview(
                selectedFactory.id,
                selectedYear
            );
        } catch (err) {
            console.error(err);

            billError = getErrorMessage(
                err,
                'Unable to save the energy bill.'
            );
        } finally {
            savingBill = false;
        }
    }

    async function getFactoryEnergyBills(
        factoryId,
        params = {}
    ) {
        return await api.getFactoryEnergyBills(
            factoryId,
            params
        );
    }

    async function getFactoryEnergyBill(
        factoryId,
        billId
    ) {
        return await api.getFactoryEnergyBill(
            factoryId,
            billId
        );
    }

    async function updateFactoryEnergyBill(
        factoryId,
        billId,
        payload
    ) {
        return await api.updateFactoryEnergyBill(
            factoryId,
            billId,
            payload
        );
    }

    async function removeFactoryEnergyBill(
        factoryId,
        billId
    ) {
        return await api.removeFactoryEnergyBill(
            factoryId,
            billId
        );
    }

    async function verifyBill(bill) {
        if (!selectedFactory) return;

        try {
            await api.verifyFactoryEnergyBill(
                selectedFactory.id,
                bill.id
            );

            await loadOverview(
                selectedFactory.id,
                selectedYear
            );
        } catch (err) {
            console.error(err);

            error = getErrorMessage(
                err,
                'Unable to verify the bill.'
            );
        }
    }

    async function rejectBill(bill) {
        if (!selectedFactory) return;

        try {
            await api.rejectFactoryEnergyBill(
                selectedFactory.id,
                bill.id
            );

            await loadOverview(
                selectedFactory.id,
                selectedYear
            );
        } catch (err) {
            console.error(err);

            error = getErrorMessage(
                err,
                'Unable to reject the bill.'
            );
        }
    }

    // ---------------------------------------------------------
    // Factory summaries
    // ---------------------------------------------------------

    async function getFactorySummaries(
        factoryId,
        year = selectedYear
    ) {
        return await api.getFactorySummaries(
            factoryId,
            year
        );
    }

    async function getFactorySummary(
        factoryId,
        year = selectedYear
    ) {
        return await api.getFactorySummary(
            factoryId,
            year
        );
    }

    // ---------------------------------------------------------
    // Calculation releases
    // ---------------------------------------------------------

    async function getCalculationReleases(
        releaseStatus = null
    ) {
        return await api.getCalculationReleases(
            releaseStatus
        );
    }

    async function createCalculationRelease(
        payload
    ) {
        return await api.createCalculationRelease(
            payload
        );
    }

    async function getCalculationRelease(
        releaseId
    ) {
        return await api.getCalculationRelease(
            releaseId
        );
    }

    async function updateCalculationRelease(
        releaseId,
        payload
    ) {
        return await api.updateCalculationRelease(
            releaseId,
            payload
        );
    }

    async function activateCalculationRelease(
        releaseId,
        payload = {}
    ) {
        return await api.activateCalculationRelease(
            releaseId,
            payload
        );
    }

    async function closeCalculationRelease(
        releaseId,
        payload = {}
    ) {
        return await api.closeCalculationRelease(
            releaseId,
            payload
        );
    }
</script>

<svelte:head>
    <title>Factories</title>

    <meta
        name="description"
        content="Manage manufacturing facilities, energy profiles and utility evidence."
    />
</svelte:head>

<div class="page">

    <!-- Page Header -->
    <div class="page-header">
        <div>
            <div class="eyebrow">
                Data management
            </div>

            <h1>Factories</h1>

            <p>
                Explore and manage the factories you collaborate with
            </p>
        </div>

        <div class="header-actions">
            <button
                class="secondary-button"
                onclick={loadFactories}
                disabled={loading}
            >
                ↻ Refresh
            </button>

            <button
                class="primary-button"
                onclick={openCreateFactory}
            >
                + Add factory
            </button>
        </div>
    </div>

    <!-- Error -->
    {#if error}
        <div class="alert">
            <span>{error}</span>

            <button
                onclick={() => (error = '')}
                aria-label="Dismiss error"
            >
                ×
            </button>
        </div>
    {/if}

    <!-- Notice -->
    <!-- <div class="notice">
        <div class="notice-icon">
            i
        </div>

        <div>
            <strong>
                Factory Energy Updates
            </strong>

            <div>
                Changes to factory energy bills will affect product
                calculations starting from the next release.
            </div>
        </div>
    </div> -->

    <!-- Toolbar -->
    <div class="toolbar">

        <!-- Search -->
        <div class="search">
            <span class="search-icon">
                ⌕
            </span>

            <input
                value={search}
                oninput={(event) => {
                    search = event.currentTarget.value;
                    debouncedSearch();
                }}
                placeholder="Search"
                aria-label="Search factories"
            />
        </div>

        <!-- Country Filter -->
        <div class="filter-button">
            <span>
                ☷
            </span>

            <select
                aria-label="Country"
                value={country}
                onchange={(event) => {
                    country =
                        event.currentTarget.value;

                    page = 1;

                    loadFactories();
                }}
            >
                <option value="">
                    Filter
                </option>

                {#each [
                    ...new Set(
                        factories
                            .map((item) => item.country)
                            .filter(Boolean)
                    )
                ] as item}
                    <option value={item}>
                        {item}
                    </option>
                {/each}
            </select>
        </div>

        <!-- Year -->
        <div class="year-select">
            <span>
                ▣
            </span>

            <select
                aria-label="Year"
                value={selectedYear}
                onchange={(event) =>
                    changeYear(
                        Number(
                            event.currentTarget.value
                        )
                    )
                }
            >
                {#each years as year}
                    <option value={year}>
                        {year}
                    </option>
                {/each}
            </select>
        </div>

        <div class="toolbar-spacer"></div>

        <!-- Result count -->
        <div class="result-count">
            {total.toLocaleString()} factories
        </div>
    </div>

    <!-- Factory Table -->
    <FactoryTable
        items={factories}
        selectedId={selectedFactory?.id}
        loading={loading}
        onSelect={openFactory}
    />

    <!-- Pagination -->
    <div class="table-footer">

        <div>
            Showing

            {factories.length
                ? ((page - 1) * perPage) + 1
                : 0}

            to

            {Math.min(
                page * perPage,
                total
            )}

            of {total.toLocaleString()}
        </div>

        <div class="pagination">

            <button
                onclick={() => {
                    if (page > 1) {
                        page -= 1;
                        loadFactories();
                    }
                }}
                disabled={
                    page <= 1 ||
                    loading
                }
                aria-label="Previous page"
            >
                ‹
            </button>

            <span>
                Page {page} of {pages}
            </span>

            <button
                onclick={() => {
                    if (page < pages) {
                        page += 1;
                        loadFactories();
                    }
                }}
                disabled={
                    page >= pages ||
                    loading
                }
                aria-label="Next page"
            >
                ›
            </button>

        </div>
    </div>

</div>

<!-- Factory Drawer -->
{#if selectedFactory}
    <FactoryDrawer
        factory={selectedFactory}
        year={selectedYear}
        overview={overview}
        loading={overviewLoading}
        onClose={closeDrawer}
        onYearChange={changeYear}
        onAddBill={openAddBill}
        onVerifyBill={verifyBill}
        onRejectBill={rejectBill}
    />
{/if}

<!-- Factory Modal -->
<FactoryModal
    open={showFactoryModal}
    initial={editingFactory}
    saving={savingFactory}
    error={factoryModalError}
    onClose={() => {
        if (!savingFactory) {
            showFactoryModal = false;
        }
    }}
    onSave={saveFactory}
/>

<!-- Energy Bill Modal -->
<AddEnergyBillModal
    open={showBillModal}
    year={selectedYear}
    profileId={
        overview?.energy_profile?.id ||
        null
    }
    saving={savingBill}
    error={billError}
    onClose={() => {
        if (!savingBill) {
            showBillModal = false;
        }
    }}
    onSave={saveBill}
/>

<style>
    :global(html) {
        background: #f8f9fa;
    }

    :global(body) {
        margin: 0;
        background: #f8f9fa;
        color: #25292e;
        font-family:
            Inter,
            ui-sans-serif,
            system-ui,
            -apple-system,
            BlinkMacSystemFont,
            "Segoe UI",
            sans-serif;
    }

    .page {
        min-height: 100vh;
        padding: 28px 30px 32px;
        box-sizing: border-box;
    }

    .page-header {
        display: flex;
        align-items: flex-end;
        justify-content: space-between;
        gap: 18px;
        margin-bottom: 20px;
    }

    .eyebrow {
        color: #8a8f97;
        font-size: 10px;
        text-transform: uppercase;
        letter-spacing: .07em;
        margin-bottom: 5px;
    }

    h1 {
        margin: 0;
        font-size: 28px;
        line-height: 1.1;
        font-weight: 650;
        color: #23272c;
    }

    .page-header p {
        margin: 6px 0 0;
        font-size: 13px;
        color: #80858d;
    }

    .header-actions {
        display: flex;
        align-items: center;
        gap: 8px;
    }

    .primary-button,
    .secondary-button {
        height: 36px;
        border-radius: 7px;
        padding: 0 12px;
        font-size: 12px;
        cursor: pointer;
    }

    .primary-button {
        border: 1px solid #2f3338;
        color: #fff;
        background: #2f3338;
    }

    .secondary-button {
        border: 1px solid #dfe2e6;
        background: #fff;
        color: #50555d;
    }

    button:disabled {
        opacity: .55;
        cursor: not-allowed;
    }

    .alert {
        display: flex;
        justify-content: space-between;
        gap: 12px;
        align-items: center;
        margin-bottom: 14px;
        padding: 10px 12px;
        border: 1px solid #f0c9c9;
        border-radius: 8px;
        background: #fff6f6;
        color: #963737;
        font-size: 12px;
    }

    .alert button {
        border: 0;
        background: transparent;
        color: inherit;
        cursor: pointer;
        font-size: 16px;
    }

    .notice {
        display: flex;
        gap: 10px;
        align-items: flex-start;
        padding: 12px 14px;
        margin-bottom: 16px;
        border: 1px solid #dbe7f6;
        border-radius: 8px;
        background: #eef5ff;
        color: #43566d;
        font-size: 11px;
        line-height: 1.45;
    }

    .notice strong {
        display: block;
        margin-bottom: 2px;
        color: #35557c;
        font-weight: 600;
    }

    .notice-icon {
        width: 18px;
        height: 18px;
        border: 1px solid #7f9ec1;
        border-radius: 50%;
        display: inline-flex;
        justify-content: center;
        align-items: center;
        flex: 0 0 auto;
        font-size: 10px;
        color: #5f7fa4;
    }

    .toolbar {
        display: flex;
        align-items: center;
        gap: 8px;
        margin-bottom: 12px;
    }

    .search {
        width: min(320px, 38vw);
        height: 35px;
        display: flex;
        align-items: center;
        gap: 7px;
        padding: 0 10px;
        box-sizing: border-box;
        border: 1px solid #e0e2e6;
        border-radius: 7px;
        background: #fff;
    }

    .search-icon {
        color: #90959d;
        font-size: 16px;
    }

    .search input {
        width: 100%;
        border: 0;
        outline: 0;
        font-size: 12px;
        color: #363a40;
        background: transparent;
    }

    .search input::placeholder {
        color: #a0a5ac;
    }

    .filter-button,
    .year-select {
        height: 35px;
        display: flex;
        align-items: center;
        gap: 5px;
        padding: 0 8px;
        border: 1px solid #e0e2e6;
        border-radius: 7px;
        background: #fff;
        color: #737880;
        font-size: 11px;
    }

    .filter-button select,
    .year-select select {
        border: 0;
        background: transparent;
        outline: 0;
        color: #555a61;
        font-size: 11px;
        cursor: pointer;
    }

    .toolbar-spacer {
        flex: 1;
    }

    .result-count {
        color: #8b9098;
        font-size: 11px;
    }

    .table-footer {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding-top: 12px;
        color: #8a8f97;
        font-size: 11px;
    }

    .pagination {
        display: flex;
        align-items: center;
        gap: 8px;
    }

    .pagination button {
        width: 28px;
        height: 28px;
        border: 1px solid #dfe2e6;
        border-radius: 6px;
        background: #fff;
        color: #676c74;
        cursor: pointer;
    }

    .pagination span {
        min-width: 70px;
        text-align: center;
        color: #747a82;
    }

    @media (max-width: 900px) {
        .page {
            padding: 20px 16px 24px;
        }

        .page-header {
            align-items: flex-start;
            flex-direction: column;
        }

        .toolbar {
            flex-wrap: wrap;
        }

        .search {
            width: 100%;
            max-width: none;
        }

        .toolbar-spacer {
            display: none;
        }
    }
</style>
