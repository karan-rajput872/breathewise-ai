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
  sourceType?: DataSourceType | null;
  qualityStatus?: DataQualityStatus | null;
  observationTime?: string | null;
  canonicalLocationId?: string | null;
  ariaLabel: string;
}

export interface HeroCardViewModel {
  locationName: string;
  country?: string;
  latitude?: number;
  longitude?: number;
  canonicalLocationId?: string | null;
  aqi: number | null;
  displayAqiText: string;
  unit: string;
  category: string;
  colorCode: string;
  dominantPollutant: string;
  provenanceText: string;
  isDemo: boolean;
  isMissingData: boolean;
  sourceType?: DataSourceType | null;
  qualityStatus?: DataQualityStatus | null;
  observationTime?: string | null;
  retrievalTime?: string;
}

export interface TableViewModel {
  locationName?: string;
  country?: string;
  latitude?: number;
  longitude?: number;
  canonicalLocationId?: string | null;
  compositeAqi: number | null;
  aqi?: number | null;
  displayAqiText: string;
  unit: string;
  category: string;
  colorCode: string;
  dominantPollutant: string | null;
  provenanceText: string;
  isSufficientData: boolean;
  isDemo: boolean;
  isMissingData: boolean;
  sourceType?: DataSourceType | null;
  qualityStatus?: DataQualityStatus | null;
  observationTime?: string | null;
}

export interface MapMarkerViewModel {
  locationName?: string;
  country?: string;
  latitude?: number;
  longitude?: number;
  canonicalLocationId?: string | null;
  aqi: number | null;
  displayAqiText: string;
  unit: string;
  category: string;
  colorCode: string;
  provenanceText: string;
  isSelected: boolean;
  isDemo: boolean;
  isMissingData: boolean;
  sourceType?: DataSourceType | null;
  qualityStatus?: DataQualityStatus | null;
  observationTime?: string | null;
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
  const staleSuffix = aqiResult.freshnessStatus === 'STALE' || aqiResult.isCached ? ' (Cached / Stale)' : '';
  if (aqiResult.sourceType === 'OFFICIAL_CAAQMS_STATION') {
    return `CPCB CAAQMS Terrestrial Station${staleSuffix}`;
  }
  if (aqiResult.sourceType === 'ATMOSPHERIC_MODEL_GRID') {
    return `Open-Meteo High-Resolution Model Grid${staleSuffix}`;
  }
  if (aqiResult.sourceType === 'VERIFIED_SENSOR') {
    return `Verified Atmospheric Sensor Network${staleSuffix}`;
  }
  if (aqiResult.sourceType === 'HISTORICAL_OBSERVATION') {
    return `Historical Environmental Observation${staleSuffix}`;
  }
  return `${aqiResult.dataSource || 'Environmental Telemetry Feed'}${staleSuffix}`;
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
      isLive = !isDemo && resolvedAqiResult.freshnessStatus !== 'STALE';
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

  const resolvedSourceType = resolvedAqiResult?.sourceType ?? (isDemo ? 'DEMONSTRATION' : null);
  const resolvedQualityStatus = resolvedAqiResult?.qualityStatus ?? (isDemo ? 'SYNTHETIC_DEMO' : null);
  const resolvedObsTime = resolvedAqiResult?.observationTime ?? null;
  const resolvedLocId = resolvedAqiResult?.canonicalLocationId ?? null;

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
    qualityStatus: resolvedQualityStatus,
    observationTime: resolvedObsTime,
    canonicalLocationId: resolvedLocId,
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
  let country: string | undefined = undefined;
  let latitude: number | undefined = undefined;
  let longitude: number | undefined = undefined;

  if (typeof weatherOrLoc === 'string') {
    locationName = weatherOrLoc;
  }
  if (typeof profileLocOrDemo === 'boolean') {
    isDemo = profileLocOrDemo;
  } else if (profileLocOrDemo && typeof profileLocOrDemo === 'object' && profileLocOrDemo.displayName) {
    locationName = profileLocOrDemo.displayName;
    country = profileLocOrDemo.country;
    latitude = profileLocOrDemo.latitude;
    longitude = profileLocOrDemo.longitude;
  }
  if (typeof maybeDemo === 'boolean') {
    isDemo = maybeDemo;
  }

  if (aqiResult?.stationCoordinates) {
    latitude = aqiResult.stationCoordinates.latitude;
    longitude = aqiResult.stationCoordinates.longitude;
  }

  const aqi = aqiResult?.aqi ?? null;
  const displayAqiText = aqi !== null ? String(aqi) : '--';
  const category = aqiResult?.category ?? (isDemo ? 'Demonstration Reference' : (aqi !== null ? getCategoryFromAQI(aqi) : 'Insufficient Data'));
  const colorCode =
    aqiResult?.colorCode ?? (aqi !== null ? getCategoryColor(getCategoryFromAQI(aqi)) : '#64748B');
  const dominantPollutant = aqiResult?.dominantPollutant ?? 'N/A';
  const provenanceText = formatDataProvenance(aqiResult, isDemo);
  const resolvedSourceType = aqiResult?.sourceType ?? (isDemo ? 'DEMONSTRATION' : null);
  const resolvedQualityStatus = aqiResult?.qualityStatus ?? (isDemo ? 'SYNTHETIC_DEMO' : null);
  const resolvedObsTime = aqiResult?.observationTime ?? null;
  const resolvedLocId = aqiResult?.canonicalLocationId ?? null;

  return {
    locationName,
    country,
    latitude,
    longitude,
    canonicalLocationId: resolvedLocId,
    aqi,
    displayAqiText,
    unit: 'CPCB AQI Index',
    category,
    colorCode,
    dominantPollutant,
    provenanceText,
    isDemo: isDemo || Boolean(aqiResult?.isDemonstrationData),
    isMissingData: aqi === null,
    sourceType: resolvedSourceType,
    qualityStatus: resolvedQualityStatus,
    observationTime: resolvedObsTime,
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
    | {
      aqiResult?: AQICalculationResult | null;
      profileLoc?: LocationIdentity | null;
      locationName?: string;
      country?: string;
      latitude?: number;
      longitude?: number;
      isDemo?: boolean;
    },
  argIsDemo: boolean = false
): TableViewModel {
  let aqiResult: AQICalculationResult | null | undefined;
  let isDemo = argIsDemo;
  let locationName: string | undefined = undefined;
  let country: string | undefined = undefined;
  let latitude: number | undefined = undefined;
  let longitude: number | undefined = undefined;

  if (aqiResultOrParams && 'aqiResult' in aqiResultOrParams) {
    aqiResult = aqiResultOrParams.aqiResult;
    isDemo = aqiResultOrParams.isDemo ?? false;
    locationName = aqiResultOrParams.locationName ?? aqiResultOrParams.profileLoc?.displayName;
    country = aqiResultOrParams.country ?? aqiResultOrParams.profileLoc?.country;
    latitude = aqiResultOrParams.latitude ?? aqiResultOrParams.profileLoc?.latitude;
    longitude = aqiResultOrParams.longitude ?? aqiResultOrParams.profileLoc?.longitude;
  } else {
    aqiResult = aqiResultOrParams as AQICalculationResult | null | undefined;
  }

  if (aqiResult?.stationCoordinates) {
    latitude = aqiResult.stationCoordinates.latitude;
    longitude = aqiResult.stationCoordinates.longitude;
  }
  if (!locationName) {
    locationName = aqiResult?.stationOrGridName;
  }

  const aqi = aqiResult?.aqi ?? null;
  const resolvedSourceType = aqiResult?.sourceType ?? (isDemo ? 'DEMONSTRATION' : null);
  const resolvedQualityStatus = aqiResult?.qualityStatus ?? (isDemo ? 'SYNTHETIC_DEMO' : null);
  const resolvedObsTime = aqiResult?.observationTime ?? null;
  const resolvedLocId = aqiResult?.canonicalLocationId ?? null;

  return {
    locationName,
    country,
    latitude,
    longitude,
    canonicalLocationId: resolvedLocId,
    compositeAqi: aqi,
    aqi,
    displayAqiText: aqi !== null ? String(aqi) : '--',
    unit: 'CPCB AQI Index',
    category: aqiResult?.category ?? (isDemo ? 'Demonstration Reference' : (aqi !== null ? getCategoryFromAQI(aqi) : 'Insufficient Data')),
    colorCode:
      aqiResult?.colorCode ?? (aqi !== null ? getCategoryColor(getCategoryFromAQI(aqi)) : '#64748B'),
    dominantPollutant: aqiResult?.dominantPollutant ?? null,
    provenanceText: formatDataProvenance(aqiResult, isDemo),
    isSufficientData: Boolean(aqiResult?.dataCompleteness?.hasSufficientDataForStandard),
    isDemo: isDemo || Boolean(aqiResult?.isDemonstrationData),
    isMissingData: aqi === null,
    sourceType: resolvedSourceType,
    qualityStatus: resolvedQualityStatus,
    observationTime: resolvedObsTime,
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
  firstArg: GlobalCityPoint | MapMarkerSelectorParams | AQICalculationResult | null | undefined,
  secondArg?: LocationIdentity | null,
  thirdArg?: AQICalculationResult | boolean | null,
  fourthArg?: boolean
): MapMarkerViewModel {
  let city: GlobalCityPoint;
  let profileLoc: LocationIdentity | null | undefined;
  let aqiResult: AQICalculationResult | null | undefined;
  let isDemo = false;

  if (firstArg && 'city' in firstArg) {
    // Object parameters
    const params = firstArg as MapMarkerSelectorParams;
    city = params.city;
    profileLoc = params.profileLoc;
    aqiResult = params.aqiResult;
    isDemo = params.isDemo ?? false;
  } else if (!firstArg || 'standardDisplayName' in firstArg || 'subIndices' in firstArg || ('aqi' in firstArg && !('id' in firstArg))) {
    // Positional: (cpcbResult, profileLoc, isDemo)
    aqiResult = firstArg as AQICalculationResult | null | undefined;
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
    country: badgeVM.country,
    latitude: badgeVM.latitude,
    longitude: badgeVM.longitude,
    canonicalLocationId: badgeVM.canonicalLocationId ?? null,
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
function checkDimension<T>(
  dimensionName: string,
  views: { Globe: T; Hero: T; Table: T; Map: T },
  compareFn: (a: T, b: T) => boolean = (a, b) => a === b
): string[] {
  const discrepancies: string[] = [];
  const entries: [string, T][] = [
    ['Globe', views.Globe],
    ['Hero', views.Hero],
    ['Table', views.Table],
    ['Map', views.Map],
  ];

  for (let i = 0; i < entries.length - 1; i++) {
    const [nameA, valA] = entries[i];
    const [nameB, valB] = entries[i + 1];
    if (!compareFn(valA, valB)) {
      discrepancies.push(
        `${dimensionName} mismatch between ${nameA} (${JSON.stringify(valA)}) and ${nameB} (${JSON.stringify(valB)})`
      );
    }
  }
  return discrepancies;
}

/**
 * Normalizes and extracts the primary city name from location strings or station descriptors.
 * E.g. "Delhi (ITO), Delhi, India" -> "delhi"
 * E.g. "ITO Monitoring Station, Delhi" -> "delhi"
 * E.g. "London, Greater London, United Kingdom" -> "london"
 */
export function extractPrimaryCityName(rawName?: string | null): string | null {
  if (!rawName || typeof rawName !== 'string') return null;
  const trimmed = rawName.trim();
  if (!trimmed) return null;
  const clean = trimmed.replace(/\s*\([^)]*\)/g, '').trim();

  // Synthetic or demonstration descriptors do not represent geographical city names
  const syntheticKeywords = ['simulated', 'demonstration reference', 'synthetic', 'reference model', 'illustrative'];
  if (syntheticKeywords.some(kw => clean.toLowerCase().includes(kw))) {
    return null;
  }

  const parts = clean.split(',').map(p => p.trim().toLowerCase()).filter(Boolean);
  if (parts.length === 0) return null;

  const facilityKeywords = ['station', 'sensor', 'monitoring', 'site', 'grid', 'caaqms'];
  const firstPart = parts[0];
  const isFacility = facilityKeywords.some(kw => firstPart.includes(kw));
  if (isFacility && parts.length > 1) {
    return parts[1];
  }
  return firstPart;
}

/**
 * Validates cross-component city name compatibility using normalized primary names.
 */
export function areLocationNamesCompatible(nameA?: string | null, nameB?: string | null): boolean {
  const normA = extractPrimaryCityName(nameA);
  const normB = extractPrimaryCityName(nameB);
  if (!normA || !normB) return true;
  if (normA === normB) return true;
  if (normA.includes(normB) || normB.includes(normA)) return true;
  return false;
}

const COUNTRY_ALIASES: Record<string, string> = {
  uk: 'united kingdom',
  gb: 'united kingdom',
  usa: 'united states',
  us: 'united states',
  ind: 'india',
};

/**
 * Validates cross-component country compatibility supporting common ISO/abbreviation aliases.
 */
export function areCountriesCompatible(countryA?: string | null, countryB?: string | null): boolean {
  if (!countryA || !countryB) return true;
  const cA = countryA.trim().toLowerCase();
  const cB = countryB.trim().toLowerCase();
  if (!cA || !cB) return true;
  const normA = COUNTRY_ALIASES[cA] || cA;
  const normB = COUNTRY_ALIASES[cB] || cB;
  if (normA === normB) return true;
  if (normA.includes(normB) || normB.includes(normA)) return true;
  return false;
}

/**
 * Secondary location identity verification across normalized name, country, and geographic coordinates.
 * Prevents false positive cross-view consistency when canonicalLocationId is null.
 */
function checkNormalizedLocationConsistency(views: {
  Globe: { name?: string | null; country?: string | null; lat?: number | null; lon?: number | null };
  Hero: { name?: string | null; country?: string | null; lat?: number | null; lon?: number | null };
  Table: { name?: string | null; country?: string | null; lat?: number | null; lon?: number | null };
  Map: { name?: string | null; country?: string | null; lat?: number | null; lon?: number | null };
}): string[] {
  const discrepancies: string[] = [];
  const entries: [string, { name?: string | null; country?: string | null; lat?: number | null; lon?: number | null }][] = [
    ['Globe', views.Globe],
    ['Hero', views.Hero],
    ['Table', views.Table],
    ['Map', views.Map],
  ];

  // 1. Normalized Location Name Comparison
  const named = entries.filter(([, d]) => Boolean(extractPrimaryCityName(d.name)));
  for (let i = 0; i < named.length - 1; i++) {
    const [nameA, dataA] = named[i];
    const [nameB, dataB] = named[i + 1];
    if (!areLocationNamesCompatible(dataA.name, dataB.name)) {
      discrepancies.push(
        `Location identity name mismatch between ${nameA} (${JSON.stringify(dataA.name)}) and ${nameB} (${JSON.stringify(dataB.name)})`
      );
    }
  }

  // 2. Normalized Country Comparison
  const withCountry = entries.filter(([, d]) => Boolean(d.country));
  for (let i = 0; i < withCountry.length - 1; i++) {
    const [nameA, dataA] = withCountry[i];
    const [nameB, dataB] = withCountry[i + 1];
    if (!areCountriesCompatible(dataA.country, dataB.country)) {
      discrepancies.push(
        `Location identity country mismatch between ${nameA} (${JSON.stringify(dataA.country)}) and ${nameB} (${JSON.stringify(dataB.country)})`
      );
    }
  }

  // 3. Coordinate Proximity Comparison (Threshold: <= 10.0 km)
  const withCoords = entries.filter(
    ([, d]) =>
      typeof d.lat === 'number' &&
      typeof d.lon === 'number' &&
      isValidCoordinate(d.lat, d.lon)
  );
  for (let i = 0; i < withCoords.length - 1; i++) {
    const [nameA, dataA] = withCoords[i];
    const [nameB, dataB] = withCoords[i + 1];
    const dist = calculateHaversineDistanceKm(dataA.lat!, dataA.lon!, dataB.lat!, dataB.lon!);
    if (dist > 10.0) {
      discrepancies.push(
        `Location identity coordinate mismatch between ${nameA} (${dataA.lat}, ${dataA.lon}) and ${nameB} (${dataB.lat}, ${dataB.lon}): distance ${dist.toFixed(1)} km exceeds 10.0 km threshold`
      );
    }
  }

  return discrepancies;
}

/**
 * Authoritative Cross-Component Data Consistency Assertion:
 * Verifies strict equality between 3D Globe, Hero Card, Pollutant Table, and GIS Map.
 * Checks all 12 contractual dimensions across all four view models:
 * 1. Numeric AQI
 * 2. Displayed AQI text
 * 3. Location identity (canonicalLocationId, normalized name, country, coordinates)
 * 4. Category
 * 5. Color code
 * 6. Unit
 * 7. Source type
 * 8. Provenance text
 * 9. Observation timestamp
 * 10. Data-quality status
 * 11. Demonstration state
 * 12. Missing-data state
 */
export function verifyCrossComponentConsistency(
  globeVM: GlobeBadgeViewModel,
  heroVM: HeroCardViewModel,
  tableVM: TableViewModel,
  mapVM: MapMarkerViewModel
): ConsistencyCheckResult {
  const discrepancies: string[] = [
    // 1. Numeric AQI Value
    ...checkDimension('AQI', {
      Globe: globeVM.aqi,
      Hero: heroVM.aqi,
      Table: tableVM.compositeAqi ?? tableVM.aqi ?? null,
      Map: mapVM.aqi,
    }),

    // 2. Displayed AQI Text
    ...checkDimension('Display text', {
      Globe: globeVM.displayAqiText,
      Hero: heroVM.displayAqiText,
      Table: tableVM.displayAqiText,
      Map: mapVM.displayAqiText,
    }),

    // 3. Location Identity (canonicalLocationId and normalized geographical identity)
    ...checkDimension('Location identity', {
      Globe: globeVM.canonicalLocationId ?? null,
      Hero: heroVM.canonicalLocationId ?? null,
      Table: tableVM.canonicalLocationId ?? null,
      Map: mapVM.canonicalLocationId ?? null,
    }),
    ...checkNormalizedLocationConsistency({
      Globe: { name: globeVM.name, country: globeVM.country, lat: globeVM.latitude, lon: globeVM.longitude },
      Hero: { name: heroVM.locationName, country: heroVM.country, lat: heroVM.latitude, lon: heroVM.longitude },
      Table: { name: tableVM.locationName, country: tableVM.country, lat: tableVM.latitude, lon: tableVM.longitude },
      Map: { name: mapVM.locationName, country: mapVM.country, lat: mapVM.latitude, lon: mapVM.longitude },
    }),

    // 4. Category Level
    ...checkDimension('Category', {
      Globe: globeVM.category,
      Hero: heroVM.category,
      Table: tableVM.category,
      Map: mapVM.category,
    }),

    // 5. Color Code
    ...checkDimension(
      'Color code',
      {
        Globe: globeVM.colorCode,
        Hero: heroVM.colorCode,
        Table: tableVM.colorCode,
        Map: mapVM.colorCode,
      },
      (a, b) => (a || '').toLowerCase() === (b || '').toLowerCase()
    ),

    // 6. Unit
    ...checkDimension('Unit', {
      Globe: globeVM.unit,
      Hero: heroVM.unit,
      Table: tableVM.unit,
      Map: mapVM.unit,
    }),

    // 7. Source Type
    ...checkDimension('Source type', {
      Globe: globeVM.sourceType ?? null,
      Hero: heroVM.sourceType ?? null,
      Table: tableVM.sourceType ?? null,
      Map: mapVM.sourceType ?? null,
    }),

    // 8. Provenance Text
    ...checkDimension('Provenance text', {
      Globe: globeVM.provenanceText,
      Hero: heroVM.provenanceText,
      Table: tableVM.provenanceText,
      Map: mapVM.provenanceText,
    }),

    // 9. Observation Timestamp
    ...checkDimension('Observation time', {
      Globe: globeVM.observationTime ?? null,
      Hero: heroVM.observationTime ?? null,
      Table: tableVM.observationTime ?? null,
      Map: mapVM.observationTime ?? null,
    }),

    // 10. Data-Quality Status
    ...checkDimension('Data quality status', {
      Globe: globeVM.qualityStatus ?? null,
      Hero: heroVM.qualityStatus ?? null,
      Table: tableVM.qualityStatus ?? null,
      Map: mapVM.qualityStatus ?? null,
    }),

    // 11. Demonstration State
    ...checkDimension('Demo mode', {
      Globe: globeVM.isDemo,
      Hero: heroVM.isDemo,
      Table: tableVM.isDemo,
      Map: mapVM.isDemo,
    }),

    // 12. Missing-Data Status
    ...checkDimension('Missing data status', {
      Globe: globeVM.isMissingData,
      Hero: heroVM.isMissingData,
      Table: tableVM.isMissingData,
      Map: mapVM.isMissingData,
    }),
  ];

  return {
    isConsistent: discrepancies.length === 0,
    discrepancies,
  };
}
