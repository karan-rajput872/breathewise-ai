/**
 * Transport emission factors based on CPCB / ARAI / IPCC Tier 1 Urban Fleet estimates:
 * gCO2e per passenger-kilometer (g/p-km)
 */
export const EMISSION_FACTORS_G_CO2E_PER_KM: Record<string, number> = {
  petrol_car_solo: 175,     // Standard 1.2-1.5L petrol car with 1 passenger
  diesel_car_solo: 195,     // Diesel SUV / sedan with 1 passenger
  petrol_car_carpool: 87.5, // 2-passenger average
  two_wheeler_petrol: 55,   // 110-150cc scooter/motorcycle
  electric_car_grid: 65,    // EV assuming India's current thermal coal-heavy grid (approx 700g/kWh)
  electric_scooter: 18,     // 2-wheeler EV with battery charging loss
  city_bus_cng: 35,         // Modern CNG low-floor transit bus (per passenger occupied)
  metro_rail: 14,           // Urban electric rapid rail (Delhi Metro/Bengaluru Namma Metro)
  cycle_walk: 0,            // Active zero-tailpipe mobility
};

export interface CommuteComparisonInput {
  oneWayDistanceKm: number;
  commuteDaysPerMonth?: number; // default 22 work days
  baselineMode: keyof typeof EMISSION_FACTORS_G_CO2E_PER_KM;
  alternativeMode: keyof typeof EMISSION_FACTORS_G_CO2E_PER_KM;
  customFuelPricePerLiter?: number; // Assumed baseline fuel price in INR
  customFuelEfficiencyKmPerLiter?: number; // Assumed vehicle efficiency
}

export interface CommuteComparisonResult {
  dailyKm: number;
  monthlyKm: number;
  baselineDailyCO2Grams: number;
  alternativeDailyCO2Grams: number;
  dailySavingsGrams: number;
  monthlySavingsKg: number;
  annualSavingsKg: number;
  treesEquivalentPerYear: number; // 1 urban mature tree absorbs ~21 kg CO2/year
  baselineMonthlyCostInr: number;
  alternativeMonthlyCostInr: number;
  fuelCostSavingsInrPerMonth: number;
  costAssumptions: {
    fuelPricePerLiter: number;
    fuelEfficiencyKmPerLiter: number;
    altCostPerKm: number;
    currency: string;
  };
  caveatsAndAssumptions: string[];
}

export function calculateEmissionsSavings(input: CommuteComparisonInput): CommuteComparisonResult {
  const days = input.commuteDaysPerMonth || 22;
  const roundTripKm = input.oneWayDistanceKm * 2;
  const monthlyKm = roundTripKm * days;

  const baselineFactor = EMISSION_FACTORS_G_CO2E_PER_KM[input.baselineMode] ?? 175;
  const altFactor = EMISSION_FACTORS_G_CO2E_PER_KM[input.alternativeMode] ?? 14;

  const baselineDailyGrams = roundTripKm * baselineFactor;
  const altDailyGrams = roundTripKm * altFactor;
  const dailySavingsGrams = Math.max(0, baselineDailyGrams - altDailyGrams);

  const monthlySavingsKg = Number(((dailySavingsGrams * days) / 1000).toFixed(2));
  const annualSavingsKg = Number((monthlySavingsKg * 12).toFixed(2));
  const treesEq = Number((annualSavingsKg / 21).toFixed(1));

  // Transparent economic fuel & transit fare assumptions (INR)
  const isDiesel = input.baselineMode === 'diesel_car_solo';
  const isTwoWheeler = input.baselineMode === 'two_wheeler_petrol';
  const isCarpool = input.baselineMode === 'petrol_car_carpool';

  const defaultPrice = isDiesel ? 89 : 96; // ₹/L indicative benchmark
  const defaultEfficiency = isDiesel ? 16 : (isTwoWheeler ? 45 : (isCarpool ? 28 : 14)); // km/L

  const fuelPrice = input.customFuelPricePerLiter ?? defaultPrice;
  const efficiency = input.customFuelEfficiencyKmPerLiter ?? defaultEfficiency;

  const baselineCostPerKm = fuelPrice / Math.max(1, efficiency);

  // Alternative mode fare cost per km (INR)
  let altCostPerKm = 2.2; // Metro default ~₹2.2/km
  if (input.alternativeMode === 'city_bus_cng') altCostPerKm = 1.4;
  else if (input.alternativeMode === 'electric_car_grid') altCostPerKm = 1.8;
  else if (input.alternativeMode === 'electric_scooter') altCostPerKm = 0.5;
  else if (input.alternativeMode === 'cycle_walk') altCostPerKm = 0.0;
  else if (input.alternativeMode === 'petrol_car_solo') altCostPerKm = 96 / 14;

  const baselineMonthlyCost = Math.round(baselineCostPerKm * monthlyKm);
  const altMonthlyCost = Math.round(altCostPerKm * monthlyKm);
  const fuelCostSavingsInr = Math.max(0, baselineMonthlyCost - altMonthlyCost);

  return {
    dailyKm: roundTripKm,
    monthlyKm,
    baselineDailyCO2Grams: baselineDailyGrams,
    alternativeDailyCO2Grams: altDailyGrams,
    dailySavingsGrams,
    monthlySavingsKg,
    annualSavingsKg,
    treesEquivalentPerYear: treesEq,
    baselineMonthlyCostInr: baselineMonthlyCost,
    alternativeMonthlyCostInr: altMonthlyCost,
    fuelCostSavingsInrPerMonth: fuelCostSavingsInr,
    costAssumptions: {
      fuelPricePerLiter: fuelPrice,
      fuelEfficiencyKmPerLiter: efficiency,
      altCostPerKm,
      currency: 'INR (₹)',
    },
    caveatsAndAssumptions: [
      'Tailpipe emissions calculations use Central Pollution Control Board (CPCB) and ARAI passenger load averages.',
      `Fuel expenditure models an assumed baseline price of ₹${fuelPrice}/L at ${efficiency} km/L efficiency.`,
      'Alternative public transit cost models standard urban metro/bus ticket fare slabs (indicative ₹1.4 to ₹2.2/km).',
      'Important Distinction: Individual sustainable travel reduces your personal emissions footprint; it does NOT immediately clear the city-wide ambient AQI, which is dominated by regional meteorology, industrial plumes, and biomass.',
    ],
  };
}
