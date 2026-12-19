import { describe, it, expect, vi, afterEach } from 'vitest';
import { NextRequest } from 'next/server';
import {
  countryCodeToFlag,
  parseCoordinateQuery,
  normalizeGeocodingResults,
} from '../src/lib/services/globalSearch';
import {
  identifyRegionalAQIStandard,
  calculateUSEPAPM25AQI,
} from '../src/lib/aqi/standards';
import { GET as searchGET } from '../src/app/api/locations/search/route';
import { GET as historyGET } from '../src/app/api/air-quality/history/route';
import { GET as nearbyGET } from '../src/app/api/air-quality/nearby-stations/route';

describe('Global City Search, Standards & API Routes', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('1. converts ISO-3166 country codes to flags and parses coordinate queries safely', () => {
    expect(countryCodeToFlag('IN')).toBe('🇮🇳');
    expect(countryCodeToFlag('gb')).toBe('🇬🇧');
    expect(countryCodeToFlag(null)).toBe('🌐');

    const validCoord = parseCoordinateQuery('28.6139, 77.2090');
    expect(validCoord).not.toBeNull();
    expect(validCoord!.latitude).toBe(28.6139);
    expect(validCoord!.longitude).toBe(77.209);
    expect(validCoord!.isCoordinateMatch).toBe(true);

    expect(parseCoordinateQuery('95.0, 10.0')).toBeNull();
    expect(parseCoordinateQuery('Jamshedpur')).toBeNull();
  });

  it('2. normalizes ambiguous cities (e.g. Springfield IL vs MA) and removes exact duplicates', () => {
    const normalized = normalizeGeocodingResults([
      { id: 1, name: 'Springfield', admin1: 'Illinois', country: 'United States', country_code: 'US', latitude: 39.7817, longitude: -89.6501 },
      { id: 2, name: 'Springfield', admin1: 'Massachusetts', country: 'United States', country_code: 'US', latitude: 42.1015, longitude: -72.5898 },
      { id: 3, name: 'Springfield', admin1: 'Illinois', country: 'United States', country_code: 'US', latitude: 39.7817, longitude: -89.6501 },
      { id: 4, name: 'InvalidCity', latitude: 120, longitude: 10 },
    ]);

    expect(normalized).toHaveLength(2);
    expect(normalized[0].displayLabel).toBe('Springfield, Illinois, United States');
    expect(normalized[1].displayLabel).toBe('Springfield, Massachusetts, United States');
    expect(normalized[0].flag).toBe('🇺🇸');
  });

  it('3. identifies regional AQI standards and computes US EPA PM2.5 reference accurately', () => {
    expect(identifyRegionalAQIStandard('IN').standard).toBe('CPCB_INDIA');
    expect(identifyRegionalAQIStandard('US').standard).toBe('US_EPA');
    expect(identifyRegionalAQIStandard('DE').standard).toBe('EUROPEAN_AQI');

    expect(calculateUSEPAPM25AQI(9.0)).toEqual({ aqi: 50, category: 'Good' });
    expect(calculateUSEPAPM25AQI(35.4)).toEqual({ aqi: 100, category: 'Moderate' });
    expect(calculateUSEPAPM25AQI(-1)).toEqual({ aqi: null, category: 'Unavailable' });
    expect(calculateUSEPAPM25AQI(null)).toEqual({ aqi: null, category: 'Unavailable' });
  });

  it('4. /api/locations/search validates short queries, handles coordinates, and normalizes upstream cities', async () => {
    const shortReq = new NextRequest('http://localhost:3000/api/locations/search?q=a');
    const shortRes = await searchGET(shortReq);
    expect(shortRes.status).toBe(400);

    const coordReq = new NextRequest('http://localhost:3000/api/locations/search?q=22.8046,%2086.2029');
    const coordRes = await searchGET(coordReq);
    expect(coordRes.status).toBe(200);
    const coordJson = await coordRes.json();
    expect(coordJson.results).toHaveLength(1);
    expect(coordJson.results[0].latitude).toBe(22.8046);

    const mockFetch = vi.fn().mockResolvedValue(
      new Response(
        JSON.stringify({
          results: [
            { id: 1269300, name: 'Jamshedpur', admin1: 'Jharkhand', country: 'India', country_code: 'IN', latitude: 22.8046, longitude: 86.2029, timezone: 'Asia/Kolkata' },
          ],
        }),
        { status: 200 }
      )
    );
    vi.stubGlobal('fetch', mockFetch);

    const cityReq = new NextRequest('http://localhost:3000/api/locations/search?q=Jamshedpur');
    const cityRes = await searchGET(cityReq);
    expect(cityRes.status).toBe(200);
    const cityJson = await cityRes.json();
    expect(cityJson.results[0].name).toBe('Jamshedpur');
    expect(cityJson.results[0].admin1).toBe('Jharkhand');
    expect(cityJson.results[0].flag).toBe('🇮🇳');
  });

  it('5. /api/locations/search surfaces 429 rate-limit and 503 network errors cleanly', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('{}', { status: 429 })));
    const rateRes = await searchGET(new NextRequest('http://localhost:3000/api/locations/search?q=RateLimitTestCity'));
    expect(rateRes.status).toBe(429);

    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Network failure')));
    const errRes = await searchGET(new NextRequest('http://localhost:3000/api/locations/search?q=OfflineTestCity'));
    expect(errRes.status).toBe(503);
  });

  it('6. /api/air-quality/history validates coords/period and aggregates valid hours honestly', async () => {
    const badReq = new NextRequest('http://localhost:3000/api/air-quality/history?latitude=999&longitude=77&period=24h');
    expect((await historyGET(badReq)).status).toBe(400);

    const badPeriod = new NextRequest('http://localhost:3000/api/air-quality/history?latitude=28.6&longitude=77.2&period=99d');
    expect((await historyGET(badPeriod)).status).toBe(400);

    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(
        new Response(
          JSON.stringify({
            timezone: 'Asia/Kolkata',
            hourly: {
              time: ['2026-12-19T00:00', '2026-12-19T01:00', '2026-12-19T02:00'],
              pm2_5: [40.0, null, 80.0],
              pm10: [90.0, 110.0, null],
            },
          }),
          { status: 200 }
        )
      )
    );

    const okRes = await historyGET(new NextRequest('http://localhost:3000/api/air-quality/history?latitude=28.6&longitude=77.2&period=24h'));
    expect(okRes.status).toBe(200);
    const json = await okRes.json();
    expect(json.summary.pm25Avg).toBe(60);
    expect(json.summary.pm25Max).toBe(80);
    expect(json.summary.validHours).toBe(2);
    expect(json.summary.totalHours).toBe(3);
  });

  it('7. /api/air-quality/nearby-stations never invents stations when OPENAQ_API_KEY is absent', async () => {
    const originalKey = process.env.OPENAQ_API_KEY;
    delete process.env.OPENAQ_API_KEY;
    try {
      const res = await nearbyGET(new NextRequest('http://localhost:3000/api/air-quality/nearby-stations?latitude=28.61&longitude=77.20'));
      expect(res.status).toBe(200);
      const json = await res.json();
      expect(json.providerConfigured).toBe(false);
      expect(json.stations).toEqual([]);
    } finally {
      if (originalKey !== undefined) process.env.OPENAQ_API_KEY = originalKey;
    }
  });
});
