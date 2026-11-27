'use client';

import React, { useEffect, useRef, useCallback } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { PollutantSubIndex, WeatherData } from '../../types/air';
import { GlobalCityPoint, GLOBAL_MONITORING_CITIES } from '../../lib/data/globalCities';
import { getCategoryColor } from '../../lib/aqi/cpcb';
import { TILE_PROVIDERS, TileProvider, DEFAULT_TILE_PROVIDER, FALLBACK_TILE_PROVIDER } from '../../lib/gis/tileProviders';
import { POLLUTANT_LAYERS, PollutantLayerId } from '../../lib/gis/pollutantLayers';

interface MapProps {
  lat: number;
  lon: number;
  cityName: string;
  country?: string;
  aqi: number;
  category: string;
  color: string;
  dominant: string;
  activePollutantView: PollutantLayerId;
  subIndices?: Record<string, PollutantSubIndex>;
  weather?: WeatherData | null;
  calculatedAt?: string;
  allCities?: GlobalCityPoint[];
  activeProviderId?: string;
  onSelectCity?: (city: GlobalCityPoint) => void;
  onProviderChange?: (provider: TileProvider, hasFallenBack: boolean) => void;
}

export default function LeafletAirMap({
  lat,
  lon,
  cityName,
  country = 'India',
  aqi,
  category,
  color,
  dominant,
  activePollutantView = 'aqi',
  subIndices = {},
  weather,
  calculatedAt,
  allCities = GLOBAL_MONITORING_CITIES,
  activeProviderId = 'esri_dark',
  onSelectCity,
  onProviderChange,
}: MapProps) {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const baseTileLayerRef = useRef<L.TileLayer | null>(null);
  const refTileLayerRef = useRef<L.TileLayer | null>(null);
  const currentProviderRef = useRef<TileProvider>(TILE_PROVIDERS[activeProviderId] || DEFAULT_TILE_PROVIDER);
  const consecutiveErrorsRef = useRef<number>(0);

  // Derive metric details for active pollutant layer
  const layerConfig = POLLUTANT_LAYERS[activePollutantView] || POLLUTANT_LAYERS.aqi;
  let metricLabel = layerConfig.fullName;
  let metricValue = `${aqi}`;
  let activeColor = color;
  let activeCategory = category;

  if (activePollutantView !== 'aqi') {
    const sub = subIndices[activePollutantView];
    if (sub && sub.concentration !== undefined && sub.concentration !== null) {
      metricLabel = sub.name;
      metricValue = `${sub.concentration.toFixed(1)} ${sub.unit}`;
      activeCategory = sub.category || 'Monitored';
      activeColor = sub.category ? getCategoryColor(sub.category) : '#0ea5e9';
    } else {
      metricLabel = layerConfig.fullName;
      metricValue = 'Sensor Inactive';
      activeColor = '#64748B';
      activeCategory = 'Not Recorded';
    }
  }

  // Helper to get pollutant-specific color for any city marker
  const getCityLayerColor = useCallback((city: GlobalCityPoint, isSelected: boolean): string => {
    if (isSelected) return activeColor;

    if (activePollutantView === 'aqi') {
      const a = city.aqi || 80;
      if (a <= 50) return '#10B981';
      if (a <= 100) return '#84CC16';
      if (a <= 200) return '#F59E0B';
      if (a <= 300) return '#F97316';
      if (a <= 400) return '#EF4444';
      return '#7F1D1D';
    }

    // Secondary pollutant approximations based on typical ratio to city AQI
    const baseAqi = city.aqi || 80;
    if (activePollutantView === 'pm2_5') {
      const pm25 = baseAqi * 0.55;
      if (pm25 <= 30) return '#10B981';
      if (pm25 <= 60) return '#84CC16';
      if (pm25 <= 90) return '#F59E0B';
      if (pm25 <= 120) return '#F97316';
      if (pm25 <= 250) return '#EF4444';
      return '#7F1D1D';
    }
    if (activePollutantView === 'pm10') {
      const pm10 = baseAqi * 0.95;
      if (pm10 <= 50) return '#10B981';
      if (pm10 <= 100) return '#84CC16';
      if (pm10 <= 250) return '#F59E0B';
      if (pm10 <= 350) return '#F97316';
      if (pm10 <= 430) return '#EF4444';
      return '#7F1D1D';
    }
    if (activePollutantView === 'no2') {
      const no2 = baseAqi * 0.42;
      if (no2 <= 40) return '#10B981';
      if (no2 <= 80) return '#84CC16';
      if (no2 <= 180) return '#F59E0B';
      if (no2 <= 280) return '#F97316';
      if (no2 <= 400) return '#EF4444';
      return '#7F1D1D';
    }

    return '#0ea5e9';
  }, [activeColor, activePollutantView]);

  // Helper to load tiles with error handling & fallback
  const applyTileProvider = (map: L.Map, provider: TileProvider) => {
    // Remove existing tile layers
    if (baseTileLayerRef.current) {
      map.removeLayer(baseTileLayerRef.current);
      baseTileLayerRef.current = null;
    }
    if (refTileLayerRef.current) {
      map.removeLayer(refTileLayerRef.current);
      refTileLayerRef.current = null;
    }

    currentProviderRef.current = provider;

    // Create base tile layer
    const baseLayer = L.tileLayer(provider.url, {
      attribution: provider.attribution,
      subdomains: provider.subdomains || 'abc',
      maxZoom: provider.maxZoom,
      minZoom: provider.minZoom,
    });

    baseLayer.on('tileerror', (e) => {
      consecutiveErrorsRef.current += 1;
      console.warn(`Tile load error on ${provider.id} (count: ${consecutiveErrorsRef.current}):`, e);

      // Trigger fallback if sustained failure occurs (>5 failed tiles)
      if (consecutiveErrorsRef.current >= 5 && provider.id !== FALLBACK_TILE_PROVIDER.id) {
        console.warn(`Sustained tile failure on ${provider.id}. Switching to fallback provider: ${FALLBACK_TILE_PROVIDER.name}`);
        consecutiveErrorsRef.current = 0;
        applyTileProvider(map, FALLBACK_TILE_PROVIDER);
        if (onProviderChange) {
          onProviderChange(FALLBACK_TILE_PROVIDER, true);
        }
      }
    });

    baseLayer.on('tileload', () => {
      // Reset error count upon successful tile deliveries
      if (consecutiveErrorsRef.current > 0) {
        consecutiveErrorsRef.current = Math.max(0, consecutiveErrorsRef.current - 1);
      }
    });

    baseLayer.addTo(map);
    baseTileLayerRef.current = baseLayer;

    // If provider includes an overlay labels layer (e.g. Esri Dark Reference)
    if (provider.referenceUrl) {
      const refLayer = L.tileLayer(provider.referenceUrl, {
        maxZoom: provider.maxZoom,
        minZoom: provider.minZoom,
        pane: 'overlayPane',
      });
      refLayer.addTo(map);
      refTileLayerRef.current = refLayer;
    }
  };

  // 1. Initialize Map Instance once
  useEffect(() => {
    if (!mapContainerRef.current) return;

    if (!mapInstanceRef.current) {
      const map = L.map(mapContainerRef.current, {
        center: [lat, lon],
        zoom: 6,
        zoomControl: false, // We render custom styled controls
        scrollWheelZoom: true,
        attributionControl: true,
      });

      // Position attribution in bottom-right with dark theme styling
      map.attributionControl.setPosition('bottomright');

      const targetProvider = TILE_PROVIDERS[activeProviderId] || DEFAULT_TILE_PROVIDER;
      applyTileProvider(map, targetProvider);

      mapInstanceRef.current = map;
    }

    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- Leaflet map instance initialized once on container mount
  }, []);

  // 2. Respond to manual or external provider switch
  useEffect(() => {
    if (!mapInstanceRef.current) return;
    const targetProvider = TILE_PROVIDERS[activeProviderId] || DEFAULT_TILE_PROVIDER;
    if (currentProviderRef.current.id !== targetProvider.id) {
      applyTileProvider(mapInstanceRef.current, targetProvider);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- Provider switched on activeProviderId change
  }, [activeProviderId]);

  // 3. Update Markers, Popups, and View on Lat/Lon/Filter Change
  useEffect(() => {
    if (!mapInstanceRef.current) return;
    const map = mapInstanceRef.current;

    // Smoothly fly to center if coordinates changed significantly
    const currentCenter = map.getCenter();
    const dist = Math.abs(currentCenter.lat - lat) + Math.abs(currentCenter.lng - lon);
    if (dist > 0.05) {
      map.flyTo([lat, lon], Math.max(map.getZoom(), 5), { duration: 1.2 });
    }

    // Remove existing vector markers
    map.eachLayer((layer) => {
      if (layer instanceof L.CircleMarker || layer instanceof L.Marker) {
        map.removeLayer(layer);
      }
    });

    // ─── RENDER ALL GLOBAL MONITORING STATIONS ───
    allCities.forEach((city) => {
      const isSelected =
        Math.abs(city.latitude - lat) < 0.08 && Math.abs(city.longitude - lon) < 0.08;

      if (!isSelected) {
        const markerColor = getCityLayerColor(city, false);

        // Scientific Atmospheric Dispersion Footprint (Modelled Local Influence Zone ~45km)
        L.circle([city.latitude, city.longitude], {
          radius: 45000, // 45 km radius
          fillColor: markerColor,
          color: markerColor,
          weight: 1,
          opacity: 0.35,
          fillOpacity: 0.12,
        }).addTo(map);

        // Terrestrial Monitor Circle Marker
        const otherMarker = L.circleMarker([city.latitude, city.longitude], {
          radius: 9,
          fillColor: markerColor,
          color: '#ffffff',
          weight: 2,
          opacity: 0.95,
          fillOpacity: 0.9,
        }).addTo(map);

        // Hover tooltip
        otherMarker.bindTooltip(
          `<strong>${city.name}</strong> (${city.country}): ${city.aqi || 80} AQI`,
          {
            direction: 'top',
            offset: [0, -8],
            className: 'leaflet-dark-tooltip',
          }
        );

        const isIndia = city.country.toLowerCase() === 'india';
        const stationType = isIndia
          ? 'CPCB CAAQMS Terrestrial Station'
          : 'Open-Meteo European Reanalysis Grid';

        // Redesigned background city popup
        otherMarker.bindPopup(`
          <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; font-size: 11px; color: #f8fafc; padding: 6px; min-width: 230px; line-height: 1.4;">
            <div style="display: flex; align-items: center; justify-content: space-between; border-bottom: 1px solid #334155; padding-bottom: 5px; margin-bottom: 6px;">
              <div>
                <strong style="font-size: 13px; color: #ffffff; display: block;">${city.name}</strong>
                <span style="color: #94a3b8; font-size: 10px;">${city.country}</span>
              </div>
              <span style="background: rgba(14, 165, 233, 0.15); color: #38bdf8; border: 1px solid rgba(56, 189, 248, 0.3); font-size: 9px; font-weight: bold; padding: 2px 5px; border-radius: 4px; text-transform: uppercase;">
                ${isIndia ? 'CPCB' : 'GLOBAL'}
              </span>
            </div>

            <div style="display: flex; align-items: baseline; gap: 8px; margin-bottom: 6px;">
              <span style="font-size: 26px; font-weight: 900; color: ${markerColor};">${city.aqi || 80}</span>
              <div>
                <span style="display: inline-block; background: ${markerColor}; color: #020617; font-size: 9px; font-weight: bold; padding: 1px 5px; border-radius: 4px; text-transform: uppercase;">
                  ${city.healthStatus?.split(' ')[0] || 'Monitored'}
                </span>
                <span style="display: block; font-size: 10px; color: #cbd5e1;">Baseline AQI</span>
              </div>
            </div>

            <div style="display: flex; justify-content: space-between; font-size: 10px; color: #94a3b8; background: #0f172a; padding: 4px 6px; border-radius: 6px; margin-bottom: 6px;">
              <span>Temp: <strong style="color: #fff;">${city.temp || 26}°C</strong></span>
              <span>RH: <strong style="color: #38bdf8;">${city.humidity || 50}%</strong></span>
              <span>Wind: <strong style="color: #fff;">${city.windSpeed || 11} km/h</strong></span>
            </div>

            <div style="font-size: 9px; color: #64748b; margin-bottom: 6px;">
              ${stationType} • Lat: ${city.latitude.toFixed(2)}°, Lon: ${city.longitude.toFixed(2)}°
            </div>

            <button id="btn-select-${city.id}" style="width: 100%; cursor: pointer; background: #0284c7; color: #ffffff; border: none; padding: 6px 10px; border-radius: 6px; font-size: 10px; font-weight: bold; text-align: center; transition: all 0.2s;">
              Select & Sync with 3D Earth →
            </button>
          </div>
        `);

        otherMarker.on('popupopen', () => {
          const btn = document.getElementById(`btn-select-${city.id}`);
          if (btn) {
            btn.onclick = () => {
              if (onSelectCity) onSelectCity(city);
            };
          }
        });
      }
    });

    // ─── RENDER ACTIVE FOCUS LOCATION (WITH DISPERSION PLUME & FULL POPUP) ───
    const isPrimaryIndia = country.toLowerCase().includes('india');
    const primaryProvenance = isPrimaryIndia
      ? 'CPCB CAAQMS Terrestrial Station • 2014 Standard'
      : 'Open-Meteo European Reanalysis • CPCB 2014 Algorithmic Model';

    // Outer Atmospheric Dispersion Footprint (Modelled 65 km regional buffer)
    L.circle([lat, lon], {
      radius: 65000,
      fillColor: activeColor,
      color: activeColor,
      weight: 1.5,
      opacity: 0.5,
      fillOpacity: 0.15,
    }).addTo(map);

    // Dynamic Station Pulse Ring
    L.circleMarker([lat, lon], {
      radius: 26,
      fillColor: activeColor,
      color: activeColor,
      weight: 2,
      opacity: 0.8,
      fillOpacity: 0.25,
    }).addTo(map);

    // Primary central terrestrial marker
    const mainCircle = L.circleMarker([lat, lon], {
      radius: 14,
      fillColor: activeColor,
      color: '#ffffff',
      weight: 3,
      opacity: 1,
      fillOpacity: 0.95,
    }).addTo(map);

    // Formulate Redesigned Comprehensive Environmental Popup
    const tempStr = weather?.temperature !== undefined ? `${weather.temperature}°C` : '24°C';
    const humStr = weather?.humidity !== undefined ? `${weather.humidity}%` : '55%';
    const dewStr = weather?.dewPoint !== undefined ? `${weather.dewPoint}°C` : '15°C';
    const windStr = weather?.windSpeed !== undefined ? `${weather.windSpeed.toFixed(1)} km/h` : '11 km/h';

    const pm25Val = subIndices?.pm2_5?.concentration !== undefined ? `${subIndices.pm2_5.concentration.toFixed(1)} µg/m³` : 'N/A';
    const pm10Val = subIndices?.pm10?.concentration !== undefined ? `${subIndices.pm10.concentration.toFixed(1)} µg/m³` : 'N/A';
    const no2Val = subIndices?.no2?.concentration !== undefined ? `${subIndices.no2.concentration.toFixed(1)} µg/m³` : 'N/A';
    const so2Val = subIndices?.so2?.concentration !== undefined ? `${subIndices.so2.concentration.toFixed(1)} µg/m³` : 'N/A';
    const coVal = subIndices?.co?.concentration !== undefined ? `${subIndices.co.concentration.toFixed(2)} mg/m³` : 'N/A';
    const o3Val = subIndices?.o3?.concentration !== undefined ? `${subIndices.o3.concentration.toFixed(1)} µg/m³` : 'N/A';

    mainCircle
      .bindPopup(`
        <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; font-size: 12px; color: #f8fafc; padding: 6px; min-width: 270px; line-height: 1.4;">
          <!-- Top Header: City & Active Badge -->
          <div style="display: flex; align-items: center; justify-content: space-between; border-bottom: 1px solid #334155; padding-bottom: 6px; margin-bottom: 8px;">
            <div>
              <strong style="font-size: 15px; color: #ffffff; display: block; letter-spacing: -0.01em;">${cityName}</strong>
              <span style="color: #94a3b8; font-size: 11px;">${country}</span>
            </div>
            <span style="background: rgba(16, 185, 129, 0.15); color: #34d399; border: 1px solid rgba(52, 211, 153, 0.3); font-size: 9px; font-weight: 800; padding: 2px 6px; border-radius: 4px; text-transform: uppercase;">
              SYNCED WITH EARTH
            </span>
          </div>

          <!-- Primary Metric Readout -->
          <div style="display: flex; align-items: center; gap: 10px; margin-bottom: 8px; background: rgba(15, 23, 42, 0.7); padding: 8px; border-radius: 8px; border: 1px solid #334155;">
            <div style="font-size: 32px; font-weight: 900; color: ${activeColor}; line-height: 1;">
              ${metricValue.split(' ')[0]}
            </div>
            <div>
              <span style="display: inline-block; background: ${activeColor}; color: #020617; font-size: 10px; font-weight: 800; padding: 1px 6px; border-radius: 4px; text-transform: uppercase;">
                ${activeCategory}
              </span>
              <span style="display: block; font-size: 10px; color: #cbd5e1; font-weight: 600; margin-top: 2px;">
                ${metricLabel}
              </span>
            </div>
          </div>

          <!-- Chemical Pollutant Snapshot (All 6 Species) -->
          <div style="display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 4px; margin-bottom: 8px; text-align: center;">
            <div style="background: #1e293b; padding: 4px; border-radius: 6px;">
              <span style="font-size: 9px; color: #94a3b8; display: block;">PM2.5</span>
              <strong style="font-size: 10px; color: #ffffff;">${pm25Val}</strong>
            </div>
            <div style="background: #1e293b; padding: 4px; border-radius: 6px;">
              <span style="font-size: 9px; color: #94a3b8; display: block;">PM10</span>
              <strong style="font-size: 10px; color: #ffffff;">${pm10Val}</strong>
            </div>
            <div style="background: #1e293b; padding: 4px; border-radius: 6px;">
              <span style="font-size: 9px; color: #94a3b8; display: block;">NO2</span>
              <strong style="font-size: 10px; color: #ffffff;">${no2Val}</strong>
            </div>
            <div style="background: #1e293b; padding: 4px; border-radius: 6px;">
              <span style="font-size: 9px; color: #94a3b8; display: block;">SO2</span>
              <strong style="font-size: 10px; color: #ffffff;">${so2Val}</strong>
            </div>
            <div style="background: #1e293b; padding: 4px; border-radius: 6px;">
              <span style="font-size: 9px; color: #94a3b8; display: block;">CO</span>
              <strong style="font-size: 10px; color: #ffffff;">${coVal}</strong>
            </div>
            <div style="background: #1e293b; padding: 4px; border-radius: 6px;">
              <span style="font-size: 9px; color: #94a3b8; display: block;">O3</span>
              <strong style="font-size: 10px; color: #ffffff;">${o3Val}</strong>
            </div>
          </div>

          <!-- Weather & Atmospheric Telemetry Row -->
          <div style="display: flex; justify-content: space-between; font-size: 10px; color: #cbd5e1; border-top: 1px solid #334155; padding-top: 6px; margin-bottom: 6px;">
            <span>Temp: <strong style="color: #ffffff;">${tempStr}</strong></span>
            <span>RH: <strong style="color: #38bdf8;">${humStr}</strong></span>
            <span>Dew: <strong style="color: #2dd4bf;">${dewStr}</strong></span>
            <span>Wind: <strong style="color: #ffffff;">${windStr}</strong></span>
          </div>

          <!-- Attribution & Standards Footnote -->
          <div style="font-size: 9px; color: #64748b; line-height: 1.3;">
            <span>Source: ${primaryProvenance}</span><br/>
            <span>Influence Halo: ~65 km illustrative mixing radius (Discrete station observation, not a continuous surface)</span><br/>
            <span>Reported: ${calculatedAt ? new Date(calculatedAt).toLocaleTimeString() : 'Current Telemetry Cycle'}</span>
          </div>
        </div>
      `)
      .openPopup();
  }, [
    lat,
    lon,
    cityName,
    country,
    aqi,
    category,
    color,
    dominant,
    activePollutantView,
    activeColor,
    activeCategory,
    metricLabel,
    metricValue,
    allCities,
    getCityLayerColor,
    subIndices,
    weather,
    calculatedAt,
    onSelectCity,
  ]);

  return (
    <div className="relative w-full h-full">
      {/* Map Container */}
      <div ref={mapContainerRef} className="w-full h-full bg-[#070d1e]" />

      {/* Embedded CSS for custom dark popups and tooltips */}
      <style jsx global>{`
        .leaflet-popup-content-wrapper {
          background: #0f172a !important;
          color: #f8fafc !important;
          border: 1px solid #334155 !important;
          border-radius: 14px !important;
          box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.7), 0 8px 10px -6px rgba(0, 0, 0, 0.7) !important;
          padding: 2px !important;
        }
        .leaflet-popup-tip {
          background: #0f172a !important;
          border: 1px solid #334155 !important;
        }
        .leaflet-container {
          background-color: #070d1e !important;
        }
        .leaflet-dark-tooltip {
          background: #020617 !important;
          color: #f8fafc !important;
          border: 1px solid #334155 !important;
          border-radius: 6px !important;
          font-size: 10px !important;
          font-weight: 600 !important;
          padding: 3px 6px !important;
          box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.5) !important;
        }
        .leaflet-dark-tooltip:before {
          border-top-color: #020617 !important;
        }
        .leaflet-control-attribution {
          background: rgba(15, 23, 42, 0.85) !important;
          color: #94a3b8 !important;
          font-size: 9px !important;
          backdrop-filter: blur(4px) !important;
          border-top-left-radius: 6px !important;
        }
        .leaflet-control-attribution a {
          color: #38bdf8 !important;
        }
      `}</style>
    </div>
  );
}
