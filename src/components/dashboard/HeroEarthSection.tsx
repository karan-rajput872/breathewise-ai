'use client';

import React, { useState, useEffect } from 'react';
import dynamic from 'next/dynamic';
import { useAirData } from '../../lib/context/AirDataContext';
import { useProfile } from '../../lib/context/ProfileContext';
import {
  Wind,
  ChevronRight
} from 'lucide-react';
import Link from 'next/link';

// Dynamic client-side import for 3D Photorealistic Earth to prevent SSR hydration issues
const InteractiveEarth = dynamic(() => import('../earth/InteractiveEarth'), {
  ssr: false,
  loading: () => (
    <div className="w-full h-[440px] sm:h-[520px] lg:h-[620px] rounded-[32px] bg-[#040816] border border-slate-800 flex items-center justify-center text-slate-500 text-xs animate-pulse">
      <Wind className="w-6 h-6 animate-spin mr-3 text-sky-400" />
      Rendering Photorealistic Planetary Atmosphere & 3D Earth...
    </div>
  ),
});

export function HeroEarthSection() {
  const { aqiResult, weather } = useAirData();
  const { profile } = useProfile();

  // Dynamic Current Time string in DD/MM/YYYY HH:mm format matching reference photo
  const [formattedDateTime, setFormattedDateTime] = useState('26/11/2026 15:30');

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      const day = String(now.getDate()).padStart(2, '0');
      const month = String(now.getMonth() + 1).padStart(2, '0');
      const year = now.getFullYear();
      const hours = String(now.getHours()).padStart(2, '0');
      const mins = String(now.getMinutes()).padStart(2, '0');
      setFormattedDateTime(`${day}/${month}/${year} ${hours}:${mins}`);
    };
    updateTime();
    const interval = setInterval(updateTime, 60000);
    return () => clearInterval(interval);
  }, []);

  // Country Flag & ISO Code derivation
  const getCountryFlagAndCode = (country: string = '') => {
    const c = country.toLowerCase();
    if (c.includes('indonesia')) return { flag: '🇮🇩', code: 'IDN' };
    if (c.includes('united kingdom') || c.includes('britain')) return { flag: '🇬🇧', code: 'GBR' };
    if (c.includes('united states') || c.includes('usa')) return { flag: '🇺🇸', code: 'USA' };
    if (c.includes('japan')) return { flag: '🇯🇵', code: 'JPN' };
    if (c.includes('china')) return { flag: '🇨🇳', code: 'CHN' };
    if (c.includes('egypt')) return { flag: '🇪🇬', code: 'EGY' };
    if (c.includes('france')) return { flag: '🇫🇷', code: 'FRA' };
    if (c.includes('brazil')) return { flag: '🇧🇷', code: 'BRA' };
    if (c.includes('australia')) return { flag: '🇦🇺', code: 'AUS' };
    if (c.includes('uae') || c.includes('emirates')) return { flag: '🇦🇪', code: 'UAE' };
    if (c.includes('bangladesh')) return { flag: '🇧🇩', code: 'BGD' };
    if (c.includes('pakistan')) return { flag: '🇵🇰', code: 'PAK' };
    return { flag: '🇮🇳', code: 'IND' };
  };

  const { flag, code } = getCountryFlagAndCode(profile.location.country);

  // Environmental Metrics with fallbacks
  const aqi = aqiResult?.aqi ?? 78;
  const dominant = aqiResult?.dominantPollutant ?? 'PM2.5';
  const windSpeed = weather?.windSpeed ? `${weather.windSpeed.toFixed(1)} km/h` : '13.2 km/h';

  // Dynamic Pollution Risk percentage calculation based on CPCB scale
  const riskPercentage = Math.min(98, Math.max(15, Math.round((aqi / 300) * 85)));

  // Coordinates
  const lat = profile.location.latitude || 28.6139;
  const lon = profile.location.longitude || 77.2090;

  return (
    <div className="relative overflow-hidden rounded-[36px] bg-gradient-to-b from-[#080d1e] via-[#060b18] to-[#040714] border border-slate-800/80 shadow-[0_20px_60px_rgba(0,0,0,0.8)] p-6 sm:p-8 lg:p-10">
      <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        {/* ─── LEFT COLUMN: AIR QUALITY INDEX & HEALTH STATISTICS (MATCHING REFERENCE IMAGE) ─── */}
        <div className="lg:col-span-5 space-y-7">
          {/* Header Block: Title & Timestamp */}
          <div className="space-y-1.5">
            <h1 className="text-4xl sm:text-5xl font-black text-white tracking-tight leading-none">
              Air Quality <span className="font-light text-slate-300">Index</span>
            </h1>
            <div className="flex items-center gap-2 text-xs font-medium text-slate-400 pt-1">
              <span>{formattedDateTime}</span>
            </div>
            <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-300">
              <span className="text-slate-400">Local →</span>
              <span className="inline-flex items-center gap-1.5 text-white">
                <span className="text-sm">{flag}</span>
                <span>{code} ({profile.location.displayName.split(',')[0]})</span>
              </span>
            </div>
          </div>

          {/* Card 1: Main Statistics (Matching Reference Image) */}
          <div className="p-6 rounded-[24px] bg-[#101935]/85 border border-slate-700/60 shadow-xl backdrop-blur-md space-y-2 group hover:border-slate-600 transition-colors">
            <span className="text-xs font-semibold text-slate-400 tracking-wider">
              Main Statistics
            </span>
            <div className="space-y-0.5">
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-widest block">
                AQI
              </span>
              <div className="text-6xl font-black text-white tracking-tighter leading-none">
                {aqi}
              </div>
            </div>
            <div className="pt-2 text-xs text-slate-300 font-medium flex items-center justify-between border-t border-slate-800/80">
              <span>Dominant Pollutant <strong className="text-white font-bold">{dominant}</strong></span>
              <span className="text-slate-400">— Wind: {windSpeed}</span>
            </div>
          </div>

          {/* Card 2: Risk of Pollution with Amber "Details" Button (Matching Reference Image) */}
          <div className="relative p-6 rounded-[24px] bg-[#101935]/85 border border-slate-700/60 shadow-xl backdrop-blur-md space-y-2 overflow-hidden group hover:border-slate-600 transition-colors">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-400 tracking-wider">
                Risk of Pollution
              </span>
              <Link
                href="/family"
                className="px-4 py-1.5 rounded-full bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs shadow-md shadow-amber-400/20 transition-all flex items-center gap-1"
              >
                <span>Details</span>
                <ChevronRight className="w-3 h-3" />
              </Link>
            </div>

            <div className="space-y-0.5">
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-widest block">
                Risk
              </span>
              <div className="text-5xl font-black text-white tracking-tight leading-none">
                {riskPercentage}%
              </div>
            </div>

            <div className="flex items-center justify-between pt-1">
              <p className="text-xs text-slate-300 font-medium">
                {riskPercentage > 60
                  ? 'High physiological risk due to stagnant air'
                  : 'Moderate risk due to weather conditions'}
              </p>
              {/* Subtle Wind Wave Icon Graphic */}
              <div className="opacity-40">
                <Wind className="w-8 h-8 text-sky-400 stroke-1" />
              </div>
            </div>
          </div>

          {/* Bottom Row: Share Icons & Live Geographical Coordinates (Matching Reference Image) */}
          <div className="flex items-center justify-between pt-2 text-xs text-slate-400">
            {/* Share and Social Media Icons */}
            <div className="flex items-center gap-3">
              <span className="text-slate-400 font-medium">Share</span>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(typeof window !== 'undefined' ? window.location.href : '')}`, '_blank')}
                  className="w-7 h-7 rounded-full bg-slate-800/80 hover:bg-blue-600 text-white flex items-center justify-center font-bold text-xs transition-colors"
                  title="Share on Facebook"
                  aria-label="Share on Facebook"
                >
                  f
                </button>
                <button
                  onClick={() => window.open(`https://twitter.com/intent/tweet?text=Current%20Air%20Quality%20Index%20is%20${aqi}&url=${encodeURIComponent(typeof window !== 'undefined' ? window.location.href : '')}`, '_blank')}
                  className="w-7 h-7 rounded-full bg-slate-800/80 hover:bg-slate-700 text-white flex items-center justify-center font-bold text-xs transition-colors"
                  title="Share on X"
                  aria-label="Share on X"
                >
                  𝕏
                </button>
                <button
                  onClick={() => window.open(`https://api.whatsapp.com/send?text=Check%20live%20air%20quality:%20${encodeURIComponent(typeof window !== 'undefined' ? window.location.href : '')}`, '_blank')}
                  className="w-7 h-7 rounded-full bg-slate-800/80 hover:bg-emerald-600 text-white flex items-center justify-center font-bold text-xs transition-colors"
                  title="Share on WhatsApp"
                  aria-label="Share on WhatsApp"
                >
                  💬
                </button>
              </div>
            </div>

            {/* Geographical Coordinate Readout (X: lat, Y: lon) */}
            <div className="font-mono text-[11px] text-slate-400 text-right space-y-0.5">
              <div>X: <span className="text-slate-300">{lat.toFixed(6)}</span></div>
              <div>Y: <span className="text-slate-300">{lon.toFixed(6)}</span></div>
            </div>
          </div>
        </div>

        {/* ─── RIGHT COLUMN: 3D PHOTOREALISTIC EARTH & PINNED BADGES ─── */}
        <div className="lg:col-span-7">
          <InteractiveEarth />
        </div>
      </div>
    </div>
  );
}
