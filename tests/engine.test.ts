import { describe, it, expect } from 'vitest';
import { calculateSubIndex, calculateCPCBAQI } from '../src/lib/aqi/cpcb';
import { calculateCADRRequirements } from '../src/lib/calculators/cadr';
import { calculateEmissionsSavings } from '../src/lib/calculators/emissions';

describe('Central Pollution Control Board (CPCB) AQI Engine', () => {
  it('calculates PM2.5 sub-index correctly across official breakpoint boundaries', () => {
    // 0 - 30 -> Good (0 - 50)
    expect(calculateSubIndex('pm2_5', 15).subIndex).toBe(25);
    expect(calculateSubIndex('pm2_5', 30).subIndex).toBe(50);

    // 31 - 60 -> Satisfactory (51 - 100)
    expect(calculateSubIndex('pm2_5', 60).subIndex).toBe(100);

    // 61 - 90 -> Moderate (101 - 200)
    expect(calculateSubIndex('pm2_5', 90).subIndex).toBe(200);

    // 121 - 250 -> Very Poor (301 - 400)
    expect(calculateSubIndex('pm2_5', 185.5).category).toBe('Very Poor');

    // > 250 -> Severe (401 - 500)
    expect(calculateSubIndex('pm2_5', 350).category).toBe('Severe');

    // NH3 (Ammonia) breakpoints (CPCB 2014)
    expect(calculateSubIndex('nh3', 100).category).toBe('Good');
    expect(calculateSubIndex('nh3', 300).category).toBe('Satisfactory');

    // Lead (Pb) breakpoints (CPCB 2014)
    expect(calculateSubIndex('lead', 0.4).category).toBe('Good');
    expect(calculateSubIndex('lead', 0.8).category).toBe('Satisfactory');
    expect(calculateSubIndex('lead', 2.5).category).toBe('Poor');
  });

  it('enforces CPCB minimum data criteria: at least 3 pollutants with PM required', () => {
    // Only 2 pollutants provided (PM2.5 and PM10) -> Must return null composite AQI
    const partialResult = calculateCPCBAQI({ pm2_5: 85, pm10: 150 });
    expect(partialResult.dataCompleteness.hasSufficientDataForStandard).toBe(false);
    expect(partialResult.dataCompleteness.hasParticulateMatter).toBe(true);
    expect(partialResult.aqi).toBeNull();
    expect(partialResult.category).toBe('Insufficient Data');

    // 3 pollutants without PM -> fails PM requirement
    const noPMResult = calculateCPCBAQI({ no2: 50, so2: 30, co: 1.2 });
    expect(noPMResult.dataCompleteness.hasSufficientDataForStandard).toBe(false);
    expect(noPMResult.dataCompleteness.hasParticulateMatter).toBe(false);
    expect(noPMResult.aqi).toBeNull();

    // Complete valid dataset: PM2.5, PM10, NO2 -> satisfies criteria
    const validResult = calculateCPCBAQI({ pm2_5: 95, pm10: 160, no2: 60 });
    expect(validResult.dataCompleteness.hasSufficientDataForStandard).toBe(true);
    expect(validResult.aqi).toBeGreaterThan(0);
    expect(validResult.dominantPollutant).toBeDefined();
  });
});

describe('CADR & Room Air Cleaning Modeler', () => {
  it('sizes appropriate CFM for 200 sq ft room with 5 ACH target during severe pollution', () => {
    const cadr = calculateCADRRequirements({
      roomLengthFeet: 15,
      roomWidthFeet: 14, // 210 sq ft
      ceilingHeightFeet: 9, // 1890 cu ft
      outdoorPollutionLevel: 'Severe',
      indoorPollutionSources: ['cooking'],
      budgetLevel: 'moderate',
    });

    expect(cadr.roomAreaSqFt).toBe(210);
    expect(cadr.targetACH).toBeGreaterThanOrEqual(5.0);
    expect(cadr.recommendedCADRCfm).toBeGreaterThan(150);
    expect(cadr.criticalSafetyWarnings.length).toBeGreaterThan(0);
    // Verifies safety rule: ozone generator warning must always be present
    expect(cadr.criticalSafetyWarnings.some(w => w.includes('NEVER use ozone'))).toBe(true);
  });
});

describe('Green Transport Carbon Calculator', () => {
  it('computes transparent savings switching from solo petrol car to Metro rail', () => {
    const result = calculateEmissionsSavings({
      oneWayDistanceKm: 15, // 30 km round trip
      baselineMode: 'petrol_car_solo',
      alternativeMode: 'metro_rail',
      commuteDaysPerMonth: 22,
    });

    expect(result.dailyKm).toBe(30);
    expect(result.monthlyKm).toBe(660);
    expect(result.monthlySavingsKg).toBeGreaterThan(50);
    expect(result.annualSavingsKg).toBeGreaterThan(600);
    expect(result.caveatsAndAssumptions.some(c => c.includes('does NOT immediately clear the city-wide ambient AQI'))).toBe(true);
  });
});
