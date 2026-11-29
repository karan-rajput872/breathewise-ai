'use client';

import React, { useMemo } from 'react';
import {
  ShieldAlert,
  Wind,
  Droplets,
  Thermometer,
  Compass,
  Clock,
  CheckCircle2
} from 'lucide-react';
import { useAirData } from '../../lib/context/AirDataContext';
import { useProfile } from '../../lib/context/ProfileContext';
import { getResolvedHeroViewModel } from '../../lib/environmental-data/selectors';
import { formatTime } from '../../lib/utils/cn';

function getContrastTextColor(category?: string | null): string {
  if (!category) return '#020617';
  const c = category.toLowerCase();
  if (c.includes('severe') || c.includes('hazard') || c.includes('very poor')) {
    return '#FFFFFF';
  }
  return '#020617';
}

export function AirOverview() {
  const { aqiResult, weather, isLoading, isDemonstrationData } = useAirData();
  const { profile } = useProfile();

  const heroVM = useMemo(() => {
    return getResolvedHeroViewModel(aqiResult, weather, profile.location, isDemonstrationData);
  }, [aqiResult, weather, profile.location, isDemonstrationData]);

  if (isLoading || !aqiResult) {
    return (
      <div className="w-full h-72 rounded-2xl bg-slate-900/60 border border-slate-800 animate-pulse flex items-center justify-center text-slate-500 text-sm">
        <Wind className="w-6 h-6 animate-spin mr-3 text-teal-500" />
        Synchronizing atmospheric sensors & CPCB sub-index model...
      </div>
    );
  }

  const aqi = heroVM.aqi;
  const category = heroVM.category;
  const dominant = heroVM.dominantPollutant;
  const color = heroVM.colorCode;

  return (
    <div className="mission-panel-glow hud-bracket relative overflow-hidden rounded-3xl p-6 sm:p-8 shadow-2xl">
      {/* Decorative subtle background gradient blob */}
      <div
        className="absolute -top-24 -right-24 w-80 h-80 rounded-full blur-3xl opacity-20 pointer-events-none"
        style={{ backgroundColor: color }}
      />

      <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        {/* Left Column: Big AQI Gauge and Category */}
        <div className="lg:col-span-5 flex flex-col items-start space-y-4">
          <div className="flex items-center gap-2">
            <span className="telemetry-tag px-2.5 py-1 rounded-full bg-cyan-500/10 text-cyan-300 border border-cyan-500/30">
              Live Air Intelligence
            </span>
            {isDemonstrationData && (
              <span className="telemetry-tag px-2.5 py-1 rounded-full bg-amber-500/10 text-amber-300 border border-amber-500/30">
                Demonstration Model
              </span>
            )}
          </div>

          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              {profile.location.displayName}
            </h1>
            <p className="text-xs text-slate-400 mt-1 flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-slate-500" />
              <span>Reported {formatTime(aqiResult.calculatedAt)}</span>
              <span>•</span>
              <span className="text-teal-400 font-medium">{aqiResult.standardDisplayName}</span>
            </p>
          </div>

          {/* Big Number & Category Badge */}
          <div className="flex items-baseline gap-4 pt-2">
            <div
              className="text-6xl sm:text-7xl font-black tracking-tighter"
              style={{ color }}
            >
              {aqi !== null ? aqi : '--'}
            </div>
            <div className="space-y-1">
              <span
                className="inline-block px-3 py-1 rounded-lg text-sm font-bold uppercase tracking-wider shadow-md"
                style={{ backgroundColor: color, color: getContrastTextColor(category) }}
              >
                {category}
              </span>
              <p className="text-xs text-slate-300 font-medium">
                Dominant: <strong className="text-white">{dominant || 'N/A'}</strong>
              </p>
            </div>
          </div>

          {/* CPCB Breakpoint scale mini bar */}
          <div className="w-full space-y-1.5 pt-2">
            <div className="h-2 w-full rounded-full bg-slate-800 flex overflow-hidden">
              <div className="w-[10%] bg-[#10B981]" title="Good (0-50)" />
              <div className="w-[10%] bg-[#84CC16]" title="Satisfactory (51-100)" />
              <div className="w-[20%] bg-[#F59E0B]" title="Moderate (101-200)" />
              <div className="w-[20%] bg-[#F97316]" title="Poor (201-300)" />
              <div className="w-[20%] bg-[#EF4444]" title="Very Poor (301-400)" />
              <div className="w-[20%] bg-[#7F1D1D]" title="Severe (401-500)" />
            </div>
            <div className="flex justify-between text-[10px] text-slate-400">
              <span>0 (Good)</span>
              <span>100 (Sat.)</span>
              <span>200 (Mod.)</span>
              <span>300 (Poor)</span>
              <span>400 (V.Poor)</span>
              <span>500+ (Severe)</span>
            </div>
          </div>
        </div>

        {/* Right Column: Health Guidance & Weather Telemetry */}
        <div className="lg:col-span-7 space-y-5">
          {/* Health & Caution Statements */}
          <div className="p-4 rounded-xl bg-slate-800/60 border border-slate-700/60 space-y-3">
            <div className="flex items-start gap-3">
              <ShieldAlert className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
              <div>
                <h4 className="text-xs font-semibold text-slate-200 uppercase tracking-wider">Health Impact Guidance</h4>
                <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                  {aqiResult.healthStatement}
                </p>
              </div>
            </div>

            <div className="border-t border-slate-700/40 pt-2.5 flex items-start gap-3">
              <CheckCircle2 className="w-5 h-5 text-teal-400 shrink-0 mt-0.5" />
              <div>
                <h4 className="text-xs font-semibold text-slate-200 uppercase tracking-wider">Recommended Immediate Action</h4>
                <p className="text-xs text-teal-200/90 mt-1 leading-relaxed">
                  {aqiResult.cautionaryStatement}
                </p>
              </div>
            </div>
          </div>

          {/* Meteorological Dispersion Metrics */}
          {weather && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="p-3 rounded-xl bg-slate-800/40 border border-slate-800 text-center space-y-1">
                <div className="flex items-center justify-center gap-1 text-slate-400 text-xs">
                  <Thermometer className="w-3.5 h-3.5 text-rose-400" />
                  <span>Temperature</span>
                </div>
                <div className="text-lg font-bold text-white">
                  {weather.temperature !== null ? `${weather.temperature}°C` : '--'}
                </div>
                <div className="text-[10px] text-slate-400">
                  {weather.apparentTemperature !== null ? `Feels ${weather.apparentTemperature}°C` : 'Feels --'}
                </div>
              </div>

              <div className="p-3 rounded-xl bg-slate-800/40 border border-slate-800 text-center space-y-1">
                <div className="flex items-center justify-center gap-1 text-slate-400 text-xs">
                  <Droplets className="w-3.5 h-3.5 text-cyan-400" />
                  <span>Humidity & Dew</span>
                </div>
                <div className="text-lg font-bold text-white">
                  {weather.humidity !== null ? `${weather.humidity}%` : '--'}
                  {weather.dewPoint !== null && (
                    <span className="text-xs font-mono text-cyan-300 ml-1">({weather.dewPoint}°C)</span>
                  )}
                </div>
                <div className="text-[10px] text-slate-400">
                  {weather.humidityCategory ? `${weather.humidityCategory} Comfort` : 'Unavailable'}
                </div>
              </div>

              <div className="p-3 rounded-xl bg-slate-800/40 border border-slate-800 text-center space-y-1">
                <div className="flex items-center justify-center gap-1 text-slate-400 text-xs">
                  <Wind className="w-3.5 h-3.5 text-teal-400" />
                  <span>Wind Speed</span>
                </div>
                <div className="text-lg font-bold text-white">
                  {weather.windSpeed !== null ? `${weather.windSpeed} km/h` : '--'}
                </div>
                <div className="text-[10px] font-medium" style={{ color: weather.isStagnantAir ? '#F87171' : '#34D399' }}>
                  {weather.isStagnantAir !== null ? (weather.isStagnantAir ? 'Stagnant (Trap)' : 'Dispersive') : 'Unavailable'}
                </div>
              </div>

              <div className="p-3 rounded-xl bg-slate-800/40 border border-slate-800 text-center space-y-1">
                <div className="flex items-center justify-center gap-1 text-slate-400 text-xs">
                  <Compass className="w-3.5 h-3.5 text-amber-400" />
                  <span>Ventilation</span>
                </div>
                <div className="text-lg font-bold text-teal-300">{weather.ventilationIndex || 'Unavailable'}</div>
                <div className="text-[10px] text-slate-400">Outdoor Refresh</div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
