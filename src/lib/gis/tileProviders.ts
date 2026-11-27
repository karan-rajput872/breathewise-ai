export interface TileProvider {
  id: string;
  name: string;
  styleCategory: 'terrain' | 'satellite' | 'street' | 'dark' | 'fallback' | 'deprecated';
  type: 'base' | 'composite';
  url: string;
  referenceUrl?: string; // Optional overlay labels layer
  attribution: string;
  subdomains?: string;
  maxZoom: number;
  minZoom: number;
  isDark: boolean;
  notes: string;
}

/**
 * Verified High-Quality Cartographic Tile Providers for BreatheWise AI GIS Explorer
 * Features 4 distinct views:
 * 1. Terrain View: Rich natural relief, forests, rivers, contours, and place names.
 * 2. Satellite View: High-resolution real satellite imagery with overlaid boundaries.
 * 3. Colourful Street View: Vibrant urban roads, highways, and place cartography.
 * 4. Dark Intelligence View: High-contrast midnight canvas for technical air telemetry.
 * Plus dependable OpenStreetMap fallback and deprecated historical reference.
 */
export const TILE_PROVIDERS: Record<string, TileProvider> = {
  esri_terrain: {
    id: 'esri_terrain',
    name: 'Natural Terrain & Topo (Recommended)',
    styleCategory: 'terrain',
    type: 'base',
    url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/{z}/{y}/{x}',
    attribution: 'Tiles &copy; Esri, DeLorme, NAVTEQ, TomTom, Intermap, iPC, USGS, FAO, NPS, NRCAN, GeoBase, Kadaster NL, Ordnance Survey, Esri Japan, METI, Esri China (Hong Kong), and the GIS User Community',
    maxZoom: 18,
    minZoom: 2,
    isDark: false,
    notes: 'Natural geographical terrain with green vegetation zones, beige mountain relief, water bodies, and contour labels. Beautiful and highly legible.',
  },
  esri_satellite: {
    id: 'esri_satellite',
    name: 'Satellite Observation',
    styleCategory: 'satellite',
    type: 'composite',
    url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
    referenceUrl: 'https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}',
    attribution: 'Source: Esri, Maxar, Earthstar Geographics, and the GIS User Community',
    maxZoom: 18,
    minZoom: 2,
    isDark: true,
    notes: 'Authentic high-resolution planetary satellite imagery from orbit with crisp reference boundaries.',
  },
  esri_street: {
    id: 'esri_street',
    name: 'Colourful Street Cartography',
    styleCategory: 'street',
    type: 'base',
    url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}',
    attribution: 'Source: Esri, HERE, Garmin, USGS, Intermap, INCREMENT P, NRCan, Esri Japan, METI, Esri China (Hong Kong), Esri Korea, Esri (Thailand), NGCC, &copy; OpenStreetMap contributors, and the GIS User Community',
    maxZoom: 18,
    minZoom: 2,
    isDark: false,
    notes: 'Vibrant, colourful road systems, transit corridors, and administrative geography.',
  },
  esri_dark: {
    id: 'esri_dark',
    name: 'Esri World Dark Gray Canvas',
    styleCategory: 'dark',
    type: 'composite',
    url: 'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}',
    referenceUrl: 'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Reference/MapServer/tile/{z}/{y}/{x}',
    attribution: 'Tiles &copy; Esri &mdash; Esri, HERE, Garmin, &copy; OpenStreetMap contributors, and the GIS User Community',
    maxZoom: 16,
    minZoom: 2,
    isDark: true,
    notes: 'Industry-standard dark thematic basemap specifically engineered for environmental data visualization. Reliable and free of API key watermarks.',
  },
  osm_standard: {
    id: 'osm_standard',
    name: 'OpenStreetMap Carto',
    styleCategory: 'fallback',
    type: 'base',
    url: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    maxZoom: 19,
    minZoom: 1,
    isDark: false,
    notes: 'Official global OpenStreetMap standard tile layer. Dependable worldwide coverage and fallback.',
  },
  carto_historical: {
    id: 'carto_historical',
    name: 'CARTO Basemap (Deprecated Keyless)',
    styleCategory: 'deprecated',
    type: 'base',
    url: 'https://a.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}.png',
    attribution: '&copy; OpenStreetMap contributors &copy; CARTO',
    subdomains: 'abcd',
    maxZoom: 19,
    minZoom: 1,
    isDark: false,
    notes: 'Deprecated endpoint returning CARTO watermark without dedicated commercial API credentials.',
  },
};

export const DEFAULT_TILE_PROVIDER = TILE_PROVIDERS.esri_dark;
export const FALLBACK_TILE_PROVIDER = TILE_PROVIDERS.osm_standard;
export const RECOMMENDED_TERRAIN_PROVIDER = TILE_PROVIDERS.esri_terrain;
