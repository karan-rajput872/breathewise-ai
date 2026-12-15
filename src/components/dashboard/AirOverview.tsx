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
  if (!category) return '#0F172A';
  const c = category.toLowerCase();
  if (c.includes('severe') || c.includes('hazard') || c.includes('very poor')) {
    return '#FFFFFF';
  }
  return '#0F172A';
}

export function AirOverview() {
  const { aqiResult, weather, isLoading, isDemonstrationData, readingStatus, lastSuccessfulRefreshAt } = useAirData();
  const { profile } = useProfile();

  const heroVM = useMemo(() => {
    return getResolvedHeroViewModel(aqiResult, weather, profile.location, isDemonstrationData);
  }, [aqiResult, weather, profile.location, isDemonstrationData]);

  if (isLoading || !aqiResult) {
    return (
      <div className="w-full h-64 rounded-2xl bg-white border border-slate-200 animate-pulse flex items-center justify-center text-slate-500 text-sm">
        <Wind className="w-5 h-5 animate-spin mr-2.5 text-teal-700" />
        Loading local air quality details...
      </div>
    );
  }

  const aqi = heroVM.aqi;
  const category = heroVM.category;
  const dominant = heroVM.dominantPollutant;
  const color = heroVM.colorCode;

  return (
    <div className="bw-card rounded-2xl p-6 sm:p-8">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        {/* Left Column: AQI Breakdown & CPCB Scale */}
        <div className="lg:col-span-5 flex flex-col items-start space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-teal-50 text-teal-800 border border-teal-200">
              {aqiResult.sourceType === 'OFFICIAL_CAAQMS_STATION'
                ? 'Measured Station'
                : aqiResult.sourceType === 'DEMONSTRATION'
                  ? 'Demo Reference'
                  : aqiResult.sourceType === 'UNAVAILABLE'
                    ? 'Reading Unavailable'
                    : 'Modeled Estimate'}
            </span>
            {readingStatus === 'stale' && (
              <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-50 text-amber-900 border border-amber-200">
                Stale (Cached)
              </span>
            )}
            {isDemonstrationData && (
              <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-50 text-amber-800 border border-amber-200">
                Illustrative Sample (Not Live)
              </span>
            )}
          </div>

          <div>
            <h3 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
              {profile.location.displayName}
            </h3>
            <p className="text-xs text-slate-500 mt-1 flex flex-wrap items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-slate-400" />
              <span>
                {aqiResult.observationTime
                  ? `Observed ${formatTime(aqiResult.observationTime)}`
                  : `Updated ${formatTime(lastSuccessfulRefreshAt || aqiResult.calculatedAt)}`}
              </span>
              <span>·</span>
              <span className="text-teal-700 font-medium">{aqiResult.standardDisplayName}</span>
            </p>
          </div>

          <div className="flex items-baseline gap-4 pt-1">
            <div className="text-5xl sm:text-6xl font-bold tracking-tight text-slate-900">
              {aqi !== null ? aqi : '--'}
            </div>
            <div className="space-y-1">
              <span
                className="inline-block px-3 py-1 rounded-lg text-xs font-bold uppercase tracking-wide"
                style={{ backgroundColor: color, color: getContrastTextColor(category) }}
              >
                {category}
              </span>
              <p className="text-xs text-slate-600 font-medium">
                Main pollutant: <strong className="text-slate-900">{dominant || 'Unavailable'}</strong>
              </p>
            </div>
          </div>

          {/* CPCB Breakpoint Scale */}
          <div className="w-full space-y-1.5 pt-2">
            <div className="h-2 w-full rounded-full bg-slate-100 flex overflow-hidden">
              <div className="w-[10%] bg-[#10B981]" title="Good (0-50)" />
              <div className="w-[10%] bg-[#84CC16]" title="Satisfactory (51-100)" />
              <div className="w-[20%] bg-[#F59E0B]" title="Moderate (101-200)" />
              <div className="w-[20%] bg-[#F97316]" title="Poor (201-300)" />
              <div className="w-[20%] bg-[#EF4444]" title="Very Poor (301-400)" />
              <div className="w-[20%] bg-[#7F1D1D]" title="Severe (401-500)" />
            </div>
            <div className="flex justify-between text-[10px] text-slate-500">
              <span>0 Good</span>
              <span>100 Sat.</span>
              <span>200 Mod.</span>
              <span>300 Poor</span>
              <span>400 V.Poor</span>
              <span>500+ Severe</span>
            </div>
          </div>
        </div>

        {/* Right Column: Health Guidance & Weather Context */}
        <div className="lg:col-span-7 space-y-5">
          <div className="p-4 sm:p-5 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
            <div className="flex items-start gap-3">
              <ShieldAlert className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
              <div>
                <h4 className="text-xs font-semibold text-slate-900 uppercase tracking-wide">
                  General Health Context
                </h4>
                <p className="text-xs sm:text-sm text-slate-700 mt-1 leading-relaxed">
                  {aqiResult.healthStatement}
                </p>
              </div>
            </div>

            <div className="border-t border-slate-200 pt-3 flex items-start gap-3">
              <CheckCircle2 className="w-5 h-5 text-teal-700 shrink-0 mt-0.5" />
              <div>
                <h4 className="text-xs font-semibold text-slate-900 uppercase tracking-wide">
                  Suggested Household Step
                </h4>
                <p className="text-xs sm:text-sm text-slate-700 mt-1 leading-relaxed">
                  {aqiResult.cautionaryStatement}
                </p>
              </div>
            </div>
          </div>

          {weather && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-center space-y-1">
                <div className="flex items-center justify-center gap-1 text-slate-500 text-xs">
                  <Thermometer className="w-3.5 h-3.5 text-rose-600" />
                  <span>Temperature</span>
                </div>
                <div className="text-lg font-bold text-slate-900">
                  {weather.temperature !== null ? `${weather.temperature}°C` : '--'}
                </div>
                <div className="text-[11px] text-slate-500">
                  {weather.apparentTemperature !== null ? `Feels ${weather.apparentTemperature}°C` : 'Feels --'}
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-center space-y-1">
                <div className="flex items-center justify-center gap-1 text-slate-500 text-xs">
                  <Droplets className="w-3.5 h-3.5 text-sky-600" />
                  <span>Humidity</span>
                </div>
                <div className="text-lg font-bold text-slate-900">
                  {weather.humidity !== null ? `${weather.humidity}%` : '--'}
                </div>
                <div className="text-[11px] text-slate-500">
                  {weather.dewPoint !== null ? `Dew point ${weather.dewPoint}°C` : 'Dew point --'}
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-center space-y-1">
                <div className="flex items-center justify-center gap-1 text-slate-500 text-xs">
                  <Wind className="w-3.5 h-3.5 text-teal-700" />
                  <span>Wind Speed</span>
                </div>
                <div className="text-lg font-bold text-slate-900">
                  {weather.windSpeed !== null ? `${weather.windSpeed} km/h` : '--'}
                </div>
                <div className="text-[11px] font-medium text-slate-600">
                  {weather.isStagnantAir !== null ? (weather.isStagnantAir ? 'Low dispersion' : 'Active breeze') : 'Unavailable'}
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-center space-y-1">
                <div className="flex items-center justify-center gap-1 text-slate-500 text-xs">
                  <Compass className="w-3.5 h-3.5 text-amber-600" />
                  <span>Ventilation</span>
                </div>
                <div className="text-lg font-bold text-teal-800">{weather.ventilationIndex || 'Unavailable'}</div>
                <div className="text-[11px] text-slate-500">Air refresh</div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
