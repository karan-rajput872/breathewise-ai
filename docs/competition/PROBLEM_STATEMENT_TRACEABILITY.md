# BREATHEWISE AI — PROBLEM STATEMENT TRACEABILITY MATRIX
### Hack2Skill Prompt Wars Challenge 06: End-to-End Requirement Verification

**Date:** 2026-11-28  
**Challenge Target:** Hack2Skill Prompt Wars — Challenge 06  
**Application:** BreatheWise AI — Planetary Environmental Intelligence Platform  
**Target Root:** `c:\Users\KIIT\OneDrive\Documents\Prompt War_6\breathewise-app`

---

## 1. Traceability Architecture

The matrix below connects every official competition requirement to its corresponding user workflow, implementation source files, automated test evidence, and final verification status.

---

## 2. Requirement Traceability Matrix

| # | Official Challenge Requirement | User Workflow | Implementation Files | Automated Test | Status |
| :---: | :--- | :--- | :--- | :--- | :---: |
| **REQ-01** | **Interactive 3D Earth Globe with Station Focus** | User navigates the 3D photorealistic Earth, drags, zooms, and selects cities or monitoring stations with smooth camera transitions and no scene tearing. | `src/components/earth/InteractiveEarth.tsx`<br>`src/components/dashboard/HeroEarthSection.tsx` | `tests/location-interaction.test.ts`<br>`tests/master-transformation.test.ts` | **PASS** |
| **REQ-02** | **Official Indian CPCB AQI Engine** | Telemetry displays CPCB 2014 composite AQI computed via official linear interpolation across the 8 standard pollutants. | `src/lib/aqi/cpcb.ts`<br>`src/components/dashboard/AirOverview.tsx` | `tests/engine.test.ts` | **PASS** |
| **REQ-03** | **8-Pollutant Breakpoints & Minimum-Data Rule** | Prevents fabrication of AQI when data is insufficient ($\ge 3$ pollutants required with at least one PM metric; otherwise returns `null`). | `src/lib/aqi/cpcb.ts`<br>`src/lib/services/open-meteo.ts` | `tests/extended-engine.test.ts` | **PASS** |
| **REQ-04** | **Separation of 6 Atmospheric Moisture Variables** | Distinguishes relative humidity, dew point, absolute humidity, vapor pressure, temperature, and wet-bulb temperature. | `src/components/dashboard/AtmosphericMoistureDashboard.tsx` | `tests/humidity.test.ts` | **PASS** |
| **REQ-05** | **Validated Psychrometric Sonntag & Stull Physics** | Computes Sonntag (1990) vapor pressure and Stull (2011) wet-bulb temperature for condensation risk analysis. | `src/lib/services/open-meteo.ts` | `tests/humidity.test.ts` | **PASS** |
| **REQ-06** | **24/48-Hour Diurnal Dispersion & Inversion Forecast** | Visualizes hourly pollution concentrations correlated with solar mixing heights and boundary layer stagnation. | `src/components/dashboard/TrendChart.tsx`<br>`src/app/page.tsx` | `tests/refinements.test.ts` | **PASS** |
| **REQ-07** | **Grounded AI Advisor with Offline Fallback** | User asks natural-language questions; Gemini 3.5 provides grounded advice with emergency medical guardrails and offline fallback. | `src/app/api/advisor/route.ts`<br>`src/app/advisor/page.tsx` | `tests/advisor-route.test.ts` | **PASS** |
| **REQ-08** | **Strict Anti-Fabrication & Truth in Reporting** | Completely removed mathematical pollutant approximations; unmonitored sensors display honest neutral telemetry. | `src/components/map/LeafletAirMap.tsx`<br>`src/types/air.ts` | `tests/gis-mapping.test.ts` | **PASS** |
| **REQ-09** | **Household Vulnerability & Demographics Shield** | Tailors exposure advice for pediatric respiratory rates, senior cardiovascular sensitivity, and outdoor commuters. | `src/app/family/page.tsx`<br>`src/lib/context/ProfileContext.tsx` | `tests/refinements.test.ts` | **PASS** |
| **REQ-10** | **Indoor Habitation & CADR Purifier Engineering** | Calculates required CADR ($\text{m}^3/\text{h}$ and CFM) based on room volume and AHAM AC-1 / CPCB air changes per hour. | `src/app/indoor/page.tsx`<br>`src/lib/calculators/cadr.ts` | `tests/refinements.test.ts` | **PASS** |
| **REQ-11** | **Diurnal Mission Exposure Planner** | Recommends optimal daily hours for window opening, commuting, and outdoor activities according to diurnal inversion. | `src/app/planner/page.tsx`<br>`src/lib/recommendations/plannerEngine.ts` | `tests/refinements.test.ts` | **PASS** |
| **REQ-12** | **Commute Carbon Footprint & Decarbonization Lab** | Computes monthly $\text{CO}_2$ savings, fuel cost differences, and tree offsets between combustion vehicles and rapid transit. | `src/app/simulator/page.tsx`<br>`src/lib/calculators/emissions.ts` | `tests/refinements.test.ts` | **PASS** |
| **REQ-13** | **Zero-Leakage Privacy & Client Air-Gap** | Household sensitivities and location profiles are stored exclusively on client device in Guest Mode with full erasure. | `src/app/settings/page.tsx`<br>`src/lib/context/ProfileContext.tsx` | `tests/refinements.test.ts` | **PASS** |

---

## 3. Traceability Verdict

- **Total Requirements Mapped:** 13
- **Verified PASS:** 13 (100%)
- **PARTIAL:** 0
- **FAIL:** 0
- **NOT VERIFIED:** 0
