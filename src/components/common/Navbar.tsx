'use client';

import React, { useState, useRef, useEffect } from 'react';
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
  AlertCircle,
  ChevronDown
} from 'lucide-react';
import { useAirData, LocationSearchResult } from '../../lib/context/AirDataContext';
import { useProfile } from '../../lib/context/ProfileContext';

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
    { href: '/', label: 'Air Quality', icon: Globe2 },
    { href: '/explorer', label: 'Air Monitors', icon: Compass },
    { href: '/planner', label: 'Planner', icon: CalendarCheck2 },
    { href: '/indoor', label: 'Indoor', icon: Home },
    { href: '/family', label: 'Family', icon: Users2 },
  ];

  const secondaryLinks = [
    { href: '/simulator', label: 'Simulation Lab', icon: Leaf },
    { href: '/advisor', label: 'AI Advisor', icon: Bot },
    { href: '/settings', label: 'Settings', icon: Settings },
  ];

  const allModules = [...primaryLinks, ...secondaryLinks];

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
  };

  return (
    <header className="sticky top-0 z-50 bg-[#050a1b]/80 backdrop-blur-xl border-b border-white/[0.06] text-slate-100 transition-colors duration-300">
      {/* Top Banner if Demonstration Mode is Active */}
      {isDemonstrationData && (
        <div className="bg-amber-500/15 border-b border-amber-500/30 px-4 py-1.5 text-xs text-amber-200 flex items-center justify-center gap-2">
          <AlertCircle className="w-3.5 h-3.5 text-amber-400 shrink-0" />
          <span><strong>DEMONSTRATION DATA ACTIVE:</strong> Live atmospheric feeds unreachable. Synthetic illustrative demonstration model active for review.</span>
        </div>
      )}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-18 py-3 gap-4">
          {/* ─── LEFT: MINIMAL PRIMARY NAVIGATION LINKS (DESKTOP) ─── */}
          <nav aria-label="Primary Navigation" className="hidden xl:flex items-center space-x-1 text-[13px]">
            {primaryLinks.map((item) => {
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={isActive ? 'page' : undefined}
                  className={`px-3 py-1.5 rounded-full font-medium transition-all duration-300 ${isActive
                      ? 'text-white bg-white/10 shadow-sm'
                      : 'text-slate-400 hover:text-white hover:bg-white/[0.05]'
                    }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* ─── CENTER / LEFT BRAND LOGO: BREATHEWISE AI ─── */}
          <div className="flex items-center">
            <Link href="/" className="flex items-center gap-2.5 group">
              <div className="relative w-8 h-8 rounded-full bg-gradient-to-tr from-sky-400 via-blue-500 to-indigo-500 p-[1.5px] shadow-[0_0_16px_rgba(56,189,248,0.35)] group-hover:scale-105 transition-transform duration-300 flex items-center justify-center">
                <div className="w-full h-full rounded-full bg-[#050a1b] flex items-center justify-center">
                  <div className="w-3 h-3 rounded-full bg-gradient-to-tr from-sky-300 to-white shadow-[0_0_8px_#38bdf8]" />
                </div>
              </div>
              <div className="flex flex-col">
                <span className="text-lg font-bold tracking-tight text-white leading-none">
                  BreatheWise <span className="text-sky-400 font-semibold">AI</span>
                </span>
                <span className="text-[9px] text-slate-400 tracking-widest uppercase mt-0.5 hidden sm:block">
                  Environmental Intelligence
                </span>
              </div>
            </Link>
          </div>

          {/* ─── RIGHT SECTION: SEARCH, TOOLS, & CTA ─── */}
          <div className="hidden lg:flex items-center gap-2.5">
            {/* Compact Search Bar */}
            <div ref={searchBoxRef} className="relative w-44 xl:w-48">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search global city..."
                aria-label="Search global monitoring locations"
                value={searchQuery}
                onChange={handleSearchChange}
                onFocus={() => searchQuery.length >= 2 && setShowDropdown(true)}
                className="w-full pl-8 pr-3 py-1.5 text-xs rounded-full bg-white/[0.05] border border-white/10 text-slate-100 placeholder-slate-400 focus:outline-none focus:border-sky-400/70 focus:bg-white/[0.08] transition-all duration-300"
              />
              {isSearching && (
                <RefreshCw className="w-3 h-3 text-sky-400 animate-spin absolute right-3 top-1/2 -translate-y-1/2" />
              )}

              {/* Dropdown Results */}
              {showDropdown && searchResults.length > 0 && (
                <div role="listbox" aria-label="Search suggestions" className="absolute top-full mt-2 w-64 right-0 bg-[#0b132b]/95 border border-white/15 rounded-2xl shadow-2xl py-1.5 z-50 backdrop-blur-xl">
                  {searchResults.map((r, idx) => (
                    <button
                      key={`${r.id || idx}`}
                      role="option"
                      aria-selected={false}
                      onClick={() => handleSelectResult(r)}
                      className="w-full text-left px-3.5 py-2 text-xs text-slate-200 hover:bg-sky-500/20 flex items-center justify-between border-b border-white/5 last:border-0 transition-colors"
                    >
                      <span className="font-semibold text-white">{r.name}</span>
                      <span className="text-[10px] text-sky-300 font-mono">{r.country}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Active Node Location Pill */}
            <div className="hidden xl:flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/[0.04] border border-white/10 text-xs">
              <MapPin className="w-3.5 h-3.5 text-sky-400" />
              <span className="font-medium text-slate-200 max-w-[96px] truncate">{profile.location.displayName.split(',')[0]}</span>
              <button
                onClick={() => refreshData()}
                disabled={isLoading}
                aria-label="Refresh atmospheric telemetry"
                title="Refresh atmospheric telemetry"
                className="p-0.5 rounded-full hover:bg-white/10 text-slate-400 hover:text-white transition-colors"
              >
                <RefreshCw className={`w-3 h-3 ${isLoading ? 'animate-spin text-sky-400' : ''}`} />
              </button>
            </div>

            {/* Secondary Routes (Advisor, Simulator, Settings) */}
            <div ref={moreMenuRef} className="relative hidden xl:block">
              <button
                onClick={() => setMoreMenuOpen((prev) => !prev)}
                aria-expanded={moreMenuOpen}
                className="flex items-center gap-1 px-3 py-1.5 rounded-full text-[13px] font-medium text-slate-300 hover:text-white hover:bg-white/[0.05] transition-colors"
              >
                <span>Tools</span>
                <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${moreMenuOpen ? 'rotate-180' : ''}`} />
              </button>
              {moreMenuOpen && (
                <div className="absolute right-0 mt-2 w-48 rounded-2xl bg-[#0b132b]/95 border border-white/15 shadow-2xl py-1.5 z-50 backdrop-blur-xl">
                  {secondaryLinks.map((item) => {
                    const Icon = item.icon;
                    const isActive = pathname === item.href;
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={() => setMoreMenuOpen(false)}
                        className={`flex items-center gap-2.5 px-3.5 py-2 text-xs transition-colors ${isActive ? 'text-sky-300 bg-sky-500/10 font-semibold' : 'text-slate-300 hover:text-white hover:bg-white/5'
                          }`}
                      >
                        <Icon className="w-3.5 h-3.5 text-sky-400" />
                        <span>{item.label}</span>
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Elegant White Pill CTA */}
            <Link
              href="/advisor"
              className="px-4 py-2 rounded-full bg-white hover:bg-slate-100 text-slate-950 font-semibold text-xs shadow-lg shadow-white/10 transition-all duration-300 hover:scale-[1.02] active:scale-[0.98] flex items-center gap-1.5"
            >
              <Bot className="w-3.5 h-3.5 text-blue-600" />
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
              className="p-2 rounded-xl text-slate-300 hover:text-white hover:bg-white/10 transition-colors border border-white/10"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Tablet Sub-Nav Bar (1024px - 1279px) */}
        <div className="hidden lg:flex xl:hidden items-center justify-between py-2 border-t border-white/[0.06] text-xs">
          <div className="flex items-center space-x-1">
            {allModules.map((link) => {
              const Icon = link.icon;
              const isActive = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-current={isActive ? 'page' : undefined}
                  className={`flex items-center gap-1.5 px-3 py-1 rounded-full font-medium transition-all ${isActive
                      ? 'bg-white/10 text-white font-semibold'
                      : 'text-slate-400 hover:text-white hover:bg-white/5'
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
        <div className="lg:hidden border-t border-white/10 bg-[#050a1b]/95 backdrop-blur-xl px-4 pt-4 pb-6 space-y-4 shadow-2xl">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search global city..."
              aria-label="Search global monitoring locations"
              value={searchQuery}
              onChange={handleSearchChange}
              className="w-full pl-8 pr-3 py-2 text-xs rounded-xl bg-white/[0.06] border border-white/10 text-slate-100"
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            {allModules.map((link) => {
              const Icon = link.icon;
              const isActive = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-current={isActive ? 'page' : undefined}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`flex items-center gap-2 px-3 py-2.5 rounded-xl text-xs font-medium transition-colors ${isActive
                      ? 'bg-sky-500/20 text-sky-300 font-bold border border-sky-500/40'
                      : 'bg-white/[0.04] text-slate-300 hover:bg-white/10'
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
              Consult Grounded AI Advisor
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
