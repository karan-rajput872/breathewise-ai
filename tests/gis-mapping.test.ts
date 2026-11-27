import { describe, it, expect } from 'vitest';
import { TILE_PROVIDERS, DEFAULT_TILE_PROVIDER, FALLBACK_TILE_PROVIDER } from '../src/lib/gis/tileProviders';
import { POLLUTANT_LAYERS, PollutantLayerId } from '../src/lib/gis/pollutantLayers';
import { GLOBAL_MONITORING_CITIES } from '../src/lib/data/globalCities';

describe('GIS Mapping Engine & Cartographic Tile Validation', () => {
  describe('1. Tile Provider Configurations', () => {
    it('configures verified Esri World Dark Gray Canvas as the primary dark basemap', () => {
      expect(DEFAULT_TILE_PROVIDER.id).toBe('esri_dark');
      expect(DEFAULT_TILE_PROVIDER.url).toContain('{z}/{y}/{x}');
      expect(DEFAULT_TILE_PROVIDER.referenceUrl).toContain('World_Dark_Gray_Reference');
      expect(DEFAULT_TILE_PROVIDER.isDark).toBe(true);
      expect(DEFAULT_TILE_PROVIDER.maxZoom).toBeGreaterThanOrEqual(16);
      expect(DEFAULT_TILE_PROVIDER.attribution).toContain('Esri');
      expect(DEFAULT_TILE_PROVIDER.attribution).toContain('OpenStreetMap');
    });

    it('configures OpenStreetMap standard as the reliable fallback provider', () => {
      expect(FALLBACK_TILE_PROVIDER.id).toBe('osm_standard');
      expect(FALLBACK_TILE_PROVIDER.url).toContain('{z}/{x}/{y}.png');
      expect(FALLBACK_TILE_PROVIDER.attribution).toContain('OpenStreetMap');
      expect(FALLBACK_TILE_PROVIDER.maxZoom).toBeGreaterThanOrEqual(18);
    });

    it('flags deprecated keyless CARTO endpoint and distinguishes it from verified providers', () => {
      expect(TILE_PROVIDERS.carto_historical).toBeDefined();
      expect(TILE_PROVIDERS.carto_historical.notes).toContain('Deprecated');
    });
  });

  describe('2. Multi-Pollutant Layer Configurations & Legends', () => {
    const layerKeys: PollutantLayerId[] = ['aqi', 'pm2_5', 'pm10', 'no2', 'so2', 'co', 'o3'];

    it('provides complete configurations for all 7 atmospheric chemical and composite layers', () => {
      layerKeys.forEach((key) => {
        const layer = POLLUTANT_LAYERS[key];
        expect(layer).toBeDefined();
        expect(layer.id).toBe(key);
        expect(layer.fullName).toBeTruthy();
        expect(layer.unit).toBeTruthy();
        expect(layer.chemicalFormula).toBeTruthy();
        expect(layer.legend).toBeDefined();
        expect(layer.legend.ranges.length).toBe(6); // 6 CPCB categories
      });
    });

    it('enforces correct measurement units across distinct pollutant species', () => {
      expect(POLLUTANT_LAYERS.aqi.unit).toContain('AQI Index');
      expect(POLLUTANT_LAYERS.pm2_5.unit).toBe('µg/m³');
      expect(POLLUTANT_LAYERS.pm10.unit).toBe('µg/m³');
      expect(POLLUTANT_LAYERS.no2.unit).toBe('µg/m³');
      expect(POLLUTANT_LAYERS.so2.unit).toBe('µg/m³');
      expect(POLLUTANT_LAYERS.co.unit).toBe('mg/m³'); // Carbon Monoxide measured in mg/m³
      expect(POLLUTANT_LAYERS.o3.unit).toBe('µg/m³');
    });

    it('maintains authentic CPCB color codes across all layer legends', () => {
      layerKeys.forEach((key) => {
        const ranges = POLLUTANT_LAYERS[key].legend.ranges;
        expect(ranges[0].color).toBe('#10B981'); // Good (Green)
        expect(ranges[1].color).toBe('#84CC16'); // Satisfactory (Light Green)
        expect(ranges[2].color).toBe('#F59E0B'); // Moderate (Amber)
        expect(ranges[3].color).toBe('#F97316'); // Poor (Orange)
        expect(ranges[4].color).toBe('#EF4444'); // Very Poor (Red)
        expect(ranges[5].color).toBe('#7F1D1D'); // Severe (Maroon)
      });
    });
  });

  describe('3. Geospatial Stations & Provenance Verification', () => {
    it('contains all 19 global stations with valid geographic coordinates', () => {
      expect(GLOBAL_MONITORING_CITIES.length).toBe(19);

      GLOBAL_MONITORING_CITIES.forEach((city) => {
        expect(city.id).toBeTruthy();
        expect(city.name).toBeTruthy();
        expect(city.country).toBeTruthy();
        expect(city.latitude).toBeGreaterThanOrEqual(-90);
        expect(city.latitude).toBeLessThanOrEqual(90);
        expect(city.longitude).toBeGreaterThanOrEqual(-180);
        expect(city.longitude).toBeLessThanOrEqual(180);
      });
    });

    it('clearly differentiates between Indian CPCB stations and international coordinates', () => {
      const indianStations = GLOBAL_MONITORING_CITIES.filter((c) => c.country.toLowerCase() === 'india');
      const intlStations = GLOBAL_MONITORING_CITIES.filter((c) => c.country.toLowerCase() !== 'india');

      expect(indianStations.length).toBe(6);
      expect(intlStations.length).toBe(13);

      indianStations.forEach((c) => {
        expect(c.country).toBe('India');
      });
    });
  });
});
