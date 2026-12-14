'use client';

import React, { useRef, useEffect, useState } from 'react';
import { useAirData } from '../../lib/context/AirDataContext';
import { useProfile } from '../../lib/context/ProfileContext';
import { GLOBAL_MONITORING_CITIES, GlobalCityPoint } from '../../lib/data/globalCities';
import { isLocationSelected } from '../../lib/environmental-data/selectors';
import { ChevronLeft, ChevronRight, MapPin, CheckCircle2, Search } from 'lucide-react';

export function StationSelector() {
  const { aqiResult, isLoading, selectLocation, isDemonstrationData } = useAirData();
  const { profile } = useProfile();
  const [filterQuery, setFilterQuery] = useState('');
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const activeCardRef = useRef<HTMLButtonElement>(null);

  const filteredCities = GLOBAL_MONITORING_CITIES.filter((c) => {
    const q = filterQuery.trim().toLowerCase();
    if (!q) return true;
    return c.name.toLowerCase().includes(q) || c.country.toLowerCase().includes(q);
  });

  const getBadgeStyle = (aqi: number | null | undefined) => {
    if (aqi === null || aqi === undefined) {
      return { bg: 'bg-slate-100', text: 'text-slate-600', border: 'border-slate-200', dot: 'bg-slate-400', label: '--' };
    }
    if (aqi <= 50) return { bg: 'bg-emerald-50', text: 'text-emerald-800', border: 'border-emerald-200', dot: 'bg-emerald-600', label: 'Good' };
    if (aqi <= 100) return { bg: 'bg-lime-50', text: 'text-lime-900', border: 'border-lime-300', dot: 'bg-lime-600', label: 'Satisfactory' };
    if (aqi <= 200) return { bg: 'bg-amber-50', text: 'text-amber-900', border: 'border-amber-300', dot: 'bg-amber-600', label: 'Moderate' };
    if (aqi <= 300) return { bg: 'bg-orange-50', text: 'text-orange-900', border: 'border-orange-300', dot: 'bg-orange-600', label: 'Poor' };
    if (aqi <= 400) return { bg: 'bg-rose-50', text: 'text-rose-900', border: 'border-rose-300', dot: 'bg-rose-600', label: 'Very Poor' };
    return { bg: 'bg-rose-100', text: 'text-rose-950', border: 'border-rose-400', dot: 'bg-rose-800', label: 'Severe' };
  };

  useEffect(() => {
    if (activeCardRef.current && scrollContainerRef.current) {
      activeCardRef.current.scrollIntoView({
        behavior: 'smooth',
        block: 'nearest',
        inline: 'center',
      });
    }
  }, [profile.location.displayName, profile.location.latitude, profile.location.longitude]);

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
    <div className="bw-card rounded-2xl p-4 sm:p-5 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
        <div className="flex items-center gap-2">
          <MapPin className="w-4 h-4 text-teal-700" />
          <h2 className="text-sm font-bold text-slate-900">
            Quick City Selector
          </h2>
          <span className="text-xs text-slate-500 hidden sm:inline">
            · {filteredCities.length} of {GLOBAL_MONITORING_CITIES.length} cities
          </span>
        </div>

        <div className="flex items-center gap-2">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={filterQuery}
              onChange={(e) => setFilterQuery(e.target.value)}
              aria-label="Filter preset cities by name or country"
              placeholder="Filter city or country..."
              className="pl-8 pr-3 py-1 rounded-lg bg-[#faf9f6] border border-slate-200 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-teal-600 w-40 sm:w-48"
            />
          </div>
          <button
            type="button"
            onClick={() => scroll('left')}
            className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors"
            aria-label="Scroll left"
            title="Scroll left"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => scroll('right')}
            className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors"
            aria-label="Scroll right"
            title="Scroll right"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div
        ref={scrollContainerRef}
        role="tablist"
        aria-label="Global monitoring stations"
        className="flex items-center gap-3 overflow-x-auto pb-2 pt-1 scroll-smooth"
      >
        {filteredCities.length === 0 ? (
          <div className="text-xs text-slate-500 py-3 px-2">
            No preset cities match &ldquo;{filterQuery}&rdquo;. Try the top search bar for global lookup.
          </div>
        ) : filteredCities.map((city) => {
          const isSelected = isLocationSelected(city, profile.location);

          const resolvedAqi = isSelected
            ? (aqiResult?.aqi !== undefined && aqiResult?.aqi !== null ? aqiResult.aqi : null)
            : (city.aqi ?? null);
          const badge = getBadgeStyle(resolvedAqi);

          return (
            <button
              key={city.id}
              type="button"
              ref={isSelected ? activeCardRef : undefined}
              role="tab"
              aria-selected={isSelected}
              onClick={() => handleSelectCity(city)}
              className={`flex-shrink-0 w-[180px] sm:w-[195px] p-3.5 rounded-xl border text-left transition-all outline-none focus-visible:ring-2 focus-visible:ring-teal-600 ${isSelected
                  ? 'bg-teal-50/70 border-teal-600 ring-1 ring-teal-600/30 shadow-sm'
                  : 'bg-white border-slate-200 hover:border-slate-300 hover:bg-slate-50/70'
                }`}
            >
              <div className="flex items-center justify-between text-[11px]">
                <span className="text-slate-500 font-medium truncate max-w-[110px]">
                  {city.country}
                </span>
                {isSelected ? (
                  <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-teal-800">
                    <CheckCircle2 className="w-3 h-3 text-teal-700" />
                    <span>Selected</span>
                  </span>
                ) : (
                  <span className={`w-2 h-2 rounded-full ${badge.dot}`} />
                )}
              </div>

              <div className="mt-1 font-bold text-sm text-slate-900 truncate">
                {city.name}
              </div>

              <div className="mt-2.5 flex items-center justify-between pt-2 border-t border-slate-100">
                <div className="flex items-baseline gap-1">
                  <span className="text-base font-bold text-slate-900">
                    {isSelected && isLoading && !aqiResult ? '...' : (resolvedAqi !== null ? resolvedAqi : '--')}
                  </span>
                  <span className="text-[11px] text-slate-500">AQI</span>
                </div>
                <span
                  className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border ${badge.bg} ${badge.text} ${badge.border}`}
                >
                  {isSelected && isLoading && !aqiResult ? 'Loading' : badge.label}
                </span>
              </div>

              <div className="mt-1.5 text-[10px] text-slate-500 truncate">
                {isSelected
                  ? (isDemonstrationData
                    ? 'Sample reference'
                    : aqiResult?.sourceType === 'OFFICIAL_CAAQMS_STATION'
                      ? 'Measured station'
                      : 'Modeled estimate')
                  : 'Preset reference'}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
