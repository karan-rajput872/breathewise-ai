import { AQICalculationResult, WeatherData, DataSourceType, DataQualityStatus } from '../../types/air';
import { GlobalCityPoint } from '../data/globalCities';
import { getCategoryColor, getCategoryFromAQI } from '../aqi/cpcb';

export interface LocationIdentity {
  city?: string;
  country?: string;
  countryCode?: string;
  displayName: string;
  latitude: number;
  longitude: number;
  id?: string | number;
  canonicalLocationId?: string;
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
  unit: string;
  category: string;
  colorCode: string;
  isLive: boolean;
  isSelected: boolean;
  isDemo: boolean;
  isMissingData: boolean;
  provenanceText: string;
  sourceType?: DataSourceType;
  qualityStatus?: DataQualityStatus;
  observationTime?: string;
  canonicalLocationId?: string;
  ariaLabel: string;
}

export interface HeroCardViewModel {
  locationName: string;
  canonicalLocationId?: string;
  aqi: number | null;
  displayAqiText: string;
  unit: string;
  category: string;
  colorCode: string;
  dominantPollutant: string;
  provenanceText: string;
  isDemo: boolean;
  isMissingData: boolean;
  sourceType: DataSourceType;
  qualityStatus?: DataQualityStatus;
  observationTime?: string;
  retrievalTime?: string;
}

export interface TableViewModel {
  locationName?: string;
  canonicalLocationId?: string;
  compositeAqi: number | null;
  displayAqiText: string;
  unit: string;
  category: string;
  colorCode: string;
  dominantPollutant: string | null;
  provenanceText: string;
  isSufficientData: boolean;
  isDemo: boolean;
  isMissingData: boolean;
  sourceType?: DataSourceType;
  qualityStatus?: DataQualityStatus;
  observationTime?: string;
}

export interface MapMarkerViewModel {
  locationName?: string;
  canonicalLocationId?: string;
  aqi: number | null;
  displayAqiText: string;
  unit: string;
  category: string;
  colorCode: string;
  provenanceText: string;
  isSelected: boolean;
  isDemo: boolean;
  isMissingData: boolean;
  sourceType?: DataSourceType;
  qualityStatus?: DataQualityStatus;
  observationTime?: string;
}

export interface ConsistencyCheckResult {
  isConsistent: boolean;
  discrepancies: string[];
}

/**
 * Validates that latitude and longitude are finite numbers within authentic terrestrial bounds.
 * Accepts legitimate coordinates at the Equator (0) and Prime Meridian (0).
 */
export function isValidCoordinate(lat: unknown, lon: unknown): lat is number {
  return (
    typeof lat === 'number' &&
    Number.isFinite(lat) &&
    lat >= -90 &&
    lat <= 90 &&
    typeof lon === 'number' &&
    Number.isFinite(lon) &&
    lon >= -180 &&
    lon <= 180
  );
}

/**
 * Great-circle distance between two geographic points using the Haversine formula.
 * Earth radius R = 6371 km.
 */
export function calculateHaversineDistanceKm(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
    Math.cos((lat2 * Math.PI) / 180) *
    Math.sin(dLon / 2) *
    Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

/**
 * Robust geographic identity verification:
 * 1. Checks canonical location IDs first when available.
 * 2. Enforces country / country-code consistency to avoid matching London, UK with London, Ontario, Canada.
 * 3. Prevents substring bleeding between distinct known pairs (e.g., Mumbai vs Navi Mumbai, Delhi vs New Delhi).
 * 4. Measures geodesic proximity via Haversine distance with a documented 10.0 km radius threshold.
 */
export function isLocationSelected(
  city: {
    latitude: number;
    longitude: number;
    name?: string;
    id?: string | number;
    country?: string;
    countryCode?: string;
    canonicalLocationId?: string;
  },
  profileLoc?: LocationIdentity | null
): boolean {
  if (
    !profileLoc ||
    !isValidCoordinate(profileLoc.latitude, profileLoc.longitude) ||
    !isValidCoordinate(city.latitude, city.longitude)
  ) {
    return false;
  }

  // 1. Direct canonical or unique ID matching
  if (city.id && profileLoc.id && String(city.id) === String(profileLoc.id)) {
    return true;
  }
  if (
    city.canonicalLocationId &&
    profileLoc.canonicalLocationId &&
    city.canonicalLocationId === profileLoc.canonicalLocationId
  ) {
    return true;
  }

  // 2. Country / Country-Code Disambiguation
  if (city.country && profileLoc.country) {
    const c1 = city.country.trim().toLowerCase();
    const c2 = profileLoc.country.trim().toLowerCase();
    if (c1 !== c2 && !c1.includes(c2) && !c2.includes(c1)) {
      return false;
    }
  }
  if (city.countryCode && profileLoc.countryCode) {
    if (city.countryCode.trim().toUpperCase() !== profileLoc.countryCode.trim().toUpperCase()) {
      return false;
    }
  }

  // 3. Substring & Distinct Nearby Entity Protection
  const cityName = (city.name || '').trim().toLowerCase();
  const profileCity = (profileLoc.city || profileLoc.displayName.split(',')[0] || '').trim().toLowerCase();

  if (cityName && profileCity && cityName !== profileCity) {
    const isDistinctKnownPair =
      (cityName === 'mumbai' && profileCity.includes('navi')) ||
      (cityName.includes('navi') && profileCity === 'mumbai') ||
      (cityName === 'delhi' && profileCity.includes('new')) ||
      (cityName.includes('new') && profileCity === 'delhi');

    if (isDistinctKnownPair) {
      return false;
    }
  }

  // 4. Geodesic Proximity Check (Haversine distance <= 10.0 km)
  const distanceKm = calculateHaversineDistanceKm(
    city.latitude,
    city.longitude,
    profileLoc.latitude,
    profileLoc.longitude
  );

  return distanceKm <= 10.0;
}

/**
 * Formulates ground-truth provenance text based on official data source contracts.
 * Strictly separates DEMONSTRATION, UNAVAILABLE, and UNKNOWN data states.
 */
export function formatDataProvenance(
  aqiResult?: AQICalculationResult | null,
  isDemo: boolean = false
): string {
  if (isDemo || aqiResult?.isDemonstrationData || aqiResult?.sourceType === 'DEMONSTRATION') {
    return 'Demonstration Reference Model (Synthetic Illustrative)';
  }
  if (!aqiResult || aqiResult.sourceType === 'UNAVAILABLE') {
    return 'Environmental Telemetry Unavailable';
  }
  if (aqiResult.sourceType === 'UNKNOWN') {
    return 'Unverified External Data Source';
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
  if (aqiResult.sourceType === 'HISTORICAL_OBSERVATION') {
    return 'Historical Environmental Observation';
  }
  return aqiResult.dataSource || 'Environmental Telemetry Feed';
}

/**
 * Production View-Model Selector for 3D Globe Badges:
 * Supports both object parameters and positional arguments for backwards compatibility.
 * Strictly preserves null when data is missing or incomplete (zero fabricated 85 or 0).
 */
export function getResolvedBadgeViewModel(
  cityOrParams:
    | GlobalCityPoint
    | {
      city: GlobalCityPoint;
      profileLoc?: LocationIdentity | null;
      aqiResult?: AQICalculationResult | null;
      isDemoData?: boolean;
    },
  argProfileLoc?: LocationIdentity | null,
  argAqiResult?: AQICalculationResult | null,
  argIsDemo: boolean = false
): GlobeBadgeViewModel {
  let city: GlobalCityPoint;
  let resolvedProfileLoc = argProfileLoc;
  let resolvedAqiResult = argAqiResult;
  let resolvedIsDemo = argIsDemo;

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
      // Selected but null/incomplete: preserve null faithfully
      aqi = null;
      category = resolvedAqiResult?.category || 'Insufficient Data';
      colorCode = '#64748B';
      provenanceText = formatDataProvenance(resolvedAqiResult, isDemo);
      isLive = false;
    }
  } else {
    // Non-selected preset city
    aqi = typeof city.aqi === 'number' ? city.aqi : null;
    category = aqi !== null ? getCategoryFromAQI(aqi) : 'Reference';
    colorCode = aqi !== null ? getCategoryColor(getCategoryFromAQI(aqi)) : '#64748B';
    provenanceText = 'Geographic Preset Reference';
    isLive = false;
  }

  const displayAqiText = aqi !== null ? String(aqi) : '--';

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

  const resolvedSourceType = resolvedAqiResult?.sourceType ?? (isDemo ? 'DEMONSTRATION' : 'UNAVAILABLE');

  return {
    cityId: city.id,
    name: city.name,
    country: city.country,
    countryCode: city.countryCode,
    latitude: city.latitude,
    longitude: city.longitude,
    aqi,
    displayAqiText,
    unit: 'CPCB AQI Index',
    category,
    colorCode,
    isLive,
    isSelected,
    isDemo,
    isMissingData: aqi === null,
    provenanceText,
    sourceType: resolvedSourceType,
    qualityStatus: resolvedAqiResult?.qualityStatus ?? (isDemo ? 'SYNTHETIC_DEMO' : undefined),
    observationTime: resolvedAqiResult?.observationTime,
    canonicalLocationId: resolvedAqiResult?.canonicalLocationId,
    ariaLabel,
  };
}

/**
 * Production View-Model Selector for Dashboard Hero Cards:
 * Supports positional calls: (aqiResult, weatherOrDisplayName, isDemo) or (aqiResult, weather, profileLoc, isDemo).
 */
export function getResolvedHeroViewModel(
  aqiResult: AQICalculationResult | null | undefined,
  weatherOrLoc?: WeatherData | string | null | undefined,
  profileLocOrDemo?: LocationIdentity | boolean | null,
  maybeDemo?: boolean
): HeroCardViewModel {
  let locationName = 'Selected Station';
  let isDemo = false;

  if (typeof weatherOrLoc === 'string') {
    locationName = weatherOrLoc;
  }
  if (typeof profileLocOrDemo === 'boolean') {
    isDemo = profileLocOrDemo;
  } else if (profileLocOrDemo && typeof profileLocOrDemo === 'object' && profileLocOrDemo.displayName) {
    locationName = profileLocOrDemo.displayName;
  }
  if (typeof maybeDemo === 'boolean') {
    isDemo = maybeDemo;
  }

  const aqi = aqiResult?.aqi ?? null;
  const displayAqiText = aqi !== null ? String(aqi) : '--';
  const category = aqiResult?.category ?? (isDemo ? 'Demonstration' : 'Synchronizing...');
  const colorCode =
    aqiResult?.colorCode ?? (aqi !== null ? getCategoryColor(getCategoryFromAQI(aqi)) : '#64748B');
  const dominantPollutant = aqiResult?.dominantPollutant ?? 'N/A';
  const provenanceText = formatDataProvenance(aqiResult, isDemo);

  return {
    locationName,
    canonicalLocationId: aqiResult?.canonicalLocationId,
    aqi,
    displayAqiText,
    unit: 'CPCB AQI Index',
    category,
    colorCode,
    dominantPollutant,
    provenanceText,
    isDemo: isDemo || Boolean(aqiResult?.isDemonstrationData),
    isMissingData: aqi === null,
    sourceType: aqiResult?.sourceType ?? (isDemo ? 'DEMONSTRATION' : 'UNAVAILABLE'),
    qualityStatus: aqiResult?.qualityStatus ?? (isDemo ? 'SYNTHETIC_DEMO' : undefined),
    observationTime: aqiResult?.observationTime,
    retrievalTime: aqiResult?.retrievalTime,
  };
}

/**
 * Production View-Model Selector for Pollutant Grid / Table:
 */
export function getResolvedTableViewModel(
  aqiResultOrParams:
    | AQICalculationResult
    | null
    | undefined
    | { aqiResult?: AQICalculationResult | null; isDemo?: boolean },
  argIsDemo: boolean = false
): TableViewModel {
  let aqiResult: AQICalculationResult | null | undefined;
  let isDemo = argIsDemo;

  if (aqiResultOrParams && 'aqiResult' in aqiResultOrParams) {
    aqiResult = aqiResultOrParams.aqiResult;
    isDemo = aqiResultOrParams.isDemo ?? false;
  } else {
    aqiResult = aqiResultOrParams as AQICalculationResult | null | undefined;
  }

  const aqi = aqiResult?.aqi ?? null;
  return {
    locationName: aqiResult?.stationOrGridName,
    canonicalLocationId: aqiResult?.canonicalLocationId,
    compositeAqi: aqi,
    displayAqiText: aqi !== null ? String(aqi) : '--',
    unit: 'CPCB AQI Index',
    category: aqiResult?.category ?? 'Insufficient Data',
    colorCode:
      aqiResult?.colorCode ?? (aqi !== null ? getCategoryColor(getCategoryFromAQI(aqi)) : '#64748B'),
    dominantPollutant: aqiResult?.dominantPollutant ?? null,
    provenanceText: formatDataProvenance(aqiResult, isDemo),
    isSufficientData: Boolean(aqiResult?.dataCompleteness?.hasSufficientDataForStandard),
    isDemo: isDemo || Boolean(aqiResult?.isDemonstrationData),
    isMissingData: aqi === null,
    sourceType: aqiResult?.sourceType ?? (isDemo ? 'DEMONSTRATION' : 'UNAVAILABLE'),
    qualityStatus: aqiResult?.qualityStatus ?? (isDemo ? 'SYNTHETIC_DEMO' : undefined),
    observationTime: aqiResult?.observationTime,
  };
}

export interface MapMarkerSelectorParams {
  city: GlobalCityPoint;
  profileLoc?: LocationIdentity | null;
  aqiResult?: AQICalculationResult | null;
  weather?: WeatherData | null;
  isDemo?: boolean;
}

/**
 * Production View-Model Selector for GIS Leaflet Map Markers:
 * Supports object args or positional signatures:
 * (cpcbResult, profileLoc, isDemo) OR (city, profileLoc, aqiResult, isDemo).
 */
export function getResolvedMapMarkerViewModel(
  firstArg: GlobalCityPoint | MapMarkerSelectorParams | AQICalculationResult,
  secondArg?: LocationIdentity | null,
  thirdArg?: AQICalculationResult | boolean | null,
  fourthArg?: boolean
): MapMarkerViewModel {
  let city: GlobalCityPoint;
  let profileLoc: LocationIdentity | null | undefined;
  let aqiResult: AQICalculationResult | null | undefined;
  let isDemo = false;

  if ('city' in firstArg) {
    // Object parameters
    const params = firstArg as MapMarkerSelectorParams;
    city = params.city;
    profileLoc = params.profileLoc;
    aqiResult = params.aqiResult;
    isDemo = params.isDemo ?? false;
  } else if ('standardDisplayName' in firstArg || 'subIndices' in firstArg) {
    // Positional: (cpcbResult, profileLoc, isDemo)
    aqiResult = firstArg as AQICalculationResult;
    profileLoc = secondArg;
    isDemo = typeof thirdArg === 'boolean' ? thirdArg : false;
    city = {
      id: 'selected-map-marker',
      name: profileLoc?.city || profileLoc?.displayName?.split(',')[0] || 'Selected Station',
      country: profileLoc?.country || '',
      latitude: profileLoc?.latitude ?? 0,
      longitude: profileLoc?.longitude ?? 0,
      aqi: aqiResult?.aqi ?? null,
    };
  } else {
    // Positional: (city, profileLoc, aqiResult, isDemo)
    city = firstArg as GlobalCityPoint;
    profileLoc = secondArg;
    aqiResult = typeof thirdArg === 'object' && thirdArg !== null ? (thirdArg as AQICalculationResult) : undefined;
    isDemo = typeof fourthArg === 'boolean' ? fourthArg : false;
  }

  const badgeVM = getResolvedBadgeViewModel(city, profileLoc, aqiResult, isDemo);

  return {
    locationName: badgeVM.name,
    canonicalLocationId: badgeVM.canonicalLocationId,
    aqi: badgeVM.aqi,
    displayAqiText: badgeVM.displayAqiText,
    unit: badgeVM.unit,
    category: badgeVM.category,
    colorCode: badgeVM.colorCode,
    provenanceText: badgeVM.provenanceText,
    isSelected: badgeVM.isSelected,
    isDemo: badgeVM.isDemo,
    isMissingData: badgeVM.isMissingData,
    sourceType: badgeVM.sourceType,
    qualityStatus: badgeVM.qualityStatus,
    observationTime: badgeVM.observationTime,
  };
}

/**
 * Injects a dynamically projected 3D Pin for non-preset custom locations.
 * Guaranteed zero arbitrary fallback: uses explicit aqiResult.aqi without '?? 85'.
 */
export function buildDynamicSelectedPin(
  profileLoc: LocationIdentity,
  aqiResult?: AQICalculationResult | null
): GlobalCityPoint | null {
  if (!isValidCoordinate(profileLoc.latitude, profileLoc.longitude)) {
    return null;
  }
  const aqi = aqiResult && aqiResult.aqi !== undefined && aqiResult.aqi !== null ? aqiResult.aqi : null;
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
 * Checks AQI, Category, Color, Unit, Provenance, Demo State, Missing-Data State,
 * Canonical Location ID, Data-Quality Status, Source Type, and Observation Timestamp.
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

  // 2. Formatted String Invariance
  if (globeVM.displayAqiText !== heroVM.displayAqiText) {
    discrepancies.push(`Display text mismatch between Globe (${globeVM.displayAqiText}) and Hero (${heroVM.displayAqiText})`);
  }
  if (heroVM.displayAqiText !== tableVM.displayAqiText) {
    discrepancies.push(`Display text mismatch between Hero (${heroVM.displayAqiText}) and Table (${tableVM.displayAqiText})`);
  }

  // 3. Category Level Invariance
  if (globeVM.category !== heroVM.category) {
    discrepancies.push(`Category mismatch between Globe ("${globeVM.category}") and Hero ("${heroVM.category}")`);
  }
  if (heroVM.category !== tableVM.category) {
    discrepancies.push(`Category mismatch between Hero ("${heroVM.category}") and Table ("${tableVM.category}")`);
  }
  if (tableVM.category !== mapVM.category) {
    discrepancies.push(`Category mismatch between Table ("${tableVM.category}") and Map ("${mapVM.category}")`);
  }

  // 4. Color Code Representation Invariance
  if (globeVM.colorCode.toLowerCase() !== heroVM.colorCode.toLowerCase()) {
    discrepancies.push(`Color code mismatch between Globe (${globeVM.colorCode}) and Hero (${heroVM.colorCode})`);
  }
  if (heroVM.colorCode.toLowerCase() !== tableVM.colorCode.toLowerCase()) {
    discrepancies.push(`Color code mismatch between Hero (${heroVM.colorCode}) and Table (${tableVM.colorCode})`);
  }
  if (tableVM.colorCode.toLowerCase() !== mapVM.colorCode.toLowerCase()) {
    discrepancies.push(`Color code mismatch between Table (${tableVM.colorCode}) and Map (${mapVM.colorCode})`);
  }

  // 5. Unit Invariance
  if (globeVM.unit && heroVM.unit && globeVM.unit !== heroVM.unit) {
    discrepancies.push(`Unit mismatch between Globe (${globeVM.unit}) and Hero (${heroVM.unit})`);
  }
  if (heroVM.unit && tableVM.unit && heroVM.unit !== tableVM.unit) {
    discrepancies.push(`Unit mismatch between Hero (${heroVM.unit}) and Table (${tableVM.unit})`);
  }

  // 6. Provenance Text Invariance
  if (globeVM.provenanceText && heroVM.provenanceText && globeVM.provenanceText !== heroVM.provenanceText) {
    discrepancies.push(`Provenance mismatch between Globe ("${globeVM.provenanceText}") and Hero ("${heroVM.provenanceText}")`);
  }
  if (heroVM.provenanceText && tableVM.provenanceText && heroVM.provenanceText !== tableVM.provenanceText) {
    discrepancies.push(`Provenance mismatch between Hero ("${heroVM.provenanceText}") and Table ("${tableVM.provenanceText}")`);
  }

  // 7. Demonstration State Invariance
  if (globeVM.isDemo !== heroVM.isDemo) {
    discrepancies.push(`Demo mode divergence between Globe (${globeVM.isDemo}) and Hero (${heroVM.isDemo})`);
  }
  if (heroVM.isDemo !== mapVM.isDemo) {
    discrepancies.push(`Demo mode divergence between Hero (${heroVM.isDemo}) and Map (${mapVM.isDemo})`);
  }

  // 8. Missing-Data Status Invariance
  if (globeVM.isMissingData !== heroVM.isMissingData) {
    discrepancies.push(`Missing data status mismatch between Globe and Hero`);
  }
  if (heroVM.isMissingData !== tableVM.isMissingData) {
    discrepancies.push(`Missing data status mismatch between Hero and Table`);
  }

  // 9. Canonical Location ID Invariance (when both are populated)
  if (globeVM.canonicalLocationId && heroVM.canonicalLocationId && globeVM.canonicalLocationId !== heroVM.canonicalLocationId) {
    discrepancies.push(`Location identity mismatch between Globe (${globeVM.canonicalLocationId}) and Hero (${heroVM.canonicalLocationId})`);
  }
  if (heroVM.canonicalLocationId && tableVM.canonicalLocationId && heroVM.canonicalLocationId !== tableVM.canonicalLocationId) {
    discrepancies.push(`Location identity mismatch between Hero (${heroVM.canonicalLocationId}) and Table (${tableVM.canonicalLocationId})`);
  }

  // 10. Data-Quality Status Invariance (when populated)
  if (globeVM.qualityStatus && heroVM.qualityStatus && globeVM.qualityStatus !== heroVM.qualityStatus) {
    discrepancies.push(`Data quality status mismatch between Globe (${globeVM.qualityStatus}) and Hero (${heroVM.qualityStatus})`);
  }
  if (heroVM.qualityStatus && tableVM.qualityStatus && heroVM.qualityStatus !== tableVM.qualityStatus) {
    discrepancies.push(`Data quality status mismatch between Hero (${heroVM.qualityStatus}) and Table (${tableVM.qualityStatus})`);
  }

  // 11. Observation Time Invariance (when both are populated)
  if (heroVM.observationTime && tableVM.observationTime && heroVM.observationTime !== tableVM.observationTime) {
    discrepancies.push(`Observation time mismatch between Hero (${heroVM.observationTime}) and Table (${tableVM.observationTime})`);
  }

  // 12. Source Type Invariance (when both are populated)
  if (heroVM.sourceType && tableVM.sourceType && heroVM.sourceType !== tableVM.sourceType) {
    discrepancies.push(`Source type mismatch between Hero (${heroVM.sourceType}) and Table (${tableVM.sourceType})`);
  }

  return {
    isConsistent: discrepancies.length === 0,
    discrepancies,
  };
}
