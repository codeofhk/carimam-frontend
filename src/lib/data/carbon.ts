export interface CarbonMetric {
  value: number;
  unit: string;
  change: number;
  period: string;
}

export interface CarbonCategory {
  name: string;
  percentage: number;
  emissions: number; // tCO2e
  description: string;
  level: 'low' | 'medium' | 'high' | 'critical';
}

export const carbonBreakdown: CarbonCategory[] = [
  { name: 'Materials', percentage: 61, emissions: 173.8, description: 'Raw material extraction and processing, primarily cotton and polyester.', level: 'critical' },
  { name: 'Manufacturing', percentage: 24, emissions: 68.4, description: 'Assembly, dyeing, and finishing at tier 1 facilities.', level: 'high' },
  { name: 'Transportation', percentage: 9, emissions: 25.6, description: 'Freight logistics across global supply chain routes.', level: 'medium' },
  { name: 'Packaging', percentage: 4, emissions: 11.4, description: 'Primary and secondary packaging materials.', level: 'low' },
  { name: 'Other', percentage: 2, emissions: 5.7, description: 'Retail, use phase, and end-of-life estimates.', level: 'low' }
];