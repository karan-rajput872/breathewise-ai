'use client';

import React, { useState, useRef, useMemo } from 'react';
import dynamic from 'next/dynamic';
import { useAirData } from '../../lib/context/AirDataContext';
import { useProfile } from '../../lib/context/ProfileContext';
import { getResolvedMapMarkerViewModel, isLocationSelected } from '../../lib/environmental-data/selectors';
import { GLOBAL_MONITORING_CITIES, GlobalCityPoint } from '../../lib/data/globalCities';
import { POLLUTANT_LAYERS, PollutantLayerId } from '../../lib/gis/pollutantLayers';
import { TILE_PROVIDERS, TileProvider } from '../../lib/gis/tileProviders';
import { GlobalCitySearch } from '../../components/common/GlobalCitySearch';
import { HistoricalTrendsPanel } from '../../components/dashboard/HistoricalTrendsPanel';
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
    <div className="w-full h-[580px] rounded-2xl bg-slate-900 flex flex-col items-center justify-center text-slate-300 text-xs animate-pulse space-y-3">
      <Compass className="w-7 h-7 animate-spin text-teal-400" />
      <span>Loading interactive air quality map...</span>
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
      {/* Header Banner */}
      <div className="bw-card rounded-2xl p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-50 border border-teal-200 text-teal-800 text-xs font-semibold">
            <Compass className="w-3.5 h-3.5 text-teal-700" />
            <span>Explore Air Quality Map</span>
          </div>

          <h1 className="text-3xl sm:text-4xl font-bold text-slate-900 tracking-tight">
            Interactive Air Quality Map
          </h1>

          <p className="text-sm text-slate-600 leading-relaxed">
            Compare air quality and individual pollutants across cities. Search any worldwide city or select one from the map to view its latest reading, nearby stations, and historical trends.
          </p>

          <div className="pt-2 max-w-md">
            <GlobalCitySearch
              onSelectCity={selectLocation}
              placeholder="Search any city worldwide (e.g. Jamshedpur, Tokyo, London)..."
            />
          </div>
        </div>

        {/* Selected Location Box */}
        <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-1.5 shrink-0 min-w-[240px]">
          <div className="flex items-center justify-between text-slate-500">
            <span className="font-semibold">Selected location</span>
            <span className="px-2 py-0.5 rounded-full bg-teal-50 text-teal-800 border border-teal-200 font-semibold text-[10px]">
              {mapVM.displayAqiText} AQI
            </span>
          </div>
          <span className="font-bold text-slate-900 text-sm block truncate">{profile.location.displayName}</span>
          <div className="text-slate-600 pt-1 border-t border-slate-200 flex items-center justify-between text-[11px]">
            <span>Lat {profile.location.latitude.toFixed(2)}°</span>
            <span>Lon {profile.location.longitude.toFixed(2)}°</span>
          </div>
          <div className="text-[11px] text-slate-500">
            {mapVM.provenanceText}
          </div>
        </div>
      </div>

      {/* Main Map & Directory Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div
          ref={mapFrameRef}
          className={`bw-card rounded-2xl p-4 sm:p-5 space-y-4 transition-all ${isFullscreen
            ? 'fixed inset-4 z-50 overflow-hidden bg-white flex flex-col justify-between shadow-2xl'
            : 'lg:col-span-8'
            }`}
        >
          {/* Top Layer & Map Style Toolbar */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs border-b border-slate-200 pb-3">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-slate-600 font-semibold mr-1 flex items-center gap-1">
                <Filter className="w-3.5 h-3.5 text-teal-700" />
                <span>Layer:</span>
              </span>
              {(['aqi', 'pm2_5', 'pm10', 'no2', 'so2', 'co', 'o3'] as const).map((layer) => (
                <button
                  key={layer}
                  type="button"
                  onClick={() => setActivePollutantView(layer)}
                  className={`px-2.5 py-1 rounded-lg uppercase font-semibold text-[11px] transition-colors ${activePollutantView === layer
                    ? 'bg-teal-700 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  title={POLLUTANT_LAYERS[layer].fullName}
                >
                  {POLLUTANT_LAYERS[layer].label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2 self-end md:self-auto flex-wrap">
              <div className="flex items-center p-0.5 rounded-lg bg-slate-100 border border-slate-200 text-[11px]">
                {[
                  { id: 'esri_terrain', label: 'Terrain' },
                  { id: 'esri_satellite', label: 'Satellite' },
                  { id: 'esri_street', label: 'Street' },
                  { id: 'esri_dark', label: 'Dark' },
                  { id: 'osm_standard', label: 'OSM' },
                ].map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setActiveProviderId(p.id)}
                    aria-pressed={activeProviderId === p.id}
                    className={`px-2 py-1 rounded-md transition-colors font-medium ${activeProviderId === p.id
                      ? 'bg-white text-slate-900 font-semibold shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                      }`}
                  >
                    {p.label}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-slate-100 text-[11px] text-slate-700">
                <span className={`w-2 h-2 rounded-full ${hasFallenBack ? 'bg-amber-500' : 'bg-emerald-600'}`} />
                <span>{hasFallenBack ? 'Fallback' : 'Online'}</span>
              </div>

              <button
                type="button"
                onClick={handleToggleFullscreen}
                aria-label={isFullscreen ? 'Exit Fullscreen' : 'Expand Map Fullscreen'}
                className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 transition-colors"
                title={isFullscreen ? 'Exit Fullscreen' : 'Expand Map Fullscreen'}
              >
                {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* Leaflet Map Frame */}
          <div
            className={`rounded-xl overflow-hidden border border-slate-200 relative bg-slate-900 ${isFullscreen ? 'flex-1 min-h-[480px]' : 'h-[540px]'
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

          {/* Layer Legend */}
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2 text-xs">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-200 pb-2">
              <div className="flex items-center gap-2">
                <span className="font-bold text-slate-900">{legend.title}</span>
                <span className="px-2 py-0.5 rounded text-[11px] bg-white text-teal-800 border border-slate-200 font-medium">
                  Unit: {legend.unit}
                </span>
              </div>
              <span className="text-[11px] text-slate-600">{activeLayerConfig.description}</span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2 pt-1">
              {legend.ranges.map((r) => (
                <div key={r.label} className="p-2 rounded-lg bg-white border border-slate-200 text-[11px] space-y-0.5">
                  <div className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: r.color }} />
                    <strong className="text-slate-900 font-semibold truncate">{r.label}</strong>
                  </div>
                  <div className="text-slate-500 text-[10px]">{r.rangeText}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Accessible City Directory */}
        <div className="lg:col-span-4 space-y-6">
          <div className="bw-card rounded-2xl p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <MapPin className="w-4 h-4 text-teal-700" />
                <span>Cities Directory</span>
              </h2>
              <span className="text-xs text-slate-500">{GLOBAL_MONITORING_CITIES.length} cities</span>
            </div>

            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Filter cities or countries..."
                aria-label="Filter stations by city or country"
                value={searchFilter}
                onChange={(e) => setSearchFilter(e.target.value)}
                className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-teal-600"
              />
            </div>

            <div className="space-y-2 max-h-[380px] overflow-y-auto pr-1">
              {filteredCities.map((c) => {
                const isSelected = isLocationSelected(c, profile.location);
                const displayValue = isSelected ? mapVM.displayAqiText : (c.aqi ?? '--');
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() =>
                      selectLocation({
                        name: c.name,
                        country: c.country,
                        latitude: c.latitude,
                        longitude: c.longitude,
                      })
                    }
                    className={`w-full text-left p-3 rounded-xl border text-xs flex items-center justify-between transition-colors ${isSelected
                      ? 'bg-teal-50 border-teal-600 text-slate-900 font-semibold'
                      : 'bg-white border-slate-200 text-slate-700 hover:border-slate-300 hover:bg-slate-50'
                      }`}
                  >
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="text-slate-900 font-semibold">{c.name}</span>
                        {isSelected && <span className="w-2 h-2 rounded-full bg-teal-600" />}
                      </div>
                      <span className="text-[11px] text-slate-500">
                        {c.country} · {isSelected ? (isDemonstrationData ? 'Sample ref' : 'Active') : 'Preset ref'}
                      </span>
                    </div>
                    <div className="text-right">
                      <span className="text-sm font-bold text-slate-900 block">{displayValue}</span>
                      <span className="text-[10px] text-slate-500">AQI</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="bw-card-subtle rounded-2xl p-5 space-y-2.5 text-xs">
            <h3 className="font-bold text-slate-900 flex items-center gap-1.5">
              <Info className="w-4 h-4 text-teal-700" />
              <span>About Map Data</span>
            </h3>
            <p className="text-slate-600 leading-relaxed">
              Readings use the CPCB 2014 AQI scale computed from Open-Meteo’s atmospheric model grid. Preset city figures in the directory are reference baselines until you select a city to load its current reading.
            </p>
            <div className="pt-2 border-t border-slate-200 text-[11px] text-slate-500">
              Basemap: {TILE_PROVIDERS[activeProviderId]?.name || 'Esri Cartography'}
            </div>
          </div>
        </div>
      </div>

      {/* Historical Modeled Trends, US EPA Context & Nearby Physical Stations */}
      <HistoricalTrendsPanel />
    </div>
  );
}
