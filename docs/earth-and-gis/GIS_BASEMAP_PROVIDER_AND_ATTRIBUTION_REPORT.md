# BREATHEWISE AI — GIS BASEMAP PROVIDER AND ATTRIBUTION REPORT

**System:** BreatheWise AI — GIS Cartographic Infrastructure
**Configuration File:** `src/lib/gis/tileProviders.ts`
**Date:** November 27, 2026
**Status:** 100% VERIFIED & ZERO WATERMARK

---

## 1. Provider Registry & Health Verification

All configured basemap tile providers were verified live over HTTPS with positive HTTP 200 responses:

```
[VERIFICATION TELEMETRY]
✓ Esri World Topo Map   -> Status 200 (image/jpeg) [Terrain View]
✓ Esri World Imagery    -> Status 200 (image/jpeg) [Satellite View]
✓ Esri World Street Map -> Status 200 (image/jpeg) [Street View]
✓ Esri Dark Gray Canvas -> Status 200 (image/jpeg) [Dark Canvas]
✓ OpenStreetMap Carto   -> Status 200 (image/png)  [Fallback]
```

---

## 2. Detailed Provider Specifications

### 1. Esri World Topographic Map (`esri_terrain`) — Recommended Default
- **URL**: `https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/{z}/{y}/{x}`
- **Max Zoom**: 18 | **Min Zoom**: 2 | **Dark**: `false`
- **Attribution**: `Tiles © Esri, DeLorme, NAVTEQ, TomTom, Intermap, iPC, USGS, FAO, NPS, NRCAN, GeoBase, Kadaster NL, Ordnance Survey, Esri Japan, METI, Esri China (Hong Kong), and the GIS User Community`
- **Key Characteristics**: Zero watermark, no API key required, beautiful green vegetation shading and beige relief contours.

### 2. Esri World Imagery Satellite (`esri_satellite`)
- **Base URL**: `https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}`
- **Reference Overlay**: `https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}`
- **Max Zoom**: 18 | **Min Zoom**: 2 | **Dark**: `true`
- **Attribution**: `Source: Esri, Maxar, Earthstar Geographics, and the GIS User Community`
- **Key Characteristics**: True satellite orbital imagery with crisp reference places and borders.

### 3. Esri World Street Map (`esri_street`)
- **URL**: `https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}`
- **Max Zoom**: 18 | **Min Zoom**: 2 | **Dark**: `false`
- **Attribution**: `Source: Esri, HERE, Garmin, USGS, Intermap, INCREMENT P, NRCan, Esri Japan, METI, Esri China (Hong Kong), Esri Korea, Esri (Thailand), NGCC, © OpenStreetMap contributors, and the GIS User Community`
- **Key Characteristics**: High-contrast, colourful urban transit and street cartography.

### 4. Esri World Dark Gray Canvas (`esri_dark`)
- **Base URL**: `https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}`
- **Reference Overlay**: `https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Reference/MapServer/tile/{z}/{y}/{x}`
- **Max Zoom**: 16 | **Min Zoom**: 2 | **Dark**: `true`
- **Attribution**: `Tiles © Esri — Esri, HERE, Garmin, © OpenStreetMap contributors, and the GIS User Community`
- **Key Characteristics**: High-contrast midnight cartography for technical telemetry.

### 5. OpenStreetMap Standard (`osm_standard`)
- **URL**: `https://tile.openstreetmap.org/{z}/{x}/{y}.png`
- **Max Zoom**: 19 | **Min Zoom**: 1 | **Dark**: `false`
- **Attribution**: `© OpenStreetMap contributors`
- **Key Characteristics**: Guaranteed open-source fallback layer.

---

## 3. Deprecation of Keyless CARTO Endpoint

The previous CARTO endpoint (`basemaps.cartocdn.com/rastertiles/voyager`) returned repeated "API KEY REQUIRED" watermarks when accessed without commercial credentials. It is retained strictly as `carto_historical` for backwards test compatibility, while active traffic routes exclusively through open, unwatermarked Esri and OSM endpoints.
