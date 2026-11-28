/**
 * Boundary-Layer Stagnation Index Calculator
 *
 * Scientific Basis & Meteorological Methodology:
 * - Air pollution stagnation is primarily governed by two atmospheric processes:
 *   1. Horizontal Advection: Governed by 10-meter surface wind velocity.
 *      Winds < 6 km/h (≈1.67 m/s) severely inhibit horizontal transport of vehicular and industrial emissions.
 *      Winds ≥ 14 km/h facilitate continuous atmospheric dispersion across urban sectors.
 *   2. Vertical Atmospheric Stability & Radiation Cooling:
 *      A small surface dew-point depression (T_ambient - T_dewpoint ≤ 2.0°C) combined with high relative
 *      humidity indicates surface air saturation, strongly associated with nocturnal radiation cooling.
 *      CRITICAL SCIENTIFIC NOTE: Low dew-point depression indicates near-surface moisture saturation.
 *      It does NOT independently establish the presence of an atmospheric inversion layer aloft.
 *   3. Diurnal Boundary-Layer Dynamics (Selected City Civil Time):
 *      Nocturnal surface cooling (typically 21:00 to 07:00 city local civil time) stabilizes the shallow surface boundary layer,
 *      capping emissions beneath a nocturnal temperature inversion. Convective midday solar heating (11:00 to 16:00)
 *      initiates turbulent vertical thermals that break surface inversions and promote dilution.
 *
 * Mathematical Normalization:
 * - Wind Component (W ∈ [0, 50]): W = max(0, min(50, 50 * (1 - windSpeed / 14)))
 * - Saturation / Dew Point Depression Component (M ∈ [0, 30]):
 *     ΔT = max(0, temp - dewPoint)
 *     M = max(0, min(30, 30 * (1 - ΔT / 8)))
 * - Diurnal Factor (D ∈ [0, 20]):
 *     Nocturnal window (21:00 - 06:59) = 20
 *     Morning transition (07:00 - 10:59) = 10
 *     Convective afternoon (11:00 - 16:59) = 0
 *     Evening transition (17:00 - 20:59) = 12
 * - Total Stagnation Score = round(W + M + D) ∈ [0, 100]
 *
 * IMPORTANT SCIENTIFIC DISCLAIMER & LIMITATIONS:
 * - Indicative heuristic index (0–100) combining surface wind, dew-point depression and diurnal mixing.
 *   It is NOT an empirical atmospheric inversion probability or a validated dispersion model.
 * - Low dew-point depression indicates near-surface moisture saturation. It does not independently establish
 *   the presence of an atmospheric inversion layer aloft.
 * - Weights and thresholds are heuristic parameters derived from boundary-layer meteorology principles and
 *   have not been empirically calibrated against radiosonde or upper-air sounding observations.
 * - If core meteorological telemetry is unavailable, it explicitly yields null / insufficient data.
 */

export type StagnationCategory =
  | 'Good Dispersion'
  | 'Moderate Dispersion'
  | 'Elevated Stagnation'
  | 'Severe Boundary-Layer Trapping'
  | 'Insufficient Data';

export interface StagnationCalculationInputs {
  windSpeedKmH: number | null | undefined;
  temperatureC: number | null | undefined;
  dewPointC: number | null | undefined;
  hourOfDay?: number | null; // Explicit local civil hour 0-23
  timeZone?: string | null;  // IANA timezone e.g. 'Asia/Kolkata', 'Asia/Tokyo', 'America/New_York'
  referenceDate?: Date;      // Reference timestamp for timezone evaluation (defaults to now)
}

export interface StagnationIndexResult {
  score: number | null; // 0 to 100 index (not a percentage/probability)
  category: StagnationCategory;
  ventilationStatus: string;
  scientificExplanation: string;
  disclaimer: string;
  isSufficientData: boolean;
  isDiurnalResolved: boolean;
  resolvedHour: number | null;
  components: {
    windPenalty: number;
    saturationPenalty: number;
    diurnalPenalty: number;
  } | null;
}

export const SCIENTIFIC_STAGNATION_DISCLAIMER =
  'Indicative heuristic index (0–100) combining surface wind, dew-point depression and diurnal mixing. It is not an empirical atmospheric inversion probability or a validated dispersion model. Low dew-point depression indicates near-surface moisture saturation. It does not independently establish the presence of an atmospheric inversion layer aloft. Weights and thresholds are heuristic parameters and have not been empirically calibrated against radiosonde or upper-air sounding observations.';

/**
 * Safely resolves the city's civil local hour (0–23) using Intl.DateTimeFormat with an explicit IANA timezone.
 * Returns null if timezone is missing, invalid, or cannot be resolved.
 */
export function getCityLocalHour(timeZone?: string | null, referenceDate: Date = new Date()): number | null {
  if (!timeZone || typeof timeZone !== 'string' || timeZone.trim().length === 0) {
    return null;
  }
  try {
    const formatter = new Intl.DateTimeFormat('en-US', {
      timeZone: timeZone.trim(),
      hour: 'numeric',
      hour12: false,
    });
    const parts = formatter.formatToParts(referenceDate);
    const hourPart = parts.find((p) => p.type === 'hour');
    if (!hourPart) return null;
    const hour = parseInt(hourPart.value, 10);
    // In en-US hour12: false, 24 can be returned for midnight in some implementations; normalize to 0-23
    return isNaN(hour) ? null : hour % 24;
  } catch {
    // Gracefully catch invalid IANA timezone strings without throwing
    return null;
  }
}

/**
 * Resolves the canonical IANA timezone for a location using explicit metadata,
 * Open-Meteo response, known global monitoring cities, or country/city mapping.
 * Returns null if the timezone cannot be reliably determined.
 */
export function resolveCityTimezone(
  cityName?: string | null,
  countryName?: string | null,
  explicitTimezone?: string | null
): string | null {
  // 1. Explicit validated IANA timezone (e.g. from Open-Meteo weather response)
  if (explicitTimezone && typeof explicitTimezone === 'string' && explicitTimezone.trim().length > 0) {
    try {
      // Validate that Intl accepts the timezone
      new Intl.DateTimeFormat('en-US', { timeZone: explicitTimezone.trim() });
      return explicitTimezone.trim();
    } catch {
      // Invalid string; continue to fallback lookup
    }
  }

  const city = (cityName || '').toLowerCase().trim();
  const country = (countryName || '').toLowerCase().trim();

  // 2. Canonical IANA mappings for global metropolitan monitoring stations
  if (city.includes('delhi') || city.includes('noida') || city.includes('gurgaon') || city.includes('ghaziabad') ||
    city.includes('mumbai') || city.includes('kolkata') || city.includes('bengaluru') || city.includes('bangalore') ||
    city.includes('hyderabad') || city.includes('chennai') || city.includes('pune') || city.includes('ahmedabad') ||
    city.includes('lucknow') || city.includes('jaipur') || city.includes('patna')) {
    return 'Asia/Kolkata';
  }
  if (city.includes('new york') || city.includes('nyc')) return 'America/New_York';
  if (city.includes('los angeles') || city.includes('san francisco')) return 'America/Los_Angeles';
  if (city.includes('tokyo') || city.includes('osaka') || city.includes('kyoto')) return 'Asia/Tokyo';
  if (city.includes('london') || city.includes('manchester') || city.includes('birmingham')) return 'Europe/London';
  if (city.includes('paris') || city.includes('lyon') || city.includes('marseille')) return 'Europe/Paris';
  if (city.includes('jakarta') || city.includes('surabaya')) return 'Asia/Jakarta';
  if (city.includes('cairo') || city.includes('alexandria')) return 'Africa/Cairo';
  if (city.includes('dhaka') || city.includes('chittagong')) return 'Asia/Dhaka';
  if (city.includes('lahore') || city.includes('karachi') || city.includes('islamabad')) return 'Asia/Karachi';
  if (city.includes('beijing') || city.includes('shanghai') || city.includes('guangzhou')) return 'Asia/Shanghai';
  if (city.includes('são paulo') || city.includes('sao paulo') || city.includes('rio')) return 'America/Sao_Paulo';
  if (city.includes('dubai') || city.includes('abu dhabi')) return 'Asia/Dubai';
  if (city.includes('sydney') || city.includes('melbourne') || city.includes('brisbane')) return 'Australia/Sydney';

  // 3. Country-level single-timezone fallbacks
  if (country === 'india') return 'Asia/Kolkata';
  if (country === 'japan') return 'Asia/Tokyo';
  if (country === 'united kingdom' || country === 'uk' || country === 'britain') return 'Europe/London';
  if (country === 'france') return 'Europe/Paris';
  if (country === 'egypt') return 'Africa/Cairo';
  if (country === 'bangladesh') return 'Asia/Dhaka';
  if (country === 'pakistan') return 'Asia/Karachi';
  if (country === 'china') return 'Asia/Shanghai';
  if (country === 'united arab emirates' || country === 'uae') return 'Asia/Dubai';

  return null;
}

export function calculateBoundaryLayerStagnationIndex(
  inputs: StagnationCalculationInputs
): StagnationIndexResult {
  const { windSpeedKmH, temperatureC, dewPointC, hourOfDay, timeZone, referenceDate } = inputs;

  // Scientific Truth: Require valid numerical inputs for all core meteorological parameters
  if (
    windSpeedKmH === null ||
    windSpeedKmH === undefined ||
    isNaN(windSpeedKmH) ||
    temperatureC === null ||
    temperatureC === undefined ||
    isNaN(temperatureC) ||
    dewPointC === null ||
    dewPointC === undefined ||
    isNaN(dewPointC)
  ) {
    return {
      score: null,
      category: 'Insufficient Data',
      ventilationStatus: 'Telemetry Unavailable',
      scientificExplanation:
        'Insufficient meteorological parameters to evaluate boundary-layer stagnation. Requires surface wind velocity, ambient dry-bulb temperature, and thermodynamic dew point.',
      disclaimer: SCIENTIFIC_STAGNATION_DISCLAIMER,
      isSufficientData: false,
      isDiurnalResolved: false,
      resolvedHour: null,
      components: null,
    };
  }

  // 1. Wind Component: 0 to 50
  // Winds >= 14 km/h yield 0 penalty. Calm wind (0 km/h) yields 50.
  const clampedWind = Math.max(0, windSpeedKmH);
  const windPenalty = Number(Math.max(0, Math.min(50, 50 * (1 - clampedWind / 14))).toFixed(1));

  // 2. Saturation / Dew Point Depression Component: 0 to 30
  // Dew point depression deltaT = T - T_dew
  const deltaT = Math.max(0, temperatureC - dewPointC);
  // When deltaT <= 1°C, near 100% RH; penalty approaches 30. When deltaT >= 8°C, dry air penalty is 0.
  const saturationPenalty = Number(Math.max(0, Math.min(30, 30 * (1 - deltaT / 8))).toFixed(1));

  // 3. Diurnal Factor (0 to 20): Resolved from selected city's local civil hour
  let resolvedHour: number | null = null;
  if (typeof hourOfDay === 'number' && !isNaN(hourOfDay)) {
    resolvedHour = ((hourOfDay % 24) + 24) % 24;
  } else if (timeZone) {
    resolvedHour = getCityLocalHour(timeZone, referenceDate ?? new Date());
  }

  let diurnalPenalty: number;
  let isDiurnalResolved = false;

  if (resolvedHour !== null) {
    isDiurnalResolved = true;
    if (resolvedHour >= 21 || resolvedHour < 7) {
      // Nocturnal stable boundary layer
      diurnalPenalty = 20;
    } else if (resolvedHour >= 7 && resolvedHour < 11) {
      // Morning breakup transition
      diurnalPenalty = 10;
    } else if (resolvedHour >= 11 && resolvedHour < 17) {
      // Convective thermal mixing window
      diurnalPenalty = 0;
    } else {
      // Evening cooling transition
      diurnalPenalty = 12;
    }
  } else {
    // Documented Neutral Fallback: When city timezone cannot be determined,
    // assign neutral 10 penalty to avoid biasing toward night or afternoon
    diurnalPenalty = 10;
    isDiurnalResolved = false;
  }

  const rawScore = Math.round(windPenalty + saturationPenalty + diurnalPenalty);
  const score = Math.max(0, Math.min(100, rawScore));

  let category: StagnationCategory;
  let ventilationStatus: string;
  let scientificExplanation: string;

  if (score <= 30) {
    category = 'Good Dispersion';
    ventilationStatus = 'Active Horizontal & Convective Mixing';
    scientificExplanation =
      'Surface winds and thermal turbulence promote rapid particulate dilution across the planetary boundary layer.';
  } else if (score <= 60) {
    category = 'Moderate Dispersion';
    ventilationStatus = 'Balanced Atmospheric Transport';
    scientificExplanation =
      'Moderate boundary-layer ventilation. Particulate accumulation is limited to local micro-corridors.';
  } else if (score <= 80) {
    category = 'Elevated Stagnation';
    ventilationStatus = 'Restricted Boundary Ventilation';
    scientificExplanation =
      'Light surface winds and nocturnal/moist stability restrict vertical convective exchange, concentrating near-ground emissions.';
  } else {
    category = 'Severe Boundary-Layer Trapping';
    ventilationStatus = 'Ground Stagnation & Thermal Cap';
    scientificExplanation =
      'Calm surface air and near-saturation thermal depression create high nocturnal inversion potential, trapping combustion aerosols near breathing height.';
  }

  if (!isDiurnalResolved) {
    scientificExplanation += ' (Diurnal factor evaluated using documented neutral baseline due to undetermined city timezone).';
  }

  return {
    score,
    category,
    ventilationStatus,
    scientificExplanation,
    disclaimer: SCIENTIFIC_STAGNATION_DISCLAIMER,
    isSufficientData: true,
    isDiurnalResolved,
    resolvedHour,
    components: {
      windPenalty,
      saturationPenalty,
      diurnalPenalty,
    },
  };
}
