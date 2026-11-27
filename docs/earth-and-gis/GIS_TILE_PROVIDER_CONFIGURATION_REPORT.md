# BREATHEWISE AI — GIS TILE PROVIDER CONFIGURATION REPORT

## 1. Centralized Provider Engine Architecture

To eliminate scattered hardcoded URLs, all map providers are managed in `src/lib/gis/tileProviders.ts`:

```typescript
export interface TileProvider {
  id: string;
  name: string;
  type: 'base' | 'composite';
  url: string;
  referenceUrl?: string;
  attribution: string;
  subdomains?: string;
  maxZoom: number;
  minZoom: number;
  isDark: boolean;
  notes: string;
}
```

---

## 2. Configured Tile Providers

### 2.1 Primary Provider: Esri World Dark Gray Canvas
- **Identifier**: `esri_dark`
- **Base URL**: `https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}`
- **Reference URL**: `https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Reference/MapServer/tile/{z}/{y}/{x}`
- **Attribution**: `Tiles &copy; Esri &mdash; Esri, HERE, Garmin, &copy; OpenStreetMap contributors, and the GIS User Community`
- **Zoom Range**: Minimum 2, Maximum 16.
- **Authentication**: Free public open endpoint under Esri Master License Agreement. No API key required.
- **Design Merits**: Muted charcoal landmasses (`#22252a`) and deep slate water bodies (`#14171c`) provide the highest possible contrast for red/orange/green CPCB AQI markers.

### 2.2 Fallback Provider: OpenStreetMap Standard
- **Identifier**: `osm_standard`
- **URL**: `https://tile.openstreetmap.org/{z}/{x}/{y}.png`
- **Attribution**: `&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors`
- **Zoom Range**: Minimum 1, Maximum 19.
- **Authentication**: Free open tile service complying with OpenStreetMap Tile Usage Policy.
- **User-Agent Compliance**: Follows standard caching rules (`max-age=86400`).

---

## 3. Intelligent Fallback Workflow

```
[Leaflet TileLayer: esri_dark]
             |
   (tileerror event fired)
             |
  Count >= 5 consecutive errors?
     /               \
   YES                NO
    |                  |
Switch to        Continue loading
osm_standard     and decrement counter
    |
Preserve map center [lat, lon]
Preserve zoom level
Preserve active marker & popups
Notify UI toolbar -> Badge: "Fallback"
```
