import { describe, it, expect } from 'vitest';
import {
  GLOBE_LAYERS,
  CPCB_LEGEND_BANDS,
  resolveLayerReading,
  buildCityComparisonItems,
} from '../src/lib/environmental-data/globeControls';
import { calculateCPCBAQI } from '../src/lib/aqi/cpcb';
import { GLOBAL_MONITORING_CITIES } from '../src/lib/data/globalCities';
import { HourlyForecastItem } from '../src/types/air';

describe('Globe Exploration Controls — Layers, Forecast Time, Legend & Comparison', () => {
  const sampleAqi = calculateCPCBAQI(
    { pm2_5: 72.4, pm10: 140.0, no2: 45.2, o3: 38.0, so2: 14.5, co: 1.25 },
    {
      sourceType: 'ATMOSPHERIC_MODEL_GRID',
      qualityStatus: 'ESTIMATED',
      freshnessStatus: 'RECENT',
    }
  );

  it('1. resolves AQI and all pollutant concentrations with proper units without confusing them', () => {
    expect(GLOBE_LAYERS.map((l) => l.key)).toEqual(['aqi', 'pm2_5', 'pm10', 'o3', 'no2', 'so2', 'co']);

    const aqiView = resolveLayerReading(sampleAqi, 'aqi');
    expect(aqiView.isConcentration).toBe(false);
    expect(aqiView.isAvailable).toBe(true);
    expect(aqiView.valueText).toBe(String(sampleAqi.aqi));

    const pm25View = resolveLayerReading(sampleAqi, 'pm2_5');
    expect(pm25View.isConcentration).toBe(true);
    expect(pm25View.isAvailable).toBe(true);
    expect(pm25View.valueText).toBe('72.4');
    expect(pm25View.unitText).toBe('µg/m³');

    const coView = resolveLayerReading(sampleAqi, 'co');
    expect(coView.isConcentration).toBe(true);
    expect(coView.valueText).toBe('1.25');
    expect(coView.unitText).toBe('mg/m³');
  });

  it('2. returns unavailable (-- / isAvailable: false) when AQI or pollutant data is missing', () => {
    const emptyAqi = resolveLayerReading(null, 'aqi');
    expect(emptyAqi.isAvailable).toBe(false);
    expect(emptyAqi.valueText).toBe('--');

    const partialAqi = calculateCPCBAQI({ pm2_5: 40, pm10: 80, no2: 30 });
    const missingSo2 = resolveLayerReading(partialAqi, 'so2');
    expect(missingSo2.isAvailable).toBe(false);
    expect(missingSo2.valueText).toBe('--');
  });

  it('3. resolves real hourly forecast time slices and marks unsupported hourly gases unavailable', () => {
    const forecastHour: HourlyForecastItem = {
      time: '2026-12-15T06:00:00Z',
      cpcbAqi: 142,
      pm2_5: 72.5,
      pm10: 130.0,
      temperature: 18,
      windSpeed: 5.4,
      humidity: 68,
      category: 'Moderate',
    };

    const fAqi = resolveLayerReading(sampleAqi, 'aqi', forecastHour);
    expect(fAqi.isAvailable).toBe(true);
    expect(fAqi.valueText).toBe('142');
    expect(fAqi.unitText).toBe('Est. CPCB AQI');

    const fPm25 = resolveLayerReading(sampleAqi, 'pm2_5', forecastHour);
    expect(fPm25.isAvailable).toBe(true);
    expect(fPm25.valueText).toBe('72.5');
    expect(fPm25.unitText).toBe('µg/m³');

    const fNo2 = resolveLayerReading(sampleAqi, 'no2', forecastHour);
    expect(fNo2.isAvailable).toBe(false);
    expect(fNo2.valueText).toBe('--');
  });

  it('4. builds city comparison items with explicit non-live preset labels and cross-standard warnings', () => {
    const jakarta = GLOBAL_MONITORING_CITIES.find((c) => c.id === 'jakarta')!;
    const mumbai = GLOBAL_MONITORING_CITIES.find((c) => c.id === 'mumbai')!;

    const items = buildCityComparisonItems('New Delhi', 'India', sampleAqi, [jakarta, mumbai]);
    expect(items).toHaveLength(3);
    expect(items[0].dataTypeLabel).toBe('Modeled estimate');
    expect(items[1].dataTypeLabel).toBe('Preset reference (non-live)');
    expect(items[1].isDirectlyComparable).toBe(false); // IDN AQI vs CPCB AQI
    expect(items[2].isDirectlyComparable).toBe(true); // CPCB AQI vs CPCB AQI
  });

  it('5. exposes all 6 CPCB 2014 legend bands', () => {
    expect(CPCB_LEGEND_BANDS.map((b) => b.category)).toEqual([
      'Good',
      'Satisfactory',
      'Moderate',
      'Poor',
      'Very Poor',
      'Severe',
    ]);
  });
});
