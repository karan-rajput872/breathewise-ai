'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Wind,
  Compass,
  CalendarCheck2,
  Home,
  Users2,
  Leaf,
  Bot,
  Settings,
  MapPin,
  Menu,
  X,
  Search,
  RefreshCw,
  AlertCircle
} from 'lucide-react';
import { useAirData, LocationSearchResult } from '../../lib/context/AirDataContext';
import { useProfile } from '../../lib/context/ProfileContext';

export function Navbar() {
  const pathname = usePathname();
  const { aqiResult, isLoading, refreshData, searchLocation, selectLocation, isDemonstrationData } = useAirData();
  const { profile } = useProfile();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<LocationSearchResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);

  const allLinks = [
    { href: '/', label: 'Air Quality', icon: Wind },
    { href: '/explorer', label: 'Air Monitors', icon: Compass },
    { href: '/planner', label: 'Discover', icon: CalendarCheck2 },
    { href: '/indoor', label: 'Indoor Optimizer', icon: Home },
    { href: '/family', label: 'Family Shield', icon: Users2 },
    { href: '/simulator', label: 'Green Impact', icon: Leaf },
    { href: '/advisor', label: 'AI Advisor', icon: Bot },
    { href: '/settings', label: 'Settings', icon: Settings },
  ];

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
  };

  return (
    <header className="sticky top-0 z-50 bg-[#070c1d]/95 backdrop-blur-xl border-b border-white/10 text-slate-100">
      {/* Top Banner if Demonstration Mode is Active */}
      {isDemonstrationData && (
        <div className="bg-amber-500/15 border-b border-amber-500/30 px-4 py-1.5 text-xs text-amber-200 flex items-center justify-center gap-2">
          <AlertCircle className="w-3.5 h-3.5 text-amber-400" />
          <span><strong>DEMONSTRATION DATA ACTIVE:</strong> Live atmospheric feeds unreachable. Calibrated model active for review.</span>
        </div>
      )}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          {/* ─── LEFT NAV LINKS (MATCHING REFERENCE PHOTO: Air Quality, Air Monitors, Discover) ─── */}
          <nav className="hidden lg:flex items-center space-x-7 text-xs font-semibold text-slate-300">
            <Link
              href="/"
              className={`hover:text-white transition-colors ${pathname === '/' ? 'text-white font-bold' : ''
                }`}
            >
              Air Quality
            </Link>
            <Link
              href="/explorer"
              className={`hover:text-white transition-colors ${pathname === '/explorer' ? 'text-white font-bold' : ''
                }`}
            >
              Air Monitors
            </Link>
            <Link
              href="/planner"
              className={`hover:text-white transition-colors ${pathname === '/planner' ? 'text-white font-bold' : ''
                }`}
            >
              Discover
            </Link>
          </nav>

          {/* ─── CENTER BRAND LOGO (MATCHING REFERENCE PHOTO ICON ORB + AirIndx / BreatheWise) ─── */}
          <div className="flex items-center justify-center">
            <Link href="/" className="flex items-center gap-2.5 group">
              {/* Glowing Space Orb Logo Icon */}
              <div className="relative w-8 h-8 rounded-full bg-gradient-to-tr from-sky-400 via-blue-500 to-indigo-600 p-[1.5px] shadow-[0_0_20px_rgba(56,189,248,0.5)] group-hover:scale-105 transition-transform flex items-center justify-center">
                <div className="w-full h-full rounded-full bg-[#080d1e] flex items-center justify-center">
                  <div className="w-3.5 h-3.5 rounded-full bg-sky-400 animate-pulse shadow-[0_0_12px_#38bdf8]" />
                </div>
              </div>

              <div className="flex items-baseline">
                <span className="text-xl font-black tracking-tight text-white">
                  AirIndx<span className="text-sky-400 font-bold">.AI</span>
                </span>
                <span className="ml-1 text-[10px] text-slate-400 hidden sm:inline font-mono">BreatheWise</span>
              </div>
            </Link>
          </div>

          {/* ─── RIGHT NAV & "GET STARTED" PILL BUTTON (MATCHING REFERENCE PHOTO) ─── */}
          <div className="hidden lg:flex items-center space-x-7 text-xs font-semibold">
            <Link
              href="/family"
              className={`text-slate-300 hover:text-white transition-colors ${pathname === '/family' ? 'text-white font-bold' : ''
                }`}
            >
              About
            </Link>
            <Link
              href="/simulator"
              className={`text-slate-300 hover:text-white transition-colors ${pathname === '/simulator' ? 'text-white font-bold' : ''
                }`}
            >
              Technology
            </Link>

            {/* Quick City Search Bar in Header */}
            <div className="relative w-44">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search city..."
                value={searchQuery}
                onChange={handleSearchChange}
                onFocus={() => searchQuery.length >= 2 && setShowDropdown(true)}
                className="w-full pl-8 pr-2 py-1.5 text-xs rounded-full bg-slate-900/80 border border-slate-700/80 text-slate-100 placeholder-slate-400 focus:outline-none focus:border-sky-400 transition-colors"
              />
              {isSearching && (
                <RefreshCw className="w-3 h-3 text-sky-400 animate-spin absolute right-2.5 top-1/2 -translate-y-1/2" />
              )}

              {/* Dropdown Results */}
              {showDropdown && searchResults.length > 0 && (
                <div className="absolute top-full mt-2 w-56 right-0 bg-[#0c1329] border border-slate-700 rounded-xl shadow-2xl py-1 z-50 backdrop-blur-xl">
                  {searchResults.map((r, idx) => (
                    <button
                      key={`${r.id || idx}`}
                      onClick={() => handleSelectResult(r)}
                      className="w-full text-left px-3 py-2 text-xs text-slate-200 hover:bg-sky-500/15 flex items-center justify-between border-b border-slate-800 last:border-0"
                    >
                      <span className="font-medium text-slate-100">{r.name}</span>
                      <span className="text-[10px] text-slate-400">{r.country}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* White Rounded Pill Button: "Get Started" (Exact Match to Reference Image) */}
            <Link
              href="/advisor"
              className="px-6 py-2 rounded-full bg-white hover:bg-slate-100 text-slate-950 font-bold text-xs shadow-lg shadow-white/10 transition-all hover:scale-105 active:scale-95"
            >
              Get Started
            </Link>
          </div>

          {/* Mobile Menu Button */}
          <div className="flex lg:hidden items-center gap-3">
            {aqiResult?.aqi !== undefined && (
              <span
                className="px-2.5 py-1 rounded-full text-xs font-black text-slate-950 shadow-md"
                style={{ backgroundColor: aqiResult.colorCode }}
              >
                AQI {aqiResult.aqi}
              </span>
            )}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800 transition-colors"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* Secondary Sub-Navigation Pill Bar for Feature Discovery */}
        <div className="hidden lg:flex items-center justify-between py-2 border-t border-slate-800/60 text-xs">
          <div className="flex items-center space-x-1">
            {allLinks.map((link) => {
              const Icon = link.icon;
              const isActive = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`flex items-center gap-1.5 px-3 py-1 rounded-full font-medium transition-all ${isActive
                    ? 'bg-sky-500/20 text-sky-300 font-bold border border-sky-500/40'
                    : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
                    }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{link.label}</span>
                </Link>
              );
            })}
          </div>

          {/* Current City & Live Score */}
          <div className="flex items-center gap-2 text-xs text-slate-300">
            <MapPin className="w-3.5 h-3.5 text-sky-400" />
            <span className="font-semibold text-white">{profile.location.displayName.split(',')[0]}</span>
            <button
              onClick={() => refreshData()}
              disabled={isLoading}
              title="Refresh sensors"
              className="p-1 rounded hover:bg-slate-800 text-slate-400 hover:text-white"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin text-sky-400' : ''}`} />
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-slate-800 bg-[#070c1d] px-4 pt-3 pb-6 space-y-3">
          <div className="py-1">
            <input
              type="text"
              placeholder="Search global city..."
              value={searchQuery}
              onChange={handleSearchChange}
              className="w-full px-3 py-2 text-xs rounded-lg bg-slate-900 border border-slate-700 text-slate-100"
            />
          </div>
          <div className="grid grid-cols-2 gap-2">
            {allLinks.map((link) => {
              const Icon = link.icon;
              const isActive = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`flex items-center gap-2 px-3 py-2.5 rounded-xl text-xs font-medium ${isActive ? 'bg-sky-500/20 text-sky-300 font-bold border border-sky-500/40' : 'bg-slate-900/60 text-slate-300'
                    }`}
                >
                  <Icon className="w-4 h-4 text-sky-400" />
                  <span>{link.label}</span>
                </Link>
              );
            })}
          </div>
          <div className="pt-2">
            <Link
              href="/advisor"
              onClick={() => setMobileMenuOpen(false)}
              className="block w-full py-2.5 rounded-full bg-white text-slate-950 font-bold text-center text-xs shadow-lg"
            >
              Get Started
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
