<script lang="ts">
    import { onMount } from 'svelte';
    import { geoMercator, geoPath } from 'd3-geo';
    import { feature } from 'topojson-client';

    type JourneyActivity = {
        activityId: number;
        activityName: string;
        componentId: number;
        destination: string | null;
        origin: string | null;
        pipelineItemId: number;
        quantity: number;
        transportMode: string | null;
        uom: string;
    };

    type JourneyStage = {
        activities: JourneyActivity[];
        countries: string[];
        stage: string;
        transportModes: string[];
    };

    let { journey = [] }: { journey: JourneyStage[] } = $props();

    let mapContainer = $state<HTMLDivElement>();
    let mapFeatures = $state<any[]>([]);
    let mapWidth = $state(600);
    let mapHeight = $state(300);

    const countryCodes: Record<string, string> = {
        India: 'IN',
        Bangladesh: 'BD',
        China: 'CN',
        Vietnam: 'VN',
        Myanmar: 'MM',
        Japan: 'JP',
        'South Korea': 'KR',
        Thailand: 'TH',
        Indonesia: 'ID',
        Malaysia: 'MY',
        Pakistan: 'PK',
        Turkey: 'TR',
        Germany: 'DE',
        France: 'FR',
        Italy: 'IT',
        Spain: 'ES',
        Portugal: 'PT',
        Netherlands: 'NL',
        'United Kingdom': 'GB',
        'United States': 'US',
        Canada: 'CA',
        Mexico: 'MX',
        Brazil: 'BR'
    };

    const stageColors: Record<string, string> = {
        Material: '#e6b0a2',
        Process: '#769889',
        Packaging: '#c6a15b',
        Distribution: '#ddb15c',
        UseActivity: '#7b8794',
        EndOfLife: '#697586'
    };

    onMount(async () => {
    try{
        const response = await fetch('/maps/countries-110m.json');
        const topology = await response.json();

        const geoJson = feature(
            topology,
            topology.objects.countries
        ) as any;

        mapFeatures = geoJson.features;

        const observer = new ResizeObserver(([entry]) => {
            mapWidth = entry.contentRect.width;
            mapHeight = Math.max(
                255,
                Math.min(400, mapWidth * 0.48)
            );
        });

        observer.observe(mapContainer);

        return () => observer.disconnect();
    
    }catch(error){
        console.log('failed to load maps:', error)
    }});

    function getCountryCode(country: string) {
        return countryCodes[country] ?? null;
    }

    function getFeatureCode(country: any) {
        const props = country.properties ?? {};

        return (
            props.ISO_A2 ??
            props.ISO_A2_EH ??
            props.iso_a2 ??
            props.ISO2 ??
            null
        );
    }

    function getCountryName(country: any) {
        const props = country.properties ?? {};

        return (
            props.NAME_EN ??
            props.NAME ??
            props.ADMIN ??
            props.name ??
            ''
        );
    }

    function getStageColor(stage: string) {
        return stageColors[stage] ?? '#999';
    }

    const activeStages = $derived(
        journey.filter(
            (stage) => stage.countries?.length > 0
        )
    );

    const activeCountryNames = $derived.by(() => {
        const countries = new Set();

        for (const stage of activeStages) {
            for (const country of stage.countries ?? []) {
                if (country !== 'European Distribution Center') {
                    countries.add(country);
                }
            }
        }

        return countries;
    });

    const activeFeatures = $derived(
        mapFeatures.filter((country) =>
            activeCountryNames.has(getCountryName(country))
        )
    );

    const projection = $derived.by(() => {
        if (!activeFeatures.length) return null;

        return geoMercator().fitSize(
            [mapWidth, mapHeight],
            {
                type: 'FeatureCollection',
                features: activeFeatures
            }
        );
    });

    const path = $derived(
        projection ? geoPath(projection) : null
    );

    /*
     * One marker per stage/country combination.
     *
     * Example:
     * Material + India
     * Material + Bangladesh
     * Material + China
     */
    const markers = $derived.by(() => {
        if (!path) return [];

        const result = [];

        for (const stage of activeStages) {
            for (const country of stage.countries ?? []) {
                const feature = mapFeatures.find(
                    (item) => getCountryName(item) === country
                );

                if (!feature) continue;

                const [x, y] = path.centroid(feature);

                if (!Number.isFinite(x) || !Number.isFinite(y)) {
                    continue;
                }

                result.push({
                    stage: stage.stage,
                    country,
                    color: getStageColor(stage.stage),
                    x,
                    y
                });
            }
        }

        return result;
    });

    function isActive(country: any) {
        const iso = getFeatureCode(country);

        return iso && activeCountries.has(iso);
    }

    function getFill(country: any) {
        const iso = getFeatureCode(country);

        if (!iso || !activeCountries.has(iso)) {
            return '#d3d3d3';
        }

        const stage = activeStages.find((item) =>
            item.countries.some(
                (country) =>
                    getCountryCode(country) === iso
            )
        );

        return stage
            ? getStageColor(stage.stage)
            : '#d3d3d3';
    }
</script>

<div class="map-card" bind:this={mapContainer}>
    {#if path}
        <svg
            width="100%"
            height="100%"
            viewBox={`0 0 ${mapWidth} ${mapHeight}`}
            preserveAspectRatio="xMidYMid meet"
        >
            <g>
                {#each activeFeatures as country}
                    {@const d = path(country)}

                    {#if d}
                        <path
                            {d}
                            fill={getFill(country)}
                            stroke="#eeeeee"
                            stroke-width="0.8"
                        >
                            <title>{getCountryName(country)}</title>
                        </path>
                    {/if}
                {/each}
            </g>

            <g>
                {#each markers as marker}
                    <g
                        transform={`translate(${marker.x}, ${marker.y})`}
                    >
                        <circle
                            r="5"
                            fill={marker.color}
                            stroke="#fff"
                            stroke-width="2"
                        />

                        <g transform="translate(9,-16)">
                            <rect
                                width={Math.max(
                                    80,
                                    marker.stage.length * 8 + 25
                                )}
                                height="30"
                                rx="15"
                                fill={marker.color}
                            />

                            <text
                                x="13"
                                y="20"
                                font-size="12"
                                font-weight="700"
                                fill="#1f2328"
                            >
                                {marker.stage}
                            </text>
                        </g>
                    </g>
                {/each}
            </g>
        </svg>
    {:else}
        <div class="loading">Loading map…</div>
    {/if}
</div>

<style>
    .map-card {
        position: relative;
        width: 100%;
        min-height: 255px;
        overflow: hidden;
        border: 1px solid #ededed;
        background: #dcdcdc;
    }

    .map-card svg {
        display: block;
        width: 100%;
        height: 100%;
    }

    .loading {
        display: grid;
        place-items: center;
        min-height: 255px;
        color: #777;
    }

    @media (max-width: 640px) {
        .map-card,
        .loading {
            min-height: 210px;
            max-width: 100%;
            box-sizing: border-box;
        }
    }
</style>