export type ClinicTier = 'midrange' | 'tertiary';
export type ProcedureType = 'ivf' | 'icsi';

export interface CostAddOn {
  id: string;
  label: string;
  description: string;
  low: number;
  high: number;
  perCycle: boolean;
}

export interface CostEstimatorInput {
  clinicTier: ClinicTier;
  procedure: ProcedureType;
  cycles: 1 | 2 | 3;
  selectedAddOnIds: string[];
  includeContingencyBuffer: boolean;
}

export interface CostLineItem {
  id: string;
  label: string;
  low: number;
  high: number;
  category: 'base' | 'medication' | 'addon' | 'buffer';
}

export interface CostEstimateResult {
  lineItems: CostLineItem[];
  subtotalLow: number;
  subtotalHigh: number;
  bufferLow: number;
  bufferHigh: number;
  totalLow: number;
  totalHigh: number;
}

export const BANGALORE_BASE_RANGES: Record<
  ClinicTier,
  Record<
    ProcedureType,
    { cycleLow: number; cycleHigh: number; medsLow: number; medsHigh: number }
  >
> = {
  midrange: {
    ivf: { cycleLow: 95000, cycleHigh: 135000, medsLow: 35000, medsHigh: 60000 },
    icsi: { cycleLow: 115000, cycleHigh: 160000, medsLow: 40000, medsHigh: 65000 },
  },
  tertiary: {
    ivf: { cycleLow: 135000, cycleHigh: 190000, medsLow: 45000, medsHigh: 80000 },
    icsi: { cycleLow: 160000, cycleHigh: 225000, medsLow: 50000, medsHigh: 85000 },
  },
};

export const ESTIMATOR_ADD_ONS: CostAddOn[] = [
  {
    id: 'male-workup',
    label: 'Complete male diagnostic workup',
    description: 'Two semen analyses, hormone panel, scrotal ultrasound & andrologist consult',
    low: 4500,
    high: 12000,
    perCycle: false,
  },
  {
    id: 'dna-frag',
    label: 'Sperm DNA fragmentation test',
    description: 'Often advised after repeat miscarriages, varicocele, or failed cycles',
    low: 6000,
    high: 12000,
    perCycle: false,
  },
  {
    id: 'surgical-retrieval',
    label: 'Surgical sperm retrieval (TESA / PESA / micro-TESE)',
    description: 'Range spans needle aspiration (TESA/PESA) up to micro-TESE in hospital OT',
    low: 20000,
    high: 75000,
    perCycle: false,
  },
  {
    id: 'freezing',
    label: 'Embryo freezing + 1 year storage',
    description: 'Vitrification of surplus embryos and first year of cryostorage',
    low: 20000,
    high: 40000,
    perCycle: false,
  },
  {
    id: 'fet',
    label: 'Frozen embryo transfer (FET)',
    description: 'Monitoring, thawing, endometrial prep meds, and transfer procedure',
    low: 35000,
    high: 60000,
    perCycle: false,
  },
  {
    id: 'pgta',
    label: 'Embryo genetic testing (PGT-A)',
    description: 'Optional chromosome screening billed per embryo batch when medically indicated',
    low: 35000,
    high: 85000,
    perCycle: false,
  },
];

export function formatINR(amount: number): string {
  const rounded = Math.round(amount);
  return `₹${rounded.toLocaleString('en-IN')}`;
}

export function formatRangeINR(low: number, high: number): string {
  if (low === high) return formatINR(low);
  return `${formatINR(low)} – ${formatINR(high)}`;
}

export function calculateIVFCostEstimate(
  input: CostEstimatorInput,
  addOns: CostAddOn[] = ESTIMATOR_ADD_ONS
): CostEstimateResult {
  const cycles = Math.min(3, Math.max(1, input.cycles)) as 1 | 2 | 3;
  const base = BANGALORE_BASE_RANGES[input.clinicTier][input.procedure];
  const lineItems: CostLineItem[] = [];

  const tierLabel = input.clinicTier === 'midrange' ? 'Standalone / Mid-range' : 'Tertiary Hospital';
  const procLabel = input.procedure === 'icsi' ? 'ICSI' : 'Standard IVF';

  lineItems.push({
    id: 'base-procedure',
    label: `${procLabel} procedure (${cycles} ${cycles === 1 ? 'cycle' : 'cycles'}, ${tierLabel})`,
    low: base.cycleLow * cycles,
    high: base.cycleHigh * cycles,
    category: 'base',
  });

  lineItems.push({
    id: 'medications',
    label: `Stimulation & support medicines (${cycles} ${cycles === 1 ? 'cycle' : 'cycles'})`,
    low: base.medsLow * cycles,
    high: base.medsHigh * cycles,
    category: 'medication',
  });

  const selectedSet = new Set(input.selectedAddOnIds);
  for (const addOn of addOns) {
    if (!selectedSet.has(addOn.id)) continue;
    const multiplier = addOn.perCycle ? cycles : 1;
    lineItems.push({
      id: addOn.id,
      label: addOn.label,
      low: addOn.low * multiplier,
      high: addOn.high * multiplier,
      category: 'addon',
    });
  }

  const subtotalLow = lineItems.reduce((sum, item) => sum + item.low, 0);
  const subtotalHigh = lineItems.reduce((sum, item) => sum + item.high, 0);

  const bufferLow = input.includeContingencyBuffer ? Math.round(subtotalLow * 0.15) : 0;
  const bufferHigh = input.includeContingencyBuffer ? Math.round(subtotalHigh * 0.15) : 0;

  if (input.includeContingencyBuffer) {
    lineItems.push({
      id: 'contingency-buffer',
      label: 'Contingency buffer (15% for extra scans, blood tests or dose changes)',
      low: bufferLow,
      high: bufferHigh,
      category: 'buffer',
    });
  }

  return {
    lineItems,
    subtotalLow,
    subtotalHigh,
    bufferLow,
    bufferHigh,
    totalLow: subtotalLow + bufferLow,
    totalHigh: subtotalHigh + bufferHigh,
  };
}
