import { NextRequest, NextResponse } from 'next/server';
import { calculateSubIndex } from '../../../../lib/aqi/cpcb';
import { HistoricalTrendPoint, HistoricalTrendResponse } from '../../../../lib/aqi/standards';

interface HistoryCacheEntry {
  data: HistoricalTrendResponse;
  expiresAt: number;
}

const CACHE_TTL_MS = 10 * 60 * 1000;
const MAX_CACHE_ENTRIES = 60;
const historyCache = new Map<string, HistoryCacheEntry>();

export async function GET(req: NextRequest) {
  const latRaw = req.nextUrl.searchParams.get('latitude');
  const lonRaw = req.nextUrl.searchParams.get('longitude');
  const periodRaw = req.nextUrl.searchParams.get('period') || '24h';

  const lat = latRaw !== null ? Number(latRaw) : NaN;
  const lon = lonRaw !== null ? Number(lonRaw) : NaN;

  if (!Number.isFinite(lat) || lat < -90 || lat > 90 || !Number.isFinite(lon) || lon < -180 || lon > 180) {
    return NextResponse.json(
      { error: 'Valid latitude (-90..90) and longitude (-180..180) query parameters are required.' },
      { status: 400, headers: { 'Cache-Control': 'no-store' } }
    );
  }

  if (periodRaw !== '24h' && periodRaw !== '7d' && periodRaw !== '30d') {
    return NextResponse.json(
      { error: 'Invalid period. Supported values are 24h, 7d, or 30d.' },
      { status: 400, headers: { 'Cache-Control': 'no-store' } }
    );
  }

  const cacheKey = `${lat.toFixed(3)},${lon.toFixed(3)}|${periodRaw}`;
  const cached = historyCache.get(cacheKey);
  if (cached && cached.expiresAt > Date.now()) {
    return NextResponse.json(cached.data, { headers: { 'Cache-Control': 'public, max-age=300' } });
  }

  const pastDays = periodRaw === '24h' ? 1 : periodRaw === '7d' ? 7 : 30;
  const rawBase = (process.env.OPEN_METEO_AQI_BASE_URL || 'https://air-quality-api.open-meteo.com/v1').replace(/\/$/, '');
  const endpoint = rawBase.endsWith('/air-quality') ? rawBase : `${rawBase}/air-quality`;
  const url = `${endpoint}?latitude=${lat}&longitude=${lon}&hourly=pm10,pm2_5&past_days=${pastDays}&forecast_days=0&timezone=auto`;

  try {
    const res = await fetch(url, {
      signal: AbortSignal.timeout(8000),
      headers: { Accept: 'application/json' },
    });

    if (!res.ok) {
      return NextResponse.json(
        { error: `Historical air-quality provider returned HTTP ${res.status}.` },
        { status: res.status === 429 ? 429 : 502, headers: { 'Cache-Control': 'no-store' } }
      );
    }

    const json = await res.json();
    const times: unknown[] = Array.isArray(json.hourly?.time) ? json.hourly.time : [];
    const pm25Arr: unknown[] = Array.isArray(json.hourly?.pm2_5) ? json.hourly.pm2_5 : [];
    const pm10Arr: unknown[] = Array.isArray(json.hourly?.pm10) ? json.hourly.pm10 : [];

    const points: HistoricalTrendPoint[] = [];
    let pm25Sum = 0;
    let pm25Count = 0;
    let pm25Max: number | null = null;
    let pm10Sum = 0;
    let pm10Count = 0;

    for (let i = 0; i < times.length; i++) {
      const ts = typeof times[i] === 'string' ? (times[i] as string) : '';
      if (!ts) continue;
      const pm25 = typeof pm25Arr[i] === 'number' && Number.isFinite(pm25Arr[i]) ? Number((pm25Arr[i] as number).toFixed(1)) : null;
      const pm10 = typeof pm10Arr[i] === 'number' && Number.isFinite(pm10Arr[i]) ? Number((pm10Arr[i] as number).toFixed(1)) : null;

      if (pm25 !== null) {
        pm25Sum += pm25;
        pm25Count++;
        if (pm25Max === null || pm25 > pm25Max) pm25Max = pm25;
      }
      if (pm10 !== null) {
        pm10Sum += pm10;
        pm10Count++;
      }

      const sub = pm25 !== null ? calculateSubIndex('pm2_5', pm25).category : null;
      points.push({ timestamp: ts, pm2_5: pm25, pm10, cpcbCategory: sub });
    }

    const payload: HistoricalTrendResponse = {
      period: periodRaw,
      provider: 'Open-Meteo Air Quality Historical Grid',
      dataType: 'modeled_historical',
      timezone: typeof json.timezone === 'string' ? json.timezone : null,
      retrievalTime: new Date().toISOString(),
      points,
      summary: {
        pm25Avg: pm25Count > 0 ? Number((pm25Sum / pm25Count).toFixed(1)) : null,
        pm25Max,
        pm10Avg: pm10Count > 0 ? Number((pm10Sum / pm10Count).toFixed(1)) : null,
        validHours: pm25Count,
        totalHours: points.length,
      },
    };

    if (historyCache.size >= MAX_CACHE_ENTRIES) {
      const oldestKey = historyCache.keys().next().value;
      if (oldestKey) historyCache.delete(oldestKey);
    }
    historyCache.set(cacheKey, { data: payload, expiresAt: Date.now() + CACHE_TTL_MS });

    return NextResponse.json(payload, { headers: { 'Cache-Control': 'public, max-age=300' } });
  } catch {
    return NextResponse.json(
      { error: 'Unable to retrieve historical modeled trends right now.' },
      { status: 503, headers: { 'Cache-Control': 'no-store' } }
    );
  }
}
