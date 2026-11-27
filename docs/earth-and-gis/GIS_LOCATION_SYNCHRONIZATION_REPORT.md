# BREATHEWISE AI — GIS LOCATION SYNCHRONIZATION REPORT

## 1. Two-Way State Binding Architecture

BreatheWise AI ensures two-way geospatial synchronization between the 3D Planetary Earth (`InteractiveEarth.tsx`), the GIS Leaflet Map (`LeafletAirMap.tsx`), and the household context (`AirDataContext` / `ProfileContext`):

```
                       +-----------------------+
                       |    ProfileContext     |
                       |  (Single Source of    |
                       |        Truth)         |
                       +-----------------------+
                               /       \
                              v         v
+-------------------------------+     +-------------------------------+
|       InteractiveEarth        | <-> |         LeafletAirMap         |
|  - 3D Spherical Coordinate    |     |  - 2D Leaflet flyTo([lat,lon])|
|  - Shortest-arc Euler lerp    |     |  - Marker highlight & pulse   |
|  - Pinned 3D badge click      |     |  - Redesigned popup auto-open |
+-------------------------------+     +-------------------------------+
```

---

## 2. Interaction Flows Verified

### 2.1 Earth-to-Map Navigation
- When a user clicks a city pin on the 3D Earth (or selects from `StationSelector`), `selectLocation()` updates `profile.location`.
- Navigating to `/explorer` immediately centers the Leaflet map on that exact latitude and longitude with an animated `flyTo()`.
- The active city marker receives a pulse ring, and the detailed environmental popup automatically opens.

### 2.2 Map-to-Earth Navigation
- Clicking any of the 18 other background city dots on the map triggers `otherMarker.on('click')` or the "Select as Active Household Station" popup button.
- `selectLocation()` updates the global active city.
- Returning to `/` (Homepage) automatically triggers the 3D Earth to calculate the shortest angular path and rotate smoothly to the newly selected city coordinates.

---

## 3. Loop Prevention & Stale Closure Mitigation

- **Refs for Ongoing Transitions**: `isTransitioningRef` and `mapInstanceRef` prevent race conditions and infinite update loops.
- **Delta Threshold Guard**: `Math.abs(currentCenter.lat - lat) + Math.abs(currentCenter.lng - lon) > 0.05` ensures the map does not trigger jarring camera resets during minor state refreshes.
