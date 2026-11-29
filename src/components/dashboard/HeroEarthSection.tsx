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
  const { aqiResult, weather, isDemonstrationData } = useAirData();
  const { profile } = useProfile();

  // Resolve Selected City IANA Timezone (e.g. 'Asia/Kolkata', 'America/New_York', 'Asia/Tokyo')
  const cityTimezone = useMemo(() => {
    return resolveCityTimezone(
      profile.location.city,
      profile.location.country,
      (weather as unknown as { timezone?: string })?.timezone
    );
  }, [profile.location.city, profile.location.country, weather]);

  const [formattedDateTime, setFormattedDateTime] = useState('27/11/2026 15:30');
  const [currentDate, setCurrentDate] = useState<Date | undefined>(undefined);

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
          // Fallback to basic ISO/UTC formatting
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

  const heroVM = useMemo(() => {
    return getResolvedHeroViewModel(aqiResult, weather, profile.location, isDemonstrationData);
  }, [aqiResult, weather, profile.location, isDemonstrationData]);

  const aqi = heroVM.aqi;
  const category = heroVM.category;
  const dominant = heroVM.dominantPollutant;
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
                {aqi !== null ? aqi : '--'}
              </div>
              <div className="text-xs text-slate-400 space-y-0.5">
                <span className="block font-bold text-slate-200">
                  {aqiResult?.sourceType === 'OFFICIAL_CAAQMS_STATION'
                    ? 'Station-Measured CPCB AQI'
                    : 'Model-Estimated CPCB-Method AQI'}
                </span>
                <span className="block text-[11px] text-slate-400 font-mono">
                  {aqiResult?.dataCompleteness.hasSufficientDataForStandard
                    ? (aqiResult?.sourceType === 'OFFICIAL_CAAQMS_STATION'
                        ? 'Verified Multi-Pollutant (Station)'
                        : 'Multi-Pollutant Protocol Met (Model Grid)')
                    : 'Indicative Sub-Index Only (Incomplete Parameters)'}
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

          {/* Section 2: Boundary-Layer Stagnation Index */}
          <div className="mission-panel relative p-6 rounded-2xl shadow-xl space-y-3.5 group hover:border-amber-400/60 transition-colors">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider text-[11px]">
                Boundary-Layer Stagnation Index
              </span>
              <Link
                href="/family"
                aria-label="View family vulnerability defense details on Family Shield page"
                className="px-3.5 py-1 rounded-full bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs shadow-md shadow-amber-400/20 transition-all flex items-center gap-1"
              >
                <span>Protection Details</span>
                <ChevronRight className="w-3 h-3" />
              </Link>
            </div>

            <div className="flex items-baseline gap-3">
              <div className="text-4xl font-black text-white tracking-tight leading-none">
                {stagnationResult.score !== null ? `${stagnationResult.score} / 100` : '--'}
              </div>
              <span className="text-xs text-amber-300 font-medium">
                {stagnationResult.category}
              </span>
            </div>

            {/* Component Contributions Breakdown */}
            {stagnationResult.components && (
              <div className="grid grid-cols-3 gap-2 py-1 text-[11px] font-mono">
                <div className="p-2 rounded bg-slate-900/80 border border-slate-800">
                  <span className="text-slate-400 block text-[10px]">Wind Penalty</span>
                  <span className="font-bold text-slate-200">{stagnationResult.components.windPenalty} / 50</span>
                </div>
                <div className="p-2 rounded bg-slate-900/80 border border-slate-800">
                  <span className="text-slate-400 block text-[10px]">Moisture Penalty</span>
                  <span className="font-bold text-slate-200">{stagnationResult.components.saturationPenalty} / 30</span>
                </div>
                <div className="p-2 rounded bg-slate-900/80 border border-slate-800">
                  <span className="text-slate-400 block text-[10px]">Diurnal Factor</span>
                  <span className="font-bold text-slate-200">
                    {stagnationResult.components.diurnalPenalty} / 20
                  </span>
                  <span className="text-[9px] text-slate-400 block">
                    {stagnationResult.resolvedHour !== null
                      ? `${String(stagnationResult.resolvedHour).padStart(2, '0')}:00 local`
                      : 'neutral'}
                  </span>
                </div>
              </div>
            )}

            <p className="text-xs text-slate-300 leading-relaxed">
              {stagnationResult.scientificExplanation}
            </p>

            {/* Scientific Transparency & Limitations Box */}
            <div
              className="text-[11px] text-slate-400 bg-slate-950/70 p-3.5 rounded-xl border border-slate-800/80 space-y-1.5"
              role="note"
              aria-label="Boundary-Layer Stagnation Index Scientific Methodology and Limitations"
            >
              <div className="font-semibold text-amber-300/90 flex items-center justify-between text-[11px]">
                <span>Scientific Methodology & Transparency Note</span>
                <span className="font-mono text-[10px] text-slate-400">0–100 Scale</span>
              </div>
              <p className="leading-relaxed">
                Indicative heuristic index (0–100) combining surface wind, dew-point depression and diurnal mixing. It is not an empirical atmospheric inversion probability or a validated dispersion model.
              </p>
              <p className="leading-relaxed text-slate-400/90 text-[10.5px]">
                Low dew-point depression indicates near-surface moisture saturation. It does not independently establish the presence of an atmospheric inversion layer aloft. Weights and thresholds are heuristic parameters derived from boundary-layer meteorology principles and have not been empirically calibrated against radiosonde or upper-air sounding observations.
              </p>
            </div>
          </div>

          {/* Section 3: Telemetry Provenance Strip */}
          <div className="mission-panel rounded-xl p-3.5 text-[11px] text-slate-400 flex flex-wrap items-center justify-between gap-3 border-cyan-500/20">
            <div className="flex items-center gap-1.5 font-mono">
              <MapPin className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
              <span className="text-cyan-300">{lat.toFixed(4)}°N, {lon.toFixed(4)}°E</span>
            </div>
            <div className="flex items-center gap-2 text-[10px]">
              <span className="px-2 py-0.5 rounded bg-slate-900 text-slate-300 font-mono border border-cyan-500/20">
                Source: {aqiResult?.sourceType === 'OFFICIAL_CAAQMS_STATION' ? 'CAAQMS Station' : 'Open-Meteo Atmospheric Model Grid'}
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
