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

export function AtmosphericMoistureDashboard() {
  const { weather, hourly, isLoading } = useAirData();
  const { profile } = useProfile();
  const [forecastHorizon, setForecastHorizon] = useState<'24h' | '48h'>('24h');

  // Interactive Indoor Scenario Simulation State
  const [roomAreaM2, setRoomAreaM2] = useState<number>(25);
  const [occupants, setOccupants] = useState<number>(2);
  const [ventilationMode, setVentilationMode] = useState<'sealed' | 'cross' | 'exhaust'>('sealed');

  if (isLoading || !weather || !hourly || hourly.length === 0) {
    return (
      <div className="w-full h-80 rounded-3xl bg-[#060e22]/90 border border-cyan-500/20 animate-pulse flex flex-col items-center justify-center text-slate-400 text-xs space-y-3">
        <Droplets className="w-7 h-7 animate-spin text-cyan-400" />
        <span>Synchronizing Atmospheric Moisture & Thermodynamic Telemetry...</span>
      </div>
    );
  }

  const rh = weather.humidity;
  const dewPoint = weather.dewPoint;
  const temp = weather.temperature;
  const category = weather.humidityCategory || 'Unavailable';
  const explanation = weather.humidityComfortExplanation || 'Thermodynamic telemetry unavailable.';

  // Derived Thermodynamic Variables
  const absoluteHumidity = weather.absoluteHumidity;
  const vaporPressure = weather.vaporPressure;
  const saturationVaporPressure = weather.saturationVaporPressure;
  const wetBulbTemp = weather.wetBulbTemperature;
  const surfaceMargin = weather.surfaceThermalMargin ?? (temp != null && dewPoint != null ? Number((temp - dewPoint).toFixed(1)) : null);
  const condensationRisk = weather.condensationRisk ?? (surfaceMargin !== null ? (surfaceMargin <= 1.5 ? 'Severe' : surfaceMargin <= 3 ? 'High' : surfaceMargin <= 6 ? 'Moderate' : 'Low') : 'Unavailable');

  // Indoor Scenario Physics Calculation (Estimated Scenario)
  const roomVolumeM3 = roomAreaM2 * 2.8; // 2.8m standard ceiling height
  const moistureProductionGramsPerHour = occupants * 45; // ~45g/h per resting person exhaled/perspired
  const airChangesPerHour = ventilationMode === 'sealed' ? 0.35 : ventilationMode === 'cross' ? 2.5 : 5.0;
  // Estimated equilibrium indoor vapor addition (g/m³) = moistureProduction / (roomVolume * ACH)
  const indoorVaporAdditionGPerM3 = moistureProductionGramsPerHour / (roomVolumeM3 * airChangesPerHour);
  const estimatedIndoorAH = absoluteHumidity != null ? Number((absoluteHumidity + indoorVaporAdditionGPerM3).toFixed(2)) : null;
  // Indoor estimated RH at 22°C standard indoor temperature:
  // e_indoor = (AH * 295.15) / 216.7 hPa; es_22C = 26.45 hPa
  const estimatedIndoorVaporHPa = estimatedIndoorAH !== null ? (estimatedIndoorAH * 295.15) / 216.7 : null;
  const estimatedIndoorRH = estimatedIndoorVaporHPa !== null ? Math.min(95, Math.max(20, Math.round((estimatedIndoorVaporHPa / 26.45) * 100))) : null;

  // Filter hourly data for 24h or 48h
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
    <div className="relative overflow-hidden rounded-[32px] bg-gradient-to-br from-[#060e22]/95 via-[#091534]/95 to-[#050b1a]/95 border border-cyan-500/25 shadow-[0_20px_50px_rgba(6,182,212,0.12)] p-6 sm:p-8 lg:p-10 space-y-8 backdrop-blur-2xl">
      {/* Decorative ambient water-blue glow */}
      <div className="absolute -top-32 -left-32 w-96 h-96 rounded-full bg-cyan-500/15 blur-3xl pointer-events-none" />
      <div className="absolute -bottom-32 -right-32 w-96 h-96 rounded-full bg-blue-600/15 blur-3xl pointer-events-none" />

      {/* ─── SECTION HEADER ─── */}
      <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800/80 pb-6">
        <div className="space-y-1.5 max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 text-xs font-semibold uppercase tracking-wider">
            <Droplets className="w-3.5 h-3.5 text-cyan-400" />
            <span>Atmospheric Moisture & Thermodynamic Physics</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
            Atmospheric Moisture, Dew Point & Thermodynamic Telemetry
          </h2>
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
            Evaluating absolute water vapor mass, thermodynamic dew point saturation, and boundary-layer hygroscopic aerosol swelling for <strong className="text-white">{profile.location.displayName}</strong>.
          </p>
        </div>

        {/* Scientific Source provenance badge */}
        <div className="p-3.5 rounded-2xl bg-slate-900/90 border border-slate-800 text-xs space-y-1 shrink-0">
          <div className="flex items-center justify-between gap-3 text-slate-400 text-[11px]">
            <span>Model Grid:</span>
            <span className="font-semibold text-cyan-300 font-mono">Open-Meteo High-Res</span>
          </div>
          <div className="flex items-center justify-between gap-3 text-slate-400 text-[11px]">
            <span>Formulation:</span>
            <span className="text-slate-200 font-mono">Sonntag90 / Stull2011</span>
          </div>
        </div>
      </div>

      {/* ─── TOP SECTION: 6 SEPARATED THERMODYNAMIC METRICS STRIP ─── */}
      <div className="relative z-10 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5">
        {/* Metric 1: Relative Humidity */}
        <div className="p-4 rounded-2xl bg-slate-900/70 border border-slate-800/90 text-center space-y-1">
          <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block">Rel. Humidity</span>
          <div className="text-2xl sm:text-3xl font-black text-white">
            {rh !== null ? rh : '--'}
            {rh !== null && <span className="text-sm font-light text-cyan-400">%</span>}
          </div>
          <span className="text-[10px] text-cyan-300 font-semibold">{category}</span>
        </div>

        {/* Metric 2: Dew Point */}
        <div className="p-4 rounded-2xl bg-slate-900/70 border border-slate-800/90 text-center space-y-1">
          <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block">Dew Point</span>
          <div className="text-2xl sm:text-3xl font-black text-cyan-300">
            {dewPoint !== null ? dewPoint : '--'}
            {dewPoint !== null && <span className="text-sm font-light text-slate-400">°C</span>}
          </div>
          <span className="text-[10px] text-slate-400">Saturation Temp</span>
        </div>

        {/* Metric 3: Absolute Humidity */}
        <div className="p-4 rounded-2xl bg-slate-900/70 border border-slate-800/90 text-center space-y-1">
          <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block">Absolute Humidity</span>
          <div className="text-2xl sm:text-3xl font-black text-emerald-400">
            {absoluteHumidity !== null ? absoluteHumidity : '--'}
            {absoluteHumidity !== null && <span className="text-xs font-light text-slate-400"> g/m³</span>}
          </div>
          <span className="text-[10px] text-slate-400">Water Mass/Volume</span>
        </div>

        {/* Metric 4: Actual Vapor Pressure */}
        <div className="p-4 rounded-2xl bg-slate-900/70 border border-slate-800/90 text-center space-y-1">
          <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block">Vapor Pressure</span>
          <div className="text-2xl sm:text-3xl font-black text-amber-300">
            {vaporPressure !== null ? vaporPressure : '--'}
            {vaporPressure !== null && <span className="text-xs font-light text-slate-400"> hPa</span>}
          </div>
          <span className="text-[10px] text-slate-400">Saturation: {saturationVaporPressure !== null ? `${saturationVaporPressure} hPa` : '--'}</span>
        </div>

        {/* Metric 5: Wet-Bulb Temperature */}
        <div className="p-4 rounded-2xl bg-slate-900/70 border border-slate-800/90 text-center space-y-1">
          <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block">Wet-Bulb Temp</span>
          <div className="text-2xl sm:text-3xl font-black text-purple-300">
            {wetBulbTemp !== null ? wetBulbTemp : '--'}
            {wetBulbTemp !== null && <span className="text-sm font-light text-slate-400">°C</span>}
          </div>
          <span className="text-[10px] text-slate-400">Evaporative Limit</span>
        </div>

        {/* Metric 6: Condensation Risk */}
        <div className="p-4 rounded-2xl bg-slate-900/70 border border-slate-800/90 text-center space-y-1">
          <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block">Condensation</span>
          <div className={`text-xl sm:text-2xl font-black ${condensationRisk === 'Severe' || condensationRisk === 'High' ? 'text-rose-400' : 'text-emerald-400'
            }`}>
            {condensationRisk}
          </div>
          <span className="text-[10px] text-slate-400">Margin: {surfaceMargin !== null ? `${surfaceMargin}°C` : '--'}</span>
        </div>
      </div>

      {/* ─── MIDDLE SECTION: VISUAL GAUGE + THERMODYNAMIC ANALYSIS ─── */}
      <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left Column: Circular Arc Gauge */}
        <div className="lg:col-span-5 p-6 rounded-2xl bg-slate-900/70 border border-slate-800 shadow-xl flex flex-col items-center justify-between text-center relative overflow-hidden group hover:border-slate-700 transition-colors">
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider self-start">
            Atmospheric Moisture Saturation
          </span>

          <div className="relative my-4 flex flex-col items-center">
            <svg width="220" height="130" viewBox="0 0 220 130" className="overflow-visible">
              <defs>
                <linearGradient id="humidityGaugeGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#38bdf8" />
                  <stop offset="35%" stopColor="#10b981" />
                  <stop offset="70%" stopColor="#f59e0b" />
                  <stop offset="100%" stopColor="#6366f1" />
                </linearGradient>
              </defs>

              <path
                d="M 25 120 A 85 85 0 0 1 195 120"
                fill="none"
                stroke="#1e293b"
                strokeWidth="16"
                strokeLinecap="round"
              />

              <path
                d="M 25 120 A 85 85 0 0 1 195 120"
                fill="none"
                stroke="url(#humidityGaugeGrad)"
                strokeWidth="16"
                strokeLinecap="round"
                strokeDasharray={267}
                strokeDashoffset={267 - (Math.min(100, Math.max(0, rh ?? 0)) / 100) * 267}
                className="transition-all duration-1000 ease-out"
              />
            </svg>

            <div className="absolute bottom-2 flex flex-col items-center">
              <div className="text-5xl font-black text-white tracking-tighter">
                {rh !== null ? rh : '--'}
                {rh !== null && <span className="text-2xl font-light text-cyan-400">%</span>}
              </div>
              <span className="mt-1 px-3 py-0.5 rounded-full text-xs font-bold border border-cyan-500/30 bg-cyan-500/10 text-cyan-300 uppercase tracking-wider">
                {category}
              </span>
            </div>
          </div>

          <p className="text-xs text-slate-300 font-medium leading-relaxed max-w-sm">
            {explanation}
          </p>

          <div className="w-full pt-4 mt-2 border-t border-slate-800/80 grid grid-cols-5 text-[10px] text-slate-400 text-center font-mono">
            <div>&lt;30%<br /><span className="text-sky-400">V.Dry</span></div>
            <div>30-44%<br /><span className="text-cyan-400">Dry</span></div>
            <div>45-59%<br /><span className="text-emerald-400">Optimal</span></div>
            <div>60-74%<br /><span className="text-amber-400">Humid</span></div>
            <div>≥75%<br /><span className="text-indigo-400">Saturated</span></div>
          </div>
        </div>

        {/* Right Column: Physical Aerosol & Condensation Explanation */}
        <div className="lg:col-span-7 space-y-4 flex flex-col justify-between">
          <div className="p-5 rounded-2xl bg-slate-900/70 border border-slate-800 shadow-xl space-y-3">
            <div className="flex items-center justify-between text-xs text-slate-400 font-semibold">
              <span className="flex items-center gap-1.5 text-cyan-300">
                <Thermometer className="w-4 h-4 text-cyan-400" />
                <span>Thermodynamic Boundary-Layer Dynamics</span>
              </span>
              <span className="text-[10px] text-slate-400 font-mono">Clausius-Clapeyron Physics</span>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed">
              Warm atmospheric air expands exponentially in moisture capacity. When surface temperatures decline towards the dew point ({dewPoint !== null ? `${dewPoint}°C` : 'saturation point'}) overnight, relative humidity spikes toward 100%. This induces hygroscopic aerosol swelling—fine PM2.5 particulates absorb water vapor, quadrupling in optical mass and remaining suspended in stagnant inversion belts.
            </p>

            <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800 text-[11px] text-slate-300 flex items-center gap-2.5">
              <Info className="w-4 h-4 text-cyan-400 shrink-0" />
              <span>
                Surface Thermal Margin: <strong>{surfaceMargin !== null ? `${surfaceMargin}°C` : 'N/A'}</strong>. When margin drops below 2.0°C, exterior building surfaces and uninsulated window glass induce active water condensation.
              </span>
            </div>
          </div>

          {/* Interactive Indoor Moisture Estimation Simulation (Explicitly Labeled) */}
          <div className="p-5 rounded-2xl bg-gradient-to-r from-cyan-950/40 via-slate-900/80 to-slate-900/70 border border-cyan-500/30 shadow-xl space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Home className="w-4 h-4 text-cyan-400" />
                <h4 className="text-xs font-bold text-white uppercase tracking-wider">
                  Interactive Indoor Moisture Scenario Modeler
                </h4>
              </div>
              <span className="px-2 py-0.5 rounded text-[9px] font-mono bg-amber-500/10 text-amber-400 border border-amber-500/30">
                Simulation Scenario (Non-Sensor Estimation)
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
              {/* Room Size */}
              <div className="space-y-1">
                <label className="text-[10px] text-slate-400 block font-semibold">Room Floor Area: {roomAreaM2} m²</label>
                <input
                  type="range"
                  min="10"
                  max="80"
                  aria-label="Room floor area in square meters"
                  value={roomAreaM2}
                  onChange={(e) => setRoomAreaM2(Number(e.target.value))}
                  className="w-full accent-cyan-400 cursor-pointer"
                />
              </div>

              {/* Occupants */}
              <div className="space-y-1">
                <label className="text-[10px] text-slate-400 block font-semibold">Occupants: {occupants} Persons</label>
                <input
                  type="range"
                  min="1"
                  max="6"
                  aria-label="Room occupants count"
                  value={occupants}
                  onChange={(e) => setOccupants(Number(e.target.value))}
                  className="w-full accent-cyan-400 cursor-pointer"
                />
              </div>

              {/* Ventilation Mode */}
              <div className="space-y-1">
                <label className="text-[10px] text-slate-400 block font-semibold">Ventilation State</label>
                <select
                  aria-label="Indoor ventilation state"
                  value={ventilationMode}
                  onChange={(e) => setVentilationMode(e.target.value as 'sealed' | 'cross' | 'exhaust')}
                  className="w-full px-2 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-xs text-white focus:outline-none focus:border-cyan-500"
                >
                  <option value="sealed">Sealed (Low Infiltration, 0.35 ACH)</option>
                  <option value="cross">Cross-Breeze (2.5 ACH)</option>
                  <option value="exhaust">Exhaust Fan Active (5.0 ACH)</option>
                </select>
              </div>
            </div>

            {/* Simulation Results Output */}
            <div className="p-3 rounded-xl bg-slate-950/80 border border-slate-800/80 flex flex-wrap items-center justify-between gap-3 text-xs">
              <div>
                <span className="text-slate-400 block text-[10px]">Predicted Equilibrium Indoor RH</span>
                <span className="text-lg font-black text-cyan-300">
                  {estimatedIndoorRH !== null ? `${estimatedIndoorRH}%` : '--'}
                </span>
              </div>
              <div>
                <span className="text-slate-400 block text-[10px]">Indoor Vapor Density</span>
                <span className="text-base font-bold text-slate-200">
                  {estimatedIndoorAH !== null ? `${estimatedIndoorAH} g/m³` : '--'}
                </span>
              </div>
              <div className="text-right">
                <span className="text-slate-400 block text-[10px]">Mold Spore Risk</span>
                <span className={`font-bold ${estimatedIndoorRH !== null ? (estimatedIndoorRH > 65 ? 'text-amber-400' : 'text-emerald-400') : 'text-slate-400'}`}>
                  {estimatedIndoorRH !== null
                    ? (estimatedIndoorRH > 65 ? 'Elevated (Dehumidification Advised)' : 'Optimal (<65% RH)')
                    : 'Unavailable'}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ─── FORECAST CURVES: HOURLY RELATIVE HUMIDITY, DEW POINT & ABSOLUTE HUMIDITY ─── */}
      <div className="relative z-10 p-6 rounded-2xl bg-slate-900/70 border border-slate-800 shadow-xl space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-cyan-400" />
              <h3 className="text-base font-bold text-white tracking-tight">
                Atmospheric Moisture Diurnal Forecast ({forecastHorizon.toUpperCase()})
              </h3>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Diurnal hourly relative humidity (%) compared with dry bulb temperature (°C) and dew point (°C).
            </p>
          </div>

          <div className="flex items-center p-1 rounded-xl bg-slate-950 border border-slate-800 text-xs font-semibold self-start sm:self-auto">
            <button
              onClick={() => setForecastHorizon('24h')}
              aria-pressed={forecastHorizon === '24h'}
              className={`px-3 py-1 rounded-lg transition-all ${forecastHorizon === '24h'
                ? 'bg-cyan-500 text-slate-950 font-bold shadow-md shadow-cyan-500/20'
                : 'text-slate-400 hover:text-white'
                }`}
            >
              24 Hours
            </button>
            <button
              onClick={() => setForecastHorizon('48h')}
              aria-pressed={forecastHorizon === '48h'}
              className={`px-3 py-1 rounded-lg transition-all ${forecastHorizon === '48h'
                ? 'bg-cyan-500 text-slate-950 font-bold shadow-md shadow-cyan-500/20'
                : 'text-slate-400 hover:text-white'
                }`}
            >
              48 Hours
            </button>
          </div>
        </div>

        <div className="h-64 sm:h-72 w-full pt-2">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="moistureAreaGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="#06b6d4" stopOpacity={0.0} />
                </linearGradient>
              </defs>

              <XAxis dataKey="time" stroke="#64748b" fontSize={10} tickLine={false} interval={forecastHorizon === '24h' ? 3 : 7} />
              <YAxis stroke="#64748b" fontSize={10} tickLine={false} domain={[0, 100]} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#091534',
                  borderColor: '#1e293b',
                  borderRadius: '12px',
                  color: '#fff',
                  fontSize: '11px',
                }}
              />
              <ReferenceLine y={60} stroke="#f59e0b" strokeDasharray="3 3" label={{ value: 'Humid Boundary (60%)', fill: '#f59e0b', fontSize: 10 }} />
              <Area type="monotone" dataKey="humidity" name="Relative Humidity (%)" stroke="#06b6d4" strokeWidth={2.5} fillOpacity={1} fill="url(#moistureAreaGrad)" />
              <Line type="monotone" dataKey="temperature" name="Ambient Temp (°C)" stroke="#f97316" strokeWidth={2} dot={false} />
              <Line type="monotone" dataKey="dewPoint" name="Dew Point (°C)" stroke="#a855f7" strokeWidth={2} strokeDasharray="4 4" dot={false} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
