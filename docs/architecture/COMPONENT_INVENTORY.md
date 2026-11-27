# COMPONENT INVENTORY — BREATHEWISE AI
## Exhaustive Registry of UI Components, Custom Hooks, and Mathematical Engines

---

### 1. Presentation & Visual Components

| Component | Path | Purpose | Key Props / Dependencies |
|---|---|---|---|
| `HeroEarthSection` | `src/components/dashboard/HeroEarthSection.tsx` | Atmospheric hero section containing 3D Earth and live local CPCB scorecard | `useAirData`, `useProfile`, `InteractiveEarth` |
| `InteractiveEarth` | `src/components/earth/InteractiveEarth.tsx` | WebGL 3D Globe with procedural continents, graticules, night lights, and city pins | Three.js, `GLOBAL_MONITORING_CITIES`, Raycaster |
| `AirOverview` | `src/components/dashboard/AirOverview.tsx` | Detailed air quality breakdown with CPCB gauge, weather, and dispersion data | `useAirData`, `useProfile` |
| `PollutantGrid` | `src/components/dashboard/PollutantGrid.tsx` | Responsive cards for each chemical pollutant ($PM_{2.5}, PM_{10}, NO_2, SO_2, CO, O_3$) | `useAirData`, `getCategoryColor` |
| `TrendChart` | `src/components/dashboard/TrendChart.tsx` | 24-hour predictive PM2.5 area trendline and diurnal wind speed correlation | `Recharts`, `useAirData` |
| `ActionSummary` | `src/components/dashboard/ActionSummary.tsx` | Action cards guiding users into Planner, Indoor Optimizer, Family Shield, AI Advisor | Next.js `Link`, `useAirData`, `useProfile` |
| `LeafletAirMap` | `src/components/map/LeafletAirMap.tsx` | Client-side dynamic Leaflet map with CartoDB dark tiles, custom markers, and popups | Leaflet, `GLOBAL_MONITORING_CITIES`, `useAirData` |
| `Navbar` | `src/components/common/Navbar.tsx` | Top navigation bar with active route highlighting, location selector, and status pill | Next.js `usePathname`, `useAirData` |
| `Footer` | `src/components/common/Footer.tsx` | Architectural footer with data source citations, standard disclaimers, and links | Static presentation |

---

### 2. Route Modules & Feature Pages

| Route Page | Path | Architectural Features |
|---|---|---|
| Home Dashboard | `src/app/page.tsx` | Connected planetary narrative from 3D Earth hero to local actions and trends |
| Air Explorer | `src/app/explorer/page.tsx` | Interactive GIS map + global comparison table with quick location selection |
| Day Planner | `src/app/planner/page.tsx` | Diurnal exposure planner with morning/evening rush hour caution alerts |
| Indoor Optimizer | `src/app/indoor/page.tsx` | CADR purifier room sizer, CADR gauge, non-ozone sealing checklist |
| Family Protection | `src/app/family/page.tsx` | Demographic vulnerability cards for children, elderly, asthmatics, outdoor workers |
| Green Simulator | `src/app/simulator/page.tsx` | Commute emission reduction calculator, modal split comparison, tree equivalence |
| AI Advisor | `src/app/advisor/page.tsx` | Chat workspace with server-side Gemini 1.5, telemetry grounding pills, quick prompts |
| Settings | `src/app/settings/page.tsx` | Household profiles, demographic toggles, privacy & local storage management |

---

### 3. State & Mathematical Engines

| Module | Path | Description & Algorithms |
|---|---|---|
| `AirDataContext` | `src/lib/context/AirDataContext.tsx` | React Context for fetching Open-Meteo feeds, caching, and CPCB computing |
| `ProfileContext` | `src/lib/context/ProfileContext.tsx` | Household profile state, localStorage synchronization |
| `cpcb.ts` | `src/lib/aqi/cpcb.ts` | India CPCB 2014 linear interpolation breakpoint mathematics and 3-pollutant validation rule |
| `cadr.ts` | `src/lib/calculators/cadr.ts` | AHAM AC-1 room volume calculation ($L \times W \times H \times ACH / 60$) and purifier performance metrics |
| `emissions.ts` | `src/lib/calculators/emissions.ts` | DEFRA/EPA vehicle carbon emission factor modeling and green commute offsets |
| `plannerEngine.ts` | `src/lib/recommendations/plannerEngine.ts` | Diurnal dispersion heuristics, time-of-day exposure safety scoring |
| `open-meteo.ts` | `src/lib/services/open-meteo.ts` | Open-Meteo Air Quality & Weather API integration with 10-minute cache and synthetic fallback |
