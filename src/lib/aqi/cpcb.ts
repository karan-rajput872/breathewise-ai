import {
  AQICategory,
  PollutantSubIndex,
  AQICalculationResult,
  RawPollutantData,
  DataSourceType,
  DataQualityStatus,
  DataFreshnessStatus,
} from '../../types/air';

/**
 * Official Indian Central Pollution Control Board (CPCB) 2014 AQI Breakpoints.
 * Scientific Units & Standards:
 * - PM2.5 (24-hr): µg/m³
 * - PM10 (24-hr): µg/m³
 * - NO2 (24-hr): µg/m³
 * - O3 (8-hr / 1-hr): µg/m³
 * - SO2 (24-hr): µg/m³
 * - CO (8-hr): mg/m³
 * - NH3 (Ammonia, 24-hr): µg/m³
 * - Lead (Pb, 24-hr): µg/m³
 */
interface BreakpointRange {
  bLow: number;
  bHigh: number;
  iLow: number;
  iHigh: number;
  category: AQICategory;
}

export const CPCB_BREAKPOINTS: Record<string, BreakpointRange[]> = {
  pm2_5: [
    { bLow: 0, bHigh: 30, iLow: 0, iHigh: 50, category: 'Good' },
    { bLow: 31, bHigh: 60, iLow: 51, iHigh: 100, category: 'Satisfactory' },
    { bLow: 61, bHigh: 90, iLow: 101, iHigh: 200, category: 'Moderate' },
    { bLow: 91, bHigh: 120, iLow: 201, iHigh: 300, category: 'Poor' },
    { bLow: 121, bHigh: 250, iLow: 301, iHigh: 400, category: 'Very Poor' },
    { bLow: 251, bHigh: 500, iLow: 401, iHigh: 500, category: 'Severe' },
  ],
  pm10: [
    { bLow: 0, bHigh: 50, iLow: 0, iHigh: 50, category: 'Good' },
    { bLow: 51, bHigh: 100, iLow: 51, iHigh: 100, category: 'Satisfactory' },
    { bLow: 101, bHigh: 250, iLow: 101, iHigh: 200, category: 'Moderate' },
    { bLow: 251, bHigh: 350, iLow: 201, iHigh: 300, category: 'Poor' },
    { bLow: 351, bHigh: 430, iLow: 301, iHigh: 400, category: 'Very Poor' },
    { bLow: 431, bHigh: 600, iLow: 401, iHigh: 500, category: 'Severe' },
  ],
  no2: [
    { bLow: 0, bHigh: 40, iLow: 0, iHigh: 50, category: 'Good' },
    { bLow: 41, bHigh: 80, iLow: 51, iHigh: 100, category: 'Satisfactory' },
    { bLow: 81, bHigh: 180, iLow: 101, iHigh: 200, category: 'Moderate' },
    { bLow: 181, bHigh: 280, iLow: 201, iHigh: 300, category: 'Poor' },
    { bLow: 281, bHigh: 400, iLow: 301, iHigh: 400, category: 'Very Poor' },
    { bLow: 401, bHigh: 1000, iLow: 401, iHigh: 500, category: 'Severe' },
  ],
  o3: [
    { bLow: 0, bHigh: 50, iLow: 0, iHigh: 50, category: 'Good' },
    { bLow: 51, bHigh: 100, iLow: 51, iHigh: 100, category: 'Satisfactory' },
    { bLow: 101, bHigh: 168, iLow: 101, iHigh: 200, category: 'Moderate' },
    { bLow: 169, bHigh: 208, iLow: 201, iHigh: 300, category: 'Poor' },
    { bLow: 209, bHigh: 748, iLow: 301, iHigh: 400, category: 'Very Poor' },
    { bLow: 749, bHigh: 1000, iLow: 401, iHigh: 500, category: 'Severe' },
  ],
  so2: [
    { bLow: 0, bHigh: 40, iLow: 0, iHigh: 50, category: 'Good' },
    { bLow: 41, bHigh: 80, iLow: 51, iHigh: 100, category: 'Satisfactory' },
    { bLow: 81, bHigh: 380, iLow: 101, iHigh: 200, category: 'Moderate' },
    { bLow: 381, bHigh: 800, iLow: 201, iHigh: 300, category: 'Poor' },
    { bLow: 801, bHigh: 1600, iLow: 301, iHigh: 400, category: 'Very Poor' },
    { bLow: 1601, bHigh: 2500, iLow: 401, iHigh: 500, category: 'Severe' },
  ],
  co: [
    { bLow: 0, bHigh: 1.0, iLow: 0, iHigh: 50, category: 'Good' },
    { bLow: 1.1, bHigh: 2.0, iLow: 51, iHigh: 100, category: 'Satisfactory' },
    { bLow: 2.1, bHigh: 10.0, iLow: 101, iHigh: 200, category: 'Moderate' },
    { bLow: 10.1, bHigh: 17.0, iLow: 201, iHigh: 300, category: 'Poor' },
    { bLow: 17.1, bHigh: 34.0, iLow: 301, iHigh: 400, category: 'Very Poor' },
    { bLow: 34.1, bHigh: 50.0, iLow: 401, iHigh: 500, category: 'Severe' },
  ],
  nh3: [
    { bLow: 0, bHigh: 200, iLow: 0, iHigh: 50, category: 'Good' },
    { bLow: 201, bHigh: 400, iLow: 51, iHigh: 100, category: 'Satisfactory' },
    { bLow: 401, bHigh: 800, iLow: 101, iHigh: 200, category: 'Moderate' },
    { bLow: 801, bHigh: 1200, iLow: 201, iHigh: 300, category: 'Poor' },
    { bLow: 1201, bHigh: 1800, iLow: 301, iHigh: 400, category: 'Very Poor' },
    { bLow: 1801, bHigh: 2500, iLow: 401, iHigh: 500, category: 'Severe' },
  ],
  lead: [
    { bLow: 0, bHigh: 0.5, iLow: 0, iHigh: 50, category: 'Good' },
    { bLow: 0.6, bHigh: 1.0, iLow: 51, iHigh: 100, category: 'Satisfactory' },
    { bLow: 1.1, bHigh: 2.0, iLow: 101, iHigh: 200, category: 'Moderate' },
    { bLow: 2.1, bHigh: 3.0, iLow: 201, iHigh: 300, category: 'Poor' },
    { bLow: 3.1, bHigh: 3.5, iLow: 301, iHigh: 400, category: 'Very Poor' },
    { bLow: 3.6, bHigh: 5.0, iLow: 401, iHigh: 500, category: 'Severe' },
  ],
};

export const POLLUTANT_METADATA: Record<string, { name: string; unit: string; formula: string }> = {
  pm2_5: { name: 'Particulate Matter 2.5', unit: 'µg/m³', formula: 'PM₂.₅' },
  pm10: { name: 'Particulate Matter 10', unit: 'µg/m³', formula: 'PM₁₀' },
  no2: { name: 'Nitrogen Dioxide', unit: 'µg/m³', formula: 'NO₂' },
  o3: { name: 'Ozone', unit: 'µg/m³', formula: 'O₃' },
  so2: { name: 'Sulfur Dioxide', unit: 'µg/m³', formula: 'SO₂' },
  co: { name: 'Carbon Monoxide', unit: 'mg/m³', formula: 'CO' },
  nh3: { name: 'Ammonia', unit: 'µg/m³', formula: 'NH₃' },
  lead: { name: 'Lead', unit: 'µg/m³', formula: 'Pb' },
};

/**
 * Calculates a single pollutant's sub-index using official CPCB linear interpolation formula:
 * I_p = I_low + ((I_high - I_low) / (B_high - B_low)) * (C_p - B_low)
 */
export function calculateSubIndex(
  pollutantKey: string,
  concentration: number | null | undefined
): { subIndex: number | null; category: AQICategory | null } {
  if (concentration === null || concentration === undefined || isNaN(concentration) || concentration < 0) {
    return { subIndex: null, category: null };
  }

  const brackets = CPCB_BREAKPOINTS[pollutantKey];
  if (!brackets) {
    return { subIndex: null, category: null };
  }

  // Cap beyond max bracket to Severe (500)
  const maxBracket = brackets[brackets.length - 1];
  if (concentration > maxBracket.bHigh) {
    return { subIndex: 500, category: 'Severe' };
  }

  for (const b of brackets) {
    if (concentration >= b.bLow && concentration <= b.bHigh) {
      const sub = Math.round(
        b.iLow + ((b.iHigh - b.iLow) / (b.bHigh - b.bLow)) * (concentration - b.bLow)
      );
      return { subIndex: sub, category: b.category };
    }
  }

  return { subIndex: null, category: null };
}

export function getCategoryFromAQI(aqi: number | null): AQICategory {
  if (aqi === null) return 'Insufficient Data';
  if (aqi <= 50) return 'Good';
  if (aqi <= 100) return 'Satisfactory';
  if (aqi <= 200) return 'Moderate';
  if (aqi <= 300) return 'Poor';
  if (aqi <= 400) return 'Very Poor';
  return 'Severe';
}

export function getCategoryColor(category: AQICategory): string {
  switch (category) {
    case 'Good':
      return '#10B981'; // Emerald
    case 'Satisfactory':
      return '#84CC16'; // Lime
    case 'Moderate':
      return '#F59E0B'; // Amber
    case 'Poor':
      return '#F97316'; // Orange
    case 'Very Poor':
      return '#EF4444'; // Red
    case 'Severe':
    case 'Hazardous':
      return '#7F1D1D'; // Maroon / Deep Crimson
    case 'Insufficient Data':
    default:
      return '#64748B'; // Neutral Slate
  }
}

export function getHealthStatements(
  category: AQICategory,
  dominant: string | null
): { health: string; cautionary: string } {
  switch (category) {
    case 'Good':
      return {
        health: 'Minimal health impact. Air quality is considered satisfactory, and ambient pollution poses negligible risk.',
        cautionary: 'Ideal atmospheric conditions for all outdoor activities, active sports, and unrestricted natural ventilation.'
      };
    case 'Satisfactory':
      return {
        health: 'Minor breathing discomfort to sensitive individuals (asthma or chronic respiratory conditions).',
        cautionary: 'Sensitive family members should monitor prolonged strenuous outdoor exertion during morning hours.'
      };
    case 'Moderate':
      return {
        health: `Breathing discomfort to people with lung disease, asthma, and discomfort to children and older adults (Dominant pollutant: ${dominant || 'PM2.5'}).`,
        cautionary: 'Children and older adults should reduce prolonged high-intensity outdoor exercise during heavy traffic periods.'
      };
    case 'Poor':
      return {
        health: 'Breathing discomfort to most people on prolonged exposure. Significant risk for individuals with heart or pulmonary conditions.',
        cautionary: 'Limit outdoor morning walks and strenuous exercise. Keep windows sealed during peak traffic hours.'
      };
    case 'Very Poor':
      return {
        health: 'Respiratory illness on prolonged exposure. May trigger sudden asthma episodes and acute cardiovascular strain.',
        cautionary: 'Avoid outdoor exercise. Use certified N95/FFP2 masks outdoors and operate indoor air purifiers with true HEPA filtration.'
      };
    case 'Severe':
    case 'Hazardous':
      return {
        health: 'Affects healthy individuals and seriously impacts those with underlying disease. Immediate pulmonary distress on light exertion.',
        cautionary: 'Remain strictly indoors. Avoid natural ventilation. Vulnerable family members must follow emergency medical plans.'
      };
    case 'Insufficient Data':
    default:
      return {
        health: 'Insufficient data for a valid CPCB AQI calculation. Indian CPCB 2014 standard requires at least 3 monitored pollutants including PM2.5 or PM10.',
        cautionary: 'Review available individual pollutant sub-indices below for indicative local exposure assessment.'
      };
  }
}

export interface CalculateCPCBAQIOptions {
  dataSource?: string;
  sourceType?: DataSourceType;
  qualityStatus?: DataQualityStatus;
  freshnessStatus?: DataFreshnessStatus;
  isDemo?: boolean;
  timestamp?: string;
  stationOrGridName?: string;
  stationCoordinates?: { latitude: number; longitude: number };
  distanceKm?: number;
}

/**
 * Evaluates Indian CPCB National AQI (2014 Protocol)
 * Strict Official Requirements:
 * 1. At least 3 pollutants must be measured.
 * 2. At least one of them MUST be PM2.5 or PM10.
 * 3. Composite AQI = max(all available sub-indices).
 * If the minimum criteria are NOT satisfied, composite AQI is explicitly null.
 */
export function calculateCPCBAQI(
  pollutants: RawPollutantData,
  options: CalculateCPCBAQIOptions | string = {},
  deprecatedIsDemo: boolean = false,
  deprecatedTimestamp?: string
): AQICalculationResult {
  // Support both legacy positional arguments and modern options object
  const opts: CalculateCPCBAQIOptions =
    typeof options === 'string'
      ? {
        dataSource: options,
        isDemo: deprecatedIsDemo,
        timestamp: deprecatedTimestamp,
      }
      : options;

  const dataSource = opts.dataSource || 'Open-Meteo High-Resolution Atmospheric Model Grid';
  const sourceType = opts.sourceType || (opts.isDemo ? 'DEMONSTRATION' : 'ATMOSPHERIC_MODEL_GRID');
  const qualityStatus = opts.qualityStatus || (opts.isDemo ? 'SYNTHETIC_DEMO' : 'ESTIMATED');
  const freshnessStatus = opts.freshnessStatus || (opts.isDemo ? 'OFFLINE' : 'LIVE');
  const isDemo = opts.isDemo ?? false;
  const timestamp = opts.timestamp || new Date().toISOString();

  const subIndices: Record<string, PollutantSubIndex> = {};
  let maxSubIndex = -1;
  let dominantPollutant: string | null = null;
  let validCount = 0;
  let hasPM = false;

  const pollutantKeys: (keyof RawPollutantData)[] = [
    'pm2_5',
    'pm10',
    'no2',
    'o3',
    'so2',
    'co',
    'nh3',
    'lead'
  ];

  for (const key of pollutantKeys) {
    const conc = pollutants[key];
    const meta = POLLUTANT_METADATA[key] || { name: key.toUpperCase(), unit: 'µg/m³', formula: key.toUpperCase() };

    if (conc !== undefined && conc !== null && !isNaN(conc) && conc >= 0) {
      const { subIndex, category } = calculateSubIndex(key, conc);
      if (subIndex !== null) {
        validCount++;
        if (key === 'pm2_5' || key === 'pm10') {
          hasPM = true;
        }

        if (subIndex > maxSubIndex) {
          maxSubIndex = subIndex;
          dominantPollutant = meta.name;
        }

        subIndices[key] = {
          pollutant: key,
          name: meta.name,
          concentration: conc,
          unit: meta.unit,
          subIndex,
          category,
          dominant: false,
          statusText: category || 'Calculated',
        };
      }
    }
  }

  // Mark dominant
  for (const key in subIndices) {
    if (subIndices[key].subIndex === maxSubIndex) {
      subIndices[key].dominant = true;
    }
  }

  // Scientific Truth: CPCB AQI is valid ONLY if validCount >= 3 AND hasPM is true
  const hasSufficientData = validCount >= 3 && hasPM;
  const aqi: number | null = hasSufficientData && maxSubIndex >= 0 ? maxSubIndex : null;
  const category: AQICategory = hasSufficientData && aqi !== null ? getCategoryFromAQI(aqi) : 'Insufficient Data';
  const statements = getHealthStatements(category, dominantPollutant);

  let standardDisplayName = 'Indian National Air Quality Index (CPCB 2014 Standard)';
  if (sourceType === 'DEMONSTRATION' || isDemo) {
    standardDisplayName = 'Sample CPCB AQI (Reference Demo)';
  } else if (sourceType === 'UNAVAILABLE') {
    standardDisplayName = 'CPCB 2014 Standard (Reading Unavailable)';
  } else if (sourceType === 'ATMOSPHERIC_MODEL_GRID' || qualityStatus === 'ESTIMATED') {
    standardDisplayName = 'Estimated CPCB AQI (Indian CPCB 2014 Formula)';
  }

  return {
    aqi,
    category,
    standard: 'CPCB_INDIA',
    standardDisplayName,
    dominantPollutant: hasSufficientData ? dominantPollutant : (dominantPollutant ? `${dominantPollutant} (Indicative Only)` : null),
    subIndices,
    isDemonstrationData: isDemo,
    dataSource,
    sourceType,
    qualityStatus,
    freshnessStatus,
    dataTimestamp: timestamp,
    calculatedAt: timestamp,
    healthStatement: statements.health,
    cautionaryStatement: statements.cautionary,
    colorCode: getCategoryColor(category),
    stationOrGridName: opts.stationOrGridName,
    stationCoordinates: opts.stationCoordinates,
    distanceKm: opts.distanceKm,
    dataCompleteness: {
      totalPollutantsProvided: validCount,
      hasParticulateMatter: hasPM,
      hasSufficientDataForStandard: hasSufficientData,
      missingMandatory: [
        ...(hasPM ? [] : ['Particulate Matter (PM2.5 or PM10)']),
        ...(validCount < 3 ? [`${3 - validCount} additional pollutant parameter(s)`] : [])
      ],
      explanation: hasSufficientData
        ? 'Data satisfies CPCB criteria: minimum 3 pollutants verified including active particulate matter.'
        : 'CPCB 2014 standard requires at least 3 pollutants including PM2.5 or PM10. Composite AQI cannot be calculated; individual sub-indices are shown for reference.'
    }
  };
}
