<script>
    import AccordionSection from '../shared/AccordionSection.svelte';
    import ImpactIndicatorSelect from './ImpactIndicatorSelect.svelte';
    import ImpactBreakdown from './ImpactBreakdown.svelte';

    let { impact } = $props();
    let open = $state(true);

    const PEF_INDICATORS = [
        { key: 'climate_change', label: 'Climate change', impactUnit: 'kgCO₂e', color: '#7779a3' },
        { key: 'particulate_matter', label: 'Particulate matter', impactUnit: 'dis.inc.', color: '#a5587b' },
        { key: 'resource_use_fossils', label: 'Fossil resource use', impactUnit: 'MJ', color: '#906e74' },
        { key: 'resource_use_minerals_metals', label: 'Mineral and metal resource use', impactUnit: 'kgSbe', color: '#78a1b7' },
        { key: 'acidification', label: 'Acidification', impactUnit: 'molH⁺e', color: '#b29ace' },
        { key: 'water_use', label: 'Water use', impactUnit: 'm3Weq', color: '#6b4d61' },
        { key: 'photochemical_ozone_formation', label: 'Photochemical ozone formation', impactUnit: 'kgNMVOCe', color: '#738b8a' },
        { key: 'terrestrial_eutrophication', label: 'Terrestrial eutrophication', impactUnit: 'molNe', color: '#4d4d82' },
        { key: 'ecotoxicity_freshwater', label: 'Eco-toxicity: freshwater', impactUnit: 'CTUe', color: '#718f87' },
        { key: 'human_toxicity_cancer', label: 'Human toxicity - carcinogenic', impactUnit: 'CTUhtc', color: '#c95d64' },
        { key: 'marine_eutrophication', label: 'Marine eutrophication', impactUnit: 'kgNe', color: '#aa8d90' },
        { key: 'freshwater_eutrophication', label: 'Freshwater eutrophication', impactUnit: 'kgPe', color: '#d1aa66' },
        { key: 'human_toxicity_non_cancer', label: 'Human toxicity - non-carcinogenic', impactUnit: 'CTUhtn', color: '#b9927c' },
        { key: 'ionising_radiation', label: 'Ionizing radiation', impactUnit: 'kBqU235e', color: '#c27443' },
        { key: 'land_use', label: 'Land use', impactUnit: 'Pts', color: '#767b5c' },
        { key: 'ozone_depletion', label: 'Ozone depletion', impactUnit: 'kgCFC11e', color: '#8b917c' }
    ];

    const STAGE_COLORS = {
    Material: '#7779a3',
    Process: '#a5587b',
    Packaging: '#906e74',
    Distribution: '#78a1b7',
    UseActivity: '#b29ace',
    EndOfLife: '#6b4d61'
};

    /*
     * pipelineItemId from productJourney points to:
     *
     * activeVariant.components[].pipelineItems[].id
     *
     * Each pipeline item's indicator is:
     * [0] = μPt
     * [1] = native PEF unit
     */
    let pipelineItemsById = $derived.by(() => {
        const map = new Map();

        for (const component of impact?.product?.activeVariant?.components ?? []) {
            for (const pipelineItem of component.pipelineItems ?? []) {
                map.set(pipelineItem.id, pipelineItem);
            }
        }

        return map;
    });

    let indicators = $derived.by(() => {
        return PEF_INDICATORS.map((indicator) => {
            let nativeValue = 0;
            let microPtValue = 0;

            const breakdown = [];

            for (const journeyStage of impact?.product?.productJourney ?? []) {
                let stageMicroPt = 0;

                for (const activity of journeyStage.activities ?? []) {
                    const pipelineItem = pipelineItemsById.get(activity.pipelineItemId);
                    const indicatorValues = pipelineItem?.impact?.[indicator.key];

                    if (!Array.isArray(indicatorValues)) {
                        continue;
                    }

                    const microPt = indicatorValues[0] ?? 0;
                    const native = indicatorValues[1] ?? 0;

                    microPtValue += microPt;
                    nativeValue += native;
                    stageMicroPt += microPt;
                }

                if (stageMicroPt !== 0) {
                    breakdown.push({
                        id: journeyStage.stage,
                        label: journeyStage.stage,
                        value: stageMicroPt
                    });
                }
            }
            const totalMicroPt = breakdown.reduce(
                (sum, item) => sum + item.value,
                0
            );

            const precentageBreakdown = breakdown.map((item) => ({
                ...item,
                percentage: totalMicroPt > 0
                    ? Number(((item.value / totalMicroPt) * 100).toFixed(2))
                    : 0,
                color: STAGE_COLORS[item.id] ?? '#999'
            }));

            return {
                id: indicator.key,
                label: indicator.label,

                // Value in the original PEF unit
                value: nativeValue,

                // Same indicator expressed in μPt
                impactValue: microPtValue.toFixed(2),

                unit: indicator.impactUnit,
                color: indicator.color,

                // Used by ImpactBreakdown
                breakdown: precentageBreakdown
            };
        });
    });

    let selectedId = $state('');

    $effect(() => {

        if (!selectedId && indicators.length > 0) {
            selectedId = indicators[0].id;
        }

        if (
            selectedId &&
            !indicators.some((indicator) => indicator.id === selectedId)
        ) {
            selectedId = indicators[0]?.id ?? '';
        }
    });

    let selectedIndicator = $derived(
        indicators.find((item) => item.id === selectedId) ??
        indicators[0]
    );
</script>


<AccordionSection title="Impact" {open} onToggle={() => open = !open}>
    {#if selectedIndicator}
        <div class="impact">
            <div class="impact-heading">
                <ImpactIndicatorSelect
                    indicators={indicators}
                    bind:selectedId
                />

                <div class="impact-value">
                    <strong>{selectedIndicator.value}</strong>
                    <span>{selectedIndicator.unit}</span>
                </div>
            </div>

            <div class="impact-micropt">
                {selectedIndicator.impactValue} μPt
            </div>

            <ImpactBreakdown breakdown={selectedIndicator.breakdown} />
        </div>
    {/if}
</AccordionSection>

<style>
    .impact {
        padding-bottom: 30px;
    }

    .impact-heading {
        display: flex;
        align-items: center;
        gap: 18px;
        margin-bottom: 8px;
    }

    .impact-value {
        display: flex;
        gap: 5px;
        align-items: baseline;
        font-size: 16px;
        color: #27292b;
    }

    .impact-value strong {
        font-size: 22px;
    }

    .impact-micropt {
        margin-bottom: 21px;
        font-size: 14px;
        color: #6b6e72;
    }

    @media (max-width: 640px) {
        .impact {
            padding-bottom: 20px;
        }

        .impact-heading {
            gap: 10px;
        }

        .impact-value strong {
            font-size: 20px;
        }

        .impact-micropt {
            margin-bottom: 16px;
        }
    }
</style>