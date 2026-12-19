'use client';

import React, { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Wind,
  MapPin,
  Menu,
  X,
  Search,
  RefreshCw,
  AlertCircle,
  ChevronDown,
  Shield,
  Compass,
  Calendar,
  Home,
  MessageSquare,
  Sliders,
  FileText,
  Leaf,
} from 'lucide-react';
import { useAirData, LocationSearchResult } from '../../lib/context/AirDataContext';
import { useProfile } from '../../lib/context/ProfileContext';
import { ThemeToggle } from './ThemeToggle';

export function Navbar() {
  const pathname = usePathname();
  const { aqiResult, isLoading, refreshData, searchLocation, selectLocation, isDemonstrationData } = useAirData();
  const { profile } = useProfile();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [moreMenuOpen, setMoreMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<LocationSearchResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);

  const moreMenuRef = useRef<HTMLDivElement>(null);
  const searchBoxRef = useRef<HTMLDivElement>(null);

  const primaryLinks = [
    { href: '/', label: 'Overview', icon: Wind },
    { href: '/explorer', label: 'Explore map', icon: Compass },
    { href: '/family', label: 'Family guidance', icon: Shield },
    { href: '/verification', label: 'About & data', icon: FileText },
  ];

  const toolLinks = [
    { href: '/planner', label: 'Day planner', icon: Calendar },
    { href: '/indoor', label: 'Indoor air', icon: Home },
    { href: '/simulator', label: 'Commute simulator', icon: Leaf },
    { href: '/advisor', label: 'Ask AI advisor', icon: MessageSquare },
    { href: '/settings', label: 'Settings', icon: Sliders },
  ];

  const allLinks = [...primaryLinks, ...toolLinks];

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (moreMenuRef.current && !moreMenuRef.current.contains(e.target as Node)) {
        setMoreMenuOpen(false);
      }
      if (searchBoxRef.current && !searchBoxRef.current.contains(e.target as Node)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSearchChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setSearchQuery(val);
    if (val.trim().length >= 2) {
      setIsSearching(true);
      const results = await searchLocation(val);
      setSearchResults(results);
      setIsSearching(false);
      setShowDropdown(true);
    } else {
      setSearchResults([]);
      setShowDropdown(false);
    }
  };

  const handleSelectResult = (result: LocationSearchResult) => {
    selectLocation({
      name: result.name,
      latitude: result.latitude,
      longitude: result.longitude,
      country: result.country || 'Global',
      admin1: result.admin1,
    });
    setSearchQuery('');
    setShowDropdown(false);
    setMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-50 bg-[#faf9f6]/95 dark:bg-[#080F1D]/95 backdrop-blur-md border-b border-slate-200 dark:border-[#26364C] text-slate-900 dark:text-[#F1F5F9] transition-colors duration-200">
      {/* Demonstration Data Notice */}
      {isDemonstrationData && (
        <div className="bg-amber-50 border-b border-amber-200 px-4 py-2 text-xs text-amber-900 flex items-center justify-center gap-2">
          <AlertCircle className="w-4 h-4 text-amber-700 shrink-0" />
          <span>
            <strong>Illustrative sample data:</strong> Live air-quality feeds are temporarily unreachable. Showing sample reference values rather than live local readings.
          </span>
        </div>
      )}

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-4">
          {/* Brand Logo */}
          <Link href="/" className="flex items-center gap-2.5 shrink-0 group">
            <div className="w-9 h-9 rounded-xl bg-teal-700 text-white flex items-center justify-center shadow-sm group-hover:bg-teal-800 transition-colors">
              <Wind className="w-5 h-5" />
            </div>
            <div className="flex flex-col">
              <span className="text-base font-bold tracking-tight text-slate-900 leading-tight">
                BreatheWise AI
              </span>
              <span className="text-[11px] text-slate-500 leading-tight hidden sm:block">
                Air quality for your family
              </span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav aria-label="Primary Navigation" className="hidden lg:flex items-center gap-1 text-sm">
            {primaryLinks.map((item) => {
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={isActive ? 'page' : undefined}
                  className={`px-3 py-1.5 rounded-lg font-medium transition-colors ${isActive
                      ? 'bg-teal-50 text-teal-800 font-semibold'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                    }`}
                >
                  {item.label}
                </Link>
              );
            })}

            {/* More Tools Dropdown */}
            <div ref={moreMenuRef} className="relative">
              <button
                type="button"
                onClick={() => setMoreMenuOpen((prev) => !prev)}
                aria-expanded={moreMenuOpen}
                className="flex items-center gap-1 px-3 py-1.5 rounded-lg font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors"
              >
                <span>Tools</span>
                <ChevronDown
                  className={`w-4 h-4 transition-transform duration-150 ${moreMenuOpen ? 'rotate-180' : ''}`}
                />
              </button>
              {moreMenuOpen && (
                <div className="absolute left-0 mt-2 w-52 rounded-xl bg-white border border-slate-200 shadow-lg py-1.5 z-50">
                  {toolLinks.map((item) => {
                    const Icon = item.icon;
                    const isActive = pathname === item.href;
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={() => setMoreMenuOpen(false)}
                        className={`flex items-center gap-2.5 px-3.5 py-2 text-sm transition-colors ${isActive
                            ? 'bg-teal-50 text-teal-800 font-semibold'
                            : 'text-slate-700 hover:bg-slate-50 hover:text-slate-900'
                          }`}
                      >
                        <Icon className="w-4 h-4 text-teal-700" />
                        <span>{item.label}</span>
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>
          </nav>

          {/* Desktop Location Search & Current City */}
          <div className="hidden lg:flex items-center gap-2.5">
            <div ref={searchBoxRef} className="relative w-48 xl:w-56">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                placeholder="Search global city..."
                aria-label="Search global monitoring locations"
                value={searchQuery}
                onChange={handleSearchChange}
                onFocus={() => searchQuery.length >= 2 && setShowDropdown(true)}
                className="w-full pl-9 pr-8 py-1.5 text-sm rounded-lg bg-white border border-slate-300 text-slate-900 placeholder-slate-400 focus:outline-none focus:border-teal-600 focus:ring-1 focus:ring-teal-600 transition-colors"
              />
              {isSearching && (
                <RefreshCw className="w-3.5 h-3.5 text-teal-600 animate-spin absolute right-3 top-1/2 -translate-y-1/2" />
              )}

              {showDropdown && searchResults.length > 0 && (
                <div
                  role="listbox"
                  aria-label="Search suggestions"
                  className="absolute top-full mt-1.5 w-64 right-0 bg-white border border-slate-200 rounded-xl shadow-xl py-1.5 z-50"
                >
                  {searchResults.map((r, idx) => (
                    <button
                      key={`${r.id || idx}`}
                      type="button"
                      role="option"
                      aria-selected={false}
                      onClick={() => handleSelectResult(r)}
                      className="w-full text-left px-3.5 py-2 text-sm text-slate-800 hover:bg-teal-50 flex items-center justify-between border-b border-slate-100 last:border-0 transition-colors"
                    >
                      <span className="font-medium text-slate-900">{r.name}</span>
                      <span className="text-xs text-slate-500">{r.country}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-sm text-slate-700">
              <MapPin className="w-3.5 h-3.5 text-teal-700 shrink-0" />
              <span className="font-medium max-w-[110px] truncate">
                {profile.location.displayName.split(',')[0]}
              </span>
              <button
                type="button"
                onClick={() => refreshData()}
                disabled={isLoading}
                aria-label="Refresh air quality reading"
                title="Refresh air quality reading"
                className="p-1 rounded-md hover:bg-slate-100 text-slate-500 hover:text-slate-900 transition-colors"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin text-teal-700' : ''}`} />
              </button>
            </div>

            <ThemeToggle />
          </div>

          {/* Mobile Controls */}
          <div className="flex lg:hidden items-center gap-1.5 shrink-0">
            <ThemeToggle />
            {aqiResult?.aqi !== null && aqiResult?.aqi !== undefined && (
              <span className="hidden sm:inline-flex whitespace-nowrap px-2.5 py-1 rounded-full text-xs font-semibold bg-slate-100 text-slate-800 border border-slate-200">
                AQI {aqiResult.aqi}
              </span>
            )}
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-expanded={mobileMenuOpen}
              aria-label="Toggle Navigation Drawer"
              className="p-2 rounded-lg text-slate-700 hover:text-slate-900 hover:bg-slate-100 border border-slate-200 transition-colors"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-slate-200 bg-white px-4 pt-4 pb-6 space-y-4 shadow-lg">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search global city..."
              aria-label="Search global monitoring locations"
              value={searchQuery}
              onChange={handleSearchChange}
              className="w-full pl-9 pr-3 py-2 text-sm rounded-lg bg-slate-50 border border-slate-300 text-slate-900"
            />
            {showDropdown && searchResults.length > 0 && (
              <div className="mt-1.5 bg-white border border-slate-200 rounded-lg shadow-md divide-y divide-slate-100">
                {searchResults.map((r, idx) => (
                  <button
                    key={`${r.id || idx}`}
                    type="button"
                    onClick={() => handleSelectResult(r)}
                    className="w-full text-left px-3 py-2 text-sm text-slate-800 hover:bg-teal-50 flex items-center justify-between"
                  >
                    <span className="font-medium">{r.name}</span>
                    <span className="text-xs text-slate-500">{r.country}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="grid grid-cols-2 gap-2">
            {allLinks.map((link) => {
              const Icon = link.icon;
              const isActive = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-current={isActive ? 'page' : undefined}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${isActive
                      ? 'bg-teal-50 text-teal-800 font-semibold border border-teal-200'
                      : 'bg-slate-50 text-slate-700 hover:bg-slate-100'
                    }`}
                >
                  <Icon className="w-4 h-4 text-teal-700 shrink-0" />
                  <span className="truncate">{link.label}</span>
                </Link>
              );
            })}
          </div>
        </div>
      )}
    </header>
  );
}
