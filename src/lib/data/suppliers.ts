export interface Supplier {
  name: string;
  country: string;
  products: number;
  completeness: number;
  intensity: number; // kg CO2e / unit
  verified: boolean;
}

export const suppliers: Supplier[] = [
  { name: 'TextileCorp India', country: 'India', products: 12, completeness: 92, intensity: 8.4, verified: true },
  { name: 'Polyester Ltd', country: 'China', products: 8, completeness: 76, intensity: 12.1, verified: false },
  { name: 'Organic Cotton Co', country: 'Turkey', products: 5, completeness: 98, intensity: 4.2, verified: true },
];

export const dataQuality = {
  verified: 72,
  estimated: 18,
  missing: 10
};