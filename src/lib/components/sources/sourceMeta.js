export const DATA_DOMAINS = [
	{ value: 'products', label: 'Products', short: 'Products' },
	{ value: 'materials', label: 'Materials', short: 'Materials' },
	{ value: 'bom', label: 'Bill of Materials', short: 'BOM' },
	{ value: 'suppliers', label: 'Suppliers', short: 'Suppliers' },
	{ value: 'factories_energy', label: 'Factory Energy', short: 'Energy' },
	{ value: 'certificates', label: 'Certificates', short: 'Certificates' }
];

export const CONNECTORS = [
	{
		provider: 'sap',
		name: 'SAP S/4HANA',
		source_type: 'erp',
		badge: 'ERP',
		description: 'Sync SKUs, purchase orders, and material master records.'
	},
	{
		provider: 'netsuite',
		name: 'Oracle NetSuite',
		source_type: 'erp',
		badge: 'ERP',
		description: 'Import product catalogs, inventory weights, and supplier ledgers.'
	},
	{
		provider: 'centric_plm',
		name: 'Centric PLM',
		source_type: 'plm',
		badge: 'PLM',
		description: 'Pull garment tech packs, seasonal BOMs, and fabric compositions.'
	},
	{
		provider: 'trustrace',
		name: 'TrusTrace',
		source_type: 'traceability',
		badge: 'Traceability',
		description: 'Connect Tier 1–4 supplier declarations and chain-of-custody records.'
	},
	{
		provider: 'higg_index',
		name: 'Higg FEM / Index',
		source_type: 'utility_api',
		badge: 'Facility ESG',
		description: 'Ingest verified factory energy, water, and emissions modules.'
	},
	{
		provider: 'manual_api',
		name: 'Custom Webhook / API',
		source_type: 'utility_api',
		badge: 'REST API',
		description: 'Push structured JSON payloads from internal data pipelines.'
	}
];

export const DOMAIN_TEMPLATES = {
	products: {
		filename: 'carimam_products_template.csv',
		csv: 'sku,product_name,category,weight_kg\nCRM-TSH-001,Heavyweight Organic Tee,Tops,0.24\nCRM-DNM-014,Selvedge Straight Jean,Denim,0.68\n'
	},
	materials: {
		filename: 'carimam_materials_template.csv',
		csv: 'material_code,material_name,origin_country,composition_pct,emission_factor_kg_co2e\nMAT-COT-ORG,Organic Cotton (GOTS),India,100,3.85\nMAT-PLY-REC,Recycled Polyester (GRS),Taiwan,100,2.15\n'
	},
	bom: {
		filename: 'carimam_bom_template.csv',
		csv: 'product_sku,material_code,quantity,unit\nCRM-TSH-001,MAT-COT-ORG,0.22,kg\nCRM-DNM-014,MAT-COT-ORG,0.64,kg\n'
	},
	suppliers: {
		filename: 'carimam_suppliers_template.csv',
		csv: 'supplier_name,country,tier,contact_email\nTirupur Knits Pvt Ltd,India,Tier 1,compliance@tirupurknits.example\nAegean Mills Co,Turkey,Tier 2,esg@aegeanmills.example\n'
	},
	factories_energy: {
		filename: 'carimam_factory_energy_template.csv',
		csv: 'factory_name,period,electricity_kwh,natural_gas_kwh,renewable_pct\nTirupur Cut & Sew Unit 2,2026-Q3,142500,18400,42\nPorto Footwear Assembly,2026-Q3,98200,6500,68\n'
	},
	certificates: {
		filename: 'carimam_certificates_template.csv',
		csv: 'certificate_number,standard,entity_name,valid_until\nGOTS-2026-88421,GOTS,Tirupur Knits Pvt Ltd,2027-06-30\nGRS-2026-51009,GRS,Aegean Mills Co,2027-03-15\n'
	}
};

export function downloadCsvTemplate(domain) {
	const tpl = DOMAIN_TEMPLATES[domain] || DOMAIN_TEMPLATES.products;
	const blob = new Blob([tpl.csv], { type: 'text/csv;charset=utf-8;' });
	const url = URL.createObjectURL(blob);
	const a = document.createElement('a');
	a.href = url;
	a.download = tpl.filename;
	document.body.appendChild(a);
	a.click();
	a.remove();
	URL.revokeObjectURL(url);
}

export function getDomainLabel(domain) {
	return DATA_DOMAINS.find((d) => d.value === domain)?.short || domain || 'General';
}

export function getProviderLabel(provider) {
	const map = {
		csv_upload: 'CSV Spreadsheet',
		excel_upload: 'Excel Workbook',
		sap: 'SAP S/4HANA',
		netsuite: 'Oracle NetSuite',
		centric_plm: 'Centric PLM',
		trustrace: 'TrusTrace',
		higg_index: 'Higg Index',
		manual_api: 'Custom API'
	};
	return map[provider] || provider;
}

export function getMethodLabel(sourceType, provider) {
	if (sourceType === 'file_upload' || provider === 'csv_upload' || provider === 'excel_upload') {
		return 'CSV / Excel';
	}
	if (provider === 'manual_api') return 'Manual API';
	return 'API';
}

export function getStatusMeta(status, openWarnings = 0) {
	if (status === 'error' || status === 'failed') {
		return { label: status === 'failed' ? 'Failed' : 'Error', tone: 'error' };
	}
	if (status === 'syncing' || status === 'processing' || status === 'queued') {
		return { label: status === 'syncing' ? 'Syncing' : 'Processing', tone: 'warning' };
	}
	if (status === 'completed_with_warnings' || (status === 'connected' && openWarnings > 0)) {
		return { label: 'Needs Attention', tone: 'warning' };
	}
	if (status === 'disconnected' || status === 'draft') {
		return { label: status === 'draft' ? 'Draft' : 'Disconnected', tone: 'neutral' };
	}
	return { label: status === 'completed' ? 'Completed' : 'Connected', tone: 'success' };
}

export function formatRelativeTime(isoString) {
	if (!isoString) return 'Never';
	const date = new Date(isoString);
	if (Number.isNaN(date.getTime())) return '—';

	const diffSec = Math.floor((Date.now() - date.getTime()) / 1000);
	if (diffSec < 60) return 'Just now';
	const diffMin = Math.floor(diffSec / 60);
	if (diffMin < 60) return `${diffMin}m ago`;
	const diffHr = Math.floor(diffMin / 60);
	if (diffHr < 24) return `${diffHr}h ago`;
	const diffDay = Math.floor(diffHr / 24);
	if (diffDay < 14) return `${diffDay}d ago`;

	return date.toLocaleDateString('en-GB', {
		day: '2-digit',
		month: 'short',
		year: 'numeric'
	});
}

export function formatNumber(num) {
	if (num === null || num === undefined) return '0';
	return new Intl.NumberFormat('en-US').format(num);
}