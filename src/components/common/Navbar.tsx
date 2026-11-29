'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Globe2,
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

  const navigationModules = [
    { href: '/', label: 'Overview', icon: Globe2 },
    { href: '/explorer', label: 'Planet Explorer', icon: Compass },
    { href: '/planner', label: 'Exposure Planner', icon: CalendarCheck2 },
    { href: '/indoor', label: 'Indoor Atmosphere', icon: Home },
    { href: '/family', label: 'Family Shield', icon: Users2 },
    { href: '/simulator', label: 'Simulation Lab', icon: Leaf },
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
    <header className="sticky top-0 z-50 bg-[#060b18]/95 backdrop-blur-xl border-b border-cyan-500/20 text-slate-100">
      {/* Top Banner if Demonstration Mode is Active */}
      {isDemonstrationData && (
        <div className="bg-amber-500/15 border-b border-amber-500/30 px-4 py-1.5 text-xs text-amber-200 flex items-center justify-center gap-2">
          <AlertCircle className="w-3.5 h-3.5 text-amber-400 shrink-0" />
          <span><strong>DEMONSTRATION DATA ACTIVE:</strong> Live atmospheric feeds unreachable. Synthetic illustrative demonstration model active for review.</span>
        </div>
      )}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          {/* ─── BRAND LOGO: BREATHEWISE AI ─── */}
          <div className="flex items-center gap-4">
            <Link href="/" className="flex items-center gap-3 group">
              <div className="relative w-9 h-9 rounded-full bg-gradient-to-tr from-cyan-400 via-blue-500 to-indigo-600 p-[1.5px] shadow-[0_0_20px_rgba(6,182,212,0.5)] group-hover:scale-105 transition-transform flex items-center justify-center">
                <div className="w-full h-full rounded-full bg-[#060b18] flex items-center justify-center">
                  <div className="w-4 h-4 rounded-full bg-cyan-400 animate-pulse shadow-[0_0_12px_#22d3ee]" />
                </div>
              </div>

              <div className="flex flex-col">
                <div className="flex items-baseline">
                  <span className="text-xl font-black tracking-tight text-white">
                    BreatheWise<span className="text-cyan-400 font-extrabold">.AI</span>
                  </span>
                </div>
                <span className="text-[10px] text-cyan-300 font-mono tracking-wider uppercase -mt-0.5">
                  Planetary Environmental Intelligence
                </span>
              </div>
            </Link>
          </div>

          {/* ─── CENTER NAVIGATION BAR (DESKTOP) ─── */}
          <nav className="hidden xl:flex items-center space-x-1 p-1 rounded-full bg-slate-900/80 border border-slate-800 text-xs">
            {navigationModules.slice(0, 7).map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={isActive ? 'page' : undefined}
                  className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full font-medium transition-all ${isActive
                    ? 'bg-cyan-500 text-slate-950 font-bold shadow-md shadow-cyan-500/25'
                    : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
                    }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>

          {/* ─── RIGHT SECTION: SEARCH & LOCATION STATUS ─── */}
          <div className="hidden lg:flex items-center space-x-4">
            {/* Quick Location Search Bar */}
            <div className="relative w-48">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search global city..."
                aria-label="Search global monitoring locations"
                value={searchQuery}
                onChange={handleSearchChange}
                onFocus={() => searchQuery.length >= 2 && setShowDropdown(true)}
                className="w-full pl-8 pr-3 py-1.5 text-xs rounded-full bg-slate-900/90 border border-slate-700/80 text-slate-100 placeholder-slate-400 focus:outline-none focus:border-cyan-400 transition-colors shadow-inner"
              />
              {isSearching && (
                <RefreshCw className="w-3 h-3 text-cyan-400 animate-spin absolute right-3 top-1/2 -translate-y-1/2" />
              )}

              {/* Dropdown Results */}
              {showDropdown && searchResults.length > 0 && (
                <div role="listbox" aria-label="Search suggestions" className="absolute top-full mt-2 w-64 right-0 bg-[#09132e] border border-cyan-500/30 rounded-2xl shadow-2xl py-1.5 z-50 backdrop-blur-xl">
                  {searchResults.map((r, idx) => (
                    <button
                      key={`${r.id || idx}`}
                      role="option"
                      aria-selected={false}
                      onClick={() => handleSelectResult(r)}
                      className="w-full text-left px-3.5 py-2 text-xs text-slate-200 hover:bg-cyan-500/20 flex items-center justify-between border-b border-slate-800/80 last:border-0 transition-colors"
                    >
                      <span className="font-semibold text-white">{r.name}</span>
                      <span className="text-[10px] text-cyan-300 font-mono">{r.country}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Active Monitoring Node Pill */}
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-900/90 border border-slate-800 text-xs">
              <MapPin className="w-3.5 h-3.5 text-cyan-400" />
              <span className="font-semibold text-slate-200">{profile.location.displayName.split(',')[0]}</span>
              <button
                onClick={() => refreshData()}
                disabled={isLoading}
                aria-label="Refresh atmospheric telemetry"
                title="Refresh atmospheric telemetry"
                className="p-1 rounded-full hover:bg-slate-800 text-slate-400 hover:text-white transition-colors"
              >
                <RefreshCw className={`w-3 h-3 ${isLoading ? 'animate-spin text-cyan-400' : ''}`} />
              </button>
            </div>

            {/* AI Advisor Fast-Action Button */}
            <Link
              href="/advisor"
              className="px-4 py-2 rounded-full bg-gradient-to-r from-teal-400 to-cyan-500 hover:from-teal-300 hover:to-cyan-400 text-slate-950 font-bold text-xs shadow-lg shadow-cyan-500/20 transition-all hover:scale-105 active:scale-95 flex items-center gap-1.5"
            >
              <Bot className="w-3.5 h-3.5" />
              <span>AI Advisor</span>
            </Link>
          </div>

          {/* Mobile Menu Toggle Button */}
          <div className="flex lg:hidden items-center gap-3">
            {aqiResult?.aqi !== null && aqiResult?.aqi !== undefined && (
              <span
                className="px-2.5 py-1 rounded-full text-xs font-black text-slate-950 shadow-md"
                style={{ backgroundColor: aqiResult.colorCode }}
              >
                AQI {aqiResult.aqi}
              </span>
            )}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label="Toggle Navigation Drawer"
              className="p-2 rounded-xl text-slate-300 hover:text-white hover:bg-slate-800/80 transition-colors border border-slate-800"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* Desktop Secondary Sub-Nav Bar for Smaller Screens (< 1280px) */}
        <div className="hidden lg:flex xl:hidden items-center justify-between py-2 border-t border-slate-800/80 text-xs">
          <div className="flex items-center space-x-1">
            {navigationModules.map((link) => {
              const Icon = link.icon;
              const isActive = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-current={isActive ? 'page' : undefined}
                  className={`flex items-center gap-1.5 px-3 py-1 rounded-full font-medium transition-all ${isActive
                    ? 'bg-cyan-500/20 text-cyan-300 font-bold border border-cyan-500/40'
                    : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
                    }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{link.label}</span>
                </Link>
              );
            })}
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-slate-800/80 bg-[#060b18] px-4 pt-4 pb-6 space-y-4 shadow-2xl">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search global city..."
              aria-label="Search global monitoring locations"
              value={searchQuery}
              onChange={handleSearchChange}
              className="w-full pl-8 pr-3 py-2 text-xs rounded-xl bg-slate-900 border border-slate-700 text-slate-100"
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            {navigationModules.map((link) => {
              const Icon = link.icon;
              const isActive = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-current={isActive ? 'page' : undefined}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`flex items-center gap-2 px-3 py-2.5 rounded-xl text-xs font-medium transition-colors ${isActive
                    ? 'bg-cyan-500/20 text-cyan-300 font-bold border border-cyan-500/40'
                    : 'bg-slate-900/60 text-slate-300 hover:bg-slate-800'
                    }`}
                >
                  <Icon className="w-4 h-4 text-cyan-400" />
                  <span>{link.label}</span>
                </Link>
              );
            })}
          </div>

          <div className="pt-2">
            <Link
              href="/advisor"
              onClick={() => setMobileMenuOpen(false)}
              className="block w-full py-2.5 rounded-full bg-gradient-to-r from-teal-400 to-cyan-500 text-slate-950 font-bold text-center text-xs shadow-lg shadow-cyan-500/25"
            >
              Consult Grounded AI Advisor
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
