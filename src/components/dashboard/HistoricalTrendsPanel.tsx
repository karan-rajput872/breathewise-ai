'use client';

import React, { useState, useCallback } from 'react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { History, Radio, Globe2, RefreshCw, AlertCircle } from 'lucide-react';
import { useProfile } from '../../lib/context/ProfileContext';
import { useAirData } from '../../lib/context/AirDataContext';
import { useTheme } from '../../lib/context/ThemeContext';
import {
  HistoricalTrendResponse,
  NearbyStationRecord,
  identifyRegionalAQIStandard,
  calculateUSEPAPM25AQI,
} from '../../lib/aqi/standards';

export function HistoricalTrendsPanel() {
  const { profile } = useProfile();
  const { aqiResult } = useAirData();
  const { resolvedTheme } = useTheme();
  const isDark = resolvedTheme === 'dark';

  const [period, setPeriod] = useState<'24h' | '7d' | '30d'>('24h');
  const [historyData, setHistoryData] = useState<HistoricalTrendResponse | null>(null);
  const [isLoadingHistory, setIsLoadingHistory] = useState(false);
  const [historyError, setHistoryError] = useState<string | null>(null);

  const [stations, setStations] = useState<NearbyStationRecord[]>([]);
  const [stationsMessage, setStationsMessage] = useState<string | null>(null);
  const [isLoadingStations, setIsLoadingStations] = useState(false);

  const lat = profile.location.latitude;
  const lon = profile.location.longitude;
  const locKey = `${lat.toFixed(4)},${lon.toFixed(4)}`;

  const [historyKey, setHistoryKey] = useState<string>('');
  const [stationsKey, setStationsKey] = useState<string>('');

  const loadHistory = useCallback(async (targetPeriod: '24h' | '7d' | '30d') => {
    setPeriod(targetPeriod);
    setIsLoadingHistory(true);
    setHistoryError(null);
    setHistoryKey(locKey);
    try {
      const res = await fetch(
        `/api/air-quality/history?latitude=${lat}&longitude=${lon}&period=${targetPeriod}`
      );
      const json = await res.json();
      if (!res.ok) {
        setHistoryError(json.error || 'Unable to load historical trends.');
        setHistoryData(null);
      } else {
        setHistoryData(json);
      }
    } catch {
      setHistoryError('Historical trend service unreachable.');
      setHistoryData(null);
    } finally {
      setIsLoadingHistory(false);
    }
  }, [lat, lon, locKey]);

  const loadNearbyStations = useCallback(async () => {
    setIsLoadingStations(true);
    setStationsMessage(null);
    setStationsKey(locKey);
    try {
      const res = await fetch(`/api/air-quality/nearby-stations?latitude=${lat}&longitude=${lon}`);
      const json = await res.json();
      setStations(Array.isArray(json.stations) ? json.stations : []);
      if (json.message || json.error) {
        setStationsMessage(json.message || json.error);
      } else if (Array.isArray(json.stations) && json.stations.length === 0) {
        setStationsMessage('No physical monitoring stations found within 25 km.');
      }
    } catch {
      setStations([]);
      setStationsMessage('Unable to reach physical station directory right now.');
    } finally {
      setIsLoadingStations(false);
    }
  }, [lat, lon, locKey]);

  const activeHistory = historyKey === locKey ? historyData : null;
  const activeHistoryError = historyKey === locKey ? historyError : null;
  const activeStations = stationsKey === locKey ? stations : [];
  const activeStationsMessage = stationsKey === locKey ? stationsMessage : null;

  const pm25Current = aqiResult?.subIndices?.pm2_5?.concentration ?? null;
  const usEpa = calculateUSEPAPM25AQI(pm25Current);
  const regionalStd = identifyRegionalAQIStandard(
    profile.location.country.toLowerCase().includes('india') ? 'IN' : undefined
  );

  const chartPoints = (activeHistory?.points || []).slice(-120).map((p) => ({
    label: new Date(p.timestamp).toLocaleString([], {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
    }),
    pm25: p.pm2_5,
    pm10: p.pm10,
  }));

  return (
    <div className="space-y-6">
      {/* International Standard & Regional Comparison */}
      <div className="bw-card rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs">
        <div className="space-y-1">
          <div className="flex items-center gap-1.5 font-semibold text-slate-900">
            <Globe2 className="w-4 h-4 text-teal-700" />
            <span>Regional AQI Standard Context · {profile.location.displayName}</span>
          </div>
          <p className="text-slate-600">{regionalStd.note}</p>
        </div>
        <div className="bw-card-subtle rounded-xl px-3.5 py-2.5 shrink-0">
          <span className="text-[11px] text-slate-500 block">US EPA PM2.5 Reference (Separate Scale)</span>
          <strong className="text-sm text-slate-900">
            {usEpa.aqi !== null ? `${usEpa.aqi} · ${usEpa.category}` : 'Unavailable'}
          </strong>
        </div>
      </div>

      {/* Historical Trends (Lazy-Loaded on Demand) */}
      <div className="bw-card rounded-2xl p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <History className="w-4 h-4 text-teal-700" />
              <span>Historical Modeled Air-Quality Trends</span>
            </h3>
            <p className="text-xs text-slate-500">
              Load past 24-hour, 7-day, or 30-day modeled PM2.5 (µg/m³) &amp; PM10 (µg/m³) from Open-Meteo.
            </p>
          </div>

          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Historical time period">
            {(['24h', '7d', '30d'] as const).map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => void loadHistory(p)}
                aria-pressed={activeHistory?.period === p}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                  activeHistory?.period === p
                    ? 'bg-teal-700 text-white border-teal-700'
                    : 'bg-[#f3f2ee] text-slate-700 border-slate-200 hover:bg-slate-200/70'
                }`}
              >
                {p.toUpperCase()}
              </button>
            ))}
          </div>
        </div>

        {isLoadingHistory && (
          <div className="py-10 flex items-center justify-center gap-2 text-xs text-slate-500">
            <RefreshCw className="w-4 h-4 animate-spin text-teal-700" />
            <span>Loading {period.toUpperCase()} historical modeled dataset...</span>
          </div>
        )}

        {activeHistoryError && (
          <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{activeHistoryError}</span>
          </div>
        )}

        {!isLoadingHistory && !activeHistoryError && !activeHistory && (
          <div className="p-4 rounded-xl bg-[#faf9f6] border border-slate-200 text-xs text-slate-600 flex flex-wrap items-center justify-between gap-2">
            <span>Select a period (24H, 7D, or 30D) above to fetch historical modeled trends for this location.</span>
            <button
              type="button"
              onClick={() => void loadHistory('24h')}
              className="px-3 py-1.5 rounded-lg bg-teal-700 text-white font-semibold hover:bg-teal-800 transition-colors"
            >
              Load 24H History
            </button>
          </div>
        )}

        {activeHistory && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              <div className="bw-card-subtle p-3 rounded-xl">
                <span className="text-slate-500 block">PM2.5 Average</span>
                <strong className="text-base text-slate-900">
                  {activeHistory.summary.pm25Avg !== null ? `${activeHistory.summary.pm25Avg} µg/m³` : '--'}
                </strong>
              </div>
              <div className="bw-card-subtle p-3 rounded-xl">
                <span className="text-slate-500 block">PM2.5 Peak</span>
                <strong className="text-base text-slate-900">
                  {activeHistory.summary.pm25Max !== null ? `${activeHistory.summary.pm25Max} µg/m³` : '--'}
                </strong>
              </div>
              <div className="bw-card-subtle p-3 rounded-xl">
                <span className="text-slate-500 block">PM10 Average</span>
                <strong className="text-base text-slate-900">
                  {activeHistory.summary.pm10Avg !== null ? `${activeHistory.summary.pm10Avg} µg/m³` : '--'}
                </strong>
              </div>
              <div className="bw-card-subtle p-3 rounded-xl">
                <span className="text-slate-500 block">Valid Hours</span>
                <strong className="text-base text-slate-900">
                  {activeHistory.summary.validHours} / {activeHistory.summary.totalHours}
                </strong>
              </div>
            </div>

            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartPoints} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
                  <XAxis dataKey="label" stroke={isDark ? '#8493A8' : '#64748B'} fontSize={10} tickLine={false} minTickGap={24} />
                  <YAxis stroke={isDark ? '#8493A8' : '#64748B'} fontSize={10} tickLine={false} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: isDark ? '#111E32' : '#ffffff',
                      borderColor: isDark ? '#26364C' : '#e2e8f0',
                      borderRadius: '10px',
                      color: isDark ? '#F1F5F9' : '#0f172a',
                      fontSize: '12px',
                    }}
                  />
                  <Area type="monotone" dataKey="pm25" name="PM2.5 (µg/m³)" stroke="#0f766e" fill="#0f766e" fillOpacity={0.18} />
                  <Area type="monotone" dataKey="pm10" name="PM10 (µg/m³)" stroke="#38bdf8" fill="#38bdf8" fillOpacity={0.1} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
            <p className="text-[11px] text-slate-500">
              Source: {activeHistory.provider} ({activeHistory.timezone || 'UTC'}) · Type: Modeled Historical · Missing hours are omitted without interpolation.
            </p>
          </div>
        )}
      </div>

      {/* Nearby Physical Monitoring Stations */}
      <div className="bw-card rounded-2xl p-5 sm:p-6 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Radio className="w-4 h-4 text-teal-700" />
              <span>Nearby Physical Monitoring Stations (25 km radius)</span>
            </h3>
            <p className="text-xs text-slate-500">
              Query OpenAQ v3 for physical ground stations near {profile.location.displayName}.
            </p>
          </div>
          <button
            type="button"
            onClick={() => void loadNearbyStations()}
            disabled={isLoadingStations}
            className="px-3 py-1.5 rounded-lg bg-[#f3f2ee] hover:bg-slate-200/80 text-slate-800 border border-slate-200 text-xs font-semibold transition-colors"
          >
            {isLoadingStations ? 'Checking...' : 'Check Nearby Stations'}
          </button>
        </div>

        {activeStationsMessage && (
          <p className="text-xs text-slate-600 bg-[#faf9f6] border border-slate-200 rounded-xl p-3">
            {activeStationsMessage}
          </p>
        )}

        {activeStations.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            {activeStations.map((st) => (
              <div key={st.id} className="bw-card-subtle p-3.5 rounded-xl space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <strong className="text-slate-900 truncate">{st.name}</strong>
                  <span className="text-teal-700 font-semibold shrink-0">{st.distanceKm} km away</span>
                </div>
                <div className="text-[11px] text-slate-500">
                  {st.provider} · {st.latitude.toFixed(3)}°, {st.longitude.toFixed(3)}°
                </div>
                <div className="text-[11px] text-slate-600">
                  Sensors: {st.parameters.length > 0 ? st.parameters.join(', ') : 'Metadata only'}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
