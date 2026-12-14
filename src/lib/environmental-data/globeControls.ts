import { AQICalculationResult, HourlyForecastItem } from '../../types/air';
import { GlobalCityPoint } from '../data/globalCities';

export type GlobeLayerKey = 'aqi' | 'pm2_5' | 'pm10' | 'o3' | 'no2' | 'so2' | 'co';

export interface GlobeLayerOption {
  key: GlobeLayerKey;
  label: string;
  fullName: string;
  unit: string;
  isAqi: boolean;
}

export const GLOBE_LAYERS: GlobeLayerOption[] = [
  { key: 'aqi', label: 'AQI', fullName: 'Composite CPCB AQI', unit: 'CPCB Index', isAqi: true },
  { key: 'pm2_5', label: 'PM2.5', fullName: 'Fine Particulate Matter', unit: 'µg/m³', isAqi: false },
  { key: 'pm10', label: 'PM10', fullName: 'Coarse Particulate Matter', unit: 'µg/m³', isAqi: false },
  { key: 'o3', label: 'O₃', fullName: 'Ozone', unit: 'µg/m³', isAqi: false },
  { key: 'no2', label: 'NO₂', fullName: 'Nitrogen Dioxide', unit: 'µg/m³', isAqi: false },
  { key: 'so2', label: 'SO₂', fullName: 'Sulfur Dioxide', unit: 'µg/m³', isAqi: false },
  { key: 'co', label: 'CO', fullName: 'Carbon Monoxide', unit: 'mg/m³', isAqi: false },
];

export interface ResolvedLayerReading {
  layer: GlobeLayerKey;
  label: string;
  valueText: string;
  unitText: string;
  categoryOrSubIndex: string;
  isAvailable: boolean;
  isConcentration: boolean;
}

/**
 * Resolves the active layer's value cleanly from the canonical AQI result or selected forecast hour.
 * Distinguishes composite AQI from pollutant concentrations and never fabricates missing data.
 */
export function resolveLayerReading(
  aqiResult: AQICalculationResult | null,
  layer: GlobeLayerKey,
  forecastItem?: HourlyForecastItem | null
): ResolvedLayerReading {
  const meta = GLOBE_LAYERS.find((l) => l.key === layer) || GLOBE_LAYERS[0];

  if (forecastItem) {
    if (layer === 'aqi') {
      const val = forecastItem.cpcbAqi;
      return {
        layer,
        label: meta.fullName,
        valueText: val !== null && val !== undefined ? String(val) : '--',
        unitText: 'Est. CPCB AQI',
        categoryOrSubIndex: forecastItem.category || (val !== null ? 'Forecast' : 'Unavailable'),
        isAvailable: val !== null && val !== undefined,
        isConcentration: false,
      };
    }
    if (layer === 'pm2_5') {
      const val = forecastItem.pm2_5;
      return {
        layer,
        label: meta.fullName,
        valueText: val !== null && val !== undefined ? val.toFixed(1) : '--',
        unitText: meta.unit,
        categoryOrSubIndex: val !== null && val !== undefined ? 'Forecast concentration' : 'Not in hourly feed',
        isAvailable: val !== null && val !== undefined,
        isConcentration: true,
      };
    }
    if (layer === 'pm10') {
      const val = forecastItem.pm10;
      return {
        layer,
        label: meta.fullName,
        valueText: val !== null && val !== undefined ? val.toFixed(1) : '--',
        unitText: meta.unit,
        categoryOrSubIndex: val !== null && val !== undefined ? 'Forecast concentration' : 'Not in hourly feed',
        isAvailable: val !== null && val !== undefined,
        isConcentration: true,
      };
    }
    return {
      layer,
      label: meta.fullName,
      valueText: '--',
      unitText: meta.unit,
      categoryOrSubIndex: 'Not provided in hourly forecast',
      isAvailable: false,
      isConcentration: true,
    };
  }

  if (layer === 'aqi') {
    const val = aqiResult?.aqi ?? null;
    return {
      layer,
      label: meta.fullName,
      valueText: val !== null ? String(val) : '--',
      unitText: aqiResult?.standardDisplayName || 'CPCB AQI',
      categoryOrSubIndex: aqiResult?.category || 'Unavailable',
      isAvailable: val !== null,
      isConcentration: false,
    };
  }

  const sub = aqiResult?.subIndices?.[layer];
  if (!sub || sub.concentration === null || sub.concentration === undefined || Number.isNaN(sub.concentration)) {
    return {
      layer,
      label: meta.fullName,
      valueText: '--',
      unitText: meta.unit,
      categoryOrSubIndex: 'Unavailable for this location',
      isAvailable: false,
      isConcentration: true,
    };
  }

  const formattedConc = layer === 'co' ? sub.concentration.toFixed(2) : sub.concentration.toFixed(1);
  return {
    layer,
    label: meta.fullName,
    valueText: formattedConc,
    unitText: sub.unit || meta.unit,
    categoryOrSubIndex:
      sub.subIndex !== null
        ? `Sub-index: ${sub.subIndex} (${sub.category || 'Calculated'})`
        : 'Concentration only',
    isAvailable: true,
    isConcentration: true,
  };
}

export interface CPCBLegendBand {
  category: string;
  range: string;
  color: string;
}

export const CPCB_LEGEND_BANDS: CPCBLegendBand[] = [
  { category: 'Good', range: '0–50', color: '#10B981' },
  { category: 'Satisfactory', range: '51–100', color: '#84CC16' },
  { category: 'Moderate', range: '101–200', color: '#F59E0B' },
  { category: 'Poor', range: '201–300', color: '#F97316' },
  { category: 'Very Poor', range: '301–400', color: '#EF4444' },
  { category: 'Severe', range: '401–500', color: '#7F1D1D' },
];

export interface CityComparisonItem {
  id: string;
  name: string;
  country: string;
  aqiText: string;
  standard: string;
  dataTypeLabel: string;
  isDirectlyComparable: boolean;
}

/**
 * Builds an honest comparison list between the selected city and preset reference cities,
 * explicitly flagging non-live preset baselines and cross-standard differences.
 */
export function buildCityComparisonItems(
  selectedName: string,
  selectedCountry: string,
  aqiResult: AQICalculationResult | null,
  referenceCities: GlobalCityPoint[]
): CityComparisonItem[] {
  const selectedItem: CityComparisonItem = {
    id: 'selected-city',
    name: selectedName,
    country: selectedCountry,
    aqiText: aqiResult?.aqi !== null && aqiResult?.aqi !== undefined ? String(aqiResult.aqi) : '--',
    standard: 'CPCB AQI',
    dataTypeLabel: aqiResult?.isDemonstrationData
      ? 'Demo sample'
      : aqiResult?.sourceType === 'OFFICIAL_CAAQMS_STATION'
        ? 'Station reading'
        : aqiResult?.sourceType === 'UNAVAILABLE' || !aqiResult
          ? 'Unavailable'
          : 'Modeled estimate',
    isDirectlyComparable: true,
  };

  const peers: CityComparisonItem[] = referenceCities.slice(0, 2).map((c) => {
    const std = c.aqiStandard || 'Reference';
    return {
      id: c.id,
      name: c.name,
      country: c.country,
      aqiText: c.aqi !== null && c.aqi !== undefined ? String(c.aqi) : '--',
      standard: std,
      dataTypeLabel: 'Preset reference (non-live)',
      isDirectlyComparable: std.toUpperCase().includes('CPCB'),
    };
  });

  return [selectedItem, ...peers];
}
