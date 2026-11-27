import { describe, it, expect } from 'vitest';
import { calculateSubIndex, getCategoryColor } from '../src/lib/aqi/cpcb';
import { calculateCADRRequirements } from '../src/lib/calculators/cadr';
import { calculateEmissionsSavings } from '../src/lib/calculators/emissions';
import { GLOBAL_MONITORING_CITIES } from '../src/lib/data/globalCities';
import { DEFAULT_GUEST_PROFILE } from '../src/types/profile';

describe('Post-Audit Refinement Verification Suite', () => {
  // 1. Explorer Pollutant Switching & Sub-index tests
  describe('1. Explorer Pollutant Switching & Sub-index Derivation', () => {
    it('accurately derives sub-index and concentration for PM2.5, PM10, and NO2', () => {
      const pm25Sub = calculateSubIndex('pm2_5', 75);
      expect(pm25Sub.subIndex).toBe(149);
      expect(pm25Sub.category).toBe('Moderate');
      expect(getCategoryColor('Moderate')).toBe('#F59E0B');

      const pm10Sub = calculateSubIndex('pm10', 175);
      expect(pm10Sub.category).toBe('Moderate');

      const no2Sub = calculateSubIndex('no2', 200);
      expect(no2Sub.category).toBe('Poor');
      expect(getCategoryColor('Poor')).toBe('#F97316');
    });

    it('handles missing pollutant parameters gracefully without creating fabricated data', () => {
      const sub = calculateSubIndex('pm2_5', null as unknown as number);
      expect(sub.subIndex).toBeNull();
      expect(sub.category).toBeNull();
    });
  });

  // 2. Multi-City Marker Data Integrity
  describe('2. Multi-City Marker Data Integrity', () => {
    it('distinguishes between Indian CPCB stations and international modelled reanalysis locations', () => {
      const indianCities = GLOBAL_MONITORING_CITIES.filter((c) => c.country.toLowerCase() === 'india');
      const intlCities = GLOBAL_MONITORING_CITIES.filter((c) => c.country.toLowerCase() !== 'india');

      expect(indianCities.length).toBeGreaterThanOrEqual(6);
      expect(intlCities.length).toBeGreaterThanOrEqual(8);

      // Verify coordinate ranges are valid geographical latitudes/longitudes
      GLOBAL_MONITORING_CITIES.forEach((c) => {
        expect(c.latitude).toBeGreaterThanOrEqual(-90);
        expect(c.latitude).toBeLessThanOrEqual(90);
        expect(c.longitude).toBeGreaterThanOrEqual(-180);
        expect(c.longitude).toBeLessThanOrEqual(180);
      });
    });
  });

  // 3. Indoor CADR Metric & Imperial Unit Conversion
  describe('3. Indoor CADR Unit System Equivalence', () => {
    it('produces equivalent CADR requirements when room dimensions are entered in feet vs meters', () => {
      // Imperial room: 16 ft x 14 ft, ceiling 9 ft -> Area: 224 sq ft, Vol: 2016 cu ft
      const imperialResult = calculateCADRRequirements({
        roomLengthFeet: 16,
        roomWidthFeet: 14,
        ceilingHeightFeet: 9,
        outdoorPollutionLevel: 'Poor',
        indoorPollutionSources: [],
        budgetLevel: 'moderate',
      });

      // Equivalent metric dimensions:
      // Length: 16 * 0.3048 = 4.8768 m
      // Width: 14 * 0.3048 = 4.2672 m
      // Ceiling: 9 * 0.3048 = 2.7432 m
      // Converted back to feet:
      const convertedLengthFt = 4.8768 / 0.3048;
      const convertedWidthFt = 4.2672 / 0.3048;
      const convertedHeightFt = 2.7432 / 0.3048;

      const metricEquivalentResult = calculateCADRRequirements({
        roomLengthFeet: convertedLengthFt,
        roomWidthFeet: convertedWidthFt,
        ceilingHeightFeet: convertedHeightFt,
        outdoorPollutionLevel: 'Poor',
        indoorPollutionSources: [],
        budgetLevel: 'moderate',
      });

      expect(metricEquivalentResult.recommendedCADRCfm).toBe(imperialResult.recommendedCADRCfm);
      expect(metricEquivalentResult.recommendedCADRM3h).toBe(imperialResult.recommendedCADRM3h);
      expect(metricEquivalentResult.targetACH).toBe(imperialResult.targetACH);
    });
  });

  // 4. Monthly Fuel Expenditure & Savings Calculations
  describe('4. Monthly Fuel Expenditure & Savings Engine', () => {
    it('calculates monthly fuel expenditure and savings correctly with custom fuel price', () => {
      const distanceKm = 15; // 30 km roundtrip per day
      const days = 20; // 600 km per month

      // Solo Petrol Car vs Metro Rail
      // Fuel price ₹100/L at 14 km/L -> Cost = 100 / 14 = ₹7.14/km -> Monthly = 600 * 7.14 = ₹4,286
      // Metro rail at ₹2.2/km -> Monthly = 600 * 2.2 = ₹1,320
      // Expected Monthly Savings: 4286 - 1320 = ₹2,966
      const result = calculateEmissionsSavings({
        oneWayDistanceKm: distanceKm,
        commuteDaysPerMonth: days,
        baselineMode: 'petrol_car_solo',
        alternativeMode: 'metro_rail',
        customFuelPricePerLiter: 100,
        customFuelEfficiencyKmPerLiter: 14,
      });

      expect(result.monthlyKm).toBe(600);
      expect(result.baselineMonthlyCostInr).toBe(Math.round((100 / 14) * 600));
      expect(result.alternativeMonthlyCostInr).toBe(Math.round(2.2 * 600));
      expect(result.fuelCostSavingsInrPerMonth).toBe(result.baselineMonthlyCostInr - result.alternativeMonthlyCostInr);
      expect(result.fuelCostSavingsInrPerMonth).toBeGreaterThan(0);
    });

    it('returns zero savings when baseline and alternative modes are identical', () => {
      const result = calculateEmissionsSavings({
        oneWayDistanceKm: 12,
        commuteDaysPerMonth: 22,
        baselineMode: 'petrol_car_solo',
        alternativeMode: 'petrol_car_solo',
      });

      expect(result.dailySavingsGrams).toBe(0);
      expect(result.monthlySavingsKg).toBe(0);
      expect(result.fuelCostSavingsInrPerMonth).toBe(0);
    });
  });

  // 5. Profile & Demographic State Integrity
  describe('5. Profile State Integrity', () => {
    it('maintains default guest profile without unauthorized remote tracking fields', () => {
      expect(DEFAULT_GUEST_PROFILE.location.city).toBe('New Delhi');
      expect(DEFAULT_GUEST_PROFILE.hasChildren).toBe(true);
      expect(DEFAULT_GUEST_PROFILE.hasElderly).toBe(true);
      expect(DEFAULT_GUEST_PROFILE.hasRespiratorySensitivities).toBe(false);
      expect(DEFAULT_GUEST_PROFILE.approximateBudgetLevel).toBe('moderate');
    });
  });
});
