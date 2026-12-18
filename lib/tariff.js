export const PROTECTED_SLAB_LIMIT = 200;
export const NEAR_LIMIT_THRESHOLD = 170;
export const DAILY_ANALYSIS_LIMIT = 20;

export const UTILITY_PROVIDERS = [
  'LESCO',
  'MEPCO',
  'K-Electric',
  'IESCO',
  'GEPCO',
  'FESCO',
  'PESCO',
  'HESCO',
  'QESCO',
  'SEPCO',
  'TESCO',
  'Other',
];

export const DEFAULT_APPLIANCES = [
  'Inverter AC (1.5 Ton)',
  'Electric Iron',
  'Water Pump',
  'Refrigerator',
  'Washing Machine',
  'Ceiling Fans',
];

export const PRESET_APPLIANCES = [
  'Inverter AC (1.5 Ton)',
  'Window AC',
  'Electric Iron',
  'Water Pump',
  'Refrigerator',
  'Deep Freezer',
  'Washing Machine',
  'Microwave Oven',
  'Ceiling Fans',
  'LED TV',
  'Water Dispenser',
  'Electric Geyser',
  'UPS / Battery Charger',
  'Room Air Cooler',
];

/**
 * Deterministic tariff slab status classification:
 * - Safe: < 170 kWh
 * - Near Limit: 170–200 kWh (inclusive)
 * - Crossed: > 200 kWh
 */
export function calculateSlabMetrics(unitsConsumed) {
  const units = Math.max(0, Math.round(Number(unitsConsumed) || 0));

  let slabStatus = 'Safe';
  if (units > PROTECTED_SLAB_LIMIT) {
    slabStatus = 'Crossed';
  } else if (units >= NEAR_LIMIT_THRESHOLD) {
    slabStatus = 'Near Limit';
  }

  const unitsRemaining = Math.max(0, PROTECTED_SLAB_LIMIT - units);
  const unitsOverLimit = Math.max(0, units - PROTECTED_SLAB_LIMIT);
  const utilizationPercent = Math.min(100, Math.round((units / PROTECTED_SLAB_LIMIT) * 100));

  // Indicative Pakistani domestic protected vs non-protected unit rates (Rs./kWh)
  const currentRatePerKwh = units <= 100 ? 11.69 : units <= 200 ? 22.9 : 34.26;
  const nextSlabRatePerKwh = units <= 200 ? 34.26 : 41.51;
  const slabLabel =
    units <= 100
      ? 'Protected (1–100)'
      : units <= 200
        ? 'Protected (Under 200)'
        : units <= 300
          ? 'Non-Protected (201–300)'
          : 'Non-Protected (301+)';

  return {
    units,
    slabStatus,
    unitsRemaining,
    unitsOverLimit,
    utilizationPercent,
    currentRatePerKwh,
    nextSlabRatePerKwh,
    slabLabel,
  };
}

/**
 * Computes total potential monthly savings from an appliance plan array.
 */
export function sumApplianceSavings(appliancePlan = []) {
  return appliancePlan.reduce(
    (acc, item) => ({
      kwh: acc.kwh + (Number(item.estimatedKwhSaved) || 0),
      rs: acc.rs + (Number(item.estimatedRsSaved) || 0),
    }),
    { kwh: 0, rs: 0 }
  );
}

/**
 * Formats PKR amounts cleanly for tabular displays.
 */
export function formatPKR(amount) {
  const num = Math.round(Number(amount) || 0);
  return `Rs. ${num.toLocaleString('en-PK')}`;
}
