export interface LCAStage {
  id: string;
  name: string;
  co2e: number;
  contribution: number;
}

export const lcaStages: LCAStage[] = [
  { id: 'materials', name: 'Materials', co2e: 173.8, contribution: 61 },
  { id: 'manufacturing', name: 'Manufacturing', co2e: 68.4, contribution: 24 },
  { id: 'transport', name: 'Transportation', co2e: 25.6, contribution: 9 },
  { id: 'packaging', name: 'Packaging', co2e: 11.4, contribution: 4 },
  { id: 'use', name: 'Use', co2e: 3.5, contribution: 1.2 },
  { id: 'eol', name: 'End of Life', co2e: 2.2, contribution: 0.8 }
];