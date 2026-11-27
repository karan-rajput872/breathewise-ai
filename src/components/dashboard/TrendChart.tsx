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
  const { hourly, isLoading } = useAirData();

  if (isLoading || !hourly || hourly.length === 0) {
    return (
      <div className="w-full h-64 rounded-xl bg-slate-900/60 border border-slate-800 animate-pulse flex items-center justify-center text-slate-500 text-xs">
        Loading 24-hour predictive trend data...
      </div>
    );
  }

  const chartData = hourly.map((item) => {
    const timeLabel = new Date(item.time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: true });
    return {
      time: timeLabel,
      pm25: item.pm2_5,
      cpcbAqi: item.cpcbAqi,
      wind: item.windSpeed,
      category: item.category,
    };
  });

  return (
    <div className="p-6 rounded-2xl bg-slate-900/80 border border-slate-800 shadow-xl space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <div className="flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-teal-400" />
            <h3 className="text-base font-bold text-white tracking-tight">
              24-Hour Predictive Pollution & Dispersion Trend
            </h3>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Hourly PM2.5 concentrations (µg/m³) correlated with diurnal wind speed dynamics.
          </p>
        </div>

        <div className="flex items-center gap-4 text-xs">
          <div className="flex items-center gap-1.5 text-slate-300">
            <span className="w-2.5 h-2.5 rounded-sm bg-teal-400 inline-block" />
            <span>PM2.5 Concentration</span>
          </div>
          <div className="flex items-center gap-1.5 text-slate-400">
            <span className="w-2 h-0.5 bg-amber-400 inline-block" />
            <span>CPCB Moderate Threshold (60 µg/m³)</span>
          </div>
        </div>
      </div>

      <div className="h-64 w-full pt-2">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
            <defs>
              <linearGradient id="pm25Gradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#14B8A6" stopOpacity={0.6} />
                <stop offset="95%" stopColor="#14B8A6" stopOpacity={0.0} />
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
            <ReferenceLine y={60} stroke="#F59E0B" strokeDasharray="3 3" />
            <ReferenceLine y={120} stroke="#EF4444" strokeDasharray="3 3" />
            <Area
              type="monotone"
              dataKey="pm25"
              stroke="#14B8A6"
              strokeWidth={2.5}
              fillOpacity={1}
              fill="url(#pm25Gradient)"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      <div className="flex flex-wrap items-center justify-between text-[11px] text-slate-400 pt-1 border-t border-slate-800">
        <span className="flex items-center gap-1">
          <Clock className="w-3 h-3 text-slate-500" /> Hourly progression accounts for ground nocturnal boundary layer compression.
        </span>
        <span className="flex items-center gap-1 text-teal-300">
          <Wind className="w-3 h-3" /> Peak dispersion normally observed between 12:00 PM and 04:00 PM.
        </span>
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
      <div className="p-3 rounded-lg bg-slate-950/95 border border-slate-700 shadow-2xl text-xs space-y-1 backdrop-blur-md">
        <p className="font-bold text-slate-200">{label}</p>
        <p className="text-teal-300 font-semibold">
          PM2.5: <span className="text-white">{data.pm25} µg/m³</span>
        </p>
        {data.cpcbAqi && (
          <p className="text-slate-300">
            Est. CPCB AQI: <span className="font-bold text-amber-300">{data.cpcbAqi}</span> ({data.category})
          </p>
        )}
        <p className="text-slate-400">
          Wind Speed: <span className="text-slate-200">{data.wind} km/h</span>
        </p>
      </div>
    );
  }
  return null;
}
