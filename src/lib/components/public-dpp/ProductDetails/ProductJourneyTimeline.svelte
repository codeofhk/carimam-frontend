<script>
    let { journey } = $props();

    const stageColors = {
        Material: '#e6b0a2',
        Process: '#769889',
        Packaging: '#c6a15b',
        Distribution: '#ddb15c',
        UseActivity: '#7b8794',
        EndOfLife: '#697586'
    };

    const countryCodes = {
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

    function getCountryCode(country) {
        return countryCodes[country] ?? null;
    }

    function getFlagEmoji(country) {
        const code = getCountryCode(country);

        if (!code) return '';

        return code
            .toUpperCase()
            .split('')
            .map(char => String.fromCodePoint(127397 + char.charCodeAt(0)))
            .join('');
    }
</script>

<div class="timeline">
    {#each journey as step, index}
        <div class="timeline-row">
            <div
                class="dot"
                style={`background:${stageColors[step.stage] ?? '#999'}`}
            ></div>

            <div
                class="connector"
                class:hidden={index === journey.length - 1}
            ></div>

            <div class="timeline-content">
                <strong>{step.stage}</strong>

                {#each step.countries ?? [] as country}
                    <div class="country">
                        <span class="flag">{getFlagEmoji(country)}</span>
                        {country}
                    </div>
                {/each}
            </div>
        </div>
    {/each}
</div>

<style>
    .timeline {
        padding-top: 4px;
    }

    .timeline-row {
        position: relative;
        display: grid;
        grid-template-columns: 18px 1fr;
        column-gap: 14px;
        min-height: 74px;
    }

    .dot {
        width: 12px;
        height: 12px;
        margin-top: 5px;
        border-radius: 50%;
        z-index: 1;
    }

    .connector {
        position: absolute;
        top: 17px;
        bottom: 0;
        left: 5px;
        border-left: 1px dotted #cfcfcf;
    }

    .connector.hidden {
        display: none;
    }

    .timeline-content {
        padding-bottom: 14px;
    }

    .timeline-content strong {
        display: block;
        margin-bottom: 7px;
        font-size: 16px;
    }

    .description {
        font-size: 15px;
        line-height: 1.45;
    }

    .country {
        display: flex;
        align-items: center;
        gap: 8px;
        margin-bottom: 2px;
    }

    .flag {
        font-size: 18px;
    }

    @media (max-width: 640px) {
        .timeline-row {
            min-height: 58px;
            column-gap: 12px;
        }

        .timeline-content strong {
            margin-bottom: 5px;
            font-size: 15px;
        }

        .country {
            font-size: 14.5px;
        }
    }
</style>
