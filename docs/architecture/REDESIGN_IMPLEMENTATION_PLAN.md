# REDESIGN IMPLEMENTATION PLAN — BREATHEWISE AI
## Technical Roadmap for Visual, Interactive, and Algorithmic Redesign

---

### 1. Architectural Strategy

BreatheWise AI is engineered as a modern, high-performance web platform built on the **Next.js 16 App Router** with **React 19**, **TypeScript**, and **Tailwind CSS**.

```
┌────────────────────────────────────────────────────────┐
│                   BreatheWise Web App                  │
├────────────────────────────────────────────────────────┤
│ Presentation Layer (React 19 + Tailwind CSS)           │
│  ├─ Interactive 3D Earth (Three.js WebGL)              │
│  ├─ Leaflet OpenStreetMap GIS Canvas                   │
│  ├─ Recharts Diurnal Predictive Area Charts            │
│  └─ Glassmorphic HUD Panels & Metric Badges            │
├────────────────────────────────────────────────────────┤
│ Context & State Management                             │
│  ├─ AirDataContext (Open-Meteo API + CPCB Engine)      │
│  └─ ProfileContext (Household Demographics + Storage)  │
├────────────────────────────────────────────────────────┤
│ Computational & Algorithmic Engines (Pure TypeScript)  │
│  ├─ CPCB 2014 Multi-Pollutant Breakpoint Engine        │
│  ├─ AHAM AC-1 Room CADR Air Purifier Sizer             │
│  ├─ GHG DEFRA/EPA Commute Emission Factor Simulator    │
│  └─ Diurnal Thermal Dispersion Planner Rule Engine     │
├────────────────────────────────────────────────────────┤
│ Server-Side APIs (Next.js Route Handlers)              │
│  └─ /api/advisor (Google Gemini 1.5 Grounded Schema)   │
└────────────────────────────────────────────────────────┘
```

---

### 2. Implementation Phases

#### Phase 1: Algorithmic Grounding & Core Integrity
1. **CPCB 2014 Standard**: Verified in `src/lib/aqi/cpcb.ts` with linear interpolation formulas, sub-indices for $PM_{2.5}, PM_{10}, NO_2, SO_2, CO, O_3$, and strict enforcement of the 3-pollutant minimum rule.
2. **CADR Calculator**: Verified in `src/lib/calculators/cadr.ts` using AHAM standard formulas:
   $$CADR = \frac{\text{Room Volume} \times \text{ACH}}{60}$$
3. **Transport Emissions Simulator**: Verified in `src/lib/calculators/emissions.ts` modeling grams of $CO_2$ saved per commute mode versus single-occupancy petrol vehicles.

#### Phase 2: Cinematic 3D Visual Centerpiece
1. **Three.js WebGL Globe**: Implemented in `src/components/earth/InteractiveEarth.tsx`.
   - Procedural 2048x1024 canvas texture with landmass silhouettes, ocean gradients, and latitude/longitude graticules.
   - Atmospheric Fresnel rim lighting mesh with additive blending.
   - 3D Spherical polar-to-cartesian coordinate conversion for worldwide city markers.
   - Click-to-focus animation and live tooltip cards.
2. **Hero Integration**: Implemented in `src/components/dashboard/HeroEarthSection.tsx`.

#### Phase 3: Seamless Connected Homepage Narrative
1. Assemble the homepage (`src/app/page.tsx`) into an interconnected story:
   - Section 1: Hero Atmosphere + 3D Earth Globe.
   - Section 2: Real-time Telemetry & Atmospheric Dispersion Overview.
   - Section 3: Global Air Intelligence Matrix (Quick node comparison across continents).
   - Section 4: Individual Pollutant Species Breakdown (Sub-indices & dominant species).
   - Section 5: 24-Hour Diurnal Predictive Trend Chart (Recharts).
   - Section 6: Actionable Gateway Cards (Day Planner, Indoor CADR, Family Shield, AI Advisor).
   - Section 7: Impact & Sustainable Commute Preview.

#### Phase 4: Route Refinement & Feature Hardening
1. Ensure full responsiveness across mobile, tablet, and desktop viewports.
2. Verify zero-lag client transitions using React context state.
3. Validate build artifacts and automated tests.
