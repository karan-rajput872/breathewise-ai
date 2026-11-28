import { AQICalculationResult, WeatherData, DataSourceType } from '../../types/air';
import { GlobalCityPoint } from '../data/globalCities';
import { getCategoryColor, getCategoryFromAQI } from '../aqi/cpcb';

export interface LocationIdentity {
  city?: string;
  country?: string;
  displayName: string;
  latitude: number;
  longitude: number;
}

export interface GlobeBadgeViewModel {
  cityId: string;
  name: string;
  country: string;
  countryCode?: string;
  latitude: number;
  longitude: number;
  aqi: number | null;
  displayAqiText: string;
  category: string;
  colorCode: string;
  isLive: boolean;
  isSelected: boolean;
  isDemo: boolean;
  provenanceText: string;
  ariaLabel: string;
}

export interface HeroCardViewModel {
  aqi: number | null;
  displayAqiText: string;
  category: string;
  colorCode: string;
  dominantPollutant: string;
  provenanceText: string;
  isDemo: boolean;
  sourceType: DataSourceType;
  observationTime?: string;
  retrievalTime?: string;
}

export interface TableViewModel {
  compositeAqi: number | null;
  displayAqiText: string;
  category: string;
  colorCode: string;
  dominantPollutant: string | null;
  provenanceText: string;
  isSufficientData: boolean;
  isDemo: boolean;
}

export interface MapMarkerViewModel {
  aqi: number | null;
  displayAqiText: string;
  category: string;
  colorCode: string;
  provenanceText: string;
  isSelected: boolean;
  isDemo: boolean;
}

export interface ConsistencyCheckResult {
  isConsistent: boolean;
  discrepancies: string[];
}

/**
 * Robust geographic identity verification:
 * Matches primarily by coordinate proximity (threshold < 0.08 deg ≈ 8.8 km)
 * or exact case-insensitive trimmed city name when coordinates are matched.
 * Prevents false substring matches (e.g. "Delhi" vs "New Delhi" or "Mumbai" vs "Navi Mumbai").
 */
export function isLocationSelected(
  city: { latitude: number; longitude: number; name?: string; id?: string },
  profileLoc?: LocationIdentity | null
): boolean {
  if (!profileLoc || typeof profileLoc.latitude !== 'number' || typeof profileLoc.longitude !== 'number') {
    return false;
  }

  // 1. Precise Coordinate Proximity Check
  const latDiff = Math.abs(profileLoc.latitude - city.latitude);
  const lonDiff = Math.abs(profileLoc.longitude - city.longitude);
  if (latDiff < 0.08 && lonDiff < 0.08) {
    return true;
  }

  // 2. Exact City Name Equality (Disallows partial substring bleeding)
  if (city.name && profileLoc.city) {
    const cleanCity = city.name.trim().toLowerCase();
    const cleanProfileCity = profileLoc.city.trim().toLowerCase();
    if (cleanCity === cleanProfileCity && latDiff < 0.35 && lonDiff < 0.35) {
      return true;
    }
  }

  return false;
}

/**
 * Formulates ground-truth provenance text based on official data source contracts.
 * Strictly avoids misrepresenting atmospheric model estimates as CPCB monitoring stations.
 */
export function formatDataProvenance(
  aqiResult?: AQICalculationResult | null,
  isDemo: boolean = false
): string {
  if (isDemo || aqiResult?.isDemonstrationData || aqiResult?.sourceType === 'UNAVAILABLE') {
    return 'Demonstration Reference Model (Non-Live)';
  }
  if (!aqiResult) {
    return 'Telemetry Synchronizing';
  }
  if (aqiResult.sourceType === 'OFFICIAL_CAAQMS_STATION') {
    return 'CPCB CAAQMS Terrestrial Station';
  }
  if (aqiResult.sourceType === 'ATMOSPHERIC_MODEL_GRID') {
    return 'Open-Meteo High-Resolution Model Grid';
  }
  if (aqiResult.sourceType === 'VERIFIED_SENSOR') {
    return 'Verified Atmospheric Sensor Network';
  }
  return aqiResult.dataSource || 'Environmental Telemetry Feed';
}

/**
 * Production View-Model Selector for 3D Globe Badges:
 * Supports both object parameters and positional arguments.
 * Guarantees zero false fallbacks:
 * - If selected and aqiResult is null -> renders '--' (NEVER falls back to city.aqi or 85).
 * - Distinguishes live observations from reference station presets.
 */
export function getResolvedBadgeViewModel(
  cityOrParams: GlobalCityPoint | {
    city: GlobalCityPoint;
    profileLoc?: LocationIdentity | null;
    aqiResult?: AQICalculationResult | null;
    isDemoData?: boolean;
  },
  profileLoc?: LocationIdentity | null,
  aqiResult?: AQICalculationResult | null,
  isDemoData: boolean = false
): GlobeBadgeViewModel {
  let city: GlobalCityPoint;
  let resolvedProfileLoc = profileLoc;
  let resolvedAqiResult = aqiResult;
  let resolvedIsDemo = isDemoData;

  if ('city' in cityOrParams && cityOrParams.city && typeof cityOrParams.city === 'object') {
    city = cityOrParams.city;
    resolvedProfileLoc = cityOrParams.profileLoc;
    resolvedAqiResult = cityOrParams.aqiResult;
    resolvedIsDemo = cityOrParams.isDemoData ?? false;
  } else {
    city = cityOrParams as GlobalCityPoint;
  }

  const isSelected = isLocationSelected(city, resolvedProfileLoc) || city.id === 'custom-selected-pin';
  const isDemo = resolvedIsDemo || (isSelected && Boolean(resolvedAqiResult?.isDemonstrationData));

  let aqi: number | null = null;
  let category = 'Reference';
  let colorCode = '#64748B';
  let provenanceText = 'Reference Station (Offline Baseline)';
  let isLive = false;

  if (isSelected) {
    if (resolvedAqiResult && resolvedAqiResult.aqi !== undefined && resolvedAqiResult.aqi !== null) {
      aqi = resolvedAqiResult.aqi;
      category = resolvedAqiResult.category;
      colorCode = resolvedAqiResult.colorCode || getCategoryColor(getCategoryFromAQI(aqi));
      provenanceText = formatDataProvenance(resolvedAqiResult, isDemo);
      isLive = !isDemo;
    } else {
      // SELECTED BUT NULL/UNAVAILABLE: Strictly preserve null, never fabricate 85 or city.aqi!
      aqi = null;
      category = resolvedAqiResult?.category || 'Insufficient Data';
      colorCode = '#64748B';
      provenanceText = isDemo
        ? 'Demonstration Reference Model'
        : 'Telemetry Unavailable';
      isLive = false;
    }
  } else {
    // Non-selected preset city: clearly identified reference baseline
    aqi = typeof city.aqi === 'number' ? city.aqi : null;
    category = aqi !== null ? getCategoryFromAQI(aqi) : 'Reference';
    colorCode = aqi !== null ? getCategoryColor(getCategoryFromAQI(aqi)) : '#64748B';
    provenanceText = 'Geographic Preset Reference';
    isLive = false;
  }

  const displayAqiText = aqi !== null ? String(aqi) : '--';

  // Truthful Accessibility Aria-Label: strictly reflects true provenance
  let ariaLabel = `${city.name}, ${city.country}: `;
  if (isSelected) {
    if (isDemo) {
      ariaLabel += `Demonstration Model AQI ${displayAqiText}`;
    } else if (resolvedAqiResult?.sourceType === 'OFFICIAL_CAAQMS_STATION') {
      ariaLabel += `Station-Measured CPCB AQI ${displayAqiText}`;
    } else if (resolvedAqiResult?.sourceType === 'ATMOSPHERIC_MODEL_GRID') {
      ariaLabel += `Model-Estimated AQI ${displayAqiText}`;
    } else {
      ariaLabel += `AQI ${displayAqiText} (${category})`;
    }
  } else {
    ariaLabel += `Reference Baseline AQI ${displayAqiText}`;
  }

  return {
    cityId: city.id,
    name: city.name,
    country: city.country,
    countryCode: city.countryCode,
    latitude: city.latitude,
    longitude: city.longitude,
    aqi,
    displayAqiText,
    category,
    colorCode,
    isLive,
    isSelected,
    isDemo,
    provenanceText,
    ariaLabel,
  };
}

/**
 * Production View-Model Selector for Dashboard Hero Cards:
 * Supports flexible signatures for weather/location/demo parameters.
 */
export function getResolvedHeroViewModel(
  aqiResult: AQICalculationResult | null | undefined,
  weatherOrLocName?: WeatherData | string | null,
  profileLocOrDemo?: LocationIdentity | boolean | null,
  isDemoParam: boolean = false
): HeroCardViewModel {
  const isDemo = typeof profileLocOrDemo === 'boolean'
    ? profileLocOrDemo
    : isDemoParam || Boolean(aqiResult?.isDemonstrationData);

  const aqi = aqiResult?.aqi ?? null;
  const displayAqiText = aqi !== null ? String(aqi) : '--';
  const category = aqiResult?.category ?? (isDemo ? 'Demonstration' : 'Synchronizing...');
  const colorCode = aqiResult?.colorCode ?? (aqi !== null ? getCategoryColor(getCategoryFromAQI(aqi)) : '#64748B');
  const dominantPollutant = aqiResult?.dominantPollutant ?? 'N/A';
  const provenanceText = formatDataProvenance(aqiResult, isDemo);

  return {
    aqi,
    displayAqiText,
    category,
    colorCode,
    dominantPollutant,
    provenanceText,
    isDemo,
    sourceType: aqiResult?.sourceType ?? 'UNAVAILABLE',
    observationTime: aqiResult?.observationTime,
    retrievalTime: aqiResult?.retrievalTime,
  };
}

/**
 * Production View-Model Selector for Pollutant Grid / Table:
 */
export function getResolvedTableViewModel(
  aqiResult: AQICalculationResult | null | undefined,
  isDemo: boolean = false
): TableViewModel {
  const aqi = aqiResult?.aqi ?? null;
  return {
    compositeAqi: aqi,
    displayAqiText: aqi !== null ? String(aqi) : '--',
    category: aqiResult?.category ?? 'Insufficient Data',
    colorCode: aqiResult?.colorCode ?? (aqi !== null ? getCategoryColor(getCategoryFromAQI(aqi)) : '#64748B'),
    dominantPollutant: aqiResult?.dominantPollutant ?? null,
    provenanceText: formatDataProvenance(aqiResult, isDemo),
    isSufficientData: Boolean(aqiResult?.dataCompleteness?.hasSufficientDataForStandard),
    isDemo: isDemo || Boolean(aqiResult?.isDemonstrationData),
  };
}

/**
 * Production View-Model Selector for GIS Leaflet Map Markers:
 * Supports flexible signatures: object params, (city, loc, aqiResult, isDemo), or (aqiResult, loc, isDemo).
 */
export function getResolvedMapMarkerViewModel(
  cityOrResultOrParams: GlobalCityPoint | AQICalculationResult | {
    city?: GlobalCityPoint;
    profileLoc?: LocationIdentity | null;
    aqiResult?: AQICalculationResult | null;
    weather?: WeatherData | null;
    isDemo?: boolean;
  },
  profileLocOrWeather?: LocationIdentity | WeatherData | string | null,
  aqiResultOrDemo?: AQICalculationResult | boolean | null,
  isDemoParam: boolean = false
): MapMarkerViewModel {
  let city: GlobalCityPoint;
  let resolvedProfileLoc: LocationIdentity | null = null;
  let resolvedAqiResult: AQICalculationResult | null = null;
  let resolvedIsDemo = isDemoParam;

  if (typeof cityOrResultOrParams === 'object' && cityOrResultOrParams !== null) {
    if ('city' in cityOrResultOrParams && cityOrResultOrParams.city) {
      // Object params format
      city = cityOrResultOrParams.city;
      resolvedProfileLoc = cityOrResultOrParams.profileLoc ?? null;
      resolvedAqiResult = cityOrResultOrParams.aqiResult ?? null;
      resolvedIsDemo = cityOrResultOrParams.isDemo ?? false;
    } else if ('aqi' in cityOrResultOrParams && 'subIndices' in cityOrResultOrParams) {
      // First arg is AQICalculationResult
      resolvedAqiResult = cityOrResultOrParams as AQICalculationResult;
      resolvedProfileLoc = (profileLocOrWeather as LocationIdentity) ?? null;
      resolvedIsDemo = typeof aqiResultOrDemo === 'boolean'
        ? aqiResultOrDemo
        : (isDemoParam || Boolean(resolvedAqiResult?.isDemonstrationData));
      city = {
        id: 'selected-map-marker',
        name: resolvedProfileLoc?.city || 'Selected Station',
        country: resolvedProfileLoc?.country || '',
        latitude: resolvedProfileLoc?.latitude ?? 0,
        longitude: resolvedProfileLoc?.longitude ?? 0,
        aqi: resolvedAqiResult?.aqi ?? null,
      };
    } else {
      // First arg is GlobalCityPoint
      city = cityOrResultOrParams as GlobalCityPoint;
      resolvedProfileLoc = (profileLocOrWeather as LocationIdentity) ?? null;
      resolvedAqiResult = (aqiResultOrDemo as AQICalculationResult) ?? null;
      resolvedIsDemo = isDemoParam || Boolean(resolvedAqiResult?.isDemonstrationData);
    }
  } else {
    city = { id: 'default-marker', name: 'Unknown', country: '', latitude: 0, longitude: 0 };
  }

  const badgeVM = getResolvedBadgeViewModel(
    city,
    resolvedProfileLoc,
    resolvedAqiResult,
    resolvedIsDemo
  );

  return {
    aqi: badgeVM.aqi,
    displayAqiText: badgeVM.displayAqiText,
    category: badgeVM.category,
    colorCode: badgeVM.colorCode,
    provenanceText: badgeVM.provenanceText,
    isSelected: badgeVM.isSelected,
    isDemo: badgeVM.isDemo,
  };
}

/**
 * Injects a dynamically projected 3D Pin for non-preset custom locations.
 * Guaranteed zero arbitrary fallback: uses explicit aqiResult.aqi without '?? 85'.
 */
export function buildDynamicSelectedPin(
  profileLoc: LocationIdentity,
  aqiResult?: AQICalculationResult | null
): GlobalCityPoint {
  const aqi = aqiResult?.aqi !== undefined && aqiResult?.aqi !== null ? aqiResult.aqi : null;
  return {
    id: 'custom-selected-pin',
    name: profileLoc.city || profileLoc.displayName.split(',')[0] || 'Selected Station',
    country: profileLoc.country || '',
    countryCode: profileLoc.country ? profileLoc.country.slice(0, 3).toUpperCase() : 'LOC',
    latitude: profileLoc.latitude,
    longitude: profileLoc.longitude,
    aqi: aqi,
  };
}

/**
 * Authoritative Cross-Component Data Consistency Assertion:
 * Verifies strict equality between 3D Globe, Hero Card, Pollutant Table, and GIS Map.
 * Returns detailed discrepancies if any desynchronization is detected.
 */
export function verifyCrossComponentConsistency(
  globeVM: GlobeBadgeViewModel,
  heroVM: HeroCardViewModel,
  tableVM: TableViewModel,
  mapVM: MapMarkerViewModel
): ConsistencyCheckResult {
  const discrepancies: string[] = [];

  // 1. Numeric AQI Value Invariance
  if (globeVM.aqi !== heroVM.aqi) {
    discrepancies.push(`AQI mismatch between Globe (${globeVM.aqi}) and Hero (${heroVM.aqi})`);
  }
  if (heroVM.aqi !== tableVM.compositeAqi) {
    discrepancies.push(`AQI mismatch between Hero (${heroVM.aqi}) and Table (${tableVM.compositeAqi})`);
  }
  if (tableVM.compositeAqi !== mapVM.aqi) {
    discrepancies.push(`AQI mismatch between Table (${tableVM.compositeAqi}) and Map (${mapVM.aqi})`);
  }

  // 2. Category Level Invariance
  if (globeVM.category !== heroVM.category) {
    discrepancies.push(`Category mismatch between Globe ("${globeVM.category}") and Hero ("${heroVM.category}")`);
  }
  if (heroVM.category !== tableVM.category) {
    discrepancies.push(`Category mismatch between Hero ("${heroVM.category}") and Table ("${tableVM.category}")`);
  }
  if (tableVM.category !== mapVM.category) {
    discrepancies.push(`Category mismatch between Table ("${tableVM.category}") and Map ("${mapVM.category}")`);
  }

  // 3. Hex Color Representation Invariance
  if (globeVM.colorCode.toLowerCase() !== heroVM.colorCode.toLowerCase()) {
    discrepancies.push(`Color code mismatch between Globe (${globeVM.colorCode}) and Hero (${heroVM.colorCode})`);
  }
  if (heroVM.colorCode.toLowerCase() !== tableVM.colorCode.toLowerCase()) {
    discrepancies.push(`Color code mismatch between Hero (${heroVM.colorCode}) and Table (${tableVM.colorCode})`);
  }
  if (tableVM.colorCode.toLowerCase() !== mapVM.colorCode.toLowerCase()) {
    discrepancies.push(`Color code mismatch between Table (${tableVM.colorCode}) and Map (${mapVM.colorCode})`);
  }

  // 4. Demonstration / Live State Invariance
  if (globeVM.isDemo !== heroVM.isDemo) {
    discrepancies.push(`Demo mode divergence between Globe (${globeVM.isDemo}) and Hero (${heroVM.isDemo})`);
  }
  if (heroVM.isDemo !== mapVM.isDemo) {
    discrepancies.push(`Demo mode divergence between Hero (${heroVM.isDemo}) and Map (${mapVM.isDemo})`);
  }

  return {
    isConsistent: discrepancies.length === 0,
    discrepancies,
  };
}
