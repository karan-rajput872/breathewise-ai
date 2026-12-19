import { NextRequest, NextResponse } from 'next/server';
import {
  parseCoordinateQuery,
  normalizeGeocodingResults,
  GlobalLocationResult,
} from '../../../../lib/services/globalSearch';

interface CacheEntry {
  results: GlobalLocationResult[];
  expiresAt: number;
}

const CACHE_TTL_MS = 10 * 60 * 1000;
const MAX_CACHE_ENTRIES = 100;
const searchCache = new Map<string, CacheEntry>();

export async function GET(req: NextRequest) {
  const rawQuery = req.nextUrl.searchParams.get('q') ?? '';
  const query = rawQuery.trim();

  if (query.length < 2 || query.length > 100) {
    return NextResponse.json(
      { error: 'Query parameter "q" must be between 2 and 100 characters.', results: [] },
      { status: 400, headers: { 'Cache-Control': 'no-store' } }
    );
  }

  // 1. Direct coordinate search (e.g., "28.6139, 77.2090")
  const coordMatch = parseCoordinateQuery(query);
  if (coordMatch) {
    return NextResponse.json(
      {
        results: [coordMatch],
        provider: 'Direct Coordinate Parser',
        cached: false,
        retrievalTime: new Date().toISOString(),
      },
      { headers: { 'Cache-Control': 'public, max-age=300' } }
    );
  }

  const cacheKey = query.toLowerCase();
  const cached = searchCache.get(cacheKey);
  if (cached && cached.expiresAt > Date.now()) {
    return NextResponse.json(
      {
        results: cached.results,
        provider: 'Open-Meteo Geocoding API',
        cached: true,
        retrievalTime: new Date().toISOString(),
      },
      { headers: { 'Cache-Control': 'public, max-age=300' } }
    );
  }

  const rawBase = (process.env.OPEN_METEO_GEOCODING_BASE_URL || 'https://geocoding-api.open-meteo.com/v1').replace(/\/$/, '');
  const endpoint = rawBase.endsWith('/search') ? rawBase : `${rawBase}/search`;
  const upstreamUrl = `${endpoint}?name=${encodeURIComponent(query)}&count=10&language=en&format=json`;

  try {
    const res = await fetch(upstreamUrl, {
      signal: AbortSignal.timeout(7000),
      headers: { Accept: 'application/json' },
    });

    if (res.status === 429) {
      return NextResponse.json(
        { error: 'Geocoding rate limit reached. Please try again shortly.', results: [] },
        { status: 429, headers: { 'Cache-Control': 'no-store' } }
      );
    }

    if (!res.ok) {
      return NextResponse.json(
        { error: `Geocoding service returned HTTP ${res.status}.`, results: [] },
        { status: 502, headers: { 'Cache-Control': 'no-store' } }
      );
    }

    const json = await res.json();
    const results = normalizeGeocodingResults(Array.isArray(json.results) ? json.results : []);

    if (searchCache.size >= MAX_CACHE_ENTRIES) {
      const oldestKey = searchCache.keys().next().value;
      if (oldestKey) searchCache.delete(oldestKey);
    }
    searchCache.set(cacheKey, {
      results,
      expiresAt: Date.now() + CACHE_TTL_MS,
    });

    return NextResponse.json(
      {
        results,
        provider: 'Open-Meteo Geocoding API',
        cached: false,
        retrievalTime: new Date().toISOString(),
      },
      { headers: { 'Cache-Control': 'public, max-age=300' } }
    );
  } catch (err) {
    const isTimeout = err instanceof DOMException && err.name === 'TimeoutError';
    return NextResponse.json(
      {
        error: isTimeout
          ? 'Location search timed out. Please try again.'
          : 'Unable to reach location search provider right now.',
        results: [],
      },
      { status: 503, headers: { 'Cache-Control': 'no-store' } }
    );
  }
}
