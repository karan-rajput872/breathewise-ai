# BREATHEWISE AI — EARTH AND GIS BROWSER VERIFICATION
## Photorealistic 3D Earth, Tile Providers & Geospatial Synchronization Audit

**WebGL Component**: `src/components/earth/InteractiveEarth.tsx`
**GIS Component**: `src/components/map/LeafletAirMap.tsx`
**Browser Status**: Verified in Local Dev Environment (`http://localhost:3000`)

---

### 1. 3D WebGL Earth Visual & Interaction Verification

1. **Planetary Surface Shading**:
   - High-resolution normal map (`earth_normal_2048.jpg`) successfully perturbs surface normals, creating elevation relief across the Himalayas, Andes, and oceanic ridges.
   - Schlick Fresnel ocean reflection creates specular sun glints that scale with grazing angles, while continents remain non-specular.
   - Golden-hour atmospheric terminator twilight smoothly transitions daylight into warm amber civilizational city clusters.
2. **Cloud & Atmospheric Shell**:
   - Independent cloud sphere (`radius * 1.012`) drifts differentially at `0.0014` rad/frame.
   - Rayleigh scattering shell produces an electric-cyan sunward limb and deep indigo unlit limb.
3. **Occlusion & Marker Tracking**:
   - Pinned numbered circular badges over 19 global stations project onto 2D screen space with strict front-hemisphere occlusion ($\mathbf{v} \cdot \mathbf{n} > 0.08$).
   - Selected city displays a golden sunburst ring and floating telemetry card with AQI, temperature, humidity, and wind.
4. **Cinematic Damping & Shortest-Angle Rotation**:
   - Globe rotates at `0.0009` rad/frame during idle orbit.
   - Smooth focus transitions interpolate along the shortest spherical angular delta with a lerp damping factor of `0.048`.

---

### 2. GIS Explorer & Basemap Tile Engine Verification

1. **Basemap Providers & Watermark Elimination**:
   - **Primary Provider**: Esri World Dark Gray Canvas (`Canvas/World_Dark_Gray_Base` + `World_Dark_Gray_Reference` overlay) loads cleanly without CARTO API key watermarks.
   - **Fallback Provider**: OpenStreetMap Standard with automatic error detection (triggers if $\ge 5$ tile errors occur).
   - **Attribution**: Esri and OpenStreetMap attributions are visible and compliant with open cartography licenses.
2. **7 Multi-Pollutant Layers**:
   - All 7 species (`AQI`, `PM2.5`, `PM10`, `NO2`, `SO2`, `CO`, `O3`) toggle dynamically.
   - Vector circle markers recolor according to statutory CPCB breakpoint ranges.
   - Dynamic legend updates with layer-specific measurement units ($\mu g/m^3$, $mg/m^3$, AQI Index).
3. **Location Synchronization**:
   - Selecting a station in the GIS Explorer or Station Directory updates the global `ProfileContext` and rotates the 3D Earth to the selected coordinates.
