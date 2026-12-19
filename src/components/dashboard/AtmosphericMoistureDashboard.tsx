'use client';

import React, { useState } from 'react';
import {
  Droplets,
  Thermometer,
  Info,
  Clock,
  Home
} from 'lucide-react';
import {
  AreaChart,
  Area,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
} from 'recharts';
import { useAirData } from '../../lib/context/AirDataContext';
import { useProfile } from '../../lib/context/ProfileContext';
import { useTheme } from '../../lib/context/ThemeContext';

export function AtmosphericMoistureDashboard() {
  const { weather, hourly, isLoading, aqiResult, isDemonstrationData } = useAirData();
  const { profile } = useProfile();
  const { resolvedTheme } = useTheme();
  const isDark = resolvedTheme === 'dark';
  const [forecastHorizon, setForecastHorizon] = useState<'24h' | '48h'>('24h');

  const [roomAreaM2, setRoomAreaM2] = useState<number>(25);
  const [occupants, setOccupants] = useState<number>(2);
  const [ventilationMode, setVentilationMode] = useState<'sealed' | 'cross' | 'exhaust'>('sealed');

  if (isLoading) {
    return (
      <div className="w-full h-64 rounded-2xl bg-white border border-slate-200 animate-pulse flex flex-col items-center justify-center text-slate-500 text-sm space-y-2">
        <Droplets className="w-6 h-6 animate-spin text-teal-700" />
        <span>Loading humidity and comfort data...</span>
      </div>
    );
  }

  if (!weather || !hourly || hourly.length === 0) {
    return (
      <div className="w-full py-12 px-6 rounded-2xl bg-white border border-slate-200 text-center space-y-1">
        <p className="text-sm font-semibold text-slate-800">Humidity and comfort forecast unavailable</p>
        <p className="text-xs text-slate-500">
          Weather and moisture readings could not be retrieved for this location right now.
        </p>
      </div>
    );
  }

  const rh = weather.humidity;
  const dewPoint = weather.dewPoint;
  const temp = weather.temperature;
  const category = weather.humidityCategory || 'Unavailable';
  const explanation = weather.humidityComfortExplanation || 'Humidity details unavailable.';

  const absoluteHumidity = weather.absoluteHumidity;
  const vaporPressure = weather.vaporPressure;
  const saturationVaporPressure = weather.saturationVaporPressure;
  const wetBulbTemp = weather.wetBulbTemperature;
  const surfaceMargin = weather.surfaceThermalMargin ?? (temp != null && dewPoint != null ? Number((temp - dewPoint).toFixed(1)) : null);
  const condensationRisk = weather.condensationRisk ?? (surfaceMargin !== null ? (surfaceMargin <= 1.5 ? 'Severe' : surfaceMargin <= 3 ? 'High' : surfaceMargin <= 6 ? 'Moderate' : 'Low') : 'Unavailable');

  const roomVolumeM3 = roomAreaM2 * 2.8;
  const moistureProductionGramsPerHour = occupants * 45;
  const airChangesPerHour = ventilationMode === 'sealed' ? 0.35 : ventilationMode === 'cross' ? 2.5 : 5.0;
  const indoorVaporAdditionGPerM3 = moistureProductionGramsPerHour / (roomVolumeM3 * airChangesPerHour);
  const estimatedIndoorAH = absoluteHumidity != null ? Number((absoluteHumidity + indoorVaporAdditionGPerM3).toFixed(2)) : null;
  const estimatedIndoorVaporHPa = estimatedIndoorAH !== null ? (estimatedIndoorAH * 295.15) / 216.7 : null;
  const estimatedIndoorRH = estimatedIndoorVaporHPa !== null ? Math.min(95, Math.max(20, Math.round((estimatedIndoorVaporHPa / 26.45) * 100))) : null;

  const maxItems = forecastHorizon === '24h' ? 24 : 48;
  const chartData = hourly.slice(0, maxItems).map((item) => {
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
      humidity: item.humidity,
      dewPoint: item.dewPoint,
      temperature: item.temperature,
      absoluteHumidity: item.absoluteHumidity,
    };
  });

  return (
    <div className="bw-card rounded-2xl p-6 sm:p-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 pb-5">
        <div className="space-y-1 max-w-2xl">
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-teal-800">
            <Droplets className="w-4 h-4 text-teal-700" />
            <span>Humidity, Dew Point & Indoor Comfort</span>
          </div>
          <h3 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            Moisture & Comfort Context for {profile.location.displayName.split(',')[0]}
          </h3>
          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
            High outdoor humidity can make fine particles feel heavier and increase indoor dampness when windows are closed.
          </p>
        </div>

        <div className="px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-0.5 shrink-0">
          <div className="text-slate-500">Source: <span className="font-semibold text-slate-800">Open-Meteo</span></div>
          <div className="text-slate-500">Physics: <span className="font-medium text-slate-700">Sonntag90 / Stull</span></div>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-center space-y-1">
          <span className="text-[11px] font-medium text-slate-500 block">Rel. Humidity</span>
          <div className="text-2xl font-bold text-slate-900">{rh !== null ? `${rh}%` : '--'}</div>
          <span className="text-[11px] text-teal-700 font-medium">{category}</span>
        </div>

        <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-center space-y-1">
          <span className="text-[11px] font-medium text-slate-500 block">Dew Point</span>
          <div className="text-2xl font-bold text-slate-900">{dewPoint !== null ? `${dewPoint}°C` : '--'}</div>
          <span className="text-[11px] text-slate-500">Saturation point</span>
        </div>

        <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-center space-y-1">
          <span className="text-[11px] font-medium text-slate-500 block">Abs. Humidity</span>
          <div className="text-2xl font-bold text-slate-900">{absoluteHumidity !== null ? absoluteHumidity : '--'}</div>
          <span className="text-[11px] text-slate-500">g/m³ vapor</span>
        </div>

        <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-center space-y-1">
          <span className="text-[11px] font-medium text-slate-500 block">Vapor Pressure</span>
          <div className="text-2xl font-bold text-slate-900">{vaporPressure !== null ? vaporPressure : '--'}</div>
          <span className="text-[11px] text-slate-500">
            {saturationVaporPressure !== null ? `Sat: ${saturationVaporPressure} hPa` : 'hPa'}
          </span>
        </div>

        <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-center space-y-1">
          <span className="text-[11px] font-medium text-slate-500 block">Wet-Bulb Temp</span>
          <div className="text-2xl font-bold text-slate-900">{wetBulbTemp !== null ? `${wetBulbTemp}°C` : '--'}</div>
          <span className="text-[11px] text-slate-500">Evaporative temp</span>
        </div>

        <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-center space-y-1">
          <span className="text-[11px] font-medium text-slate-500 block">Condensation</span>
          <div className="text-lg font-bold text-slate-900 pt-1">{condensationRisk}</div>
          <span className="text-[11px] text-slate-500">
            Margin: {surfaceMargin !== null ? `${surfaceMargin}°C` : '--'}
          </span>
        </div>
      </div>

      {/* Explanation & Interactive Indoor Moisture Estimator */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-5 p-5 rounded-xl bg-slate-50 border border-slate-200 space-y-3 flex flex-col justify-between">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
              <Thermometer className="w-4 h-4 text-teal-700" />
              <span>What this means outdoors</span>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">{explanation}</p>
          </div>
          <div className="p-3 rounded-lg bg-white border border-slate-200 text-xs text-slate-600 flex items-start gap-2">
            <Info className="w-4 h-4 text-teal-700 shrink-0 mt-0.5" />
            <span>
              Surface thermal margin is <strong>{surfaceMargin !== null ? `${surfaceMargin}°C` : 'unavailable'}</strong>. Below 2.0°C, moisture can condense on cool windows.
            </span>
          </div>
        </div>

        <div className="lg:col-span-7 p-5 rounded-xl bg-slate-50 border border-slate-200 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Home className="w-4 h-4 text-teal-700" />
              <h4 className="text-sm font-bold text-slate-900">
                Indoor Moisture Estimator
              </h4>
            </div>
            <span className="px-2 py-0.5 rounded-full text-[11px] font-medium bg-amber-50 text-amber-800 border border-amber-200">
              Illustrative estimate
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="space-y-1">
              <label className="text-xs text-slate-600 block font-medium">Room Area: {roomAreaM2} m²</label>
              <input
                type="range"
                min="10"
                max="80"
                aria-label="Room floor area in square meters"
                value={roomAreaM2}
                onChange={(e) => setRoomAreaM2(Number(e.target.value))}
                className="w-full accent-teal-700 cursor-pointer"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs text-slate-600 block font-medium">People: {occupants}</label>
              <input
                type="range"
                min="1"
                max="6"
                aria-label="Room occupants count"
                value={occupants}
                onChange={(e) => setOccupants(Number(e.target.value))}
                className="w-full accent-teal-700 cursor-pointer"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs text-slate-600 block font-medium">Ventilation</label>
              <select
                aria-label="Indoor ventilation state"
                value={ventilationMode}
                onChange={(e) => setVentilationMode(e.target.value as 'sealed' | 'cross' | 'exhaust')}
                className="w-full px-2.5 py-1.5 rounded-lg bg-white border border-slate-300 text-xs text-slate-900 focus:outline-none focus:border-teal-600"
              >
                <option value="sealed">Closed windows (0.35 ACH)</option>
                <option value="cross">Cross-breeze (2.5 ACH)</option>
                <option value="exhaust">Exhaust fan (5.0 ACH)</option>
              </select>
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-white border border-slate-200 flex flex-wrap items-center justify-between gap-4 text-xs">
            <div>
              <span className="text-slate-500 block">Estimated Indoor Humidity</span>
              <span className="text-lg font-bold text-slate-900">
                {estimatedIndoorRH !== null ? `${estimatedIndoorRH}%` : '--'}
              </span>
            </div>
            <div>
              <span className="text-slate-500 block">Indoor Vapor Density</span>
              <span className="text-base font-semibold text-slate-800">
                {estimatedIndoorAH !== null ? `${estimatedIndoorAH} g/m³` : '--'}
              </span>
            </div>
            <div>
              <span className="text-slate-500 block">Dampness Note</span>
              <span className={`font-semibold ${estimatedIndoorRH !== null ? (estimatedIndoorRH > 65 ? 'text-amber-700' : 'text-emerald-700') : 'text-slate-500'}`}>
                {estimatedIndoorRH !== null
                  ? (estimatedIndoorRH > 65 ? 'Elevated (>65% RH)' : 'Comfortable (<65% RH)')
                  : 'Unavailable'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Diurnal Moisture Chart */}
      <div className="pt-2 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-teal-700" />
              <h4 className="text-sm font-bold text-slate-900">
                Humidity & Temperature Forecast ({forecastHorizon.toUpperCase()})
              </h4>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Hourly relative humidity (%) compared with temperature (°C) and dew point (°C).
            </p>
          </div>

          <div className="flex items-center p-1 rounded-lg bg-slate-100 border border-slate-200 text-xs font-semibold self-start sm:self-auto">
            <button
              type="button"
              onClick={() => setForecastHorizon('24h')}
              aria-pressed={forecastHorizon === '24h'}
              className={`px-3 py-1 rounded-md transition-colors ${forecastHorizon === '24h' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
                }`}
            >
              24 Hours
            </button>
            <button
              type="button"
              onClick={() => setForecastHorizon('48h')}
              aria-pressed={forecastHorizon === '48h'}
              className={`px-3 py-1 rounded-md transition-colors ${forecastHorizon === '48h' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
                }`}
            >
              48 Hours
            </button>
          </div>
        </div>

        <div className="h-64 w-full pt-2">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="moistureAreaGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#0f766e" stopOpacity={0.2} />
                  <stop offset="95%" stopColor="#0f766e" stopOpacity={0.0} />
                </linearGradient>
              </defs>

              <XAxis dataKey="time" stroke={isDark ? '#8493a8' : '#64748b'} fontSize={10} tickLine={false} interval={forecastHorizon === '24h' ? 3 : 7} />
              <YAxis stroke={isDark ? '#8493a8' : '#64748b'} fontSize={10} tickLine={false} domain={[0, 100]} />
              <Tooltip
                contentStyle={{
                  backgroundColor: isDark ? '#111E32' : '#ffffff',
                  borderColor: isDark ? '#26364C' : '#e2e8f0',
                  borderRadius: '12px',
                  color: isDark ? '#F1F5F9' : '#0f172a',
                  fontSize: '12px',
                }}
              />
              <ReferenceLine y={60} stroke="#d97706" strokeDasharray="3 3" label={{ value: 'Humid (60%)', fill: '#b45309', fontSize: 10 }} />
              <Area type="monotone" dataKey="humidity" name="Relative Humidity (%)" stroke="#0f766e" strokeWidth={2.2} fillOpacity={1} fill="url(#moistureAreaGrad)" />
              <Line type="monotone" dataKey="temperature" name="Temperature (°C)" stroke="#ea580c" strokeWidth={2} dot={false} />
              <Line type="monotone" dataKey="dewPoint" name="Dew Point (°C)" stroke="#4f46e5" strokeWidth={2} strokeDasharray="4 4" dot={false} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2 text-[11px] text-slate-500 bg-[#faf9f6] border border-slate-200 rounded-xl p-3">
          <div>
            <strong className="text-slate-700 block">Metric &amp; Units</strong>
            Relative Humidity (%), Temp (°C), Dew Point (°C)
          </div>
          <div>
            <strong className="text-slate-700 block">Type &amp; Range</strong>
            {isDemonstrationData ? 'Illustrative Demo Forecast' : 'Modeled Forecast'} · Next {forecastHorizon === '24h' ? '24 hours' : '48 hours'}
          </div>
          <div>
            <strong className="text-slate-700 block">Source &amp; Updated</strong>
            {isDemonstrationData ? 'Demo Dataset' : 'Open-Meteo'} · {aqiResult?.observationTime ? new Date(aqiResult.observationTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Recent'}
          </div>
          <div>
            <strong className="text-slate-700 block">Limitations</strong>
            Outdoor model-grid forecast; indoor moisture depends on ventilation &amp; room use.
          </div>
        </div>
      </div>
    </div>
  );
}
