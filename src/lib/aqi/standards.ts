import { AQIStandard, AQICategory } from '../../types/air';

export interface RegionalStandardInfo {
  standard: AQIStandard;
  label: string;
  note: string;
}

const EU_COUNTRY_CODES = new Set([
  'AT', 'BE', 'BG', 'HR', 'CY', 'CZ', 'DK', 'EE', 'FI', 'FR',
  'DE', 'GR', 'HU', 'IE', 'IT', 'LV', 'LT', 'LU', 'MT', 'NL',
  'PL', 'PT', 'RO', 'SK', 'SI', 'ES', 'SE', 'GB', 'CH', 'NO',
]);

/**
 * Identifies the primary national/regional AQI standard for a country code
 * without mixing incompatible scales.
 */
export function identifyRegionalAQIStandard(countryCode?: string | null): RegionalStandardInfo {
  const code = (countryCode || '').trim().toUpperCase();
  if (code === 'IN') {
    return {
      standard: 'CPCB_INDIA',
      label: 'Indian CPCB 2014 Standard',
      note: 'Uses Indian CPCB 2014 breakpoints (0–500 scale).',
    };
  }
  if (code === 'US' || code === 'CA') {
    return {
      standard: 'US_EPA',
      label: 'US EPA AQI (Reference)',
      note: 'Primary dashboard uses CPCB 2014 scale; US EPA PM2.5 conversion is shown separately and is not directly interchangeable with CPCB.',
    };
  }
  if (EU_COUNTRY_CODES.has(code)) {
    return {
      standard: 'EUROPEAN_AQI',
      label: 'European AQI (Reference)',
      note: 'Primary dashboard uses CPCB 2014 scale for consistency; European AQI uses a separate 1–6 band scale and is not directly comparable.',
    };
  }
  return {
    standard: 'CPCB_INDIA',
    label: 'CPCB 2014 Reference Scale',
    note: 'Evaluated on the CPCB 2014 scale for consistent interpretation across locations.',
  };
}

interface EPABreakpoint {
  bLow: number;
  bHigh: number;
  iLow: number;
  iHigh: number;
  category: string;
}

const US_EPA_PM25_BREAKPOINTS: EPABreakpoint[] = [
  { bLow: 0.0, bHigh: 9.0, iLow: 0, iHigh: 50, category: 'Good' },
  { bLow: 9.1, bHigh: 35.4, iLow: 51, iHigh: 100, category: 'Moderate' },
  { bLow: 35.5, bHigh: 55.4, iLow: 101, iHigh: 150, category: 'Unhealthy for Sensitive Groups' },
  { bLow: 55.5, bHigh: 125.4, iLow: 151, iHigh: 200, category: 'Unhealthy' },
  { bLow: 125.5, bHigh: 225.4, iLow: 201, iHigh: 300, category: 'Very Unhealthy' },
  { bLow: 225.5, bHigh: 500.4, iLow: 301, iHigh: 500, category: 'Hazardous' },
];

/**
 * Computes US EPA PM2.5 AQI (2024 revised breakpoints) for international comparison
 * without altering the primary CPCB 2014 engine.
 */
export function calculateUSEPAPM25AQI(
  pm25UgM3: number | null | undefined
): { aqi: number | null; category: string } {
  if (pm25UgM3 === null || pm25UgM3 === undefined || !Number.isFinite(pm25UgM3) || pm25UgM3 < 0) {
    return { aqi: null, category: 'Unavailable' };
  }
  const truncated = Math.floor(pm25UgM3 * 10) / 10;
  if (truncated > 500.4) {
    return { aqi: 500, category: 'Hazardous' };
  }
  for (const b of US_EPA_PM25_BREAKPOINTS) {
    if (truncated >= b.bLow && truncated <= b.bHigh) {
      const val = Math.round(((b.iHigh - b.iLow) / (b.bHigh - b.bLow)) * (truncated - b.bLow) + b.iLow);
      return { aqi: val, category: b.category };
    }
  }
  return { aqi: null, category: 'Unavailable' };
}

export interface NearbyStationRecord {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
  distanceKm: number;
  provider: string;
  lastUpdated: string | null;
  parameters: string[];
  isPhysicalStation: true;
}

export interface HistoricalTrendPoint {
  timestamp: string;
  pm2_5: number | null;
  pm10: number | null;
  cpcbCategory: AQICategory | null;
}

export interface HistoricalTrendResponse {
  period: '24h' | '7d' | '30d';
  provider: string;
  dataType: 'modeled_historical';
  timezone: string | null;
  retrievalTime: string;
  points: HistoricalTrendPoint[];
  summary: {
    pm25Avg: number | null;
    pm25Max: number | null;
    pm10Avg: number | null;
    validHours: number;
    totalHours: number;
  };
}
