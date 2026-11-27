# BREATHEWISE AI — EARTH VISUAL QUALITY REPORT

## 1. Overview
The BreatheWise AI 3D Earth visualization (`src/components/earth/InteractiveEarth.tsx`) has been engineered to deliver a photorealistic planetary experience directly inspired by NASA scientific visualizations and the reference environmental intelligence UI.

---

## 2. Visual Layer Specifications

### 2.1 Earth Surface Albedo & Relief
- **Texture**: NASA Visible Earth / Blue Marble 2048x1024 satellite composite.
- **Color Grading**: Natural ocean indigo (`#061329`) and accurate continental terrain without oversaturated neon blues.
- **Topographical Relief**: Normal mapping simulates mountain ranges (Himalayas, Andes, Alps) and oceanic trenches under grazing light.

### 2.2 Advanced Day/Night Terminator System
- **Illumination Vector**: `sunDirectionView = normalize(vec3(-1.0, 0.45, 0.75))` creates cinematic top-left illumination matching the reference photo.
- **Twilight Transition**: `smoothstep(-0.18, 0.22, sunDot)` calculates a continuous physical twilight boundary.
- **Night City Lights**: NASA Black Marble 2K emission texture boosted in the golden-amber spectrum (`vec3(1.35, 1.15, 0.82)`), smoothly attenuated on the daylight hemisphere (`1.0 - smoothstep(-0.25, 0.08, sunDot)`).
- **Ocean Specular Glint**: Blinn-Phong reflection model (`pow(specAngle, 40.0) * 1.5`) reflects sunlight off water surfaces while leaving landmasses diffuse.

### 2.3 Independent Differential Cloud Sphere
- **Geometry**: Concentric sphere at `radius = 2.378` (`1.012x` surface radius).
- **Rotation Dynamics**: Rotates independently at `+0.0022 rad/frame` differential speed relative to crust.
- **Lighting Response**: Clouds receive directional solar lighting and fade into dark twilight on the night side.

### 2.4 Atmospheric Rayleigh Scattering Halo
- **Back-Side Fresnel Shell**: Inverted sphere (`radius = 2.45`) with `THREE.BackSide` rendering.
- **Color Gradient**: Electric cyan-blue (`#00f0ff` to `#38bdf8`) on the day limb transitioning into deep cosmic sapphire (`#01112b`) on the night limb.
- **Mathematical Formula**: `fresnel = pow(1.0 - max(dot(normal, viewDir), 0.0), 3.2);`

### 2.5 Deep Space Cosmic Environment
- **Procedural 3D Starfield**: 1,200 particle vertices distributed between radii 360 and 580.
- **Color Temperature**: 70% pure white (`#ffffff`), 18% cool blue-white (`#93c5fd`), 12% warm amber (`#fde68a`).
- **Anamorphic Sun Flare**: Top-left subtle lens flare with 25-degree anamorphic streak.

---

## 3. Geospatial Accuracy & Interaction Quality

### 3.1 Strict Hemisphere Marker Occlusion
Markers on the dark/far side of the globe are strictly occluded using vector dot product:
$$\mathbf{n} \cdot \mathbf{v}_{\text{camera}} > 0.05$$
This prevents see-through artifacts and ensures pins are only visible when on the front hemisphere.

### 3.2 Marker Interaction & Hover Tooltips
- **Unselected Markers**: High-contrast circular numbered badges with AQI value. Hovering reveals a sleek floating glassmorphism tooltip with city name and country.
- **Selected Marker**: Pulsing golden sunburst ring (`animate-ping`) with high-visibility badge matching active location.
- **Interactive Popup**: Synchronized glassmorphism card floating over the globe displaying city name, AQI, dominant pollutant, temperature, humidity, and wind speed.
- **Navigation Controls**: 3D Globe / IQ Air Map toggle, Zoom In (+), Zoom Out (-), Center / Reset View, and Auto-Rotation toggle.
