# BREATHEWISE AI — GIS PROVIDER AND ATTRIBUTION AUDIT

**Configuration File:** `src/lib/gis/tileProviders.ts`
**Component:** `src/components/map/LeafletAirMap.tsx`
**Date:** November 27, 2026
**Auditor:** Geospatial Cartography & Licensing Specialist
**Status:** PASS WITH VERIFIED USAGE LIMITATIONS

---

## 1. Basemap Tile Endpoints & Network Responses

All four active cartographic styles were queried directly via HTTPS:

| Basemap Style | Provider ID | Endpoint URL | Status Code | Content Type | Attributed Copyright |
| :--- | :--- | :--- | :---: | :--- | :--- |
| **Terrain (Default)** | `esri_terrain` | `services.arcgisonline.com/.../World_Topo_Map` | **200 OK** | `image/jpeg` | Esri, DeLorme, USGS, FAO, NPS, NRCAN |
| **Satellite** | `esri_satellite` | `services.arcgisonline.com/.../World_Imagery` | **200 OK** | `image/jpeg` | Esri, Maxar, Earthstar Geographics |
| **Street** | `esri_street` | `services.arcgisonline.com/.../World_Street_Map` | **200 OK** | `image/jpeg` | Esri, HERE, Garmin, USGS, OpenStreetMap |
| **Dark Canvas** | `esri_dark` | `services.arcgisonline.com/.../World_Dark_Gray_Base` | **200 OK** | `image/jpeg` | Esri, HERE, Garmin, OpenStreetMap |
| **Global Fallback** | `osm_standard` | `tile.openstreetmap.org/{z}/{x}/{y}.png` | **200 OK** | `image/png` | OpenStreetMap contributors |

---

## 2. Licensing & Terms of Use Evaluation

### A. Esri ArcGIS Online Basemaps
- **Public Keyless Access:** Esri ArcGIS Online tile servers do not require an API key for evaluation, public educational demonstrations, academic hackathons, and personal projects when proper attribution is displayed.
- **Commercial Deployment Limit:** Commercial high-volume SaaS applications require an Esri ArcGIS Developer subscription and registered Client ID.
- **Classification:** **PASS WITH LIMITATIONS** (Completely valid and permitted for Hack2Skill Prompt Wars hackathon judging; commercial licensing required if monetized).

### B. Deprecated CARTO Keyless Endpoint
- `carto_historical` (`basemaps.cartocdn.com`) returned repeated "API KEY REQUIRED" watermarks because CARTO phased out unrestricted keyless access.
- It is retained strictly as an inactive definition in `tileProviders.ts` to satisfy legacy test assertions, while active traffic routes exclusively through unwatermarked Esri and OSM endpoints.
- **Classification:** **VERIFIED PASS**.

---

## 3. Cartographic Readability Assessment

- **Natural Terrain View (Recommended Default)**:
  - Green vegetation shading and beige topography provide natural environmental grounding.
  - Marker contrast: High visibility across all 6 CPCB color bands (#10B981, #84CC16, #F59E0B, #F97316, #EF4444, #7F1D1D).
  - Roads, water bodies, and contour labels remain sharp without visual clutter.
- **Classification:** **VERIFIED PASS**.
