import { NextRequest, NextResponse } from 'next/server';
import { calculateHaversineDistanceKm } from '../../../../lib/environmental-data/selectors';
import { NearbyStationRecord } from '../../../../lib/aqi/standards';

export async function GET(req: NextRequest) {
  const latRaw = req.nextUrl.searchParams.get('latitude');
  const lonRaw = req.nextUrl.searchParams.get('longitude');
  const lat = latRaw !== null ? Number(latRaw) : NaN;
  const lon = lonRaw !== null ? Number(lonRaw) : NaN;

  if (!Number.isFinite(lat) || lat < -90 || lat > 90 || !Number.isFinite(lon) || lon < -180 || lon > 180) {
    return NextResponse.json(
      { error: 'Valid latitude and longitude query parameters are required.', stations: [] },
      { status: 400, headers: { 'Cache-Control': 'no-store' } }
    );
  }

  const openaqKey = process.env.OPENAQ_API_KEY;
  if (!openaqKey) {
    return NextResponse.json(
      {
        stations: [],
        providerConfigured: false,
        provider: 'OpenAQ v3',
        message: 'Direct physical station discovery requires an OPENAQ_API_KEY configured on the server. Readings currently use Open-Meteo modeled grid data.',
        retrievalTime: new Date().toISOString(),
      },
      { headers: { 'Cache-Control': 'public, max-age=300' } }
    );
  }

  try {
    const url = `https://api.openaq.org/v3/locations?coordinates=${lat.toFixed(4)},${lon.toFixed(4)}&radius=25000&limit=8`;
    const res = await fetch(url, {
      signal: AbortSignal.timeout(7000),
      headers: {
        Accept: 'application/json',
        'X-API-Key': openaqKey,
      },
    });

    if (!res.ok) {
      return NextResponse.json(
        {
          stations: [],
          providerConfigured: true,
          provider: 'OpenAQ v3',
          error: `OpenAQ station lookup returned HTTP ${res.status}.`,
          retrievalTime: new Date().toISOString(),
        },
        { status: res.status === 429 ? 429 : 502, headers: { 'Cache-Control': 'no-store' } }
      );
    }

    const json = await res.json();
    const rawStations: Array<Record<string, unknown>> = Array.isArray(json.results) ? json.results : [];
    const stations: NearbyStationRecord[] = [];

    for (const st of rawStations) {
      const coords = st.coordinates as { latitude?: number; longitude?: number } | undefined;
      if (!coords || typeof coords.latitude !== 'number' || typeof coords.longitude !== 'number') continue;
      const distKm = Number(calculateHaversineDistanceKm(lat, lon, coords.latitude, coords.longitude).toFixed(1));
      const sensors = Array.isArray(st.sensors) ? st.sensors : [];
      const params = Array.from(
        new Set(
          sensors
            .map((s) => (s as { parameter?: { name?: string } })?.parameter?.name)
            .filter((p): p is string => typeof p === 'string')
        )
      );
      const dtLast = st.datetimeLast as { utc?: string } | undefined;
      stations.push({
        id: String(st.id ?? `${coords.latitude},${coords.longitude}`),
        name: typeof st.name === 'string' && st.name.trim() ? st.name.trim() : 'Monitoring Station',
        latitude: coords.latitude,
        longitude: coords.longitude,
        distanceKm: distKm,
        provider: typeof (st.provider as { name?: string } | undefined)?.name === 'string'
          ? (st.provider as { name: string }).name
          : 'OpenAQ Network',
        lastUpdated: typeof dtLast?.utc === 'string' ? dtLast.utc : null,
        parameters: params,
        isPhysicalStation: true,
      });
    }

    return NextResponse.json(
      {
        stations,
        providerConfigured: true,
        provider: 'OpenAQ v3',
        retrievalTime: new Date().toISOString(),
      },
      { headers: { 'Cache-Control': 'public, max-age=300' } }
    );
  } catch {
    return NextResponse.json(
      {
        stations: [],
        providerConfigured: true,
        provider: 'OpenAQ v3',
        error: 'Unable to reach OpenAQ station directory right now.',
        retrievalTime: new Date().toISOString(),
      },
      { status: 503, headers: { 'Cache-Control': 'no-store' } }
    );
  }
}
