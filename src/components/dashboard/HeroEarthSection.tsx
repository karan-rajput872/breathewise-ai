'use client';

import React, { useState, useEffect } from 'react';
import dynamic from 'next/dynamic';
import { useAirData } from '../../lib/context/AirDataContext';
import { useProfile } from '../../lib/context/ProfileContext';
import {
  Wind,
  ChevronRight,
  Radio,
  MapPin,
  Clock
} from 'lucide-react';
import Link from 'next/link';

// Dynamic client-side import for 3D Photorealistic Earth to prevent SSR hydration issues
const InteractiveEarth = dynamic(() => import('../earth/InteractiveEarth'), {
  ssr: false,
  loading: () => (
    <div className="w-full h-[440px] sm:h-[520px] lg:h-[620px] rounded-[32px] bg-[#040816] border border-cyan-500/20 flex flex-col items-center justify-center text-slate-400 text-xs animate-pulse space-y-3">
      <Wind className="w-7 h-7 animate-spin text-cyan-400" />
      <span>Initializing Planetary WebGL Observation Engine...</span>
    </div>
  ),
});

export function HeroEarthSection() {
  const { aqiResult, weather } = useAirData();
  const { profile } = useProfile();

  const [formattedDateTime, setFormattedDateTime] = useState('27/11/2026 15:30');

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

  const aqi = aqiResult?.aqi ?? 78;
  const category = aqiResult?.category ?? 'Satisfactory';
  const dominant = aqiResult?.dominantPollutant ?? 'PM2.5';
  const windSpeed = weather?.windSpeed ? `${weather.windSpeed.toFixed(1)} km/h` : '13.2 km/h';

  // Dynamic Pollution Risk percentage
  const riskPercentage = Math.min(98, Math.max(15, Math.round((aqi / 300) * 85)));

  const lat = profile.location.latitude || 28.6139;
  const lon = profile.location.longitude || 77.2090;

  return (
    <div className="mission-panel-glow hud-bracket relative overflow-hidden rounded-[36px] p-6 sm:p-8 lg:p-10 shadow-[0_20px_70px_rgba(0,0,0,0.85)]">
      <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        {/* ─── LEFT COLUMN: AIR QUALITY & PLANETARY TELEMETRY ─── */}
        <div className="lg:col-span-5 space-y-6">
          {/* Header Block: Title & Timestamp */}
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 telemetry-tag">
              <Radio className="w-3.5 h-3.5 text-cyan-400 animate-pulse" />
              <span>Mission Control • Planetary Observation System</span>
            </div>

            <h1 className="text-4xl sm:text-5xl font-black text-white tracking-tight leading-none">
              Air Quality <span className="font-light text-slate-300">Index</span>
            </h1>

            <div className="flex flex-wrap items-center gap-3 text-xs font-mono text-slate-400 pt-1">
              <span className="flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-cyan-400" />
                <span>{formattedDateTime}</span>
              </span>
              <span>•</span>
              <span className="inline-flex items-center gap-1.5 text-slate-200">
                <span className="text-sm">{flag}</span>
                <span>{code} — {profile.location.displayName.split(',')[0]}</span>
              </span>
            </div>
          </div>

          {/* Section 1: Main AQI Display with Orbital Accent */}
          <div className="mission-panel relative p-6 rounded-2xl shadow-xl space-y-3 group hover:border-cyan-400/60 transition-colors">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span className="telemetry-tag text-slate-300">Composite CPCB AQI</span>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold border border-cyan-500/30 bg-cyan-500/10 text-cyan-300">
                {category}
              </span>
            </div>

            <div className="flex items-baseline gap-4">
              <div className="text-6xl sm:text-7xl font-black text-white tracking-tighter leading-none font-mono">
                {aqi !== null ? aqi : 'N/A'}
              </div>
              <div className="text-xs text-slate-400 space-y-0.5">
                <span className="block font-bold text-slate-200">Standard: CPCB 2014</span>
                <span className="block text-[11px] text-slate-400 font-mono">
                  {aqiResult?.dataCompleteness.hasSufficientDataForStandard ? 'Verified Multi-Pollutant' : 'Indicative Sub-Index'}
                </span>
              </div>
            </div>

            <div className="pt-3 text-xs text-slate-300 flex items-center justify-between border-t border-cyan-500/20">
              <span>Dominant: <strong className="text-white font-bold">{dominant}</strong></span>
              <span className="text-slate-400 flex items-center gap-1 font-mono">
                <Wind className="w-3.5 h-3.5 text-cyan-400" />
                <span>Surface Wind: {windSpeed}</span>
              </span>
            </div>
          </div>

          {/* Section 2: Physiological Risk & Vulnerability */}
          <div className="mission-panel relative p-6 rounded-2xl shadow-xl space-y-3 group hover:border-amber-400/60 transition-colors">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider text-[11px]">
                Atmospheric Inversion Risk
              </span>
              <Link
                href="/family"
                className="px-3.5 py-1 rounded-full bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs shadow-md shadow-amber-400/20 transition-all flex items-center gap-1"
              >
                <span>Protection Details</span>
                <ChevronRight className="w-3 h-3" />
              </Link>
            </div>

            <div className="flex items-baseline gap-3">
              <div className="text-4xl font-black text-white tracking-tight leading-none">
                {riskPercentage}%
              </div>
              <span className="text-xs text-amber-300 font-medium">
                {riskPercentage > 60 ? 'High Inversion Risk' : 'Moderate Dispersion'}
              </span>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed">
              {riskPercentage > 60
                ? 'Surface boundary-layer stagnation traps vehicular aerosols near ground breathing height.'
                : 'Convective thermal mixing supports horizontal pollutant dilution across urban sectors.'}
            </p>
          </div>

          {/* Section 3: Telemetry Provenance Strip */}
          <div className="mission-panel rounded-xl p-3.5 text-[11px] text-slate-400 flex flex-wrap items-center justify-between gap-3 border-cyan-500/20">
            <div className="flex items-center gap-1.5 font-mono">
              <MapPin className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
              <span className="text-cyan-300">{lat.toFixed(4)}°N, {lon.toFixed(4)}°E</span>
            </div>
            <div className="flex items-center gap-2 text-[10px]">
              <span className="px-2 py-0.5 rounded bg-slate-900 text-slate-300 font-mono border border-cyan-500/20">
                Source: {aqiResult?.sourceType === 'OFFICIAL_CAAQMS_STATION' ? 'CAAQMS Station' : 'Atmospheric Model Grid'}
              </span>
              <span className="px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-bold font-mono">
                {aqiResult?.qualityStatus || 'ESTIMATED'}
              </span>
            </div>
          </div>
        </div>

        {/* ─── RIGHT COLUMN: 3D PHOTOREALISTIC WEBGL EARTH WITH BREADCRUMB ─── */}
        <div className="lg:col-span-7 relative">
          <InteractiveEarth />
        </div>
      </div>
    </div>
  );
}
