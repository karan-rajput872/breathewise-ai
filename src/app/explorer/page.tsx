'use client';

import React, { useState, useRef, useMemo } from 'react';
import dynamic from 'next/dynamic';
import { useAirData } from '../../lib/context/AirDataContext';
import { useProfile } from '../../lib/context/ProfileContext';
import { getResolvedMapMarkerViewModel } from '../../lib/environmental-data/selectors';
import { GLOBAL_MONITORING_CITIES, GlobalCityPoint } from '../../lib/data/globalCities';
import { POLLUTANT_LAYERS, PollutantLayerId } from '../../lib/gis/pollutantLayers';
import { TILE_PROVIDERS, TileProvider } from '../../lib/gis/tileProviders';
import {
  Compass,
  MapPin,
  Info,
  Filter,
  Maximize2,
  Minimize2,
  Search
} from 'lucide-react';

const ClientMap = dynamic(() => import('../../components/map/LeafletAirMap'), {
  ssr: false,
  loading: () => (
    <div className="w-full h-[620px] rounded-3xl bg-slate-950/90 border border-slate-800 flex flex-col items-center justify-center text-slate-400 text-xs animate-pulse space-y-3">
      <Compass className="w-8 h-8 animate-spin text-teal-400" />
      <span>Loading Esri World Dark Gray Canvas & Environmental Telemetry Layer...</span>
    </div>
  ),
});

export default function ExplorerPage() {
  const { aqiResult, weather, selectLocation, isDemonstrationData } = useAirData();
  const { profile } = useProfile();

  const mapVM = useMemo(() => {
    return getResolvedMapMarkerViewModel(
      aqiResult,
      profile.location,
      isDemonstrationData
    );
  }, [aqiResult, profile.location, isDemonstrationData]);

  const [activePollutantView, setActivePollutantView] = useState<PollutantLayerId>('aqi');
  const [activeProviderId, setActiveProviderId] = useState<string>('esri_terrain');
  const [hasFallenBack, setHasFallenBack] = useState<boolean>(false);
  const [searchFilter, setSearchFilter] = useState<string>('');
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);

  const mapFrameRef = useRef<HTMLDivElement>(null);

  const activeLayerConfig = POLLUTANT_LAYERS[activePollutantView] || POLLUTANT_LAYERS.aqi;
  const legend = activeLayerConfig.legend;

  // Filter global cities based on search
  const filteredCities = GLOBAL_MONITORING_CITIES.filter(
    (c) =>
      c.name.toLowerCase().includes(searchFilter.toLowerCase()) ||
      c.country.toLowerCase().includes(searchFilter.toLowerCase())
  );

  const handleToggleFullscreen = () => {
    setIsFullscreen((prev) => !prev);
  };

  const handleProviderFallback = (provider: TileProvider, fallenBack: boolean) => {
    setActiveProviderId(provider.id);
    setHasFallenBack(fallenBack);
  };

  return (
    <div className="space-y-6">
      {/* ─── HEADER BANNER: PLANETARY GIS & ORBITAL OBSERVABILITY ─── */}
      <div className="mission-panel-glow hud-bracket rounded-3xl p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6 relative overflow-hidden">
        <div className="space-y-2 max-w-2xl relative z-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 telemetry-tag">
            <Compass className="w-3.5 h-3.5 text-cyan-400 animate-spin" style={{ animationDuration: '12s' }} />
            <span>Mission Control • Terrestrial GIS Cartography</span>
          </div>

          <h1 className="text-3xl sm:text-4xl font-black text-white tracking-tight">
            Planetary Air Quality GIS & Cartographic Observability
          </h1>

          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
            Correlating regional aerosol transport, chemical species dispersion, and terrestrial monitor coordinates on dark cartographic basemaps. Differentiating verified ground observations from 11 km grid reanalysis models.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1 text-[11px] font-mono text-cyan-300/80">
            <span>ORBITAL SENSORS: ONLINE</span>
            <span>•</span>
            <span>GRID: WGS-84 / SPHEROID</span>
            <span>•</span>
            <span>ATMOSPHERE: COPERNICUS / CPCB</span>
          </div>
        </div>

        {/* Selected Coordinate & Data Provenance Box */}
        <div className="mission-panel rounded-2xl p-4 text-xs space-y-2 shrink-0 min-w-[240px] border border-cyan-500/30">
          <div className="flex items-center justify-between text-[11px] text-slate-400">
            <span className="telemetry-tag text-slate-400">Target Focus:</span>
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shadow-[0_0_8px_#34d399]" />
          </div>
          <span className="font-bold text-white text-sm block truncate">{profile.location.displayName}</span>
          <div className="font-mono text-cyan-300 text-xs font-semibold pt-1.5 border-t border-cyan-500/20 flex items-center justify-between">
            <span>Lat: {profile.location.latitude.toFixed(2)}°</span>
            <span>Lon: {profile.location.longitude.toFixed(2)}°</span>
          </div>
          <div className="text-[10px] text-slate-400 pt-0.5">
            {profile.location.country.toLowerCase() === 'india'
              ? 'CPCB CAAQMS Terrestrial Station'
              : 'Open-Meteo European Reanalysis Model'}
          </div>
        </div>
      </div>

      {/* ─── MAIN MAP & GIS INTERACTION LAYOUT ─── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Interactive Map, Layer Controls & Dynamic Legend */}
        <div
          ref={mapFrameRef}
          className={`mission-panel hud-bracket rounded-3xl p-5 shadow-2xl space-y-4 transition-all ${isFullscreen
            ? 'fixed inset-4 z-50 overflow-hidden bg-slate-950 flex flex-col justify-between'
            : 'lg:col-span-8'
            }`}
        >
          {/* Top Layer Control & Provider Toolbar */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs border-b border-cyan-500/20 pb-3">
            {/* Filter Layer Pills (All 7 Atmospheric Species) */}
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-slate-400 text-[11px] font-semibold mr-1 flex items-center gap-1">
                <Filter className="w-3.5 h-3.5 text-teal-400" />
                <span>Layer:</span>
              </span>
              {(['aqi', 'pm2_5', 'pm10', 'no2', 'so2', 'co', 'o3'] as const).map((layer) => (
                <button
                  key={layer}
                  onClick={() => setActivePollutantView(layer)}
                  className={`px-2.5 py-1 rounded-lg uppercase font-bold text-[10px] transition-all ${activePollutantView === layer
                    ? 'bg-teal-500 text-slate-950 shadow-md shadow-teal-500/20'
                    : 'bg-slate-800/90 text-slate-400 hover:text-white border border-slate-700'
                    }`}
                  title={POLLUTANT_LAYERS[layer].fullName}
                >
                  {POLLUTANT_LAYERS[layer].label}
                </button>
              ))}
            </div>

            {/* Provider Switcher & Fullscreen Action */}
            <div className="flex items-center gap-2 self-end md:self-auto">
              {/* Multi-Style Basemap Switcher */}
              <div className="flex items-center p-0.5 rounded-lg bg-slate-950 border border-slate-800 text-[10px]">
                <button
                  onClick={() => setActiveProviderId('esri_terrain')}
                  aria-pressed={activeProviderId === 'esri_terrain'}
                  className={`px-2 py-1 rounded-md transition-all font-semibold ${activeProviderId === 'esri_terrain'
                    ? 'bg-emerald-500/20 text-emerald-300 font-bold border border-emerald-500/40 shadow-sm'
                    : 'text-slate-400 hover:text-white'
                    }`}
                  title="Natural Terrain & Elevation Relief (Default Recommended)"
                >
                  Terrain
                </button>
                <button
                  onClick={() => setActiveProviderId('esri_satellite')}
                  aria-pressed={activeProviderId === 'esri_satellite'}
                  className={`px-2 py-1 rounded-md transition-all font-semibold ${activeProviderId === 'esri_satellite'
                    ? 'bg-sky-500/20 text-sky-300 font-bold border border-sky-500/30 shadow-sm'
                    : 'text-slate-400 hover:text-white'
                    }`}
                  title="High-Resolution Satellite Imagery"
                >
                  Satellite
                </button>
                <button
                  onClick={() => setActiveProviderId('esri_street')}
                  aria-pressed={activeProviderId === 'esri_street'}
                  className={`px-2 py-1 rounded-md transition-all font-semibold ${activeProviderId === 'esri_street'
                    ? 'bg-amber-500/20 text-amber-300 font-bold border border-amber-500/30 shadow-sm'
                    : 'text-slate-400 hover:text-white'
                    }`}
                  title="Colourful Street Cartography"
                >
                  Street
                </button>
                <button
                  onClick={() => setActiveProviderId('esri_dark')}
                  aria-pressed={activeProviderId === 'esri_dark'}
                  className={`px-2 py-1 rounded-md transition-all font-semibold ${activeProviderId === 'esri_dark'
                    ? 'bg-indigo-500/20 text-indigo-300 font-bold border border-indigo-500/30 shadow-sm'
                    : 'text-slate-400 hover:text-white'
                    }`}
                  title="Midnight Thematic Canvas"
                >
                  Dark
                </button>
                <button
                  onClick={() => setActiveProviderId('osm_standard')}
                  aria-pressed={activeProviderId === 'osm_standard'}
                  className={`px-2 py-1 rounded-md transition-all font-semibold ${activeProviderId === 'osm_standard'
                    ? 'bg-teal-500/20 text-teal-300 font-bold border border-teal-500/30 shadow-sm'
                    : 'text-slate-400 hover:text-white'
                    }`}
                  title="OpenStreetMap Standard Global Cartography"
                >
                  OSM
                </button>
              </div>

              {/* Status pill */}
              <div className="flex items-center gap-1 px-2 py-1 rounded-md bg-slate-950 border border-slate-800 text-[10px] text-slate-400">
                <span className={`w-1.5 h-1.5 rounded-full ${hasFallenBack ? 'bg-amber-400' : 'bg-emerald-400'}`} />
                <span>{hasFallenBack ? 'Fallback' : 'Online'}</span>
              </div>

              {/* Fullscreen Toggle */}
              <button
                onClick={handleToggleFullscreen}
                aria-label={isFullscreen ? 'Exit Fullscreen' : 'Expand Map Fullscreen'}
                className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-750 text-slate-300 hover:text-white border border-slate-700 transition-colors"
                title={isFullscreen ? 'Exit Fullscreen' : 'Expand Map Fullscreen'}
              >
                {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* Leaflet Map Frame */}
          <div
            className={`rounded-2xl overflow-hidden border border-slate-800 shadow-inner relative bg-[#070d1e] ${isFullscreen ? 'flex-1 min-h-[500px]' : 'h-[580px]'
              }`}
          >
            <ClientMap
              lat={profile.location.latitude}
              lon={profile.location.longitude}
              cityName={profile.location.displayName}
              country={profile.location.country}
              aqi={mapVM.aqi}
              category={mapVM.category}
              color={mapVM.colorCode}
              dominant={aqiResult?.dominantPollutant ?? 'N/A'}
              activePollutantView={activePollutantView}
              subIndices={aqiResult?.subIndices}
              weather={weather || undefined}
              calculatedAt={aqiResult?.calculatedAt}
              allCities={GLOBAL_MONITORING_CITIES}
              activeProviderId={activeProviderId}
              onSelectCity={(city: GlobalCityPoint) => {
                selectLocation({
                  name: city.name,
                  country: city.country,
                  latitude: city.latitude,
                  longitude: city.longitude,
                });
              }}
              onProviderChange={handleProviderFallback}
            />
          </div>

          {/* Dynamic Layer Legend & Unit Scale */}
          <div className="p-4 rounded-xl bg-slate-950/70 border border-slate-800/80 space-y-2 text-xs">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800/60 pb-2">
              <div className="flex items-center gap-2">
                <span className="font-bold text-white text-[11px]">{legend.title}</span>
                <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-slate-800 text-teal-300 border border-slate-700">
                  Unit: {legend.unit}
                </span>
              </div>
              <span className="text-[10px] text-slate-400">
                {activeLayerConfig.description}
              </span>
            </div>

            {/* Threshold Category Color Strip */}
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2 pt-1">
              {legend.ranges.map((r) => (
                <div key={r.label} className="p-2 rounded-lg bg-slate-900/60 border border-slate-800/80 text-[10px] space-y-0.5">
                  <div className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: r.color }} />
                    <strong className="text-white font-semibold truncate">{r.label}</strong>
                  </div>
                  <div className="text-slate-300 font-mono text-[9px]">{r.rangeText}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Station Directory & Scientific Protocols */}
        <div className="lg:col-span-4 space-y-6">
          {/* Quick Major Monitoring Stations Panel */}
          <div className="mission-panel rounded-3xl p-5 shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-cyan-500/20 pb-3">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <MapPin className="w-4 h-4 text-cyan-400" />
                <span className="telemetry-tag text-white text-xs">Global Telemetry Stations</span>
              </h3>
              <span className="text-[10px] text-cyan-400 font-mono">{GLOBAL_MONITORING_CITIES.length} Target Feeds</span>
            </div>

            {/* Station Search Input */}
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Filter stations by city or country..."
                aria-label="Filter stations by city or country"
                value={searchFilter}
                onChange={(e) => setSearchFilter(e.target.value)}
                className="w-full pl-9 pr-3 py-1.5 bg-slate-950/80 border border-cyan-500/20 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500"
              />
            </div>

            {/* Scrollable Station List */}
            <div className="space-y-2 max-h-[380px] overflow-y-auto pr-1">
              {filteredCities.map((c) => {
                const isSelected = profile.location.city.toLowerCase() === c.name.toLowerCase();
                const isIndia = c.country.toLowerCase() === 'india';
                return (
                  <button
                    key={c.id}
                    onClick={() => selectLocation({
                      name: c.name,
                      country: c.country,
                      latitude: c.latitude,
                      longitude: c.longitude,
                    })}
                    className={`w-full text-left p-3 rounded-xl border text-xs flex items-center justify-between transition-all ${isSelected
                      ? 'bg-cyan-500/20 border-cyan-400 text-white font-bold ring-1 ring-cyan-500/40 shadow-lg shadow-cyan-500/10'
                      : 'bg-slate-950/60 border-slate-800/80 text-slate-300 hover:border-cyan-500/40 hover:bg-slate-900/60'
                      }`}
                  >
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="block text-white font-medium">{c.name}</span>
                        {isSelected && <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse shadow-[0_0_6px_#22d3ee]" />}
                      </div>
                      <span className="text-[10px] text-slate-400">
                        {c.country} • {isIndia ? 'CPCB Standard' : 'Modelled Reanalysis'}
                      </span>
                    </div>
                    <div className="text-right">
                      <span className="text-xs font-black text-cyan-300 block">{c.aqi || 80}</span>
                      <span className="text-[9px] font-mono text-slate-400">
                        {c.latitude.toFixed(1)}°, {c.longitude.toFixed(1)}°
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Scientific Disclaimer & Ingestion Protocol */}
          <div className="mission-panel rounded-3xl p-5 space-y-3 text-xs">
            <h4 className="font-bold text-slate-200 flex items-center gap-1.5">
              <Info className="w-4 h-4 text-cyan-400" />
              <span className="telemetry-tag text-slate-300">Scientific Attribution Protocol</span>
            </h4>
            <p className="text-slate-400 text-[11px] leading-relaxed">
              Locations in India correspond to CPCB 2014 regulatory monitoring stations and sub-index breakpoints. International coordinates display Open-Meteo European Reanalysis model estimates computed using the Indian CPCB algorithmic framework. BreatheWise AI never invents fictitious hyper-local physical sensors.
            </p>
            <div className="pt-2 border-t border-cyan-500/20 text-[10px] text-slate-500 font-mono flex items-center justify-between">
              <span>Basemap: {TILE_PROVIDERS[activeProviderId]?.name || 'Esri Cartography'}</span>
              <span>Zero-watermark • Open Access</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
