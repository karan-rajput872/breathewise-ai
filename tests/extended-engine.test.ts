import { describe, it, expect } from 'vitest';
import { calculateSubIndex, calculateCPCBAQI } from '../src/lib/aqi/cpcb';
import { calculateCADRRequirements } from '../src/lib/calculators/cadr';
import { calculateEmissionsSavings } from '../src/lib/calculators/emissions';
import { generateDailyPlan } from '../src/lib/recommendations/plannerEngine';
import { DEFAULT_GUEST_PROFILE } from '../src/types/profile';

describe('1. CPCB Breakpoints, Interpolation & Boundary Tests', () => {
  it('correctly calculates PM2.5 across all boundary brackets', () => {
    expect(calculateSubIndex('pm2_5', 0).subIndex).toBe(0);
    expect(calculateSubIndex('pm2_5', 30).subIndex).toBe(50);
    expect(calculateSubIndex('pm2_5', 31).subIndex).toBe(51);
    expect(calculateSubIndex('pm2_5', 60).subIndex).toBe(100);
    expect(calculateSubIndex('pm2_5', 90).subIndex).toBe(200);
    expect(calculateSubIndex('pm2_5', 120).subIndex).toBe(300);
    expect(calculateSubIndex('pm2_5', 250).subIndex).toBe(400);
    expect(calculateSubIndex('pm2_5', 500).subIndex).toBe(500);
    // Extreme values above 500 cap at Severe 500
    expect(calculateSubIndex('pm2_5', 750).subIndex).toBe(500);
    expect(calculateSubIndex('pm2_5', 750).category).toBe('Severe');
  });

  it('correctly calculates PM10 across boundaries', () => {
    expect(calculateSubIndex('pm10', 50).subIndex).toBe(50);
    expect(calculateSubIndex('pm10', 100).subIndex).toBe(100);
    expect(calculateSubIndex('pm10', 250).subIndex).toBe(200);
    expect(calculateSubIndex('pm10', 350).subIndex).toBe(300);
    expect(calculateSubIndex('pm10', 430).subIndex).toBe(400);
    expect(calculateSubIndex('pm10', 600).subIndex).toBe(500);
  });

  it('handles negative, null, undefined, or NaN inputs without crashing', () => {
    expect(calculateSubIndex('pm2_5', -10).subIndex).toBeNull();
    expect(calculateSubIndex('pm2_5', null).subIndex).toBeNull();
    expect(calculateSubIndex('pm2_5', undefined).subIndex).toBeNull();
    expect(calculateSubIndex('pm2_5', NaN).subIndex).toBeNull();
    expect(calculateSubIndex('unknown_gas', 100).subIndex).toBeNull();
  });

  it('enforces CPCB 3-pollutant rule & PM presence strictly', () => {
    // Only 1 pollutant
    const one = calculateCPCBAQI({ pm2_5: 45 });
    expect(one.dataCompleteness.hasSufficientDataForStandard).toBe(false);
    expect(one.dataCompleteness.missingMandatory.length).toBeGreaterThan(0);

    // 3 pollutants without PM (e.g. NO2, SO2, CO)
    const noPM = calculateCPCBAQI({ no2: 40, so2: 20, co: 1.0 });
    expect(noPM.dataCompleteness.hasSufficientDataForStandard).toBe(false);
    expect(noPM.dataCompleteness.hasParticulateMatter).toBe(false);

    // 3 pollutants with PM2.5 (e.g. PM2.5, NO2, CO)
    const valid = calculateCPCBAQI({ pm2_5: 45, no2: 40, co: 1.0 });
    expect(valid.dataCompleteness.hasSufficientDataForStandard).toBe(true);
    expect(valid.dataCompleteness.hasParticulateMatter).toBe(true);
  });

  it('identifies dominant pollutant accurately based on highest sub-index', () => {
    // PM2.5 = 20 (sub-index ~33), NO2 = 250 (sub-index ~270) -> Dominant must be Nitrogen Dioxide
    const res = calculateCPCBAQI({ pm2_5: 20, pm10: 40, no2: 250 });
    expect(res.dominantPollutant).toBe('Nitrogen Dioxide');
    expect(res.subIndices.no2.dominant).toBe(true);
    expect(res.subIndices.pm2_5.dominant).toBe(false);
  });
});

describe('2. CADR Calculator & Indoor Safety Boundaries', () => {
  it('correctly calculates room volume and CADR for atypical room sizes', () => {
    const res = calculateCADRRequirements({
      roomLengthFeet: 25,
      roomWidthFeet: 20, // 500 sq ft
      ceilingHeightFeet: 12, // 6000 cu ft
      outdoorPollutionLevel: 'Very Poor',
      indoorPollutionSources: ['cooking', 'incense_smoke'],
      budgetLevel: 'premium',
    });

    expect(res.roomAreaSqFt).toBe(500);
    expect(res.roomVolumeCuFt).toBe(6000);
    expect(res.targetACH).toBeGreaterThanOrEqual(5.5);
    expect(res.recommendedCADRCfm).toBe(550); // (6000 * 5.5) / 60
    expect(res.recommendedCADRM3h).toBe(Math.round(550 * 1.699));
  });

  it('handles minimum dimension boundary safely', () => {
    const res = calculateCADRRequirements({
      roomLengthFeet: 8,
      roomWidthFeet: 8,
      ceilingHeightFeet: 8,
      outdoorPollutionLevel: 'Moderate',
      indoorPollutionSources: [],
      budgetLevel: 'low_cost',
    });
    expect(res.recommendedCADRCfm).toBeGreaterThan(0);
    expect(res.practicalLowCostInterventions.length).toBeGreaterThanOrEqual(3);
  });
});

describe('3. Green Transport Carbon Calculator Bounds', () => {
  it('handles zero distance and short commute boundary gracefully', () => {
    const zero = calculateEmissionsSavings({
      oneWayDistanceKm: 0,
      baselineMode: 'petrol_car_solo',
      alternativeMode: 'metro_rail',
      commuteDaysPerMonth: 20,
    });
    expect(zero.dailySavingsGrams).toBe(0);
    expect(zero.monthlySavingsKg).toBe(0);
    expect(zero.treesEquivalentPerYear).toBe(0);
  });

  it('guarantees alternative mode emissions never show negative savings if worse mode selected', () => {
    const worse = calculateEmissionsSavings({
      oneWayDistanceKm: 10,
      baselineMode: 'metro_rail', // 14 g/km
      alternativeMode: 'petrol_car_solo', // 175 g/km
      commuteDaysPerMonth: 20,
    });
    // Math.max(0, ...) ensures no negative nonsensical savings
    expect(worse.dailySavingsGrams).toBe(0);
  });
});

describe('4. Deterministic Daily Planner Engine Resilience', () => {
  it('adapts recommendations when sensitive members (children, elderly) are present', () => {
    const profileWithKids = {
      ...DEFAULT_GUEST_PROFILE,
      hasChildren: true,
      hasRespiratorySensitivities: true,
    };

    // PM2.5 = 75 is Moderate (sub-index 101-200), PM10 = 120, NO2 = 50 -> AQI ~150 (<200)
    const mockAqi = calculateCPCBAQI({ pm2_5: 75, pm10: 120, no2: 50 });
    const mockWeather = {
      temperature: 22,
      apparentTemperature: 22,
      humidity: 65,
      dewPoint: 15.1,
      humidityCategory: 'Humid' as const,
      humidityComfortExplanation: 'Elevated ambient moisture',
      windSpeed: 4.2,
      windDirection: 300,
      precipitation: 0,
      weatherCode: 3,
      conditionText: 'Smoggy Haze',
      isStagnantAir: true,
      ventilationIndex: 'Poor' as const,
    };

    const plan = generateDailyPlan(profileWithKids, mockAqi, mockWeather, []);
    expect(plan.recommendations.length).toBe(4); // morning, afternoon, evening, night
    expect(plan.cautionFlag).toBe(false); // AQI ~150 < 200

    // Morning rec should warn about children & sensitive airways
    const morning = plan.recommendations.find(r => r.timeSlot === 'morning');
    expect(morning).toBeDefined();
    expect(morning?.intendedBeneficiaries.some(b => b.includes('Children') || b.includes('sensitive'))).toBe(true);
  });
});
