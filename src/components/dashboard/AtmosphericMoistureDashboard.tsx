'use client';

import React, { useState } from 'react';
import {
  Droplets,
  Thermometer,
  Info,
  AlertTriangle,
  Clock,
  Sparkles,
  Home,
  Gauge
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
  const { weather, hourly, isLoading, isDemonstrationData } = useAirData();
  const { profile } = useProfile();
  const [forecastHorizon, setForecastHorizon] = useState<'24h' | '48h'>('24h');

  if (isLoading || !weather || !hourly || hourly.length === 0) {
    return (
      <div className="w-full h-80 rounded-3xl bg-slate-900/60 border border-slate-800 animate-pulse flex items-center justify-center text-slate-500 text-xs">
        <Droplets className="w-6 h-6 animate-spin mr-3 text-cyan-400" />
        Synchronizing Open-Meteo atmospheric moisture & hygroscopic telemetry...
      </div>
    );
  }

  const rh = weather.humidity ?? 50;
  const dewPoint = weather.dewPoint ?? 15.0;
  const temp = weather.temperature ?? 24;
  const apparentTemp = weather.apparentTemperature ?? temp;
  const category = weather.humidityCategory || 'Moderate';
  const explanation = weather.humidityComfortExplanation;

  // Gauge colors and category styling
  const getCategoryTheme = (cat: string) => {
    switch (cat) {
      case 'Very Dry':
        return {
          color: '#38bdf8',
          bg: 'bg-sky-500/10 text-sky-400 border-sky-500/30',
          gradient: 'from-sky-500 to-blue-600',
          desc: 'Arid Air (<30% RH) — Low moisture content may irritate respiratory mucosa.',
        };
      case 'Dry':
        return {
          color: '#06b6d4',
          bg: 'bg-cyan-500/10 text-cyan-400 border-cyan-500/30',
          gradient: 'from-cyan-400 to-sky-600',
          desc: 'Low Moisture (30-44% RH) — Low condensation risk; pleasant for exertion.',
        };
      case 'Moderate':
        return {
          color: '#10b981',
          bg: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30',
          gradient: 'from-emerald-400 to-teal-600',
          desc: 'Optimal Human Comfort (45-59% RH) — Inhibits viral suspension and mold spores.',
        };
      case 'Humid':
        return {
          color: '#f59e0b',
          bg: 'bg-amber-500/10 text-amber-400 border-amber-500/30',
          gradient: 'from-amber-400 to-orange-600',
          desc: 'Elevated Moisture (60-74% RH) — Higher perceived temperature; aerosol hygroscopic swelling.',
        };
      case 'Very Humid':
      default:
        return {
          color: '#6366f1',
          bg: 'bg-indigo-500/10 text-indigo-400 border-indigo-500/30',
          gradient: 'from-indigo-400 to-violet-600',
          desc: 'Saturated Atmosphere (≥75% RH) — Smog trapping inversion trap under calm winds.',
        };
    }
  };

  const theme = getCategoryTheme(category);

  // Filter hourly data for 24h or 48h
  const maxItems = forecastHorizon === '24h' ? 24 : 48;
  const chartData = hourly.slice(0, maxItems).map((item) => {
    const timeLabel = new Date(item.time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: true });
    return {
      time: timeLabel,
      humidity: item.humidity,
      dewPoint: item.dewPoint ?? 15,
      temperature: item.temperature,
    };
  });

  return (
    <div className="relative overflow-hidden rounded-[32px] bg-gradient-to-br from-[#060e22]/95 via-[#091534]/95 to-[#050b1a]/95 border border-cyan-500/30 shadow-[0_20px_50px_rgba(6,182,212,0.12)] p-6 sm:p-8 lg:p-10 space-y-8 backdrop-blur-2xl">
      {/* Decorative ambient water-blue glow */}
      <div className="absolute -top-32 -left-32 w-96 h-96 rounded-full bg-cyan-500/15 blur-3xl pointer-events-none" />
      <div className="absolute -bottom-32 -right-32 w-96 h-96 rounded-full bg-blue-600/15 blur-3xl pointer-events-none" />

      {/* ─── SECTION HEADER ─── */}
      <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800/80 pb-6">
        <div className="space-y-1.5 max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 text-xs font-semibold uppercase tracking-wider">
            <Droplets className="w-3.5 h-3.5 text-cyan-400" />
            <span>Atmospheric Moisture & Thermodynamic Telemetry</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
            Air Moisture, Dew Point & Hygroscopic Dispersion
          </h2>
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
            Correlating relative humidity, thermodynamic dew point comfort, and aerosol hygroscopic growth for <strong className="text-white">{profile.location.displayName}</strong>.
          </p>
        </div>

        {/* Source provenance badge */}
        <div className="p-3.5 rounded-2xl bg-slate-900/90 border border-slate-800 text-xs space-y-1 shrink-0">
          <div className="flex items-center justify-between gap-3 text-slate-400 text-[11px]">
            <span>Telemetry Source:</span>
            <span className="font-semibold text-cyan-300">Open-Meteo High-Res Grid</span>
          </div>
          <div className="flex items-center justify-between gap-3 text-slate-400 text-[11px]">
            <span>Model Execution:</span>
            <span className="text-slate-200 font-mono">{isDemonstrationData ? 'Calibrated Model' : 'Live Reanalysis'}</span>
          </div>
        </div>
      </div>

      {/* ─── TOP ROW: CIRCULAR GAUGE + THERMODYNAMIC CARDS ─── */}
      <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left Column: Visual Circular Humidity Gauge */}
        <div className="lg:col-span-5 p-6 rounded-2xl bg-slate-900/80 border border-slate-800 shadow-xl flex flex-col items-center justify-between text-center relative overflow-hidden group hover:border-slate-700 transition-colors">
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider self-start">
            Current Relative Humidity
          </span>

          {/* SVG Semi-Circular Gauge */}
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

              {/* Background Arc */}
              <path
                d="M 25 120 A 85 85 0 0 1 195 120"
                fill="none"
                stroke="#1e293b"
                strokeWidth="16"
                strokeLinecap="round"
              />

              {/* Animated Value Arc */}
              <path
                d="M 25 120 A 85 85 0 0 1 195 120"
                fill="none"
                stroke="url(#humidityGaugeGrad)"
                strokeWidth="16"
                strokeLinecap="round"
                strokeDasharray={267}
                strokeDashoffset={267 - (Math.min(100, Math.max(0, rh)) / 100) * 267}
                className="transition-all duration-1000 ease-out"
              />
            </svg>

            {/* Centered Large Percentage */}
            <div className="absolute bottom-2 flex flex-col items-center">
              <div className="text-5xl font-black text-white tracking-tighter">
                {rh}<span className="text-2xl font-light text-cyan-400">%</span>
              </div>
              <span className={`mt-1 px-3 py-0.5 rounded-full text-xs font-bold border uppercase tracking-wider ${theme.bg}`}>
                {category}
              </span>
            </div>
          </div>

          <p className="text-xs text-slate-300 font-medium leading-relaxed max-w-sm">
            {explanation}
          </p>

          {/* Range threshold markers */}
          <div className="w-full pt-4 mt-2 border-t border-slate-800/80 grid grid-cols-5 text-[10px] text-slate-400 text-center font-mono">
            <div>&lt;30%<br /><span className="text-sky-400">V.Dry</span></div>
            <div>30-44%<br /><span className="text-cyan-400">Dry</span></div>
            <div>45-59%<br /><span className="text-emerald-400">Ideal</span></div>
            <div>60-74%<br /><span className="text-amber-400">Humid</span></div>
            <div>≥75%<br /><span className="text-indigo-400">V.Humid</span></div>
          </div>
        </div>

        {/* Right Column: Thermodynamic Relationship & Dew Point Cards */}
        <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-5">
          {/* Card 1: Moisture & Temperature Saturation Dynamics */}
          <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 shadow-xl space-y-3.5 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between text-xs text-slate-400 font-semibold mb-2">
                <span className="flex items-center gap-1.5 text-cyan-300">
                  <Thermometer className="w-4 h-4 text-cyan-400" />
                  <span>Thermodynamic Balance</span>
                </span>
                <span className="text-[10px] text-slate-400 font-mono">Clausius-Clapeyron</span>
              </div>

              <div className="grid grid-cols-3 gap-2 text-center py-2 bg-slate-950/60 rounded-xl border border-slate-800/80">
                <div>
                  <span className="text-[10px] text-slate-400 block">Dry Bulb Temp</span>
                  <span className="text-lg font-black text-white">{temp}°C</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 block">Apparent</span>
                  <span className="text-lg font-black text-amber-300">{apparentTemp}°C</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 block">Dew Point</span>
                  <span className="text-lg font-black text-cyan-300">{dewPoint}°C</span>
                </div>
              </div>

              <p className="text-xs text-slate-300 mt-3 leading-relaxed">
                Warm air expands its vapor-carrying capacity exponentially. As ambient temperatures drop towards the dew point overnight, relative humidity spikes—triggering condensation and surface fog formation.
              </p>
            </div>

            <div className="p-2.5 rounded-lg bg-cyan-950/30 border border-cyan-800/40 text-[11px] text-cyan-200/90 flex items-center gap-2">
              <Info className="w-4 h-4 text-cyan-400 shrink-0" />
              <span>Spread: (T - Td) = {(temp - dewPoint).toFixed(1)}°C. Narrow spreads (&lt;3°C) cause radiation fog.</span>
            </div>
          </div>

          {/* Card 2: Dew Point Comfort Scale */}
          <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 shadow-xl space-y-3.5 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between text-xs text-slate-400 font-semibold mb-2">
                <span className="flex items-center gap-1.5 text-emerald-300">
                  <Gauge className="w-4 h-4 text-emerald-400" />
                  <span>Dew Point Comfort Index</span>
                </span>
                <span className="text-[10px] text-emerald-400 font-mono">{dewPoint}°C</span>
              </div>

              <div className="space-y-1.5 py-1">
                <div className={`p-2 rounded-lg text-xs flex items-center justify-between border ${dewPoint < 10 ? 'bg-sky-500/20 border-sky-500/40 text-white font-bold' : 'bg-slate-950/40 border-slate-800 text-slate-400'
                  }`}>
                  <span>&lt; 10°C</span>
                  <span>Dry & Crisp (Low sweat evaporation resistance)</span>
                </div>
                <div className={`p-2 rounded-lg text-xs flex items-center justify-between border ${dewPoint >= 10 && dewPoint <= 15 ? 'bg-emerald-500/20 border-emerald-500/40 text-white font-bold' : 'bg-slate-950/40 border-slate-800 text-slate-400'
                  }`}>
                  <span>10°C - 15°C</span>
                  <span>Optimal Comfort (Ideal biological sweat cooling)</span>
                </div>
                <div className={`p-2 rounded-lg text-xs flex items-center justify-between border ${dewPoint > 15 && dewPoint <= 20 ? 'bg-amber-500/20 border-amber-500/40 text-white font-bold' : 'bg-slate-950/40 border-slate-800 text-slate-400'
                  }`}>
                  <span>16°C - 20°C</span>
                  <span>Noticeably Humid / Muggy perspiration</span>
                </div>
                <div className={`p-2 rounded-lg text-xs flex items-center justify-between border ${dewPoint > 20 ? 'bg-rose-500/20 border-rose-500/40 text-white font-bold' : 'bg-slate-950/40 border-slate-800 text-slate-400'
                  }`}>
                  <span>&gt; 20°C</span>
                  <span>Oppressive / Severely impaired sweat cooling</span>
                </div>
              </div>
            </div>

            <div className="text-[11px] text-slate-400">
              Unlike relative humidity, dew point is an absolute measure of atmospheric water content independent of ambient temperature.
            </div>
          </div>
        </div>
      </div>

      {/* ─── MIDDLE ROW: 24-HOUR / 48-HOUR INTERACTIVE FORECAST CHART ─── */}
      <div className="relative z-10 p-6 rounded-2xl bg-slate-900/80 border border-slate-800 shadow-xl space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-cyan-400" />
              <h3 className="text-base font-bold text-white tracking-tight">
                Predictive Atmospheric Moisture Forecast ({forecastHorizon.toUpperCase()})
              </h3>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Diurnal hourly relative humidity (%) alongside dry bulb temperature and dew point curves.
            </p>
          </div>

          {/* 24h / 48h Toggle Buttons */}
          <div className="flex items-center p-1 rounded-xl bg-slate-950 border border-slate-800 text-xs font-semibold self-start sm:self-auto">
            <button
              onClick={() => setForecastHorizon('24h')}
              className={`px-3 py-1 rounded-lg transition-all ${forecastHorizon === '24h'
                ? 'bg-cyan-500 text-slate-950 font-bold shadow-md shadow-cyan-500/20'
                : 'text-slate-400 hover:text-white'
                }`}
            >
              24 Hours
            </button>
            <button
              onClick={() => setForecastHorizon('48h')}
              className={`px-3 py-1 rounded-lg transition-all ${forecastHorizon === '48h'
                ? 'bg-cyan-500 text-slate-950 font-bold shadow-md shadow-cyan-500/20'
                : 'text-slate-400 hover:text-white'
                }`}
            >
              48 Hours
            </button>
          </div>
        </div>

        {/* Legend */}
        <div className="flex flex-wrap items-center gap-4 text-xs pt-1 border-t border-slate-800/80">
          <div className="flex items-center gap-1.5 text-cyan-300">
            <span className="w-2.5 h-2.5 rounded-sm bg-cyan-400 inline-block" />
            <span>Relative Humidity (%)</span>
          </div>
          <div className="flex items-center gap-1.5 text-amber-300">
            <span className="w-2.5 h-1 bg-amber-400 inline-block" />
            <span>Temperature (°C)</span>
          </div>
          <div className="flex items-center gap-1.5 text-teal-300">
            <span className="w-2.5 h-1 bg-teal-400 inline-block" />
            <span>Dew Point (°C)</span>
          </div>
          <div className="flex items-center gap-1.5 text-slate-400 ml-auto">
            <span className="w-2 h-0.5 bg-indigo-400 inline-block" />
            <span>Condensation Risk (RH &gt; 75%)</span>
          </div>
        </div>

        {/* Recharts Area Container */}
        <div className="h-72 w-full pt-2">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -15, bottom: 0 }}>
              <defs>
                <linearGradient id="humidityAreaGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.5} />
                  <stop offset="95%" stopColor="#06b6d4" stopOpacity={0.0} />
                </linearGradient>
              </defs>
              <XAxis
                dataKey="time"
                stroke="#64748B"
                fontSize={11}
                tickLine={false}
                interval={forecastHorizon === '24h' ? 2 : 4}
              />
              <YAxis
                yAxisId="humidityAxis"
                stroke="#06b6d4"
                fontSize={11}
                tickLine={false}
                domain={[0, 100]}
                unit="%"
              />
              <YAxis
                yAxisId="tempAxis"
                orientation="right"
                stroke="#f59e0b"
                fontSize={11}
                tickLine={false}
                domain={['auto', 'auto']}
                unit="°C"
              />
              <Tooltip content={<MoistureTooltip />} />
              <ReferenceLine yAxisId="humidityAxis" y={75} stroke="#6366f1" strokeDasharray="3 3" />
              <ReferenceLine yAxisId="humidityAxis" y={45} stroke="#10b981" strokeDasharray="2 2" />

              <Area
                yAxisId="humidityAxis"
                type="monotone"
                dataKey="humidity"
                stroke="#06b6d4"
                strokeWidth={2.5}
                fill="url(#humidityAreaGrad)"
                name="Relative Humidity"
              />
              <Line
                yAxisId="tempAxis"
                type="monotone"
                dataKey="temperature"
                stroke="#f59e0b"
                strokeWidth={2}
                dot={false}
                name="Temperature"
              />
              <Line
                yAxisId="tempAxis"
                type="monotone"
                dataKey="dewPoint"
                stroke="#2dd4bf"
                strokeWidth={1.5}
                strokeDasharray="4 4"
                dot={false}
                name="Dew Point"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* ─── BOTTOM ROW: SCIENTIFIC AQI INTERACTION & INDOOR SAFEGUARDS ─── */}
      <div className="relative z-10 grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Module 1: Humidity & Air Quality Interaction (Scientific Clarification) */}
        <div className="p-6 rounded-2xl bg-slate-900/80 border border-slate-800 shadow-xl space-y-4">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-amber-400" />
            <h3 className="text-base font-bold text-white tracking-tight">
              Aerosol Hygroscopic Swelling & Smog Dynamics
            </h3>
          </div>

          <p className="text-xs text-slate-300 leading-relaxed">
            Atmospheric moisture directly alters how pollutants behave in the lower troposphere:
          </p>

          <div className="space-y-2.5 text-xs">
            <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800/80 space-y-1">
              <strong className="text-amber-300 block">1. Hygroscopic Growth:</strong>
              <p className="text-slate-300 leading-relaxed">
                Water-soluble fine particulates (ammonium sulfate, nitrates) absorb ambient moisture when relative humidity exceeds 60-70%. Particles swell in aerodynamic diameter, scattering significantly more optical sunlight and intensifying apparent haze.
              </p>
            </div>

            <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800/80 space-y-1">
              <strong className="text-cyan-300 block">2. Inversion & Scavenging Dynamics:</strong>
              <p className="text-slate-300 leading-relaxed">
                High humidity under stagnant wind (&lt;6 km/h) creates radiation fog that traps combustion emissions near breathing level. Conversely, light rain (&gt;2 mm) provides wet scavenging deposition, washing coarse dust out of the column.
              </p>
            </div>

            <div className="p-3 rounded-xl bg-emerald-950/20 border border-emerald-800/40 text-[11px] text-emerald-200 space-y-1">
              <strong className="text-emerald-300 block">3. Statutory CPCB Methodological Boundary:</strong>
              <p className="text-slate-300 leading-relaxed">
                While humidity influences atmospheric dispersion, official CPCB/EPA statutory AQI sub-indices are calculated exclusively from particulate and gaseous mass concentrations (µg/m³), NOT adjusted by humidity.
              </p>
            </div>
          </div>
        </div>

        {/* Module 2: Practical Indoor Moisture & Mold Safeguards */}
        <div className="p-6 rounded-2xl bg-slate-900/80 border border-slate-800 shadow-xl space-y-4">
          <div className="flex items-center gap-2">
            <Home className="w-5 h-5 text-teal-400" />
            <h3 className="text-base font-bold text-white tracking-tight">
              Indoor Moisture Control & Mold Defense
            </h3>
          </div>

          <p className="text-xs text-slate-300 leading-relaxed">
            Practical guidelines to maintain human comfort and prevent microbiological hazards in living quarters:
          </p>

          <div className="space-y-2.5 text-xs">
            <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800/80 space-y-1">
              <strong className="text-teal-300 block">Recommended Target: 40% – 50% Indoor RH</strong>
              <p className="text-slate-300 leading-relaxed">
                Keeps airway mucous membranes hydrated and minimizes airborne survival time of influenza and respiratory droplets.
              </p>
            </div>

            <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800/80 space-y-1">
              <strong className="text-indigo-300 block">High Outdoor Humidity Protocol (RH &gt; 70%):</strong>
              <p className="text-slate-300 leading-relaxed">
                If outdoor air is simultaneously polluted (AQI &gt; 150), keep windows sealed. Operate air conditioners in &quot;Dry Mode&quot; or run a compressor dehumidifier to prevent indoor wall condensation and mold germination.
              </p>
            </div>

            <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800/80 space-y-1">
              <strong className="text-sky-300 block">Low Humidity Protocol (RH &lt; 30%):</strong>
              <p className="text-slate-300 leading-relaxed">
                Dry winter air can cause nasal mucosal micro-fissures. Use shallow water evaporation bowls or ultrasonic cool-mist humidifiers with distilled water (never ozone generators).
              </p>
            </div>

            <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-[11px] text-amber-200 flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
              <span>
                <strong>Measurement Boundary:</strong> The data presented here is derived from outdoor atmospheric reanalysis stations. It does not measure your individual unmonitored indoor bedrooms.
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

interface MoistureTooltipProps {
  active?: boolean;
  payload?: Array<{ payload: { humidity: number; temperature: number; dewPoint: number } }>;
  label?: string;
}

function MoistureTooltip({ active, payload, label }: MoistureTooltipProps) {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    return (
      <div className="p-3.5 rounded-xl bg-slate-950/95 border border-cyan-800/60 shadow-2xl text-xs space-y-1.5 backdrop-blur-xl">
        <p className="font-bold text-slate-100 flex items-center gap-1.5 border-b border-slate-800 pb-1">
          <Clock className="w-3 h-3 text-cyan-400" />
          <span>{label}</span>
        </p>
        <div className="space-y-0.5 font-mono">
          <p className="text-cyan-300 font-bold flex justify-between gap-4">
            <span>Rel. Humidity:</span>
            <span>{data.humidity}%</span>
          </p>
          <p className="text-amber-300 flex justify-between gap-4">
            <span>Temperature:</span>
            <span>{data.temperature}°C</span>
          </p>
          <p className="text-teal-300 flex justify-between gap-4">
            <span>Dew Point:</span>
            <span>{data.dewPoint}°C</span>
          </p>
        </div>
        <div className="pt-1 text-[10px] text-slate-400 border-t border-slate-800">
          <span>{data.humidity > 70 ? 'High Smog / Condensation Trap' : 'Normal Vapor Dispersal'}</span>
        </div>
      </div>
    );
  }
  return null;
}
