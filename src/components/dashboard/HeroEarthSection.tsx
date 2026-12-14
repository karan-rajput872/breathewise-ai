'use client';

import React, { useState, useEffect, useMemo } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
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
  MapPin,
  CheckCircle2,
  AlertTriangle,
  AlertOctagon,
  Info,
  HelpCircle,
  ShieldCheck,
  Home,
  Calendar,
} from 'lucide-react';

const InteractiveEarth = dynamic(() => import('../earth/InteractiveEarth'), {
  ssr: false,
  loading: () => (
    <div className="w-full h-[380px] sm:h-[460px] lg:h-[520px] rounded-2xl bg-[#0b132b] flex flex-col items-center justify-center text-slate-300 text-sm space-y-2.5">
      <Wind className="w-6 h-6 animate-spin text-teal-400" />
      <span>Loading interactive globe...</span>
    </div>
  ),
});

interface CategoryPresentation {
  badgeClass: string;
  accentBorder: string;
  Icon: React.ComponentType<{ className?: string }>;
  familySummary: string;
  actions: { label: string; href: string; icon: React.ComponentType<{ className?: string }> }[];
}

function getCategoryPresentation(category: string, aqi: number | null): CategoryPresentation {
  if (aqi === null) {
    return {
      badgeClass: 'bg-slate-100 text-slate-700 border-slate-300',
      accentBorder: 'border-slate-200',
      Icon: HelpCircle,
      familySummary:
        'A verified composite AQI cannot be calculated right now because required pollutant measurements are incomplete. Check individual pollutant readings below or try refreshing.',
      actions: [
        { label: 'View family guidance', href: '/family', icon: ShieldCheck },
        { label: 'Explore air map', href: '/explorer', icon: MapPin },
      ],
    };
  }

  const c = category.toLowerCase();
  if (c.includes('good')) {
    return {
      badgeClass: 'bg-emerald-50 text-emerald-800 border-emerald-200',
      accentBorder: 'border-emerald-200',
      Icon: CheckCircle2,
      familySummary:
        'Air quality is good for everyday outdoor activities. Children, older adults, and sensitive family members can generally spend time outside comfortably.',
      actions: [
        { label: 'Plan outdoor time', href: '/planner', icon: Calendar },
        { label: 'Family guidance', href: '/family', icon: ShieldCheck },
      ],
    };
  }
  if (c.includes('satisfactory')) {
    return {
      badgeClass: 'bg-lime-50 text-lime-900 border-lime-300',
      accentBorder: 'border-lime-200',
      Icon: CheckCircle2,
      familySummary:
        'Air quality is acceptable for most households. People who are unusually sensitive to air pollution may notice minor discomfort during prolonged outdoor exertion.',
      actions: [
        { label: 'Check day planner', href: '/planner', icon: Calendar },
        { label: 'Family guidance', href: '/family', icon: ShieldCheck },
      ],
    };
  }
  if (c.includes('moderate')) {
    return {
      badgeClass: 'bg-amber-50 text-amber-900 border-amber-300',
      accentBorder: 'border-amber-200',
      Icon: AlertTriangle,
      familySummary:
        'Sensitive family members—including young children, older adults, and anyone with asthma—should consider shorter or gentler outdoor activities today.',
      actions: [
        { label: 'Adjust daily schedule', href: '/planner', icon: Calendar },
        { label: 'Indoor air tips', href: '/indoor', icon: Home },
      ],
    };
  }
  if (c.includes('poor') && !c.includes('very')) {
    return {
      badgeClass: 'bg-orange-50 text-orange-900 border-orange-300',
      accentBorder: 'border-orange-200',
      Icon: AlertTriangle,
      familySummary:
        'Air quality is poor. Limit strenuous outdoor exercise, keep windows closed during peak traffic hours, and consider running a HEPA air purifier indoors.',
      actions: [
        { label: 'Size indoor purifier', href: '/indoor', icon: Home },
        { label: 'Family protection steps', href: '/family', icon: ShieldCheck },
      ],
    };
  }
  return {
    badgeClass: 'bg-rose-50 text-rose-900 border-rose-300',
    accentBorder: 'border-rose-200',
    Icon: AlertOctagon,
    familySummary:
      'Air pollution is elevated. Keep outdoor time brief, avoid vigorous outdoor exertion, keep indoor air filtered if available, and follow any personal care plans for asthma or respiratory conditions.',
    actions: [
      { label: 'Family protection steps', href: '/family', icon: ShieldCheck },
      { label: 'Indoor air optimizer', href: '/indoor', icon: Home },
    ],
  };
}

export function HeroEarthSection() {
  const { aqiResult, weather, isLoading, isDemonstrationData } = useAirData();
  const { profile } = useProfile();

  const cityTimezone = useMemo(() => {
    return resolveCityTimezone(
      profile.location.city,
      profile.location.country,
      (weather as unknown as { timezone?: string })?.timezone
    );
  }, [profile.location.city, profile.location.country, weather]);

  const [formattedDateTime, setFormattedDateTime] = useState<string>('');
  const [currentDate, setCurrentDate] = useState<Date | undefined>(undefined);

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setCurrentDate(now);
      if (cityTimezone) {
        try {
          const formatter = new Intl.DateTimeFormat('en-GB', {
            timeZone: cityTimezone,
            day: 'numeric',
            month: 'short',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
            hour12: true,
          });
          const timeString = formatter.format(now);
          const tzShort = cityTimezone.split('/')[1]?.replace(/_/g, ' ') || cityTimezone;
          setFormattedDateTime(`${timeString} (${tzShort} time)`);
          return;
        } catch {
          // Fallback to local formatting
        }
      }
      setFormattedDateTime(
        now.toLocaleString('en-GB', {
          day: 'numeric',
          month: 'short',
          year: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
          hour12: true,
        })
      );
    };
    updateTime();
    const interval = setInterval(updateTime, 60000);
    return () => clearInterval(interval);
  }, [cityTimezone]);

  const heroVM = useMemo(() => {
    return getResolvedHeroViewModel(aqiResult, weather, profile.location, isDemonstrationData);
  }, [aqiResult, weather, profile.location, isDemonstrationData]);

  const aqi = heroVM.aqi;
  const category = isLoading && !aqiResult ? 'Checking reading...' : heroVM.category;
  const dominant = heroVM.dominantPollutant;
  const windSpeed =
    weather?.windSpeed !== undefined && weather?.windSpeed !== null
      ? `${weather.windSpeed.toFixed(1)} km/h`
      : 'Unavailable';

  const stagnationResult = calculateBoundaryLayerStagnationIndex({
    windSpeedKmH: weather?.windSpeed ?? null,
    temperatureC: weather?.temperature ?? null,
    dewPointC: weather?.dewPoint ?? null,
    timeZone: cityTimezone,
    referenceDate: currentDate,
  });

  const presentation = getCategoryPresentation(category, aqi);
  const StatusIcon = presentation.Icon;

  const sourceLabel = isDemonstrationData
    ? 'Illustrative sample data (live feed offline)'
    : aqiResult?.sourceType === 'OFFICIAL_CAAQMS_STATION'
      ? 'Measured station data (CPCB CAAQMS)'
      : 'Modeled atmospheric estimate (Open-Meteo)';

  return (
    <section aria-label="Current local air quality summary" className="space-y-8">
      {/* Editorial Intro & Location Header */}
      <div className="space-y-3 max-w-3xl">
        <p className="text-sm font-semibold text-teal-800">
          Your family’s air-quality companion
        </p>
        <h1 className="text-3xl sm:text-4xl lg:text-[42px] font-bold text-slate-900 tracking-tight leading-[1.15]">
          Understand today’s air, and protect your family.
        </h1>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-slate-600 pt-1">
          <span className="inline-flex items-center gap-1.5 font-medium text-slate-900">
            <MapPin className="w-4 h-4 text-teal-700" />
            <span>{profile.location.displayName}</span>
          </span>
          {formattedDateTime && (
            <span className="inline-flex items-center gap-1.5 text-slate-500">
              <Clock className="w-4 h-4 text-slate-400" />
              <span>{formattedDateTime}</span>
            </span>
          )}
          <span
            className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium border ${isDemonstrationData
                ? 'bg-amber-50 text-amber-800 border-amber-200'
                : 'bg-teal-50 text-teal-800 border-teal-200'
              }`}
          >
            {sourceLabel}
          </span>
        </div>
      </div>

      {/* Balanced Two-Column Core: Left = Clear Summary & Guidance, Right = Supporting Globe */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Current Reading + Family Summary */}
        <div className="lg:col-span-5 space-y-5">
          {/* Primary AQI Summary Card */}
          <div className={`bw-card rounded-2xl p-6 space-y-5 border ${presentation.accentBorder}`}>
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                Current Air Quality (CPCB Standard)
              </span>
              <span
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border ${presentation.badgeClass}`}
              >
                <StatusIcon className="w-3.5 h-3.5" />
                <span>{category}</span>
              </span>
            </div>

            {isLoading && !aqiResult ? (
              <div className="py-6 space-y-2 animate-pulse">
                <div className="h-12 w-28 bg-slate-200 rounded-lg" />
                <p className="text-sm text-slate-500">Loading current air quality reading...</p>
              </div>
            ) : (
              <div className="flex items-baseline gap-4">
                <div className="text-5xl sm:text-6xl font-bold text-slate-900 tracking-tight leading-none">
                  {aqi !== null ? aqi : '--'}
                </div>
                <div className="text-sm text-slate-600 space-y-0.5">
                  <div className="font-medium text-slate-800">
                    {aqi !== null ? 'Composite CPCB AQI' : 'Current reading unavailable'}
                  </div>
                  <div className="text-xs text-slate-500">
                    Main pollutant: <strong className="text-slate-800 font-semibold">{dominant || 'Unavailable'}</strong>
                  </div>
                </div>
              </div>
            )}

            {/* Key Weather Context */}
            <div className="grid grid-cols-3 gap-3 pt-4 border-t border-slate-100 text-xs">
              <div>
                <span className="text-slate-500 block">Temperature</span>
                <span className="font-semibold text-slate-900 text-sm">
                  {weather?.temperature !== null && weather?.temperature !== undefined
                    ? `${weather.temperature}°C`
                    : '--'}
                </span>
              </div>
              <div>
                <span className="text-slate-500 block">Humidity</span>
                <span className="font-semibold text-slate-900 text-sm">
                  {weather?.humidity !== null && weather?.humidity !== undefined
                    ? `${weather.humidity}%`
                    : '--'}
                </span>
              </div>
              <div>
                <span className="text-slate-500 block">Wind</span>
                <span className="font-semibold text-slate-900 text-sm">{windSpeed}</span>
              </div>
            </div>
          </div>

          {/* What This Means For Your Family Card */}
          <div className="bw-card rounded-2xl p-6 space-y-4">
            <h2 className="text-base font-bold text-slate-900">
              What this means for your family
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              {presentation.familySummary}
            </p>
            <div className="flex flex-wrap gap-2.5 pt-1">
              {presentation.actions.map((act) => {
                const ActIcon = act.icon;
                return (
                  <Link
                    key={act.href}
                    href={act.href}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-teal-700 hover:bg-teal-800 text-white text-xs font-semibold transition-colors"
                  >
                    <ActIcon className="w-3.5 h-3.5" />
                    <span>{act.label}</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </Link>
                );
              })}
            </div>
          </div>

          {/* Boundary-Layer Stagnation Context (Plain Language + Scientific Transparency) */}
          <div
            className="bw-card-subtle rounded-2xl p-5 space-y-2.5"
            role="note"
            aria-label="Boundary-Layer Stagnation Index Scientific Methodology and Limitations"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-sm font-semibold text-slate-900">
                Boundary-Layer Stagnation Index
              </span>
              <span className="text-sm font-bold text-slate-800">
                {stagnationResult.score !== null ? `${stagnationResult.score} / 100` : '--'} · {stagnationResult.category}
              </span>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              {stagnationResult.scientificExplanation}
            </p>
            <p className="text-[11px] text-slate-500 leading-relaxed flex items-start gap-1.5">
              <Info className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
              <span>
                Indicative 0–100 heuristic combining surface wind, dew-point depression, and local time of day. Not an empirical atmospheric inversion probability or calibrated dispersion model.
              </span>
            </p>
          </div>
        </div>

        {/* Right Column: Supporting Interactive 3D Globe */}
        <div className="lg:col-span-7 space-y-3">
          <div className="rounded-2xl overflow-hidden bg-[#0b132b] border border-slate-200 shadow-md">
            <InteractiveEarth />
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 px-1">
            <span>
              Drag to rotate the globe, or click any city marker to inspect its reading.
            </span>
            <Link
              href="/explorer"
              className="text-teal-700 hover:text-teal-800 font-semibold inline-flex items-center gap-1"
            >
              <span>Open detailed map view</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
