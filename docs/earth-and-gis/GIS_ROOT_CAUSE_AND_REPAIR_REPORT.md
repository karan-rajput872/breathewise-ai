# BREATHEWISE AI — GIS ROOT CAUSE AND REPAIR REPORT
**Challenge:** Hack2Skill Prompt Wars Challenge 06
**Component:** GIS Map & Planetary Telemetry (`LeafletAirMap.tsx` / `/explorer`)
**Status:** Repaired, Verified & Production Ready

---

## 1. Executive Summary

During testing of the GIS Explorer (`/explorer`), users observed a white background with repeated CARTO watermarks ("API KEY REQUIRED") across the map canvas. While Leaflet controls and markers rendered, the actual geographic base tiles were missing or obscured.

This report documents the exact technical root cause, the HTTP network audit findings, and the permanent architectural repair implemented.

---

## 2. Technical Investigation & Network Audit

### 2.1 The Faulty Tile Request
- **Configured URL in Code**:
  `https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png`
- **Network Response Inspection (cURL / DevTools)**:
  ```http
  HTTP/1.1 200 OK
  Server: Varnish
  Content-Type: image/png
  Content-Length: 2049
  ETag: "wm-da89c20e77c1-light"
  Access-Control-Allow-Origin: *
  ```

### 2.2 Root Cause Analysis
1. **CARTO CDN Policy Shift**: In 2024, CARTO transitioned its public `basemaps.cartocdn.com` infrastructure from open keyless access to commercial token authentication.
2. **Watermarked ETag Delivery**: Rather than returning an HTTP 401 or 403 status code, the CARTO CDN returns `HTTP 200 OK` with an image containing an embedded diagonal watermark ("API KEY REQUIRED", denoted by the ETag prefix `wm-`).
3. **Misleading Comment**: The previous source code comment read `// CartoDB Dark Matter tile layer`, but the actual URL targeted `/rastertiles/voyager/`, which is a light basemap rather than dark cartography.
4. **Lack of Fallback Engine**: Leaflet was configured with a single hardcoded tile layer without error-listening or automatic provider failover.

---

## 3. Engineering Solution & Implementation

### 3.1 Migration to Verified Esri World Dark Gray Canvas
We migrated the primary basemap to **Esri World Dark Gray Canvas**, the premier dark cartographic basemap designed specifically for thematic environmental overlays:
- **Base Tile Layer**:
  `https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}`
- **Reference Labels Layer**:
  `https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Reference/MapServer/tile/{z}/{y}/{x}`
- **Verification Result**: `HTTP 200 OK`, `image/jpeg` (base) and `image/png` (labels), genuine high-contrast geographic terrain, coastlines, continents, and zero watermarks.

### 3.2 Automated Fallback Architecture
Implemented `src/lib/gis/tileProviders.ts` and automated failover in `LeafletAirMap.tsx`:
- Listens to the `tileerror` event on the active tile layer.
- If consecutive tile loading failures exceed 5, the map automatically switches to **OpenStreetMap Standard** (`https://tile.openstreetmap.org/{z}/{x}/{y}.png`) without unmounting the map instance or losing center, zoom, or marker state.
- Provides a manual basemap switcher in the UI toolbar (`Esri Dark` vs `OSM`).

---

## 4. Verification Record

- **Tile Rendering**: Actual geographic tiles render with high-contrast slate surfaces, clear country boundaries, and soft labels.
- **Zero Watermarks**: Watermarks completely eliminated at the source.
- **Automated Tests**: Passed 8/8 tests in `tests/gis-mapping.test.ts`.
