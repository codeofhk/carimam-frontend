<script>
    import { onMount } from 'svelte';
    import { page } from '$app/stores';
    import { api } from '$lib/api';
    import './dpp-detail.css';
    import PageHeader from '$lib/components/product/PageHeader.svelte';
    import ShareModal from '$lib/components/product/ShareModal.svelte';
    import FrameworkSelector from '$lib/components/product/FrameworkSelector.svelte';
    import ProductIdentity from '$lib/components/product/ProductIdentity.svelte';
    import ViewTabs from '$lib/components/product/ViewTabs.svelte';
    import ImpactBreakdown from '$lib/components/product/ImpactBreakdown.svelte';
    import PefIndicatorBreakdown from '$lib/components/product/PefIndicatorBreakdown.svelte';
    import PefPresentation from '$lib/components/product/PefPresentation.svelte';
    const ACTIVITY_TYPES = {
        1: 'Material',
        2: 'Process',
        3: 'Assembly',
        4: 'Packaging',
        5: 'Distribution',
        6: 'Use',
        7: 'End-of-Life'
    };

    // Keep the same visual language already used by the page.
    // These are only fallback colors because the backend response
    // does not currently return presentation colors.
    const PHASE_COLORS = {
        1: [65, 93, 135],     // Material — matte blue
        2: [72, 119, 82],     // Process — matte green
        3: [111, 82, 145],    // Assembly — matte violet
        4: [190, 126, 45],    // Packaging — matte orange
        5: [174, 72, 72],     // Distribution — matte red
        6: [55, 126, 137],    // Use — matte teal
        7: [105, 116, 130]    // End-of-Life — matte slate
    };

    // PEF 3.1 / PEFCR indicator catalogue used by the indicator breakdown UI.
    // For each pipeline item's `impact[indicatorKey]`, the backend now sends:
    //   [0] = normalized μPt score
    //   [1] = raw characterized value in the indicator's native unit
    const PEF_WEIGHTS = {
        1: 0.2106,
        2: 0.0631,
        3: 0.0213,
        4: 0.0184,
        5: 0.0896,
        6: 0.0501,
        7: 0.0478,
        8: 0.0620,
        9: 0.0371,
        10: 0.0280,
        11: 0.0296,
        12: 0.0192,
        13: 0.0794,
        14: 0.0851,
        15: 0.0755,
        16: 0.0832
    };

    const PEF_INDICATORS = [
        { id: 1, key: 'climate_change', label: 'Climate change', impactUnit: 'kgCO₂e', color: '#7779a3' },
        { id: 5, key: 'particulate_matter', label: 'Particulate matter', impactUnit: 'dis.inc.', color: '#a5587b' },
        { id: 16, key: 'resource_use_fossils', label: 'Fossil resource use', impactUnit: 'MJ', color: '#906e74' },
        { id: 15, key: 'resource_use_minerals_metals', label: 'Mineral and metal resource use', impactUnit: 'kgSbe', color: '#78a1b7' },
        { id: 8, key: 'acidification', label: 'Acidification', impactUnit: 'molH⁺e', color: '#b29ace' },
        { id: 14, key: 'water_use', label: 'Water use', impactUnit: 'm3Weq', color: '#6b4d61' },
        { id: 7, key: 'photochemical_ozone_formation', label: 'Photochemical ozone formation', impactUnit: 'kgNMVOCe', color: '#738b8a' },
        { id: 9, key: 'terrestrial_eutrophication', label: 'Terrestrial eutrophication', impactUnit: 'molNe', color: '#4d4d82' },
        { id: 12, key: 'ecotoxicity_freshwater', label: 'Eco-toxicity: freshwater', impactUnit: 'CTUe', color: '#718f87' },
        { id: 3, key: 'human_toxicity_cancer', label: 'Human toxicity - carcinogenic', impactUnit: 'CTUhtc', color: '#c95d64' },
        { id: 11, key: 'marine_eutrophication', label: 'Marine eutrophication', impactUnit: 'kgNe', color: '#aa8d90' },
        { id: 10, key: 'freshwater_eutrophication', label: 'Freshwater eutrophication', impactUnit: 'kgPe', color: '#d1aa66' },
        { id: 4, key: 'human_toxicity_non_cancer', label: 'Human toxicity - non-carcinogenic', impactUnit: 'CTUhtn', color: '#b9927c' },
        { id: 6, key: 'ionising_radiation', label: 'Ionizing radiation', impactUnit: 'kBqU235e', color: '#c27443' },
        { id: 13, key: 'land_use', label: 'Land use', impactUnit: 'Pts', color: '#767b5c' },
        { id: 2, key: 'ozone_depletion', label: 'Ozone depletion', impactUnit: 'kgCFC11e', color: '#8b917c' }
    ];

    let product = $state({
        name: "Loading...",
        category: "...",
        brand: "...",
        sku: null,
        variantId: null,
        skusMeasured: 0,
        massGrams: 0,
        totalImpact: 0,
        impactUnit: "kg CO₂eq",
        lifecycleBreakdown: [],
        pefIndicatorBreakdown: [],
        components: []
    });

    let filters = $state({
        factories: [],
        periods: [],
        skus: []
    });

    let isHydrated = $state(false);
    let loadError = $state('');
    let activeTab = $state('impact');

    let showShareModal = $state(false);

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

    let selectedFramework = $state(
        $page.url.searchParams.get('framework') || 'CO₂eq (PEFCR)'
    );

    let selectedSku = $state(null);
    let selectedPeriod = $state('all');
    let selectedFactory = $state('all');

    let showPefDetails = $state(false);

    let isPefFramework = $derived(
        selectedFramework === 'PEF (PEFCR)'
    );

    function asNumber(value, fallback = 0) {
        const number = Number(value);
        return Number.isFinite(number) ? number : fallback;
    }

    function formatNumber(value, maximumFractionDigits = 3) {
        const number = asNumber(value);

        return new Intl.NumberFormat(undefined, {
            maximumFractionDigits
        }).format(number);
    }

    function formatIndicatorImpact(value) {
        const number = asNumber(value);

        if (number === 0) return '0';

        const absolute = Math.abs(number);

        if (absolute > 0 && absolute < 0.001) {
            return number.toExponential(2).replace('e+', 'e');
        }

        return formatNumber(number, 3);
    }

    function getImpactTotal(impact) {
        if (typeof impact === 'number') {
            return asNumber(impact);
        }

        if (impact && typeof impact === 'object') {
            return asNumber(
                impact.Total ??
                impact.total ??
                impact.value ??
                impact.score
            );
        }

        return asNumber(impact);
    }

    function getPhaseColor(activityType) {
        return PHASE_COLORS[activityType] || [241, 245, 249];
    }

    function getActivityLabel(item) {
        return (
            item.activityTypeName ||
            ACTIVITY_TYPES[item.activityType] ||
            'Unknown'
        );
    }

    function groupPipelineItems(pipelineItems = []) {
        const grouped = new Map();

        const sortedItems = [...pipelineItems].sort(
            (a, b) => asNumber(a.sequence) - asNumber(b.sequence)
        );

        for (const item of sortedItems) {
            const typeId = asNumber(item.activityType, 0);

            if (!grouped.has(typeId)) {
                grouped.set(typeId, {
                    type: getActivityLabel(item),
                    activityType: typeId,
                    color: getPhaseColor(typeId),
                    items: []
                });
            }

            grouped.get(typeId).items.push({
                id: item.id,
                activityId: item.activityId,
                activityType: item.activityType,
                activityTypeName: item.activityTypeName,
                label: item.activityName,
                origin: item.origin || '—',
                quantity: item.quantity,
                uom: item.uom,
                impact: item.impact,
                impactTotal: getImpactTotal(item.impact),
                impactUnit: item.impactUnit
            });
        }

        return Array.from(grouped.values());
    }

    function normalizeComponent(component) {
        return {
            ...component,

            // Backend field
            partName: component.partName,

            // Keep backend naming but normalize numeric usage
            weightPercentage: asNumber(component.weightPercentage),
            partMassGrams: asNumber(component.partMassGrams),
            lossRatio: asNumber(component.lossRatio),

            // Frontend-compatible nested representation
            steps: groupPipelineItems(component.pipelineItems),

            // In the PEF payload each row's `impact` is an object and
            // `impact.Total` is the row-level μPt contribution.
            totalPartImpact: (component.pipelineItems || []).reduce(
                (total, item) => total + getImpactTotal(item.impact),
                0
            )
        };
    }

    function normalizeResponse(data) {
        const variant = data?.activeVariant || {};
        const backendFilters = data?.filters || {};

        filters = {
            factories: Array.isArray(backendFilters.factories)
                ? backendFilters.factories
                : [],
            periods: Array.isArray(backendFilters.periods)
                ? backendFilters.periods
                : [],
            skus: Array.isArray(backendFilters.skus)
                ? backendFilters.skus
                : []
        };

        product = {
            name: data?.meta?.name || 'Unknown product',
            category: data?.meta?.category || '—',
            brand: data?.meta?.brand || '—',

            sku: variant.sku || null,
            variantId: variant.id || null,

            skusMeasured: filters.skus.length || (variant.sku ? 1 : 0),

            massGrams: asNumber(variant.massGrams),
            totalImpact: asNumber(variant.totalImpact),

            impactUnit: selectedFramework === 'PEF (PEFCR)'
                ? 'μPt'
                : (variant.impactUnit || 'kg CO₂eq'),

            lifecycleBreakdown: Array.isArray(variant.lifecycleBreakdown)
                ? variant.lifecycleBreakdown
                : [],

            pefIndicatorBreakdown: Array.isArray(variant.pefIndicatorBreakdown)
                ? variant.pefIndicatorBreakdown
                : (
                    Array.isArray(data?.pefIndicatorBreakdown)
                        ? data.pefIndicatorBreakdown
                        : []
                ),

            components: Array.isArray(variant.components)
                ? variant.components.map(normalizeComponent)
                : []
        };

        // Ensure the currently active variant appears in the selectors.
        if (variant.sku && !filters.skus.includes(variant.sku)) {
            filters.skus = [variant.sku, ...filters.skus];
        }

        if (variant.period && !filters.periods.includes(variant.period)) {
            filters.periods = [variant.period, ...filters.periods];
        }

        if (variant.factory && !filters.factories.includes(variant.factory)) {
            filters.factories = [variant.factory, ...filters.factories];
        }


        // On the first page load, show the currently displayed SKU.
        if (selectedSku === null && variant.sku) {
            selectedSku = variant.sku;
        }


        // Keep the existing period/factory behavior.
        if (
            selectedPeriod === 'all' &&
            filters.periods.length === 1
        ) {
            selectedPeriod = filters.periods[0];
        }

        if (
            selectedFactory === 'all' &&
            filters.factories.length === 1
        ) {
            selectedFactory = filters.factories[0];
        }
    }

    async function handleFrameworkChange() {
        activeTab = 'impact';
        showPefDetails = false;
        await loadPassportData();
    }

    async function loadPassportData() {
        const productId = $page.params.id;

        try {
            isHydrated = false;
            loadError = '';

            /*
             * Current api.getProductsDetails() call is preserved so the
             * existing API contract is not broken.
             *
             * The selected SKU / period / factory are handled by the
             * backend variant selection once the API supports those
             * query parameters.
             */
            const data = await api.getProductsDetails(
                productId,
                selectedFramework,
                selectedSku,
            );

            normalizeResponse(data);

            isHydrated = true;
        } catch (error) {
            console.error(
                'Failed to fetch full item pipeline breakdown matrices',
                error
            );

            loadError = 'Unable to load product passport data.';
            isHydrated = true;
        }
    }

    async function openShareModal() {
        showShareModal = true;
        await loadShareStatus();
    }

    function closeShareModal() {
        if (shareUpdating) return;
        showShareModal = false;
    }

    async function togglePublicVisibility() {
        const productId = $page.params.id;

        try {
            shareUpdating = true;
            shareError = '';

            if (shareData.isPublished) {

                const response =
                    await api.unpublishDPP(productId);  //TODO change the api request

                shareData = {
                    ...shareData,
                    isPublished: false,
                    publicUrl: null
                };

            } else {

                const response =
                    await api.publishDPP(productId);

                shareData = {
                    ...shareData,
                    isPublished: true,
                    publicUrl: response.publicUrl,
                    token: response.token,
                    publishedAt: response.publishedAt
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

    async function loadShareStatus() {
        const productId = $page.params.id;

        try {
            shareLoading = true;
            shareError = '';

            const response = await api.getShareStatus(productId);

            shareData = {
                isPublished: response.isPublished ?? false,
                publicUrl: response.publicUrl ?? null,
                token: response.token ?? null,
                publishedAt: response.publishedAt ?? null
            };

        } catch (error) {
            console.error('Failed to load DPP share status', error);
            shareError = 'Unable to load sharing information.';
        } finally {
            shareLoading = false;
        }
    }       

   async function copyPublicUrl() {
        if (!shareData.publicUrl) return;

        try {
            await navigator.clipboard.writeText(
                shareData.publicUrl
            );

            copied = true;

            setTimeout(() => {
                copied = false;
            }, 2000);

        } catch (error) {
            console.error('Failed to copy URL', error);
        }
    } 

    /*
     * Build the ribbon from the actual component weights.
     *
     * Example from the current response:
     * Main Body Fabric = 88%
     * Trims & Findings = 12%
     */
    let impactSegments = $derived(
        (product.lifecycleBreakdown || [])
            .filter(segment => asNumber(segment.percentage) > 0)
            .map(segment => ({
                label: segment.name,
                activityType: segment.activityType,
                impact: asNumber(segment.impact),
                percentage: asNumber(segment.percentage),
                color: getPhaseColor(segment.activityType)
            }))
    );

    let hasImpactSegments = $derived(
        impactSegments.some(segment => segment.percentage > 0)
    );

    // New backend contract for PEF indicators:
    // impact[indicatorKey] = [normalizedMicroPtScore, rawValue]
    // We aggregate both values across all pipeline items so the PEF
    // indicator table represents the full product lifecycle.
    function getPefIndicatorPair(impact, indicatorKey) {
        const value = impact?.[indicatorKey];

        if (Array.isArray(value)) {
            const score = Number(value[0]);
            const raw = Number(value[1]);

            return {
                score: Number.isFinite(score) ? score : null,
                raw: Number.isFinite(raw) ? raw : null
            };
        }

        return { score: null, raw: null };
    }

    let pefIndicatorRows = $derived(
        PEF_INDICATORS.map(indicator => {
            let weightedScore = 0;
            let raw = 0;

            let hasScore = false;
            let hasRaw = false;

            const weight = PEF_WEIGHTS[indicator.id] ?? 0;

            for (const component of product.components || []) {
                for (const item of component.pipelineItems || []) {

                    const pair = getPefIndicatorPair(
                        item?.impact,
                        indicator.key
                    );

                    if (pair.score !== null) {
                        // Backend sends normalized score.
                        // Convert it to weighted μPt here.
                        weightedScore += pair.score * weight;
                        hasScore = true;
                    }

                    if (pair.raw !== null) {
                        raw += pair.raw;
                        hasRaw = true;
                    }
                }
            }

            return {
                ...indicator,

                // This is now the actual weighted PEF contribution.
                score: hasScore ? weightedScore : null,

                // Raw characterized lifecycle impact.
                impact: hasRaw ? raw : null
            };
        })
    );

    let hasProvidedPefScores = $derived(
        pefIndicatorRows.some(row => row.score !== null)
    );

    let pefScoreTotal = $derived(
        hasProvidedPefScores
            ? pefIndicatorRows.reduce(
                (total, row) => total + (row.score ?? 0),
                0
            )
            : null
    );

    let displayImpactUnit = $derived(
        isPefFramework ? 'μPt' : product.impactUnit
    );

    onMount(async () => {
        await loadPassportData();
    });

    /* ================================================================
     * ADDITIVE PEF PRESENTATION DATA
     * ---------------------------------------------------------------
     * The existing CO₂eq implementation above remains intact. The PEF
     * presentation reads the backend payload already normalized into
     * `product` and does not use demo/dummy values.
     * ================================================================ */

    const PEF_LIFECYCLE_PRESENTATION = {
        1: { label: 'Raw materials', color: '#e0aa9d' },
        2: { label: 'Processing', color: '#719783' },
        3: { label: 'Assembling', color: '#81585d' },
        4: { label: 'Packaging', color: '#d1a95d' },
        5: { label: 'Distribution', color: '#8f98a8' },
        6: { label: 'Use', color: '#58618a' },
        7: { label: 'End of life', color: '#c96d68' }
    };

    function pefItemImpact(item) {
        return getImpactTotal(item?.impact);
    }

    function pefItemTypeLabel(activityType, activityTypeName) {
        const labels = {
            1: 'Material',
            2: 'Process',
            3: 'Assembly',
            4: 'Packaging',
            5: 'Distribution',
            6: 'Use',
            7: 'End of life'
        };

        return labels[asNumber(activityType, 0)] || activityTypeName || 'Activity';
    }

    function pefUomLabel(quantity, uom) {
        const value = asNumber(quantity, 0);
        const normalizedUom = String(uom || '').trim();

        if (!normalizedUom) return '';
        if (normalizedUom === 'cycle') return `${formatNumber(value, 2)} ${value === 1 ? 'cycle' : 'cycles'}`;
        if (normalizedUom === 'piece') return `${formatNumber(value, 2)} ${value === 1 ? 'piece' : 'pieces'}`;
        if (normalizedUom === 'kg') return `${formatNumber(value, 4)} kg`;
        if (normalizedUom === 'tonne_km') return `${formatNumber(value, 5)} tonne_km`;

        return `${formatNumber(value, 4)} ${normalizedUom}`;
    }

    function sumPefItems(items = []) {
        return items.reduce((total, item) => total + pefItemImpact(item), 0);
    }

    function toPefStep(item) {
        return {
            type: pefItemTypeLabel(item?.activityType, item?.activityTypeName),
            name: item?.activityName || 'Unknown activity',
            origin: item?.origin || '',
            value: `${pefUomLabel(item?.quantity, item?.uom)} · ${formatNumber(pefItemImpact(item), 4)} ${displayImpactUnit}`
        };
    }

    function toPefComponent(section, component, items) {
        return {
            section,
            title: component?.partName || 'Unnamed component',
            weight: asNumber(component?.weightPercentage),
            mass: asNumber(component?.partMassGrams),
            lossRatio: component?.lossRatio ?? null,
            impact: sumPefItems(items),
            steps: items.map(toPefStep)
        };
    }


    let PEF_DEMO = $derived.by(() => {
        const components = product.components || [];
        const allItems = components.flatMap(component => component.pipelineItems || []);

        const itemsByType = typeId =>
            allItems.filter(item => asNumber(item?.activityType, 0) === typeId);

        const lifecycleTotals = new Map();
        for (const item of allItems) {
            const typeId = asNumber(item?.activityType, 0);
            if (!typeId) continue;
            lifecycleTotals.set(
                typeId,
                (lifecycleTotals.get(typeId) || 0) + pefItemImpact(item)
            );
        }

        const totalScore = asNumber(product.totalImpact) || sumPefItems(allItems);

        const lifecycle = Array.from(lifecycleTotals.entries())
            .map(([activityType, impact]) => ({
                activityType,
                label: PEF_LIFECYCLE_PRESENTATION[activityType]?.label || pefItemTypeLabel(activityType),
                impact,
                percentage: totalScore > 0 ? (impact / totalScore) * 100 : 0,
                color: PEF_LIFECYCLE_PRESENTATION[activityType]?.color || '#94a3b8'
            }))
            .filter(segment => segment.impact > 0)
            .sort((a, b) => b.percentage - a.percentage);

        // Keep the requested card structure, but feed each row from the
        // real pipeline items. Use/EOL are split into their own cards even
        // when the backend stores those activities under a component.
        const materialProcessing = components
            .map(component => ({
                component,
                items: (component.pipelineItems || []).filter(item =>
                    [1, 2, 3].includes(asNumber(item?.activityType, 0))
                )
            }))
            .filter(entry => entry.items.length > 0)
            .map(entry => toPefComponent('Materials & processing', entry.component, entry.items));

        const packaging = components
            .map(component => ({
                component,
                items: (component.pipelineItems || []).filter(item =>
                    asNumber(item?.activityType, 0) === 4
                )
            }))
            .filter(entry => entry.items.length > 0)
            .map(entry => toPefComponent('Packaging', entry.component, entry.items));

        const distribution = components
            .map(component => ({
                component,
                items: (component.pipelineItems || []).filter(item =>
                    asNumber(item?.activityType, 0) === 5
                )
            }))
            .filter(entry => entry.items.length > 0)
            .map(entry => toPefComponent('Distribution', entry.component, entry.items));

        const useItems = itemsByType(6);
        const endOfLifeItems = itemsByType(7);

        const syntheticLifecycleCard = (section, title, items) => ({
            section,
            title,
            weight: 100,
            mass: asNumber(product.massGrams),
            lossRatio: null,
            impact: sumPefItems(items),
            steps: items.map(toPefStep)
        });

        const componentsForPresentation = [
            ...materialProcessing,
            ...packaging,
            ...(useItems.length > 0
                ? [syntheticLifecycleCard('Use', 'Consumer use', useItems)]
                : []),
            ...distribution,
            ...(endOfLifeItems.length > 0
                ? [syntheticLifecycleCard('End of life', 'Post-consumer treatment', endOfLifeItems)]
                : [])
        ];

        const useSummary = useItems[0] || null;
        const useLabel = useSummary
            ? pefUomLabel(useSummary.quantity, useSummary.uom)
            : '';

        const indicators = pefIndicatorRows.map(row => ({
            label: row.label,
            // Backend tuple: [normalized μPt score, raw value].
            // Both are now available to the PEF indicator breakdown.
            score: row.score,
            share: row.score !== null && pefScoreTotal > 0
                ? (row.score / pefScoreTotal) * 100
                : null,
            impact: row.impact === null ? '—' : formatIndicatorImpact(row.impact),
            unit: row.impactUnit,
            color: row.color
        }));

        return {
            totalScore,
            massGrams: asNumber(product.massGrams),
            useLabel,
            lifecycle,
            components: componentsForPresentation,
            indicators,
            hasWeightedIndicatorScores: indicators.some(indicator => indicator.score !== null)
        };
    });
</script>

<div class="dpp-detail-canvas">
    <PageHeader onShare={openShareModal} />

    {#if showShareModal}
        <ShareModal
            productId={$page.params.id}
            variantId={product?.variantId}
            onClose={closeShareModal}
        />
    {/if}

    <FrameworkSelector
        selectedFramework={selectedFramework}
        onChange={(event) => {
            selectedFramework = event.currentTarget.value;
            handleFrameworkChange();
        }}
    />

    <ProductIdentity
        product={product}
        isHydrated={isHydrated}
        filters={filters}
        selectedSku={selectedSku}
        selectedPeriod={selectedPeriod}
        selectedFactory={selectedFactory}
        onSkuChange={(event) => {
            selectedSku = event.currentTarget.value;
            loadPassportData();
        }}
        onPeriodChange={(event) => {
            selectedPeriod = event.currentTarget.value;
            loadPassportData();
        }}
        onFactoryChange={(event) => {
            selectedFactory = event.currentTarget.value;
            loadPassportData();
        }}
    />

    <ViewTabs activeTab={activeTab} onTabChange={(tab) => activeTab = tab} />

    {#if activeTab === 'impact'}
        <ImpactBreakdown
            isPefFramework={isPefFramework}
            showPefDetails={showPefDetails}
            product={product}
            isHydrated={isHydrated}
            impactSegments={impactSegments}
            formatNumber={formatNumber}
            displayImpactUnit={displayImpactUnit}
            onToggleDetails={() => showPefDetails = !showPefDetails}
        />
    {/if}

    <PefIndicatorBreakdown
        isPefFramework={isPefFramework}
        hasProvidedPefScores={hasProvidedPefScores}
        pefIndicatorRows={pefIndicatorRows}
        pefScoreTotal={pefScoreTotal}
        asNumber={asNumber}
        formatNumber={formatNumber}
        formatIndicatorImpact={formatIndicatorImpact}
    />

    <PefPresentation
        activeTab={activeTab}
        pefDemo={PEF_DEMO}
        formatNumber={formatNumber}
        displayImpactUnit={displayImpactUnit}
        onTabChange={(tab) => activeTab = tab}
    />
</div>
