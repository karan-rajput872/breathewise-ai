'use client';

import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  Search,
  RefreshCw,
  X,
  Star,
  Clock,
  AlertCircle,
} from 'lucide-react';
import {
  GlobalLocationResult,
  loadRecentSearches,
  saveRecentSearch,
  clearRecentSearches,
  loadFavoriteCities,
  toggleFavoriteCity,
} from '../../lib/services/globalSearch';

interface GlobalCitySearchProps {
  onSelectCity: (loc: {
    name: string;
    latitude: number;
    longitude: number;
    country: string;
    admin1?: string;
  }) => void;
  onAfterSelect?: () => void;
  className?: string;
  placeholder?: string;
}

export function GlobalCitySearch({
  onSelectCity,
  onAfterSelect,
  className = '',
  placeholder = 'Search any city, state, country, or coords...',
}: GlobalCitySearchProps) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<GlobalLocationResult[]>([]);
  const [recentSearches, setRecentSearches] = useState<GlobalLocationResult[]>([]);
  const [favorites, setFavorites] = useState<GlobalLocationResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState<number>(-1);

  const containerRef = useRef<HTMLDivElement>(null);
  const abortRef = useRef<AbortController | null>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    queueMicrotask(() => {
      setRecentSearches(loadRecentSearches());
      setFavorites(loadFavoriteCities());
    });
  }, []);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      if (debounceRef.current) clearTimeout(debounceRef.current);
      abortRef.current?.abort();
    };
  }, []);

  const executeSearch = useCallback(async (q: string) => {
    const trimmed = q.trim();
    if (trimmed.length < 2) {
      setResults([]);
      setSearchError(null);
      setIsSearching(false);
      return;
    }

    abortRef.current?.abort();
    const ctrl = new AbortController();
    abortRef.current = ctrl;
    setIsSearching(true);
    setSearchError(null);

    try {
      const res = await fetch(`/api/locations/search?q=${encodeURIComponent(trimmed)}`, {
        signal: ctrl.signal,
      });
      const json = await res.json();
      if (!res.ok) {
        setSearchError(json.error || 'Unable to search locations right now.');
        setResults([]);
      } else {
        setResults(Array.isArray(json.results) ? json.results : []);
        setActiveIndex(-1);
      }
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') return;
      setSearchError('Location search service unavailable. Please retry.');
      setResults([]);
    } finally {
      setIsSearching(false);
    }
  }, []);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setQuery(val);
    setIsOpen(true);

    if (debounceRef.current) clearTimeout(debounceRef.current);
    if (val.trim().length < 2) {
      abortRef.current?.abort();
      setResults([]);
      setSearchError(null);
      setIsSearching(false);
      return;
    }

    debounceRef.current = setTimeout(() => {
      void executeSearch(val);
    }, 250);
  };

  const handleSelect = (loc: GlobalLocationResult) => {
    onSelectCity({
      name: loc.name,
      latitude: loc.latitude,
      longitude: loc.longitude,
      country: loc.country,
      admin1: loc.admin1,
    });
    setRecentSearches(saveRecentSearch(loc));
    setQuery('');
    setResults([]);
    setIsOpen(false);
    setActiveIndex(-1);
    onAfterSelect?.();
  };

  const handleToggleFavorite = (e: React.MouseEvent, loc: GlobalLocationResult) => {
    e.stopPropagation();
    setFavorites(toggleFavoriteCity(loc));
  };

  const trimmedQuery = query.trim();
  const showingRecents = trimmedQuery.length < 2 && (recentSearches.length > 0 || favorites.length > 0);
  const activeList = trimmedQuery.length >= 2 ? results : [...favorites, ...recentSearches.filter((r) => !favorites.some((f) => f.id === r.id))];

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!isOpen && (e.key === 'ArrowDown' || e.key === 'Enter')) {
      setIsOpen(true);
    }
    if (e.key === 'Escape') {
      setIsOpen(false);
      setActiveIndex(-1);
      return;
    }
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (activeList.length > 0) {
        setActiveIndex((prev) => (prev + 1) % activeList.length);
      }
      return;
    }
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (activeList.length > 0) {
        setActiveIndex((prev) => (prev <= 0 ? activeList.length - 1 : prev - 1));
      }
      return;
    }
    if (e.key === 'Enter') {
      if (activeIndex >= 0 && activeList[activeIndex]) {
        e.preventDefault();
        handleSelect(activeList[activeIndex]);
      } else if (trimmedQuery.length >= 2) {
        e.preventDefault();
        if (debounceRef.current) clearTimeout(debounceRef.current);
        void executeSearch(trimmedQuery);
      }
    }
  };

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      <Search className="w-4 h-4 text-slate-400 dark:text-[#8493A8] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
      <input
        type="text"
        value={query}
        onChange={handleInputChange}
        onKeyDown={handleKeyDown}
        onFocus={() => setIsOpen(true)}
        placeholder={placeholder}
        aria-label="Search global monitoring locations"
        aria-expanded={isOpen}
        aria-autocomplete="list"
        role="combobox"
        aria-controls="global-city-search-listbox"
        className="w-full pl-9 pr-8 py-1.5 text-sm rounded-lg bg-white dark:bg-[#111E32] border border-slate-300 dark:border-[#26364C] text-slate-900 dark:text-[#F1F5F9] placeholder-slate-400 dark:placeholder-[#8493A8] focus:outline-none focus:border-teal-600 dark:focus:border-sky-400 focus:ring-1 focus:ring-teal-600 dark:focus:ring-sky-400 transition-colors"
      />

      {isSearching ? (
        <RefreshCw className="w-3.5 h-3.5 text-teal-600 dark:text-sky-400 animate-spin absolute right-2.5 top-1/2 -translate-y-1/2" />
      ) : query.length > 0 ? (
        <button
          type="button"
          onClick={() => {
            setQuery('');
            setResults([]);
            setSearchError(null);
            setActiveIndex(-1);
          }}
          aria-label="Clear city search"
          className="p-0.5 rounded text-slate-400 hover:text-slate-700 dark:hover:text-white absolute right-2 top-1/2 -translate-y-1/2"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      ) : null}

      {isOpen && (trimmedQuery.length >= 2 || showingRecents) && (
        <div
          id="global-city-search-listbox"
          role="listbox"
          aria-label="Global city search suggestions"
          className="absolute top-full mt-1.5 w-full min-w-[280px] sm:w-80 right-0 bg-white dark:bg-[#111E32] border border-slate-200 dark:border-[#26364C] rounded-xl shadow-2xl py-1.5 z-50 max-h-80 overflow-y-auto"
        >
          {searchError && (
            <div className="px-3.5 py-2.5 text-xs text-rose-700 dark:text-rose-300 flex items-center justify-between gap-2">
              <span className="flex items-center gap-1.5">
                <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                <span>{searchError}</span>
              </span>
              <button
                type="button"
                onClick={() => void executeSearch(trimmedQuery)}
                className="underline font-semibold shrink-0"
              >
                Retry
              </button>
            </div>
          )}

          {trimmedQuery.length >= 2 && !isSearching && !searchError && results.length === 0 && (
            <div className="px-3.5 py-3 text-xs text-slate-500 dark:text-[#A7B4C7]">
              No matching locations found for &ldquo;{trimmedQuery}&rdquo;. Try adding a state or country, or enter coordinates (e.g. 28.61, 77.21).
            </div>
          )}

          {showingRecents && (
            <div className="px-3.5 py-1.5 border-b border-slate-100 dark:border-[#1d2d44] flex items-center justify-between text-[11px] text-slate-500 dark:text-[#8493A8]">
              <span className="flex items-center gap-1 font-medium">
                <Clock className="w-3 h-3" />
                <span>Favorites &amp; Recent</span>
              </span>
              {recentSearches.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    clearRecentSearches();
                    setRecentSearches([]);
                  }}
                  className="hover:text-slate-900 dark:hover:text-white underline"
                >
                  Clear history
                </button>
              )}
            </div>
          )}

          {activeList.map((loc, idx) => {
            const isFav = favorites.some((f) => f.id === loc.id);
            const isHighlighted = idx === activeIndex;
            return (
              <div
                key={loc.id}
                role="option"
                aria-selected={isHighlighted}
                onClick={() => handleSelect(loc)}
                className={`w-full text-left px-3.5 py-2 text-xs cursor-pointer flex items-center justify-between gap-2 border-b border-slate-100 dark:border-[#1d2d44] last:border-0 transition-colors ${
                  isHighlighted
                    ? 'bg-teal-50 dark:bg-[#17243A]'
                    : 'hover:bg-slate-50 dark:hover:bg-[#17243A]'
                }`}
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <span aria-hidden="true">{loc.flag}</span>
                    <span className="font-semibold text-slate-900 dark:text-[#F1F5F9] truncate">
                      {loc.name}
                    </span>
                    {loc.admin1 && (
                      <span className="text-slate-500 dark:text-[#A7B4C7] truncate">
                        · {loc.admin1}
                      </span>
                    )}
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-[#8493A8] flex items-center gap-2 mt-0.5">
                    <span>{loc.country}</span>
                    <span>·</span>
                    <span>{loc.latitude.toFixed(2)}°, {loc.longitude.toFixed(2)}°</span>
                    <span>·</span>
                    <span className="text-teal-700 dark:text-sky-400">Select to view air quality</span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={(e) => handleToggleFavorite(e, loc)}
                  aria-label={isFav ? `Remove ${loc.name} from favorites` : `Save ${loc.name} to favorites`}
                  title={isFav ? 'Remove favorite' : 'Save favorite'}
                  className={`p-1 rounded hover:bg-slate-200/70 dark:hover:bg-[#26364C] shrink-0 ${
                    isFav ? 'text-amber-500' : 'text-slate-400 dark:text-[#8493A8]'
                  }`}
                >
                  <Star className={`w-3.5 h-3.5 ${isFav ? 'fill-amber-500' : ''}`} />
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
