'use client';

import React, { useState, useEffect, useMemo } from 'react';
import dynamic from 'next/dynamic';
import { useAirData } from '../../lib/context/AirDataContext';
import { useProfile } from '../../lib/context/ProfileContext';
import { getResolvedHeroViewModel } from '../../lib/environmental-data/selectors';
import {
  calculateBoundaryLayerStagnationIndex,
  resolveCityTimezone,
} from '../../lib/calculators/stagnation';
import {
  Wind,
  ChevronRight,
  Clock,
  Share2,
  Check,
  ArrowRight
} from 'lucide-react';
import Link from 'next/link';

// Dynamic client-side import for 3D Photorealistic Earth to prevent SSR hydration issues
const InteractiveEarth = dynamic(() => import('../earth/InteractiveEarth'), {
  ssr: false,
  loading: () => (
    <div className="w-full h-[440px] sm:h-[520px] lg:h-[600px] rounded-[28px] bg-[#060c20]/60 border border-white/[0.08] flex flex-col items-center justify-center text-slate-400 text-xs animate-pulse space-y-3">
      <Wind className="w-7 h-7 animate-spin text-sky-400" />
      <span>Initializing Planetary WebGL Observation Engine...</span>
    </div>
  ),
});

function getCategoryTextColor(category?: string | null): string {
  if (!category) return '#020617';
  const c = category.toLowerCase();
  if (c.includes('severe') || c.includes('hazard') || c.includes('very poor')) {
    return '#FFFFFF';
  }
  return '#020617';
}

export function HeroEarthSection() {
  const { aqiResult, weather, isDemonstrationData } = useAirData();
  const { profile } = useProfile();

  // Resolve Selected City IANA Timezone
  const cityTimezone = useMemo(() => {
    return resolveCityTimezone(
      profile.location.city,
      profile.location.country,
      (weather as unknown as { timezone?: string })?.timezone
    );
  }, [profile.location.city, profile.location.country, weather]);

  const [formattedDateTime, setFormattedDateTime] = useState('27/11/2026 15:30');
  const [currentDate, setCurrentDate] = useState<Date | undefined>(undefined);
  const [copiedShare, setCopiedShare] = useState(false);

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setCurrentDate(now);
      if (cityTimezone) {
        try {
          const formatter = new Intl.DateTimeFormat('en-GB', {
            timeZone: cityTimezone,
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
            hour12: false,
          });
          const timeString = formatter.format(now);
          const tzShort = cityTimezone.split('/')[1]?.replace(/_/g, ' ') || cityTimezone;
          setFormattedDateTime(`${timeString} (${tzShort})`);
          return;
        } catch {
          // Fallback to local formatting
        }
      }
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
  }, [cityTimezone]);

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

  const heroVM = useMemo(() => {
    return getResolvedHeroViewModel(aqiResult, weather, profile.location, isDemonstrationData);
  }, [aqiResult, weather, profile.location, isDemonstrationData]);

  const aqi = heroVM.aqi;
  const category = heroVM.category;
  const dominant = heroVM.dominantPollutant;
  const colorCode = heroVM.colorCode;
  const windSpeed = weather?.windSpeed !== undefined && weather?.windSpeed !== null
    ? `${weather.windSpeed.toFixed(1)} km/h`
    : 'Unavailable';

  const stagnationResult = calculateBoundaryLayerStagnationIndex({
    windSpeedKmH: weather?.windSpeed ?? null,
    temperatureC: weather?.temperature ?? null,
    dewPointC: weather?.dewPoint ?? null,
    timeZone: cityTimezone,
    referenceDate: currentDate,
  });

  const lat = profile.location.latitude || 28.6139;
  const lon = profile.location.longitude || 77.2090;

  const handleShare = async () => {
    const shareText = `BreatheWise AI — ${profile.location.city}: CPCB AQI ${aqi ?? '--'} (${category}), Dominant: ${dominant || 'N/A'}`;
    try {
      if (typeof navigator !== 'undefined' && navigator.share) {
        await navigator.share({
          title: 'BreatheWise AI — Air Quality Intelligence',
          text: shareText,
          url: window.location.href,
        });
        return;
      }
      if (typeof navigator !== 'undefined' && navigator.clipboard) {
        await navigator.clipboard.writeText(`${shareText} • ${window.location.href}`);
        setCopiedShare(true);
        setTimeout(() => setCopiedShare(false), 2500);
      }
    } catch {
      // User cancelled share dialog
    }
  };

  return (
    <div className="relative overflow-hidden rounded-[32px] bg-gradient-to-br from-[#0a122a]/90 via-[#070d20]/95 to-[#050917]/95 border border-white/[0.08] p-6 sm:p-8 lg:p-10 shadow-[0_24px_80px_rgba(0,0,0,0.75)] animate-cinematic-in">
      {/* Controlled Subtle Atmospheric Glows */}
      <div className="absolute -top-32 -right-24 w-96 h-96 rounded-full bg-blue-600/10 blur-3xl pointer-events-none" />
      <div className="absolute -bottom-32 -left-24 w-96 h-96 rounded-full bg-indigo-600/10 blur-3xl pointer-events-none" />

      <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
        {/* ─── LEFT COLUMN: AIR QUALITY INTELLIGENCE & CARDS ─── */}
        <div className="lg:col-span-5 space-y-5">
          {/* Heading & Date/Location Metadata */}
          <div className="space-y-2.5">
            <h1 className="text-4xl sm:text-[44px] font-bold text-white tracking-tight leading-[1.08]">
              Air Quality <span className="font-light text-slate-300">Intelligence</span>
            </h1>

            <div className="space-y-1 text-xs text-slate-400">
              <div className="flex items-center gap-1.5 font-mono">
                <Clock className="w-3.5 h-3.5 text-sky-400" />
                <span>{formattedDateTime}</span>
              </div>
              <div className="flex items-center gap-2 text-slate-300">
                <span className="text-slate-400">Local</span>
                <ArrowRight className="w-3 h-3 text-slate-500" />
                <span className="text-sm">{flag}</span>
                <span className="font-semibold text-white">{code}</span>
                <span className="text-slate-500">•</span>
                <span className="text-slate-200 font-medium">{profile.location.displayName.split(',')[0]}</span>
              </div>
            </div>
          </div>

          {/* Card 1: Main Statistics Card */}
          <div className="cinematic-card mission-panel relative p-5 sm:p-6 rounded-2xl space-y-3.5 hover:border-white/20">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-slate-200">Main Statistics</span>
              <span
                style={{ backgroundColor: colorCode, color: getCategoryTextColor(category) }}
                className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider shadow-sm"
              >
                {category}
              </span>
            </div>

            <div className="space-y-0.5">
              <span className="text-[11px] uppercase tracking-wider text-slate-400 font-medium block">
                AQI
              </span>
              <div className="flex items-baseline gap-4">
                <div className="text-5xl sm:text-6xl font-bold text-white tracking-tight leading-none">
                  {aqi !== null ? aqi : '--'}
                </div>
                <div className="text-[11px] text-slate-400 space-y-0.5">
                  <span className="block font-medium text-slate-300">
                    {aqiResult?.sourceType === 'OFFICIAL_CAAQMS_STATION'
                      ? 'Station-Measured CPCB AQI'
                      : 'Model-Estimated CPCB AQI'}
                  </span>
                  <span className="block text-[10px] text-slate-400 font-mono">
                    {aqiResult?.dataCompleteness.hasSufficientDataForStandard
                      ? (aqiResult?.sourceType === 'OFFICIAL_CAAQMS_STATION'
                          ? 'Verified Multi-Pollutant'
                          : 'CPCB Protocol Met (Grid)')
                      : 'Indicative Sub-Index Only'}
                  </span>
                </div>
              </div>
            </div>

            <div className="pt-3 text-xs text-slate-300 flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.08]">
              <span>
                Dominant Pollutant{' '}
                <strong className="text-white font-semibold ml-1">{dominant}</strong>
              </span>
              <span className="text-slate-300 flex items-center gap-1.5 font-mono text-[11px]">
                <span className="text-slate-500">—</span>
                <Wind className="w-3.5 h-3.5 text-sky-400" />
                <span>{windSpeed}</span>
              </span>
            </div>
          </div>

          {/* Card 2: Risk of Pollution / Boundary-Layer Stagnation Index */}
          <div className="cinematic-card relative p-5 sm:p-6 rounded-2xl bg-gradient-to-br from-[#12265c]/90 via-[#0e1d47]/90 to-[#0a1433]/95 border border-indigo-400/25 shadow-xl space-y-3.5 hover:border-indigo-300/40">
            <div className="flex items-center justify-between gap-2">
              <span className="text-sm font-medium text-white">
                Risk of Pollution
              </span>
              <Link
                href="/family"
                aria-label="View family vulnerability defense details on Family Shield page"
                className="px-3.5 py-1 rounded-full bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs shadow-md shadow-amber-400/20 transition-all duration-300 flex items-center gap-1"
              >
                <span>Details</span>
                <ChevronRight className="w-3 h-3" />
              </Link>
            </div>

            <div className="space-y-1">
              <span className="text-[11px] text-sky-200/80 block">
                Boundary-Layer Stagnation Index
              </span>
              <div className="flex items-baseline gap-3">
                <div className="text-4xl font-bold text-white tracking-tight leading-none">
                  {stagnationResult.score !== null ? `${stagnationResult.score} / 100` : '--'}
                </div>
                <span className="text-xs text-amber-300 font-medium">
                  {stagnationResult.category}
                </span>
              </div>
            </div>

            {stagnationResult.components && (
              <div className="grid grid-cols-3 gap-2 py-0.5 text-[11px] font-mono">
                <div className="p-2 rounded-lg bg-[#070f28]/70 border border-white/[0.08]">
                  <span className="text-slate-400 block text-[10px]">Wind</span>
                  <span className="font-semibold text-slate-100">{stagnationResult.components.windPenalty} / 50</span>
                </div>
                <div className="p-2 rounded-lg bg-[#070f28]/70 border border-white/[0.08]">
                  <span className="text-slate-400 block text-[10px]">Moisture</span>
                  <span className="font-semibold text-slate-100">{stagnationResult.components.saturationPenalty} / 30</span>
                </div>
                <div className="p-2 rounded-lg bg-[#070f28]/70 border border-white/[0.08]">
                  <span className="text-slate-400 block text-[10px]">Diurnal</span>
                  <span className="font-semibold text-slate-100">{stagnationResult.components.diurnalPenalty} / 20</span>
                </div>
              </div>
            )}

            <p className="text-xs text-slate-200/90 leading-relaxed">
              {stagnationResult.scientificExplanation}
            </p>

            {/* Scientific Transparency & Limitations Note */}
            <div
              className="text-[10.5px] text-slate-300/80 bg-[#070d22]/60 p-3 rounded-xl border border-white/[0.06] leading-relaxed"
              role="note"
              aria-label="Boundary-Layer Stagnation Index Scientific Methodology and Limitations"
            >
              <span className="font-semibold text-amber-300/90">Methodology Note (0–100 Scale): </span>
              Heuristic index combining surface wind, dew-point depression, and diurnal mixing. Not an empirical inversion probability or radiosonde-calibrated dispersion model.
            </div>
          </div>

          {/* Bottom Metadata Bar: Share Controls & Coordinates */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-1 text-[11px] text-slate-400">
            <div className="flex items-center gap-3">
              <span className="text-slate-400 font-medium">Share</span>
              <button
                onClick={handleShare}
                aria-label="Share current air quality report"
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/[0.06] hover:bg-white/[0.12] border border-white/10 text-slate-200 transition-colors duration-200"
              >
                {copiedShare ? (
                  <>
                    <Check className="w-3 h-3 text-emerald-400" />
                    <span className="text-emerald-300">Copied</span>
                  </>
                ) : (
                  <>
                    <Share2 className="w-3 h-3 text-sky-400" />
                    <span>Copy Report</span>
                  </>
                )}
              </button>
            </div>

            <div className="flex items-center gap-3 font-mono text-[10.5px] text-slate-400">
              <span>X: <span className="text-slate-200">{lat.toFixed(4)}</span></span>
              <span>Y: <span className="text-slate-200">{lon.toFixed(4)}</span></span>
              <span className="px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-semibold">
                {aqiResult?.qualityStatus || 'ESTIMATED'}
              </span>
            </div>
          </div>
        </div>

        {/* ─── RIGHT COLUMN: CINEMATIC 3D EARTH CENTERPIECE ─── */}
        <div className="lg:col-span-7 relative">
          <InteractiveEarth />
        </div>
      </div>
    </div>
  );
}
