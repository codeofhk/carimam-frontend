const svgData = (svg) =>
    `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;

export const publicDppProduct = {
    name: 'T-shirt Memories',

    image: svgData(`
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 650">
            <rect width="900" height="650" fill="#f2f2f2"/>
            <circle cx="450" cy="214" r="80" fill="#e6bca1"/>
            <path d="M365 295c26 20 49 30 85 30s59-10 85-30l85 55-44 69-29-19v190H353V400l-29 19-44-69z"
                fill="#73879e" stroke="#4d6075" stroke-width="5"/>
            <path d="M410 316c9 17 18 25 40 25s31-8 40-25"
                fill="none" stroke="#4d6075" stroke-width="5"/>
            <path d="M365 454h170" stroke="#8295a8" stroke-width="4"/>
            <path d="M354 490h192" stroke="#8295a8" stroke-width="3"/>
        </svg>
    `),

    brand: {
        name: 'ECOST',
        logoMark: '◉',
        heroImage: svgData(`
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 520">
                <defs>
                    <linearGradient id="g" x1="0" x2="1">
                        <stop offset="0" stop-color="#ead3bd"/>
                        <stop offset=".5" stop-color="#b67e61"/>
                        <stop offset="1" stop-color="#425463"/>
                    </linearGradient>
                </defs>
                <rect width="1200" height="520" fill="url(#g)"/>
                <rect x="120" y="80" width="960" height="360" rx="28" fill="#2f4352" opacity=".18"/>
                <circle cx="360" cy="230" r="76" fill="#5f3f32"/>
                <circle cx="600" cy="190" r="72" fill="#1f2326"/>
                <circle cx="820" cy="228" r="74" fill="#d9b39a"/>
                <path d="M280 430c-15-125 25-180 80-180s98 55 83 180" fill="#5d7590"/>
                <path d="M505 430c-10-150 24-200 95-200s105 50 95 200" fill="#445e73"/>
                <path d="M725 430c-15-125 22-180 95-180s102 55 86 180" fill="#7390a8"/>
                <text x="600" y="72" text-anchor="middle" font-size="28" fill="#fff"
                    font-family="Arial, sans-serif" font-weight="700">ECOST</text>
            </svg>
        `),

        introduction:
            "ECOST: Authenticity. Durability. The Open Road. ECOST was born from a simple belief: the most reliable clothing is the kind that improves with age. Our brand is a bridge between the rugged heritage of the American worker and the boundless energy of modern urban life. While denim is our foundation, our mission is to create durable classics for all those who forge their own path.",

        story: {
            title: 'Our Story: From Fiber to Soul',
            body:
                "The history of ECOST began with the quest for the perfect fabric. Inspired by pioneers, cowboys, and artisans, we have created pieces that don't just get worn—they live. Every stitch, every rivet, and every wash tells a story of obsession with quality and fit. Like the coyote, our emblem, we are resilient, adaptable, and guided by a strong sense of community and freedom. We don't manufacture fleeting trends; we manufacture woven memories."
        },

        values: [
            {
                title: 'Unwavering Authenticity',
                description:
                    'We believe in the honesty of the material. Our jeans are designed to be simple, functional, and to reveal a unique patina with every adventure you undertake. No frills, just quality that speaks for itself.'
            },
            {
                title: 'Timeless Durability',
                description:
                    'In a throwaway world, ECOST is committed to longevity. Every piece is an investment, crafted with traditional methods and modern innovations to withstand the wear and tear of daily life. Our garments are designed to be handed down, not thrown out.'
            },
            {
                title: 'The Denim Community',
                description:
                    'Denim is the universal uniform. Whether you are in the canyons of New York or the open spaces, we celebrate the diverse identities that wear our creations. ECOST is an inclusive brand: we design fits and styles for all bodies, ages, and backgrounds, because authenticity knows no borders.'
            }
        ],

        closing: {
            title: 'More Than Jeans, a State of Mind',
            body:
                "ECOST is the call of the road, the assurance of a garment that will never let you down. Explore our collection, from iconic jeans to rugged shirts and jackets, and find the pieces that will become an essential part of your own story."
        }
    },

    weightGrams: 198,

    impact: {
        value: 5.8,
        uncertainty: 0.94,
        unit: 'kgCO2eq'
    },

    environmentalScore: {
        value: 988,
        normalized: 475,
        normalizedUnit: 'pts/100g'
    },

    composition: {
        material: 'Polyester Fibers - Recycled (100%)',
        packaging: 'Cardboard (83.3%), Polyethylene, Plastic (16.7%)'
    },

    journey: [
        {
            type: 'Material',
            country: 'China',
            flag: '🇨🇳',
            color: '#e6b0a2'
        },
        {
            type: 'Processing',
            country: 'Vietnam',
            flag: '🇻🇳',
            color: '#769889'
        },
        {
            type: 'Assembly',
            country: 'Vietnam',
            flag: '🇻🇳',
            color: '#7d4d58'
        },
        {
            type: 'Distribution',
            description: 'Truck (5.3%), Container ship (94.7%)',
            color: '#ddb15c'
        }
    ],

    impactSection: {
        indicators: [
            {
                id: 'climate-change',
                label: 'Climate change',
                value: 5.8,
                uncertainty: 0.94,
                unit: 'kgCO2eq',
                breakdown: [
                    { label: 'Raw materials', percentage: 16.5, color: '#e6b0a2' },
                    { label: 'Component processing', percentage: 55.7, color: '#769889' },
                    { label: 'Assembly', percentage: 6.9, color: '#7d4d58' },
                    { label: 'Distribution', percentage: 5.1, color: '#ddb15c' },
                    { label: 'Use', percentage: 11.8, color: '#4a527f' },
                    { label: 'End of life', percentage: 3.9, color: '#c35d62' }
                ]
            },
            {
                id: 'mineral-metals',
                label: 'Mineral and metal resource use',
                value: 1.12,
                uncertainty: 0.18,
                unit: 'kg Sb eq',
                breakdown: [
                    { label: 'Raw materials', percentage: 22.4, color: '#e6b0a2' },
                    { label: 'Component processing', percentage: 37.2, color: '#769889' },
                    { label: 'Assembly', percentage: 7.8, color: '#7d4d58' },
                    { label: 'Distribution', percentage: 6.4, color: '#ddb15c' },
                    { label: 'Use', percentage: 20.1, color: '#4a527f' },
                    { label: 'End of life', percentage: 6.1, color: '#c35d62' }
                ]
            },
            {
                id: 'ozone-depletion',
                label: 'Ozone depletion',
                value: 0.00043,
                uncertainty: 0.00008,
                unit: 'kg CFC-11 eq',
                breakdown: [
                    { label: 'Raw materials', percentage: 18.2, color: '#e6b0a2' },
                    { label: 'Component processing', percentage: 45.2, color: '#769889' },
                    { label: 'Assembly', percentage: 9.4, color: '#7d4d58' },
                    { label: 'Distribution', percentage: 5.7, color: '#ddb15c' },
                    { label: 'Use', percentage: 14.4, color: '#4a527f' },
                    { label: 'End of life', percentage: 7.1, color: '#c35d62' }
                ]
            },
            {
                id: 'photochemical-ozone',
                label: 'Photochemical ozone formation',
                value: 0.019,
                uncertainty: 0.003,
                unit: 'kg NMVOC eq',
                breakdown: [
                    { label: 'Raw materials', percentage: 15.3, color: '#e6b0a2' },
                    { label: 'Component processing', percentage: 58.8, color: '#769889' },
                    { label: 'Assembly', percentage: 6.4, color: '#7d4d58' },
                    { label: 'Distribution', percentage: 5.0, color: '#ddb15c' },
                    { label: 'Use', percentage: 10.3, color: '#4a527f' },
                    { label: 'End of life', percentage: 4.2, color: '#c35d62' }
                ]
            },
            {
                id: 'particulate-matter',
                label: 'Particulate matter',
                value: 0.014,
                uncertainty: 0.002,
                unit: 'disease incidence',
                breakdown: [
                    { label: 'Raw materials', percentage: 19.1, color: '#e6b0a2' },
                    { label: 'Component processing', percentage: 51.2, color: '#769889' },
                    { label: 'Assembly', percentage: 8.1, color: '#7d4d58' },
                    { label: 'Distribution', percentage: 4.9, color: '#ddb15c' },
                    { label: 'Use', percentage: 12.6, color: '#4a527f' },
                    { label: 'End of life', percentage: 4.1, color: '#c35d62' }
                ]
            },
            {
                id: 'marine-eutrophication',
                label: 'Marine eutrophication',
                value: 0.0038,
                uncertainty: 0.0006,
                unit: 'kg N eq',
                breakdown: [
                    { label: 'Raw materials', percentage: 17.9, color: '#e6b0a2' },
                    { label: 'Component processing', percentage: 54.1, color: '#769889' },
                    { label: 'Assembly', percentage: 7.0, color: '#7d4d58' },
                    { label: 'Distribution', percentage: 4.8, color: '#ddb15c' },
                    { label: 'Use', percentage: 11.9, color: '#4a527f' },
                    { label: 'End of life', percentage: 4.3, color: '#c35d62' }
                ]
            },
            {
                id: 'terrestrial-eutrophication',
                label: 'Terrestrial eutrophication',
                value: 0.025,
                uncertainty: 0.004,
                unit: 'molc N eq',
                breakdown: [
                    { label: 'Raw materials', percentage: 18.8, color: '#e6b0a2' },
                    { label: 'Component processing', percentage: 53.7, color: '#769889' },
                    { label: 'Assembly', percentage: 6.6, color: '#7d4d58' },
                    { label: 'Distribution', percentage: 5.2, color: '#ddb15c' },
                    { label: 'Use', percentage: 11.7, color: '#4a527f' },
                    { label: 'End of life', percentage: 4.0, color: '#c35d62' }
                ]
            },
            {
                id: 'water-use',
                label: 'Water use',
                value: 0.82,
                uncertainty: 0.13,
                unit: 'm3 world eq',
                breakdown: [
                    { label: 'Raw materials', percentage: 25.5, color: '#e6b0a2' },
                    { label: 'Component processing', percentage: 48.3, color: '#769889' },
                    { label: 'Assembly', percentage: 4.7, color: '#7d4d58' },
                    { label: 'Distribution', percentage: 3.9, color: '#ddb15c' },
                    { label: 'Use', percentage: 13.1, color: '#4a527f' },
                    { label: 'End of life', percentage: 4.5, color: '#c35d62' }
                ]
            }
        ]
    },

    certifications: [
        {
            name: 'OEKO-TEX Standard 100',
            logo: svgData(`
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 180">
                    <rect width="180" height="180" fill="#fff"/>
                    <path d="M40 18h98v98a49 49 0 0 1-98 0z" fill="#0db39f"/>
                    <text x="90" y="78" text-anchor="middle" font-family="Arial" font-size="23" font-weight="700" fill="#fff">OEKO</text>
                    <text x="90" y="103" text-anchor="middle" font-family="Arial" font-size="23" font-weight="700" fill="#fff">TEX</text>
                </svg>
            `),
            description:
                "Oeko-Tex provides standardized solutions that optimize customers' manufacturing processes and help deliver high-quality, sustainable products.",
            url: '#'
        }
    ],

    careInstructions: {
        intro:
            'At ECOST, we create clothes that are made to last. Follow these simple steps to ensure your "Memories" T-Shirt retains its color, shape, and softness wash after wash.',
        washing: [
            {
                title: 'Cold Wash',
                icon: svgData(`
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
                        <rect x="18" y="10" width="64" height="80" rx="4" fill="none" stroke="#525252" stroke-width="3"/>
                        <circle cx="50" cy="57" r="18" fill="none" stroke="#525252" stroke-width="3"/>
                        <circle cx="50" cy="57" r="10" fill="none" stroke="#525252" stroke-width="2"/>
                        <path d="M25 25h50M36 18h6M54 18h6" stroke="#525252" stroke-width="3"/>
                    </svg>
                `),
                description:
                    'Machine wash in cold water (max. 30°C or 86°F) on a delicate cycle. Cold water protects the fibers and prevents shrinkage'
            },
            {
                title: 'Inside Out',
                icon: svgData(`
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
                        <path d="M22 31h30l10 12v42H22z" fill="none" stroke="#525252" stroke-width="3"/>
                        <path d="M52 31h18a8 8 0 0 1 8 8v46H62" fill="none" stroke="#525252" stroke-width="3"/>
                        <path d="M66 25v25M58 42l8 8 8-8" fill="none" stroke="#525252" stroke-width="3"/>
                    </svg>
                `),
                description:
                    'Always wash the T-Shirt inside out. This protects the color and any potential print or embroidery from drum friction'
            },
            {
                title: 'Similar Colors',
                icon: svgData(`
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
                        <path d="M24 33l18 14 8-14 8 14 18-14v42H24z" fill="none" stroke="#525252" stroke-width="3"/>
                        <path d="M23 21c9 14 14 20 27 26M77 21C68 35 63 41 50 47" fill="none" stroke="#525252" stroke-width="3"/>
                        <path d="M19 80h62" stroke="#525252" stroke-width="3"/>
                    </svg>
                `),
                description:
                    'Wash only with similar colors to avoid color bleeding or transfer'
            }
        ],
        drying: [
            {
                title: 'Air Dry (Recommended)',
                icon: svgData(`
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
                        <path d="M15 24h70M25 24v48M75 24v48" stroke="#525252" stroke-width="3"/>
                        <path d="M22 72h55" stroke="#525252" stroke-width="3"/>
                        <path d="M39 42c6-7 16-7 22 0M50 36v22" fill="none" stroke="#525252" stroke-width="3"/>
                        <circle cx="24" cy="20" r="10" fill="none" stroke="#525252" stroke-width="2"/>
                    </svg>
                `),
                description:
                    "Prefer drying flat or hanging. This is the best method to maintain the T-Shirt's original shape and save energy"
            },
            {
                title: 'Low Tumble Dry',
                icon: svgData(`
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
                        <rect x="17" y="16" width="66" height="66" rx="7" fill="none" stroke="#525252" stroke-width="3"/>
                        <circle cx="50" cy="51" r="22" fill="none" stroke="#525252" stroke-width="3"/>
                        <circle cx="50" cy="51" r="11" fill="none" stroke="#525252" stroke-width="3"/>
                        <path d="M26 25h48M31 25h1M42 25h1M69 25h1" stroke="#525252" stroke-width="3"/>
                    </svg>
                `),
                description:
                    'If you must use a dryer, use the gentlest cycle and the lowest temperature. Remove immediately when the cycle ends'
            }
        ],
        finishing: [
            {
                title: 'Iron Low Heat',
                icon: svgData(`
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
                        <path d="M20 63h48a14 14 0 0 1 14 14H20z" fill="none" stroke="#525252" stroke-width="3"/>
                        <path d="M25 63c0-24 20-35 47-35l-8 35" fill="none" stroke="#525252" stroke-width="3"/>
                        <circle cx="33" cy="37" r="10" fill="none" stroke="#525252" stroke-width="2"/>
                    </svg>
                `),
                description:
                    'If necessary, iron at a low temperature. Avoid ironing directly on prints or embroidery'
            },
            {
                title: 'Fold/Hang Store',
                icon: svgData(`
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
                        <rect x="18" y="12" width="64" height="76" fill="none" stroke="#525252" stroke-width="3"/>
                        <path d="M31 62h38M35 62V42l15-12 15 12v20z" fill="none" stroke="#525252" stroke-width="3"/>
                        <path d="M39 70h22" stroke="#525252" stroke-width="3"/>
                    </svg>
                `),
                description:
                    'Fold or hang your T-Shirt in a dry, cool place to prevent deformation or the development of odors'
            }
        ]
    },

    updatedAt: '2/3/2026'
};
