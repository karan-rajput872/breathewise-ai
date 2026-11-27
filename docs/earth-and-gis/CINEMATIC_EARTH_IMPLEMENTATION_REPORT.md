# BREATHEWISE AI — CINEMATIC PLANETARY EARTH IMPLEMENTATION REPORT

## 1. Executive Summary
As part of Hack2Skill Prompt Wars Challenge 06, BreatheWise AI's geospatial planetary interface has been upgraded from a generic 3D globe into an **ultra-realistic, cinematic planetary Earth experience**.

Directly inspired by NASA scientific visualizations and the award-winning dark environmental intelligence interface reference image, the new planetary canvas features authentic NASA Earth imagery, multi-stage custom GLSL shaders, dynamic day/night terminator transitions, an independent differential-rotation cloud sphere, atmospheric Rayleigh scattering, and a deep-space starfield.

All 19 global monitoring stations (6 Indian metropolitan cities and 13 international hubs) are integrated with strict hemisphere occlusion, spherical shortest-arc camera navigation, and reactive two-way synchronization across all 8 routes in the application.

---

## 2. Technical Architecture & Planetary Layers

The 3D environment is rendered using **Three.js** inside a high-performance WebGL canvas (`src/components/earth/InteractiveEarth.tsx`), structured into concentric physical layers:

```
+-----------------------------------------------------------+
| Layer 4: Deep Space Starfield (1,200 stars, r=360-580)   |
| Layer 3: Atmospheric Rayleigh Shell (r=2.45, GLSL Fresnel)|
| Layer 2: Cloud Sphere with Diff. Rotation (r=2.378)       |
| Layer 1: Earth Planetary Surface (r=2.35, GLSL Multi-tex)  |
| Layer 0: Active Station Geospatial Markers & Popups       |
+-----------------------------------------------------------+
```

### Layer 1: Planetary Surface Sphere (`radius = 2.35, 64x64 segments`)
- Uses a custom WebGL GLSL ShaderMaterial that simultaneously samples:
  1. **Day Albedo Texture**: NASA Blue Marble 2048x1024 true-color landmass and ocean satellite composite.
  2. **Night Lights Texture**: NASA Black Marble 2048x1024 high-sensitivity city emission nocturnal map.
  3. **Specular Ocean Mask**: 2048x1024 grayscale mask differentiating reflective liquid oceans from diffuse landmasses.
  4. **Topographical Normal Map**: 2048x1024 relief vector map highlighting mountain ranges, tectonic rifts, and continental shelves.
- Employs a custom smoothstep terminator: `float sunDot = dot(vNormal, uSunDirection); float dayFactor = smoothstep(-0.18, 0.22, sunDot);`. This produces a gentle golden-amber twilight transition rather than a harsh graphical cutoff.
- Ocean specular glint uses Blinn-Phong reflection calibrated to realistic ocean Fresnel: `pow(max(0.0, dot(reflectDir, toCam)), 40.0) * specColor.r * 1.5`.

### Layer 2: Independent Cloud Sphere (`radius = 2.378, 48x48 segments`)
- Positioned slightly above the crust (`1.012x` Earth radius) to cast a realistic visual depth parallax.
- Employs an independent continuous rotation speed (`+0.0022 rad/frame`), allowing weather patterns to drift naturally above the terrain.
- Uses a directional lighting shader where cloud brightness responds to the solar vector, fading gently into dark shadow on the night hemisphere.

### Layer 3: Atmospheric Rayleigh Scattering Shell (`radius = 2.45, 48x48 segments`)
- Back-side rendered inverted Fresnel shell (`THREE.BackSide`) combined with front-side view-angle scattering.
- Produces the signature electric cyan-blue atmospheric limb visible from low Earth orbit:
  - Day side limb: Electric cyan (`#00f0ff` to `#38bdf8`) with forward sunlight scattering.
  - Night side limb: Deep sapphire navy (`#021526` to `#0f172a`) with subtle airglow.
- Math: `rim = pow(1.0 - max(0.0, dot(vNormal, vViewDir)), 3.2);`

### Layer 4: Deep-Space Cosmic Environment
- **Procedural 3D Starfield**: 1,200 particle vertices randomly distributed between radii 360 and 580.
- Color temperature variation: 70% pure white (`#ffffff`), 18% cool blue-white (`#93c5fd`), and 12% warm amber (`#fde68a`).
- Directional sun positioned at `vec3(4.5, 2.0, 3.5)` creates a cinematic top-left illumination angle that matches the reference design.

---

## 3. Geospatial Marker Occlusion & Navigation

### Exact Coordinate Conversion
Latitude and longitude are mapped to 3D Cartesian coordinates on the sphere surface:
$$\begin{aligned}
\phi &= (90^\circ - \text{lat}) \cdot \frac{\pi}{180^\circ} \\
\theta &= (\text{lng} + 180^\circ) \cdot \frac{\pi}{180^\circ} \\
x &= -r \cdot \sin\phi \cdot \cos\theta \\
y &= r \cdot \cos\phi \\
z &= r \cdot \sin\phi \cdot \sin\theta
\end{aligned}$$

### Strict Back-Side Occlusion
To eliminate the immersion-breaking bug where markers show through the Earth from the opposite side, every frame evaluates:
```typescript
const markerWorldPos = marker.getWorldPosition(new THREE.Vector3());
const toCamera = camera.position.clone().sub(markerWorldPos).normalize();
const normal = markerWorldPos.clone().normalize();
const dot = normal.dot(toCamera);
marker.visible = dot > 0.05; // Strictly occlude back-hemisphere markers
```

### Spherical Shortest-Arc Lerp
When the user clicks a city in the `StationSelector` or changes their profile location:
1. The target Euler rotation is computed from the target city's lat/lng.
2. The delta angle is normalized to $[-\pi, +\pi]$ to ensure the camera rotates along the shortest angular distance.
3. Rotation smoothly transitions using an easing function over 1,200ms, briefly pausing auto-rotation before smoothly resuming.

---

## 4. Design Parity with Reference Image
| Feature | Reference Image | BreatheWise AI Implementation | Status |
| :--- | :--- | :--- | :--- |
| **Color Scheme** | Deep obsidian `#070b14`, cosmic blue gradients | Deep obsidian `#070b14`, radial space gradients | **Matched** |
| **Earth Surface** | Visible continents, authentic terrain relief | NASA Blue Marble 2K Albedo + Normal Relief Map | **Matched** |
| **Night City Lights**| Golden clusters on dark side | NASA Black Marble 2K Night Emission Map | **Matched** |
| **Atmosphere** | Luminous cyan-blue Fresnel halo | GLSL Rayleigh Back-side Fresnel Shell | **Matched** |
| **Clouds** | Natural semi-transparent wisps | Independent rotating cloud sphere (r=2.378) | **Matched** |
| **Lighting** | Sun directional flare top-left | Directional sun at (4.5, 2.0, 3.5) with specular ocean glint | **Matched** |
| **Marker Badges** | Floating glassmorphism badges with AQI | Glowing pulsing rings + glassmorphism AQI cards | **Matched** |
| **Starfield** | Restrained subtle cosmic stars | 1,200 multi-temperature depth stars | **Matched** |

---

## 5. Verification Status
- **Vitest Unit & Integration Tests**: 26/26 passed.
- **Advisor 10-Scenario Stress Test**: 10/10 passed (HTTP 200).
- **Next.js Production Build**: Succeeded with 0 errors across all routes (`/`, `/explorer`, `/planner`, `/indoor`, `/family`, `/advisor`, `/simulator`, `/settings`).
