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
  GLOBE_LAYERS,
  GlobeLayerKey,
  CPCB_LEGEND_BANDS,
  resolveLayerReading,
  buildCityComparisonItems,
} from '../../lib/environmental-data/globeControls';
import { GLOBAL_MONITORING_CITIES } from '../../lib/data/globalCities';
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
  RefreshCw,
  ChevronDown,
  Layers,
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
  const {
    aqiResult,
    weather,
    hourly,
    isLoading,
    isRefreshing,
    readingStatus,
    lastSuccessfulRefreshAt,
    error,
    isDemonstrationData,
    refreshData,
    loadDemoSample,
  } = useAirData();
  const { profile } = useProfile();

  const [activeLayer, setActiveLayer] = useState<GlobeLayerKey>('aqi');
  const [forecastOffsetHours, setForecastOffsetHours] = useState<number>(0);
  const [showSecondaryControls, setShowSecondaryControls] = useState<boolean>(false);

  const selectedForecastItem = useMemo(() => {
    if (forecastOffsetHours <= 0 || !hourly || hourly.length === 0) return null;
    const idx = Math.min(forecastOffsetHours, hourly.length - 1);
    return hourly[idx] || null;
  }, [forecastOffsetHours, hourly]);

  const activeLayerReading = useMemo(
    () => resolveLayerReading(aqiResult, activeLayer, selectedForecastItem),
    [aqiResult, activeLayer, selectedForecastItem]
  );

  const comparisonItems = useMemo(() => {
    const peers = GLOBAL_MONITORING_CITIES.filter(
      (c) => c.name.toLowerCase() !== profile.location.city.toLowerCase()
    ).slice(0, 2);
    return buildCityComparisonItems(profile.location.city, profile.location.country, aqiResult, peers);
  }, [profile.location.city, profile.location.country, aqiResult]);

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

  const statusMeta = useMemo(() => {
    switch (readingStatus) {
      case 'loading':
        return {
          badge: 'Loading...',
          detail: 'Fetching air quality reading',
          pillClass: 'bg-slate-100 text-slate-700 border-slate-300',
        };
      case 'live':
        return {
          badge: 'Live',
          detail: 'Measured station data (CPCB CAAQMS)',
          pillClass: 'bg-emerald-50 text-emerald-800 border-emerald-200',
        };
      case 'modeled':
        return {
          badge: 'Modeled',
          detail: 'Estimated CPCB AQI from Open-Meteo modeled grid',
          pillClass: 'bg-teal-50 text-teal-800 border-teal-200',
        };
      case 'stale':
        return {
          badge: 'Stale (Cached)',
          detail: 'Last known reading; may no longer reflect current air quality',
          pillClass: 'bg-amber-50 text-amber-900 border-amber-300',
        };
      case 'demo':
        return {
          badge: 'Demo',
          detail: 'Illustrative sample data (not live local air quality)',
          pillClass: 'bg-amber-50 text-amber-900 border-amber-300',
        };
      case 'unavailable':
      default:
        return {
          badge: 'Unavailable',
          detail: 'Current reading unavailable',
          pillClass: 'bg-slate-100 text-slate-700 border-slate-300',
        };
    }
  }, [readingStatus]);

  const formattedObsTime = useMemo(() => {
    const raw = aqiResult?.observationTime || lastSuccessfulRefreshAt;
    if (!raw) return null;
    const d = new Date(raw);
    if (Number.isNaN(d.getTime())) return null;
    try {
      return d.toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
        hour12: true,
        ...(cityTimezone ? { timeZone: cityTimezone } : {}),
      });
    } catch {
      return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: true });
    }
  }, [aqiResult?.observationTime, lastSuccessfulRefreshAt, cityTimezone]);

  return (
    <section aria-label="Current local air quality summary" className="space-y-6">
      <div className="sr-only" aria-live="polite" aria-atomic="true">
        {`Selected location: ${profile.location.displayName}. Status: ${statusMeta.badge}. Active layer: ${activeLayerReading.label} ${activeLayerReading.valueText} ${activeLayerReading.unitText}. ${aqi !== null ? `CPCB AQI ${aqi}, ${category}.` : 'Current reading unavailable.'}`}
      </div>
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
            <span className="text-xs font-normal text-slate-500">
              ({profile.location.latitude.toFixed(2)}°, {profile.location.longitude.toFixed(2)}°)
            </span>
          </span>
          {aqiResult?.stationOrGridName && (
            <span className="text-xs text-slate-500">
              {aqiResult.stationOrGridName}
            </span>
          )}
          {formattedDateTime && (
            <span className="inline-flex items-center gap-1.5 text-slate-500">
              <Clock className="w-4 h-4 text-slate-400" />
              <span>{formattedDateTime}</span>
            </span>
          )}
          <span
            className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold border ${statusMeta.pillClass}`}
          >
            <span>{statusMeta.badge}</span>
            <span className="font-normal">· {statusMeta.detail}</span>
          </span>
          {formattedObsTime && (
            <span className="text-xs text-slate-500">
              Updated {formattedObsTime}
            </span>
          )}
          {isRefreshing && (
            <span className="inline-flex items-center gap-1 text-xs text-teal-700 font-medium">
              <RefreshCw className="w-3 h-3 animate-spin" />
              Refreshing...
            </span>
          )}
        </div>
      </div>

      {/* Balanced Workspace: Left = Selected City Summary & Guidance, Right = Layer Rail + 3D Globe */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Current Reading + Family Summary */}
        <div className="lg:col-span-4 space-y-4">
          {/* Primary AQI Summary Card */}
          <div className={`bw-card rounded-2xl p-6 space-y-5 border ${presentation.accentBorder}`}>
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                {aqiResult?.standardDisplayName || 'CPCB Air Quality Standard'}
              </span>
              <span
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border ${presentation.badgeClass}`}
              >
                <StatusIcon className="w-3.5 h-3.5" />
                <span>{category}</span>
              </span>
            </div>

            {readingStatus === 'loading' ? (
              <div className="py-6 space-y-2 animate-pulse">
                <div className="h-12 w-28 bg-slate-200 rounded-lg" />
                <p className="text-sm text-slate-500">Loading current air quality reading...</p>
              </div>
            ) : readingStatus === 'unavailable' || aqi === null ? (
              <div className="space-y-3 py-2">
                <div className="flex items-baseline gap-4">
                  <div className="text-4xl font-bold text-slate-400 tracking-tight leading-none">--</div>
                  <div className="text-sm text-slate-700 space-y-0.5">
                    <div className="font-semibold text-slate-900">Current reading unavailable</div>
                    <p className="text-xs text-slate-500">
                      {error || aqiResult?.dataCompleteness.explanation || 'Upstream air-quality data could not be loaded for this location.'}
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => void refreshData()}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-teal-700 hover:bg-teal-800 text-white text-xs font-semibold transition-colors"
                  >
                    <RefreshCw className="w-3 h-3" />
                    <span>Try again</span>
                  </button>
                  <button
                    type="button"
                    onClick={loadDemoSample}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 text-xs font-medium transition-colors"
                  >
                    <span>View sample demo</span>
                  </button>
                  <Link
                    href="/verification"
                    className="text-xs text-teal-700 hover:text-teal-800 font-medium underline underline-offset-2 ml-1"
                  >
                    Sources &amp; methodology
                  </Link>
                </div>
              </div>
            ) : (
              <div className="space-y-2">
                <div className="flex items-baseline gap-4">
                  <div className="text-5xl sm:text-6xl font-bold text-slate-900 tracking-tight leading-none">
                    {aqi}
                  </div>
                  <div className="text-sm text-slate-600 space-y-0.5">
                    <div className="font-medium text-slate-800">
                      {readingStatus === 'modeled'
                        ? 'Estimated CPCB AQI'
                        : readingStatus === 'demo'
                          ? 'Demo Sample CPCB AQI'
                          : 'Composite CPCB AQI'}
                    </div>
                    <div className="text-xs text-slate-500">
                      Main pollutant: <strong className="text-slate-800 font-semibold">{dominant || 'Unavailable'}</strong>
                    </div>
                  </div>
                </div>
                {readingStatus === 'stale' && (
                  <p className="text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
                    {error || 'Showing last known reading; live refresh could not complete.'}
                  </p>
                )}
                {readingStatus === 'modeled' && (
                  <p className="text-xs text-slate-500">
                    Calculated from modeled atmospheric pollutant grid rather than a nearby direct physical station.
                  </p>
                )}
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

        {/* Right Column: Integrated Globe Workspace (Left Pollutant Rail on Desktop + 3D Earth + Compact Expandable Details) */}
        <div className="lg:col-span-8 space-y-3">
          <div className="flex flex-col xl:flex-row gap-3 items-stretch">
            {/* Pollutant Layer Rail (Left of Globe on xl desktop, Wrap-Friendly Row on tablet/mobile) */}
            <aside
              aria-label="Pollutant layer controls"
              className="xl:w-48 shrink-0 bw-card rounded-2xl p-3.5 flex flex-col justify-between gap-3"
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-1.5">
                  <span className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                    <Layers className="w-3.5 h-3.5 text-teal-700" />
                    <span>Pollutant layer</span>
                  </span>
                </div>

                <div
                  className="grid grid-cols-2 sm:grid-cols-4 xl:grid-cols-1 gap-1.5"
                  role="group"
                  aria-label="Select pollutant layer"
                >
                  {GLOBE_LAYERS.map((layer) => {
                    const isActive = activeLayer === layer.key;
                    const reading = resolveLayerReading(aqiResult, layer.key, selectedForecastItem);
                    return (
                      <button
                        key={layer.key}
                        type="button"
                        aria-pressed={isActive}
                        onClick={() => setActiveLayer(layer.key)}
                        className={`px-2.5 py-2 rounded-xl text-left transition-all duration-150 border flex items-center justify-between gap-1.5 outline-none focus-visible:ring-2 focus-visible:ring-teal-600 ${isActive
                          ? 'bg-teal-700 text-white border-teal-700 shadow-sm'
                          : 'bg-[#faf9f6] text-slate-700 border-slate-200 hover:bg-slate-100'
                          }`}
                      >
                        <div className="min-w-0">
                          <span className="text-xs font-semibold block leading-tight">{layer.label}</span>
                          <span className={`text-[10px] block truncate ${isActive ? 'text-teal-100' : 'text-slate-500'}`}>
                            {layer.isAqi ? 'Index' : layer.unit}
                          </span>
                        </div>
                        <span className={`text-xs font-bold shrink-0 ${isActive ? 'text-white' : reading.isAvailable ? 'text-slate-900' : 'text-slate-400'}`}>
                          {reading.valueText}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="pt-2.5 border-t border-slate-100 text-[11px] text-slate-600">
                <span className="font-semibold text-slate-900 block truncate">{activeLayerReading.label}</span>
                <span>
                  {activeLayerReading.valueText} {activeLayerReading.unitText}
                </span>
              </div>
            </aside>

            {/* 3D Globe Canvas */}
            <div className="flex-1 min-w-0 space-y-2">
              <div className="rounded-2xl overflow-hidden bg-[#0b132b] border border-slate-200 shadow-md">
                <InteractiveEarth activeLayer={activeLayer} forecastItem={selectedForecastItem} />
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 px-1">
                <span>
                  Drag to rotate, or click any city marker to inspect its reading.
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

          {/* Tidy Expandable Secondary Controls: Time Horizon, CPCB Legend & City Comparison */}
          <div className="bw-card rounded-2xl overflow-hidden text-xs">
            <button
              type="button"
              aria-expanded={showSecondaryControls}
              aria-controls="globe-secondary-controls"
              onClick={() => setShowSecondaryControls((prev) => !prev)}
              className="w-full px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-left hover:bg-slate-50/70 transition-colors outline-none focus-visible:ring-2 focus-visible:ring-teal-600"
            >
              <div className="flex flex-wrap items-center gap-3">
                <span className="font-semibold text-slate-900">
                  Forecast, AQI scale &amp; comparison
                </span>
                <span className="px-2 py-0.5 rounded-full bg-[#f3f2ee] border border-slate-200 text-[11px] text-slate-700">
                  {forecastOffsetHours === 0 ? 'Current' : `Forecast +${forecastOffsetHours}h`}
                </span>
                <div className="hidden sm:flex items-center gap-1" aria-hidden="true">
                  {CPCB_LEGEND_BANDS.map((band) => (
                    <span
                      key={band.category}
                      className="w-2.5 h-2.5 rounded-full"
                      style={{ backgroundColor: band.color }}
                    />
                  ))}
                </div>
              </div>
              <span className="inline-flex items-center gap-1 text-teal-700 font-semibold">
                <span>{showSecondaryControls ? 'Hide details' : 'Show details'}</span>
                <ChevronDown className={`w-4 h-4 transition-transform duration-150 ${showSecondaryControls ? 'rotate-180' : ''}`} />
              </span>
            </button>

            {showSecondaryControls && (
              <div id="globe-secondary-controls" className="px-4 pb-4 pt-3 border-t border-slate-100 space-y-4">
                {/* Forecast Time Controls */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <span className="font-semibold text-slate-900 block">Time Horizon</span>
                    <span className="text-[11px] text-slate-500">
                      {hourly.length === 0
                        ? 'Hourly forecast unavailable for this location.'
                        : selectedForecastItem
                          ? `Forecast (Modeled) · ${new Date(selectedForecastItem.time).toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}`
                          : 'Current observation / modeled snapshot'}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-1.5" role="group" aria-label="Select time horizon">
                    {[0, 3, 6, 12, 24].map((offset) => {
                      const disabled = offset > 0 && hourly.length <= offset;
                      const active = forecastOffsetHours === offset;
                      return (
                        <button
                          key={offset}
                          type="button"
                          disabled={disabled}
                          aria-pressed={active}
                          onClick={() => setForecastOffsetHours(offset)}
                          className={`px-2.5 py-1 rounded-lg font-medium transition-colors border ${active
                            ? 'bg-slate-900 dark:bg-sky-500 text-white dark:text-slate-950 border-slate-900 dark:border-sky-400'
                            : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed'
                            }`}
                        >
                          {offset === 0 ? 'Current' : `+${offset}h`}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Compact CPCB AQI Legend */}
                <div className="pt-3 border-t border-slate-100 space-y-1.5">
                  <span className="font-semibold text-slate-900 block">CPCB AQI Scale</span>
                  <div className="flex flex-wrap gap-2">
                    {CPCB_LEGEND_BANDS.map((band) => (
                      <span
                        key={band.category}
                        className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-[#faf9f6] border border-slate-200 text-[11px] text-slate-700"
                      >
                        <span
                          className="w-2.5 h-2.5 rounded-full shrink-0"
                          style={{ backgroundColor: band.color }}
                          aria-hidden="true"
                        />
                        <span className="font-medium">{band.category}</span>
                        <span className="text-slate-500">{band.range}</span>
                      </span>
                    ))}
                  </div>
                </div>

                {/* City Comparison Strip */}
                <div className="pt-3 border-t border-slate-100 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-1">
                    <span className="font-semibold text-slate-900">City Comparison</span>
                    <span className="text-[11px] text-slate-500">
                      Only compare values sharing the same AQI standard &amp; data type.
                    </span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    {comparisonItems.map((item) => (
                      <div
                        key={item.id}
                        className="p-2.5 rounded-xl bg-[#faf9f6] border border-slate-200 flex items-center justify-between gap-2"
                      >
                        <div className="min-w-0">
                          <div className="font-semibold text-slate-900 truncate">{item.name}</div>
                          <div className="text-[10px] text-slate-500 truncate">
                            {item.dataTypeLabel} · {item.standard}
                          </div>
                          {!item.isDirectlyComparable && (
                            <div className="text-[10px] text-amber-800">Different standard</div>
                          )}
                        </div>
                        <div className="text-base font-bold text-slate-900 shrink-0">{item.aqiText}</div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
