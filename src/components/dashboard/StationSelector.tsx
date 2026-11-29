'use client';

import React, { useRef, useEffect } from 'react';
import { useAirData } from '../../lib/context/AirDataContext';
import { useProfile } from '../../lib/context/ProfileContext';
import { GLOBAL_MONITORING_CITIES, GlobalCityPoint } from '../../lib/data/globalCities';
import { isLocationSelected } from '../../lib/environmental-data/selectors';
import { ChevronLeft, ChevronRight, Radio, CheckCircle2 } from 'lucide-react';

export function StationSelector() {
  const { aqiResult, selectLocation, isDemonstrationData } = useAirData();
  const { profile } = useProfile();
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const activeCardRef = useRef<HTMLButtonElement>(null);

  // Helper for AQI badge styling
  const getBadgeStyle = (aqi: number | null | undefined) => {
    if (aqi === null || aqi === undefined) return { bg: 'bg-slate-500/20', text: 'text-slate-400', border: 'border-slate-500/40', dot: 'bg-slate-400', label: '--' };
    if (aqi <= 50) return { bg: 'bg-emerald-500/20', text: 'text-emerald-400', border: 'border-emerald-500/40', dot: 'bg-emerald-400', label: 'Good' };
    if (aqi <= 100) return { bg: 'bg-yellow-500/20', text: 'text-yellow-400', border: 'border-yellow-500/40', dot: 'bg-yellow-400', label: 'Sat.' };
    if (aqi <= 150) return { bg: 'bg-orange-500/20', text: 'text-orange-400', border: 'border-orange-500/40', dot: 'bg-orange-400', label: 'Mod.' };
    if (aqi <= 200) return { bg: 'bg-rose-500/20', text: 'text-rose-400', border: 'border-rose-500/40', dot: 'bg-rose-400', label: 'Poor' };
    return { bg: 'bg-purple-500/20', text: 'text-purple-400', border: 'border-purple-500/40', dot: 'bg-purple-400', label: 'V.Poor' };
  };

  // Auto-scroll the active station card into horizontal view when selection changes
  useEffect(() => {
    if (activeCardRef.current && scrollContainerRef.current) {
      activeCardRef.current.scrollIntoView({
        behavior: 'smooth',
        block: 'nearest',
        inline: 'center',
      });
    }
  }, [profile.location.displayName, profile.location.latitude, profile.location.longitude]);

  // Horizontal scroll buttons
  const scroll = (direction: 'left' | 'right') => {
    if (!scrollContainerRef.current) return;
    const offset = direction === 'left' ? -280 : 280;
    scrollContainerRef.current.scrollBy({ left: offset, behavior: 'smooth' });
  };

  const handleSelectCity = (city: GlobalCityPoint) => {
    selectLocation({
      name: city.name,
      country: city.country,
      latitude: city.latitude,
      longitude: city.longitude,
    });
  };

  return (
    <div className="mission-panel relative rounded-2xl p-4 sm:p-5 shadow-2xl space-y-3 border-cyan-500/20">
      {/* Header bar: Title + Station Counter + Scroll Arrows */}
      <div className="flex items-center justify-between border-b border-cyan-500/15 pb-2.5">
        <div className="flex items-center gap-2">
          <Radio className="w-4 h-4 text-cyan-400 animate-pulse" />
          <h3 className="telemetry-tag text-xs sm:text-sm font-bold text-white">
            Planetary Sensor Nodes // Synchronized Station Selector
          </h3>
          <span className="text-[10px] font-mono text-cyan-300 bg-cyan-500/10 border border-cyan-500/20 px-2 py-0.5 rounded-full hidden sm:inline">
            {GLOBAL_MONITORING_CITIES.length} Stations Active
          </span>
        </div>

        {/* Previous / Next Scroll Controls */}
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => scroll('left')}
            className="p-1.5 rounded-lg bg-slate-800/90 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors border border-slate-700"
            aria-label="Scroll left"
            title="Scroll left"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            onClick={() => scroll('right')}
            className="p-1.5 rounded-lg bg-slate-800/90 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors border border-slate-700"
            aria-label="Scroll right"
            title="Scroll right"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Horizontal Scrollable Station Strip */}
      <div
        ref={scrollContainerRef}
        role="tablist"
        aria-label="Global monitoring stations"
        className="flex items-center gap-3 overflow-x-auto pb-2 pt-1 scroll-smooth scrollbar-thin scrollbar-thumb-slate-700 scrollbar-track-slate-900/50"
      >
        {GLOBAL_MONITORING_CITIES.map((city) => {
          // Check if this station is currently selected using strict coordinate and name matching
          const isSelected = isLocationSelected(city, profile.location);

          const resolvedAqi = isSelected
            ? (aqiResult?.aqi !== undefined && aqiResult?.aqi !== null ? aqiResult.aqi : null)
            : (city.aqi ?? null);
          const badge = getBadgeStyle(resolvedAqi);
          const isIndian = city.country.toLowerCase() === 'india';

          return (
            <button
              key={city.id}
              ref={isSelected ? activeCardRef : undefined}
              role="tab"
              aria-selected={isSelected}
              onClick={() => handleSelectCity(city)}
              className={`flex-shrink-0 w-[175px] sm:w-[195px] p-3 rounded-xl border text-left transition-all duration-200 outline-none focus-visible:ring-2 focus-visible:ring-sky-400 ${
                isSelected
                  ? 'bg-gradient-to-br from-sky-950/80 via-[#0d2347] to-sky-900/40 border-sky-400 ring-2 ring-sky-400/40 shadow-[0_0_20px_rgba(56,189,248,0.35)] scale-[1.02]'
                  : 'bg-slate-950/70 border-slate-800 hover:border-slate-700 hover:bg-slate-900/70'
              }`}
            >
              {/* Top Row: Country Tag + Active Pulsating Dot */}
              <div className="flex items-center justify-between text-[10px]">
                <span className="font-mono text-slate-400 font-semibold truncate max-w-[110px]">
                  {city.country}
                </span>
                {isSelected ? (
                  <span className="flex items-center gap-1 text-[10px] font-bold text-sky-400">
                    <span className="w-2 h-2 rounded-full bg-sky-400 animate-ping" />
                    <span>ACTIVE</span>
                  </span>
                ) : (
                  <span className={`w-1.5 h-1.5 rounded-full ${badge.dot}`} />
                )}
              </div>

              {/* Station Name */}
              <div className="mt-1 font-bold text-sm text-white truncate flex items-center gap-1">
                <span>{city.name}</span>
                {isSelected && <CheckCircle2 className="w-3.5 h-3.5 text-sky-400 flex-shrink-0" />}
              </div>

              {/* AQI Score Row + Metric */}
              <div className="mt-2 flex items-center justify-between pt-2 border-t border-slate-800/80">
                <div className="flex items-baseline gap-1">
                  <span className="text-base font-black text-white">{resolvedAqi !== null ? resolvedAqi : '--'}</span>
                  <span className="text-[10px] text-slate-400 font-mono">AQI</span>
                </div>
                <span
                  className={`px-2 py-0.5 rounded-md text-[10px] font-bold border ${badge.bg} ${badge.text} ${badge.border}`}
                >
                  {badge.label}
                </span>
              </div>

              {/* Data Provenance Footnote */}
              <div className="mt-1.5 flex items-center justify-between text-[9px] text-slate-400 font-mono">
                <span className="truncate max-w-[95px]">
                  {isSelected
                    ? (isDemonstrationData ? 'Simulated Ref' : (isIndian ? 'CPCB CAAQMS' : 'Reanalysis Grid'))
                    : 'Baseline Ref'}
                </span>
                <span>
                  {city.latitude.toFixed(1)}°, {city.longitude.toFixed(1)}°
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
