'use client';

import React, { useRef, useEffect, useState, useMemo } from 'react';
import { useAirData } from '../../lib/context/AirDataContext';
import { useProfile } from '../../lib/context/ProfileContext';
import { GLOBAL_MONITORING_CITIES, GlobalCityPoint } from '../../lib/data/globalCities';
import { isLocationSelected } from '../../lib/environmental-data/selectors';
import { MapPin, CheckCircle2, Search, Grid, X } from 'lucide-react';

export function StationSelector() {
  const { aqiResult, isLoading, selectLocation, isDemonstrationData, readingStatus } = useAirData();
  const { profile } = useProfile();
  const [filterQuery, setFilterQuery] = useState('');
  const [showAllModal, setShowAllModal] = useState(false);
  const [modalQuery, setModalQuery] = useState('');

  const viewAllBtnRef = useRef<HTMLButtonElement>(null);
  const modalSearchRef = useRef<HTMLInputElement>(null);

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

  // Focus management and Escape-to-close for the full city directory modal
  useEffect(() => {
    if (!showAllModal) return;
    modalSearchRef.current?.focus();

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        setShowAllModal(false);
        viewAllBtnRef.current?.focus();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [showAllModal]);

  const handleCloseModal = () => {
    setShowAllModal(false);
    setTimeout(() => viewAllBtnRef.current?.focus(), 0);
  };

  const handleSelectCity = (city: GlobalCityPoint) => {
    selectLocation({
      name: city.name,
      country: city.country,
      latitude: city.latitude,
      longitude: city.longitude,
    });
    if (showAllModal) {
      setShowAllModal(false);
    }
  };

  // Show either filtered matches or a compact 6-city grid that always includes the currently selected preset city
  const visibleInlineCities = useMemo(() => {
    const q = filterQuery.trim().toLowerCase();
    if (q) {
      return GLOBAL_MONITORING_CITIES.filter(
        (c) => c.name.toLowerCase().includes(q) || c.country.toLowerCase().includes(q)
      ).slice(0, 6);
    }

    const selectedPreset = GLOBAL_MONITORING_CITIES.find((c) => isLocationSelected(c, profile.location));
    const others = GLOBAL_MONITORING_CITIES.filter((c) => c.id !== selectedPreset?.id).slice(0, selectedPreset ? 5 : 6);
    return selectedPreset ? [selectedPreset, ...others] : others;
  }, [filterQuery, profile.location]);

  const modalFilteredCities = useMemo(() => {
    const q = modalQuery.trim().toLowerCase();
    if (!q) return GLOBAL_MONITORING_CITIES;
    return GLOBAL_MONITORING_CITIES.filter(
      (c) => c.name.toLowerCase().includes(q) || c.country.toLowerCase().includes(q)
    );
  }, [modalQuery]);

  const renderCityCard = (city: GlobalCityPoint) => {
    const isSelected = isLocationSelected(city, profile.location);
    const resolvedAqi = isSelected
      ? (aqiResult?.aqi !== undefined && aqiResult?.aqi !== null ? aqiResult.aqi : null)
      : (city.aqi ?? null);
    const badge = getBadgeStyle(resolvedAqi);

    const selectedSourceLabel = readingStatus === 'loading'
      ? 'Checking...'
      : isDemonstrationData || readingStatus === 'demo'
        ? 'Sample reference'
        : readingStatus === 'stale'
          ? 'Stale (cached)'
          : readingStatus === 'unavailable'
            ? 'Unavailable'
            : aqiResult?.sourceType === 'OFFICIAL_CAAQMS_STATION'
              ? 'Measured station'
              : 'Modeled estimate';

    return (
      <button
        key={city.id}
        type="button"
        role="tab"
        aria-selected={isSelected}
        onClick={() => handleSelectCity(city)}
        className={`w-full p-3 rounded-xl border text-left transition-all duration-150 outline-none focus-visible:ring-2 focus-visible:ring-teal-600 ${isSelected
            ? 'bg-teal-50/80 border-teal-600 ring-1 ring-teal-600/30 shadow-sm'
            : 'bg-white border-slate-200 hover:border-slate-300 hover:bg-slate-50/70'
          }`}
      >
        <div className="flex items-center justify-between text-[11px] gap-1">
          <span className="text-slate-500 font-medium truncate">
            {city.country}
          </span>
          {isSelected ? (
            <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-teal-800 shrink-0">
              <CheckCircle2 className="w-3 h-3 text-teal-700" />
              <span>Selected</span>
            </span>
          ) : (
            <span className={`w-2 h-2 rounded-full shrink-0 ${badge.dot}`} aria-hidden="true" />
          )}
        </div>

        <div className="mt-1 font-bold text-sm text-slate-900 truncate">
          {city.name}
        </div>

        <div className="mt-2 flex items-center justify-between gap-1 pt-2 border-t border-slate-100">
          <div className="flex items-baseline gap-1">
            <span className="text-base font-bold text-slate-900">
              {isSelected && isLoading && !aqiResult ? '...' : (resolvedAqi !== null ? resolvedAqi : '--')}
            </span>
            <span className="text-[11px] text-slate-500">AQI</span>
          </div>
          <span
            className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border truncate ${badge.bg} ${badge.text} ${badge.border}`}
          >
            {isSelected && isLoading && !aqiResult ? 'Loading' : badge.label}
          </span>
        </div>

        <div className="mt-1.5 text-[10px] text-slate-500 truncate">
          {isSelected ? selectedSourceLabel : 'Preset reference'}
        </div>
      </button>
    );
  };

  return (
    <div className="bw-card rounded-2xl p-4 sm:p-5 space-y-3.5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 border-b border-slate-100 pb-3">
        <div className="flex flex-wrap items-center gap-2">
          <MapPin className="w-4 h-4 text-teal-700" />
          <h2 className="text-sm font-bold text-slate-900">
            Quick City Selector
          </h2>
          <span className="text-xs text-slate-500">
            · Showing {visibleInlineCities.length} of {GLOBAL_MONITORING_CITIES.length} preset cities
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative flex-1 sm:flex-initial">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={filterQuery}
              onChange={(e) => setFilterQuery(e.target.value)}
              aria-label="Filter preset cities by name or country"
              placeholder="Filter city or country..."
              className="pl-8 pr-3 py-1.5 rounded-lg bg-[#faf9f6] border border-slate-200 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-teal-600 w-full sm:w-48"
            />
          </div>

          <button
            ref={viewAllBtnRef}
            type="button"
            onClick={() => setShowAllModal(true)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#f3f2ee] hover:bg-slate-200/80 text-slate-800 border border-slate-200 text-xs font-semibold transition-colors whitespace-nowrap"
          >
            <Grid className="w-3.5 h-3.5 text-teal-700" />
            <span>View all {GLOBAL_MONITORING_CITIES.length} cities</span>
          </button>
        </div>
      </div>

      {visibleInlineCities.length === 0 ? (
        <div className="text-xs text-slate-500 py-3 px-2">
          No preset cities match &ldquo;{filterQuery}&rdquo;. Try the top search bar for global lookup.
        </div>
      ) : (
        <div
          role="tablist"
          aria-label="Global monitoring stations"
          className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5"
        >
          {visibleInlineCities.map(renderCityCard)}
        </div>
      )}

      {/* Accessible Full City Directory Modal */}
      {showAllModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm"
          onClick={handleCloseModal}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="all-cities-title"
            className="bg-white border border-slate-200 rounded-2xl max-w-3xl w-full max-h-[85vh] flex flex-col shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between gap-3">
              <div>
                <h3 id="all-cities-title" className="text-base font-bold text-slate-900">
                  All {GLOBAL_MONITORING_CITIES.length} Preset Cities
                </h3>
                <p className="text-xs text-slate-500">
                  Select a city to load its current modeled air-quality reading. Unselected cards show non-live preset baselines.
                </p>
              </div>
              <button
                type="button"
                onClick={handleCloseModal}
                aria-label="Close city directory"
                className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-4 border-b border-slate-100 bg-[#faf9f6]">
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  ref={modalSearchRef}
                  type="text"
                  value={modalQuery}
                  onChange={(e) => setModalQuery(e.target.value)}
                  aria-label="Search all preset cities"
                  placeholder="Search by city or country..."
                  className="w-full pl-9 pr-4 py-2 rounded-xl bg-white border border-slate-200 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-teal-600"
                />
              </div>
            </div>

            <div className="p-4 overflow-y-auto grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5">
              {modalFilteredCities.length === 0 ? (
                <p className="col-span-full text-xs text-slate-500 py-6 text-center">
                  No preset cities match &ldquo;{modalQuery}&rdquo;.
                </p>
              ) : (
                modalFilteredCities.map(renderCityCard)
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
