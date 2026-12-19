export interface GlobalLocationResult {
  id: string;
  name: string;
  admin1?: string;
  country: string;
  countryCode?: string;
  flag: string;
  latitude: number;
  longitude: number;
  timezone?: string;
  population?: number;
  elevation?: number;
  displayLabel: string;
  isCoordinateMatch?: boolean;
}

export const RECENT_SEARCHES_KEY = 'breathewise_recent_searches_v1';
export const FAVORITE_CITIES_KEY = 'breathewise_favorite_cities_v1';
const MAX_RECENT_SEARCHES = 6;
const MAX_FAVORITE_CITIES = 12;

export function countryCodeToFlag(countryCode?: string | null): string {
  if (!countryCode || typeof countryCode !== 'string') return '🌐';
  const clean = countryCode.trim().toUpperCase();
  if (!/^[A-Z]{2}$/.test(clean)) return '🌐';
  return String.fromCodePoint(
    ...[...clean].map((ch) => 127397 + ch.charCodeAt(0))
  );
}

/**
 * Parses direct coordinate queries such as "28.6139, 77.2090" or "-33.87 151.21".
 * Returns null if the query is not a valid terrestrial coordinate pair.
 */
export function parseCoordinateQuery(query: string): GlobalLocationResult | null {
  const match = query
    .trim()
    .match(/^(-?\d{1,2}(?:\.\d+)?)\s*[,\s]\s*(-?\d{1,3}(?:\.\d+)?)$/);
  if (!match) return null;

  const lat = Number(match[1]);
  const lon = Number(match[2]);
  if (
    !Number.isFinite(lat) ||
    !Number.isFinite(lon) ||
    lat < -90 ||
    lat > 90 ||
    lon < -180 ||
    lon > 180
  ) {
    return null;
  }

  const label = `${lat.toFixed(4)}°, ${lon.toFixed(4)}°`;
  return {
    id: `coord:${lat.toFixed(4)},${lon.toFixed(4)}`,
    name: `Coordinates (${lat.toFixed(2)}°, ${lon.toFixed(2)}°)`,
    country: 'Custom Coordinates',
    flag: '📍',
    latitude: lat,
    longitude: lon,
    displayLabel: label,
    isCoordinateMatch: true,
  };
}

export interface RawGeocodingItem {
  id?: number | string;
  name?: string;
  admin1?: string;
  country?: string;
  country_code?: string;
  latitude?: number;
  longitude?: number;
  timezone?: string;
  population?: number;
  elevation?: number;
}

/**
 * Normalizes and deduplicates raw geocoding results while preserving distinct
 * same-name cities in different states/countries (e.g., Springfield, IL vs Springfield, MA).
 */
export function normalizeGeocodingResults(rawList: RawGeocodingItem[]): GlobalLocationResult[] {
  const seen = new Set<string>();
  const normalized: GlobalLocationResult[] = [];

  for (const item of rawList) {
    if (
      !item ||
      typeof item.name !== 'string' ||
      !item.name.trim() ||
      typeof item.latitude !== 'number' ||
      !Number.isFinite(item.latitude) ||
      typeof item.longitude !== 'number' ||
      !Number.isFinite(item.longitude) ||
      item.latitude < -90 ||
      item.latitude > 90 ||
      item.longitude < -180 ||
      item.longitude > 180
    ) {
      continue;
    }

    const name = item.name.trim();
    const admin1 = typeof item.admin1 === 'string' && item.admin1.trim() ? item.admin1.trim() : undefined;
    const country = typeof item.country === 'string' && item.country.trim() ? item.country.trim() : 'Global';
    const countryCode = typeof item.country_code === 'string' && item.country_code.trim()
      ? item.country_code.trim().toUpperCase()
      : undefined;

    const dedupeKey = `${name.toLowerCase()}|${(admin1 || '').toLowerCase()}|${country.toLowerCase()}|${item.latitude.toFixed(2)}|${item.longitude.toFixed(2)}`;
    if (seen.has(dedupeKey)) continue;
    seen.add(dedupeKey);

    const displayParts = [name];
    if (admin1 && admin1.toLowerCase() !== name.toLowerCase()) {
      displayParts.push(admin1);
    }
    displayParts.push(country);

    normalized.push({
      id: item.id !== undefined ? String(item.id) : dedupeKey,
      name,
      admin1,
      country,
      countryCode,
      flag: countryCodeToFlag(countryCode),
      latitude: item.latitude,
      longitude: item.longitude,
      timezone: typeof item.timezone === 'string' ? item.timezone : undefined,
      population: typeof item.population === 'number' ? item.population : undefined,
      elevation: typeof item.elevation === 'number' ? item.elevation : undefined,
      displayLabel: displayParts.join(', '),
    });
  }

  return normalized;
}

export function loadRecentSearches(): GlobalLocationResult[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(RECENT_SEARCHES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.slice(0, MAX_RECENT_SEARCHES) : [];
  } catch {
    return [];
  }
}

export function saveRecentSearch(loc: GlobalLocationResult): GlobalLocationResult[] {
  const existing = loadRecentSearches().filter((item) => item.id !== loc.id);
  const next = [loc, ...existing].slice(0, MAX_RECENT_SEARCHES);
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(RECENT_SEARCHES_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage quota errors
    }
  }
  return next;
}

export function clearRecentSearches(): void {
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.removeItem(RECENT_SEARCHES_KEY);
    } catch {
      // Ignore
    }
  }
}

export function loadFavoriteCities(): GlobalLocationResult[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(FAVORITE_CITIES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.slice(0, MAX_FAVORITE_CITIES) : [];
  } catch {
    return [];
  }
}

export function toggleFavoriteCity(loc: GlobalLocationResult): GlobalLocationResult[] {
  const existing = loadFavoriteCities();
  const exists = existing.some((c) => c.id === loc.id);
  const next = exists
    ? existing.filter((c) => c.id !== loc.id)
    : [loc, ...existing].slice(0, MAX_FAVORITE_CITIES);
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(FAVORITE_CITIES_KEY, JSON.stringify(next));
    } catch {
      // Ignore
    }
  }
  return next;
}
