'use client';

import React from 'react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
} from 'recharts';
import { useAirData } from '../../lib/context/AirDataContext';
import { TrendingUp, Clock, Wind } from 'lucide-react';

export function TrendChart() {
  const { hourly, isLoading, aqiResult, isDemonstrationData } = useAirData();

  if (isLoading) {
    return (
      <div className="w-full h-64 rounded-2xl bg-white border border-slate-200 animate-pulse flex items-center justify-center text-slate-500 text-sm">
        Loading 24-hour forecast...
      </div>
    );
  }

  if (!hourly || hourly.length === 0) {
    return (
      <div className="w-full py-12 px-6 rounded-2xl bg-white border border-slate-200 text-center space-y-1">
        <p className="text-sm font-semibold text-slate-800">Hourly forecast unavailable</p>
        <p className="text-xs text-slate-500">
          Hourly PM2.5 and wind forecast data could not be retrieved for this location right now.
        </p>
      </div>
    );
  }

  const chartData = hourly.map((item) => {
    let timeLabel = item.time;
    try {
      if (item.time && item.time !== 'Unavailable') {
        timeLabel = new Date(item.time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: true });
      }
    } catch {
      timeLabel = 'N/A';
    }
    return {
      time: timeLabel,
      pm25: item.pm2_5,
      cpcbAqi: item.cpcbAqi,
      wind: item.windSpeed,
      category: item.category,
    };
  });

  const validPm25 = hourly.map((h) => h.pm2_5).filter((v): v is number => typeof v === 'number' && !isNaN(v));
  const peakPm25 = validPm25.length > 0 ? Math.max(...validPm25) : null;
  const troughPm25 = validPm25.length > 0 ? Math.min(...validPm25) : null;
  const peakHour = hourly.find((h) => h.pm2_5 === peakPm25);
  const troughHour = hourly.find((h) => h.pm2_5 === troughPm25);

  return (
    <div className="bw-card rounded-2xl p-6 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <div className="flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-teal-700" />
            <h3 className="text-base font-bold text-slate-900">
              48-Hour PM2.5 & Dispersion Forecast
            </h3>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Modeled hourly PM2.5 (µg/m³) alongside expected wind conditions (Open-Meteo).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-4 text-xs">
          <div className="flex items-center gap-1.5 text-slate-700">
            <span className="w-2.5 h-2.5 rounded-sm bg-teal-600 inline-block" />
            <span>PM2.5 (µg/m³)</span>
          </div>
          <div className="flex items-center gap-1.5 text-slate-600">
            <span className="w-3 h-0.5 bg-amber-600 inline-block" />
            <span>CPCB Moderate (60 µg/m³)</span>
          </div>
        </div>
      </div>

      <div className="h-64 w-full pt-2">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
            <defs>
              <linearGradient id="pm25Gradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#0f766e" stopOpacity={0.22} />
                <stop offset="95%" stopColor="#0f766e" stopOpacity={0.0} />
              </linearGradient>
            </defs>
            <XAxis
              dataKey="time"
              stroke="#64748B"
              fontSize={11}
              tickLine={false}
              interval={3}
            />
            <YAxis
              stroke="#64748B"
              fontSize={11}
              tickLine={false}
              domain={[0, 'dataMax + 20']}
            />
            <Tooltip content={<CustomTooltip />} />
            <ReferenceLine y={60} stroke="#d97706" strokeDasharray="3 3" />
            <ReferenceLine y={120} stroke="#dc2626" strokeDasharray="3 3" />
            <Area
              type="monotone"
              dataKey="pm25"
              stroke="#0f766e"
              strokeWidth={2.2}
              fillOpacity={1}
              fill="url(#pm25Gradient)"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 pt-3 border-t border-slate-100">
        <span className="flex items-center gap-1.5">
          <Clock className="w-3.5 h-3.5 text-slate-400" />
          Evening and early morning hours often trap pollutants closer to ground level.
        </span>
        <span className="flex items-center gap-1.5 text-teal-800 font-medium">
          <Wind className="w-3.5 h-3.5" />
          Air typically disperses best between 12:00 PM and 4:00 PM.
        </span>
      </div>

      {/* Explicit Chart Metadata & Limitations */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2 text-[11px] text-slate-500 bg-[#faf9f6] border border-slate-200 rounded-xl p-3">
        <div>
          <strong className="text-slate-700 block">Metric &amp; Units</strong>
          PM2.5 (µg/m³), Wind (km/h)
        </div>
        <div>
          <strong className="text-slate-700 block">Type &amp; Range</strong>
          {isDemonstrationData ? 'Illustrative Demo Forecast' : 'Modeled Forecast'} · Next 48 hours
        </div>
        <div>
          <strong className="text-slate-700 block">Source &amp; Updated</strong>
          {isDemonstrationData ? 'Demo Dataset' : 'Open-Meteo'} · {aqiResult?.observationTime ? new Date(aqiResult.observationTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Recent'}
        </div>
        <div>
          <strong className="text-slate-700 block">Limitations</strong>
          Regional model grid; street-level traffic or indoor smoke may differ.
        </div>
      </div>

      {/* Screen Reader Accessible Data Alternative */}
      <div className="sr-only">
        <h4>Screen Reader Data Summary: 48-Hour PM2.5 Forecast</h4>
        <p>
          {peakPm25 !== null && troughPm25 !== null
            ? `Forecasted PM2.5 concentrations range from a low of ${troughPm25.toFixed(1)} µg/m³ at ${new Date(troughHour?.time || '').toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} to a peak of ${peakPm25.toFixed(1)} µg/m³ at ${new Date(peakHour?.time || '').toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}.`
            : 'Time series PM2.5 forecasting data is currently unavailable.'}
        </p>
        <table>
          <caption>Hourly Forecast Data</caption>
          <thead>
            <tr>
              <th scope="col">Time</th>
              <th scope="col">PM2.5 (µg/m³)</th>
              <th scope="col">Wind Speed (km/h)</th>
              <th scope="col">CPCB Category</th>
            </tr>
          </thead>
          <tbody>
            {chartData.slice(0, 12).map((row, idx) => (
              <tr key={idx}>
                <td>{row.time}</td>
                <td>{row.pm25 !== null ? row.pm25.toFixed(1) : 'N/A'}</td>
                <td>{row.wind !== null ? `${row.wind.toFixed(1)} km/h` : 'N/A'}</td>
                <td>{row.category || 'N/A'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{ payload: { pm25: number; cpcbAqi?: number; category?: string; wind: number } }>;
  label?: string;
}

function CustomTooltip({ active, payload, label }: CustomTooltipProps) {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    return (
      <div className="p-3 rounded-xl bg-white border border-slate-200 shadow-lg text-xs space-y-1">
        <p className="font-bold text-slate-900">{label}</p>
        <p className="text-teal-700 font-semibold">
          PM2.5: <span className="text-slate-900">{data.pm25 ?? '--'} µg/m³</span>
        </p>
        {data.cpcbAqi != null && (
          <p className="text-slate-600">
            Est. CPCB AQI: <span className="font-bold text-slate-900">{data.cpcbAqi}</span> ({data.category})
          </p>
        )}
        <p className="text-slate-500">
          Wind Speed: <span className="text-slate-800">{data.wind ?? '--'} km/h</span>
        </p>
      </div>
    );
  }
  return null;
}
