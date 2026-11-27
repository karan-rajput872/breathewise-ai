import { AQICategory, PollutantSubIndex, AQICalculationResult, RawPollutantData } from '../../types/air';

/**
 * Official Indian Central Pollution Control Board (CPCB) 2014 AQI Breakpoints.
 * Units:
 * - PM2.5, PM10, NO2, SO2, NH3 in µg/m³ (24-hour average or 1-hour active proxy)
 * - CO in mg/m³ (8-hour average proxy)
 * - O3 in µg/m³ (8-hour average proxy)
 */
interface BreakpointRange {
  bLow: number;
  bHigh: number;
  iLow: number;
  iHigh: number;
  category: AQICategory;
}

const CPCB_BREAKPOINTS: Record<string, BreakpointRange[]> = {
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
};

const POLLUTANT_METADATA: Record<string, { name: string; unit: string }> = {
  pm2_5: { name: 'Particulate Matter 2.5', unit: 'µg/m³' },
  pm10: { name: 'Particulate Matter 10', unit: 'µg/m³' },
  no2: { name: 'Nitrogen Dioxide', unit: 'µg/m³' },
  o3: { name: 'Ozone', unit: 'µg/m³' },
  so2: { name: 'Sulfur Dioxide', unit: 'µg/m³' },
  co: { name: 'Carbon Monoxide', unit: 'mg/m³' },
};

/**
 * Calculates a single pollutant's sub-index using linear interpolation.
 */
export function calculateSubIndex(pollutantKey: string, concentration: number | null | undefined): { subIndex: number | null; category: AQICategory | null } {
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
  if (aqi === null) return 'Moderate';
  if (aqi <= 50) return 'Good';
  if (aqi <= 100) return 'Satisfactory';
  if (aqi <= 200) return 'Moderate';
  if (aqi <= 300) return 'Poor';
  if (aqi <= 400) return 'Very Poor';
  return 'Severe';
}

export function getCategoryColor(category: AQICategory): string {
  switch (category) {
    case 'Good': return '#10B981'; // Emerald
    case 'Satisfactory': return '#84CC16'; // Lime
    case 'Moderate': return '#F59E0B'; // Amber
    case 'Poor': return '#F97316'; // Orange
    case 'Very Poor': return '#EF4444'; // Red
    case 'Severe':
    case 'Hazardous': return '#7F1D1D'; // Maroon / Deep Crimson
    default: return '#6B7280';
  }
}

export function getHealthStatements(category: AQICategory, dominant: string | null): { health: string; cautionary: string } {
  switch (category) {
    case 'Good':
      return {
        health: 'Minimal health impact. Air quality is considered satisfactory, and air pollution poses little or no risk.',
        cautionary: 'Ideal conditions for all outdoor activities, natural ventilation, and sports.'
      };
    case 'Satisfactory':
      return {
        health: 'Minor breathing discomfort to sensitive individuals (asthma or chronic respiratory conditions).',
        cautionary: 'Sensitive family members should monitor prolonged strenuous outdoor exertion.'
      };
    case 'Moderate':
      return {
        health: `Breathing discomfort to people with lung disease, asthma, and discomfort to children and older adults (Dominant pollutant: ${dominant || 'PM2.5'}).`,
        cautionary: 'Children and elderly should reduce prolonged high-intensity outdoor play during peak hours.'
      };
    case 'Poor':
      return {
        health: 'Breathing discomfort to most people on prolonged exposure. Significant risk for individuals with heart/lung disease.',
        cautionary: 'Limit outdoor morning walks and strenuous exercise. Keep windows closed during traffic peaks.'
      };
    case 'Very Poor':
      return {
        health: 'Respiratory illness on prolonged exposure. May trigger sudden asthma episodes and cardiovascular strain.',
        cautionary: 'Avoid outdoor exercise. Use certified N95/FFP2 masks outdoors and operate indoor air purifiers.'
      };
    case 'Severe':
    case 'Hazardous':
      return {
        health: 'Affects healthy people and seriously impacts those with existing diseases. Premature distress on mild physical movement.',
        cautionary: 'Remain strictly indoors. Avoid natural ventilation. Vulnerable family members must take emergency precautions.'
      };
    default:
      return {
        health: 'Moderate air pollution levels.',
        cautionary: 'Follow general outdoor exposure caution.'
      };
  }
}

/**
 * Evaluates Indian CPCB National AQI (2014 Protocol)
 * Strict requirement:
 * 1. At least 3 pollutants must be measured.
 * 2. At least one of them MUST be PM2.5 or PM10.
 * 3. Composite AQI = max(all available sub-indices).
 */
export function calculateCPCBAQI(
  pollutants: RawPollutantData,
  dataSource: string = 'Open-Meteo Air Quality Service',
  isDemo: boolean = false,
  timestamp?: string
): AQICalculationResult {
  const subIndices: Record<string, PollutantSubIndex> = {};
  let maxSubIndex = -1;
  let dominantPollutant: string | null = null;
  let validCount = 0;
  let hasPM = false;

  const pollutantKeys: (keyof RawPollutantData)[] = ['pm2_5', 'pm10', 'no2', 'o3', 'so2', 'co'];

  for (const key of pollutantKeys) {
    const conc = pollutants[key];
    const meta = POLLUTANT_METADATA[key] || { name: key.toUpperCase(), unit: 'µg/m³' };

    if (conc !== undefined && conc !== null && !isNaN(conc)) {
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

  const hasSufficientData = validCount >= 3 && hasPM;
  const aqi = hasSufficientData && maxSubIndex >= 0 ? maxSubIndex : (maxSubIndex >= 0 ? maxSubIndex : null);
  const category = getCategoryFromAQI(aqi);
  const statements = getHealthStatements(category, dominantPollutant);

  return {
    aqi,
    category,
    standard: 'CPCB_INDIA',
    standardDisplayName: 'Indian National Air Quality Index (CPCB 2014 Standard)',
    dominantPollutant,
    subIndices,
    isDemonstrationData: isDemo,
    dataSource,
    dataTimestamp: timestamp || '2026-11-27T00:00:00.000Z',
    calculatedAt: timestamp || '2026-11-27T00:00:00.000Z',
    healthStatement: statements.health,
    cautionaryStatement: statements.cautionary,
    colorCode: getCategoryColor(category),
    dataCompleteness: {
      totalPollutantsProvided: validCount,
      hasParticulateMatter: hasPM,
      hasSufficientDataForStandard: hasSufficientData,
      missingMandatory: [
        ...(hasPM ? [] : ['Particulate Matter (PM2.5 or PM10)']),
        ...(validCount < 3 ? [`${3 - validCount} additional pollutant parameter(s)`] : [])
      ],
      explanation: hasSufficientData
        ? 'Data satisfies CPCB criteria: minimum 3 pollutants verified with active particulate matter.'
        : 'Note: CPCB standard requires at least 3 pollutants including PM2.5 or PM10. Value shown is an indicative sub-index proxy.'
    }
  };
}
