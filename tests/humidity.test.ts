import { describe, it, expect, vi } from 'vitest';
import {
  calculateDewPoint,
  getHumidityCategory,
  getHumidityComfortExplanation,
  calculateSaturationVaporPressure,
  calculateActualVaporPressure,
  calculateAbsoluteHumidity,
  calculateWetBulbTemperature,
  calculateCondensationRisk,
  DEMONSTRATION_AIR_DATA,
  fetchLiveAirQuality
} from '../src/lib/services/open-meteo';

describe('Atmospheric Moisture & Humidity Engine Tests', () => {
  describe('1. Magnus-Tetens Dew Point Calculation', () => {
    it('calculates physically accurate dew point for standard meteorological conditions', () => {
      // 25°C, 50% RH -> Dew point ~13.9°C
      const dp1 = calculateDewPoint(25, 50);
      expect(dp1).toBeCloseTo(13.9, 0.5);

      // 30°C, 80% RH -> Dew point ~26.2°C (heavy muggy tropical air)
      const dp2 = calculateDewPoint(30, 80);
      expect(dp2).toBeCloseTo(26.2, 0.5);

      // 100% RH -> Dew point equals dry bulb temperature
      const dp100 = calculateDewPoint(22, 100);
      expect(dp100).toBeCloseTo(22.0, 0.2);
    });

    it('handles extreme and atypical inputs gracefully without returning NaN', () => {
      expect(calculateDewPoint(NaN, 50)).toBe(15.0);
      expect(calculateDewPoint(20, NaN)).toBe(15.0);
      // Below 1% RH clamps safely
      expect(calculateDewPoint(30, 0)).toBeDefined();
      expect(typeof calculateDewPoint(30, 0)).toBe('number');
      // Above 100% RH clamps safely
      expect(calculateDewPoint(20, 110)).toBeCloseTo(20.0, 0.2);
    });
  });

  describe('2. Humidity Category Classification', () => {
    it('accurately maps relative humidity to five standard environmental categories', () => {
      expect(getHumidityCategory(20)).toBe('Very Dry');
      expect(getHumidityCategory(29)).toBe('Very Dry');
      expect(getHumidityCategory(30)).toBe('Dry');
      expect(getHumidityCategory(44)).toBe('Dry');
      expect(getHumidityCategory(45)).toBe('Moderate');
      expect(getHumidityCategory(55)).toBe('Moderate');
      expect(getHumidityCategory(59)).toBe('Moderate');
      expect(getHumidityCategory(60)).toBe('Humid');
      expect(getHumidityCategory(74)).toBe('Humid');
      expect(getHumidityCategory(75)).toBe('Very Humid');
      expect(getHumidityCategory(95)).toBe('Very Humid');
    });

    it('generates grounded, non-medical comfort explanations', () => {
      const expMod = getHumidityComfortExplanation('Moderate', 14.5, 24);
      expect(expMod).toContain('Ideal comfort zone');
      expect(expMod).toContain('14.5°C');

      const expHum = getHumidityComfortExplanation('Very Humid', 22.0, 26);
      expect(expHum).toContain('High moisture saturation');
      expect(expHum).toContain('22°C');
    });
  });

  describe('3. Demonstration & Fallback Telemetry Integrity', () => {
    it('provides complete dew point, humidity category, and comfort explanation in fallback data', () => {
      const weather = DEMONSTRATION_AIR_DATA.weather;
      expect(weather.humidity).toBe(62);
      expect(weather.dewPoint).toBe(16.8);
      expect(weather.humidityCategory).toBe('Humid');
      expect(weather.humidityComfortExplanation).toBeTruthy();
    });

    it('generates multi-hour forecast items with valid dew point and humidity properties', async () => {
      const originalFetch = global.fetch;
      global.fetch = vi.fn().mockImplementation((url: string) => {
        if (url.includes('air-quality')) {
          return Promise.resolve({
            ok: true,
            status: 200,
            json: async () => ({
              current: { pm2_5: 85, pm10: 140, nitrogen_dioxide: 45, ozone: 35, sulphur_dioxide: 12, carbon_monoxide: 1200 },
              hourly: {
                time: Array.from({ length: 24 }, (_, i) => new Date(Date.now() + i * 3600000).toISOString()),
                pm2_5: Array.from({ length: 24 }, () => 85),
                pm10: Array.from({ length: 24 }, () => 140),
              }
            })
          });
        }
        if (url.includes('forecast')) {
          return Promise.resolve({
            ok: true,
            status: 200,
            json: async () => ({
              current: {
                temperature_2m: 24.2,
                relative_humidity_2m: 58,
                dew_point_2m: 15.4,
                apparent_temperature: 24.5,
                wind_speed_10m: 8.5,
                wind_direction_10m: 270,
                precipitation: 0,
                weather_code: 1
              },
              hourly: {
                temperature_2m: Array.from({ length: 24 }, () => 24),
                relative_humidity_2m: Array.from({ length: 24 }, () => 58),
                dew_point_2m: Array.from({ length: 24 }, () => 15.4),
                wind_speed_10m: Array.from({ length: 24 }, () => 8.5),
              }
            })
          });
        }
        return Promise.reject(new Error('Unknown URL'));
      });

      try {
        const res = await fetchLiveAirQuality(28.61, 77.20);
        expect(res.weather).not.toBeNull();
        expect(res.weather!.dewPoint).toBe(15.4);
        expect(res.weather!.humidity).toBe(58);
        expect(res.weather!.humidityCategory).toBe('Moderate');
        expect(res.hourly.length).toBeGreaterThanOrEqual(24);

        res.hourly.slice(0, 10).forEach((item) => {
          expect(typeof item.humidity).toBe('number');
          expect(item.humidity).toBeGreaterThanOrEqual(0);
          expect(item.humidity).toBeLessThanOrEqual(100);
          expect(typeof item.dewPoint).toBe('number');
          expect(item.dewPoint).toBeDefined();
        });
      } finally {
        global.fetch = originalFetch;
      }
    });

    it('returns truthful UNAVAILABLE state without fabricating weather or AQI if API fails', async () => {
      const originalFetch = global.fetch;
      global.fetch = vi.fn().mockRejectedValue(new Error('Network Offline'));

      try {
        const failedRes = await fetchLiveAirQuality(28.61, 77.20);
        expect(failedRes.isFallback).toBe(false);
        expect(failedRes.aqiResult.sourceType).toBe('UNAVAILABLE');
        expect(failedRes.aqiResult.aqi).toBeNull();
        expect(failedRes.weather).toBeNull();
        expect(failedRes.hourly.length).toBe(0);
      } finally {
        global.fetch = originalFetch;
      }
    });
  });

  describe('4. Extended Thermodynamic Calculations', () => {
    it('calculates saturation and actual vapor pressure according to Sonntag90 formulation', () => {
      // At 20°C, saturation vapor pressure is ~23.37 hPa
      const es20 = calculateSaturationVaporPressure(20);
      expect(es20).toBeCloseTo(23.37, 0.5);

      // At 20°C and 50% RH, actual vapor pressure is ~11.68 hPa
      const e20 = calculateActualVaporPressure(20, 50);
      expect(e20).toBeCloseTo(11.68, 0.5);
    });

    it('calculates absolute humidity (water vapor density) in g/m³', () => {
      // At 25°C and 60% RH:
      // es ~31.67 hPa, e ~19.00 hPa -> AH ~13.8 g/m³
      const ah = calculateAbsoluteHumidity(25, 60);
      expect(ah).toBeCloseTo(13.8, 1.0);
      expect(ah).toBeGreaterThan(0);
    });

    it('calculates wet-bulb temperature using Stull formulation', () => {
      // At 30°C and 50% RH, Twb is ~21.9°C - 22.5°C
      const twb = calculateWetBulbTemperature(30, 50);
      expect(twb).toBeGreaterThan(18);
      expect(twb).toBeLessThan(26);

      // At 100% RH, wet-bulb temp equals dry-bulb temp
      const twb100 = calculateWetBulbTemperature(25, 100);
      expect(twb100).toBeCloseTo(25, 1.5);
    });

    it('evaluates surface condensation risk and thermal margin correctly', () => {
      // Narrow margin (temp = 20°C, dewPoint = 19°C) -> Severe risk
      const severe = calculateCondensationRisk(20, 19);
      expect(severe.margin).toBe(1.0);
      expect(severe.risk).toBe('Severe');

      // Wide margin (temp = 25°C, dewPoint = 12°C) -> Low risk
      const low = calculateCondensationRisk(25, 12);
      expect(low.margin).toBe(13.0);
      expect(low.risk).toBe('Low');
    });
  });
});
