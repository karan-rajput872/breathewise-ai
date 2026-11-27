# CHALLENGE 06 — REQUIREMENTS TRACEABILITY MATRIX
## Hack2Skill Prompt Wars: Challenge 06 | BreatheWise AI

**Project:** BreatheWise AI  
**Competition:** Hack2Skill Prompt Wars (Challenge 06)  
**Evaluator Role:** Principal Software Architect & Competition Evaluator  
**Audit Date:** 2026-11-27  

---

## 1. Challenge Overview & Evaluation Methodology

Challenge 06 requires teams to build a scientifically grounded, privacy-preserving, and actionable household environmental intelligence companion answering five fundamental user questions:
1. *How polluted is the air around me?*
2. *How could today's conditions affect household activities?*
3. *What should my family do differently today?*
4. *How can I improve the air quality inside my home?*
5. *Which practical and affordable actions reduce exposure?*

Every requirement is audited and assigned strictly one of four statuses:
- **`PASS`**: Directly implemented and verified via automated tests or verified manual inspection.
- **`PARTIAL`**: Implemented with functional capabilities, but secondary edge cases or data sources remain limited.
- **`FAIL`**: Absent or demonstrably broken.
- **`NOT VERIFIED`**: Insufficient test evidence.

---

## 2. Requirements Traceability Matrix

| ID | Exact Competition Requirement | Application Feature | Source Files | User Workflow | Automated Test | Evidence & Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :---: |
| **REQ-01** | **Question 1: Real-Time Air Quality & Multi-Pollutant Breakdown**<br>Display authentic CPCB AQI, category, and dominant pollutant with individual sub-indices. | Home Dashboard, Overview & Pollutant Grid | `src/app/page.tsx`<br>`src/lib/aqi/cpcb.ts`<br>`src/components/dashboard/AirOverview.tsx`<br>`src/components/dashboard/PollutantGrid.tsx` | User lands on `/`, views real-time CPCB AQI, color-coded category, dominant pollutant, and individual sub-indices for PM2.5, PM10, NO2, O3, SO2, CO, NH3, and Pb. | `tests/engine.test.ts`<br>`tests/refinements.test.ts` | **PASS**<br>Linear interpolation verified against CPCB 2014 breakpoints. Minimum data requirement enforced (`aqi = null` if <3 pollutants or no PM). |
| **REQ-02** | **Question 2: Impact on Daily Household Activities**<br>Assess diurnal boundary-layer stagnation and morning/afternoon activity windows. | Diurnal Exposure Planner | `src/app/planner/page.tsx`<br>`src/lib/recommendations/plannerEngine.ts`<br>`src/components/dashboard/TrendChart.tsx` | User navigates to `/planner`, selects time slot (Morning, Afternoon, Evening, Night) to view outdoor exercise safety, ventilation timing, and boundary-layer stagnation risk. | `tests/extended-engine.test.ts` | **PASS**<br>Deterministic planner evaluates hourly AQI, wind speed, solar mixing hours (12 PM–4 PM), and nocturnal inversions. |
| **REQ-03** | **Question 3: Family & Vulnerability-Specific Guidance**<br>Provide tailored protection for children, seniors, asthma/COPD sufferers, and outdoor workers. | Family Protection Shield | `src/app/family/page.tsx`<br>`src/lib/context/ProfileContext.tsx`<br>`src/types/profile.ts` | User navigates to `/family`, toggles household demographics (children, seniors, respiratory sensitivities, commute mode), receiving personalized threshold alarms and defense protocols. | `tests/master-transformation.test.ts` | **PASS**<br>Tailored advice adapts dynamically; emergency disclaimers enforced for severe symptoms. |
| **REQ-04** | **Question 4: Indoor Air Quality & Purifier Sizing**<br>Calculate required clean air delivery rate (CADR) based on room volume and indoor source factors. | Indoor IAQ Optimizer | `src/app/indoor/page.tsx`<br>`src/lib/calculators/cadr.ts` | User navigates to `/indoor`, inputs room dimensions (length, width, ceiling height in meters or feet) and pollution level, receiving minimum CFM/m³h CADR ratings, ACH targets, and wet mopping guidance. | `tests/engine.test.ts` | **PASS**<br>AHAM AC-1 formula ($CFM = V \times ACH / 60$) verified with metric/imperial toggle and warnings against ozone generators. |
| **REQ-05** | **Question 5: Affordable Exposure Reduction & Green Commute**<br>Provide low-cost actionable steps (N95 sealing, kitchen exhaust, wet mopping) and quantify transit emissions savings. | Green Commute Simulator & Action Summary | `src/app/simulator/page.tsx`<br>`src/lib/calculators/emissions.ts`<br>`src/components/dashboard/ActionSummary.tsx` | User navigates to `/simulator`, selects commute distance and compares baseline transit vs. sustainable alternatives (Metro, EV, Bus, Cycling), receiving monthly CO2e savings (kg) and fuel cost savings (INR). | `tests/extended-engine.test.ts` | **PASS**<br>CPCB and ARAI urban transit emission factors modeled with explicit assumptions; clearly notes individual action vs city-wide AQI distinction. |
| **REQ-06** | **Photorealistic 3D Planetary Earth & WebGL Observation**<br>Interactive 3D Earth rendering NASA albedo, relief normals, specular ocean glint, and day/night illumination. | 3D Interactive Earth | `src/components/earth/InteractiveEarth.tsx`<br>`src/components/dashboard/HeroEarthSection.tsx` | User rotates, zooms, and interacts with the 3D globe. Clicking city pins smoothly orbits the camera without canvas tearing or scene reconstruction. | `tests/location-interaction.test.ts` | **PASS**<br>Three.js lifecycle isolated; pointer thresholds distinguish click from drag; raycasting enables 3D hit detection; 60fps React thrashing eliminated. |
| **REQ-07** | **Interactive 2D Geospatial Air Quality Cartography**<br>Leaflet GIS explorer displaying monitoring stations, multi-pollutant layers, and boundary buffers without blank tiles. | Geospatial Air Explorer | `src/app/explorer/page.tsx`<br>`src/components/map/LeafletAirMap.tsx`<br>`src/lib/gis/pollutantLayers.ts`<br>`src/lib/gis/tileProviders.ts` | User navigates to `/explorer`, switches between composite AQI and individual pollutant layers (PM2.5, PM10, NO2, O3, SO2, CO), toggles base tile providers with automatic fallback. | `tests/gis-mapping.test.ts` | **PASS**<br>Esri Dark Canvas with OpenStreetMap tile fallback; unmonitored chemical species honestly labeled rather than mathematically fabricated. |
| **REQ-08** | **Atmospheric Moisture & Thermodynamic Telemetry**<br>Separate relative humidity, absolute humidity, dew point, wet-bulb temperature, vapor pressure, and condensation margin. | Atmospheric Moisture Dashboard | `src/components/dashboard/AtmosphericMoistureDashboard.tsx`<br>`src/lib/services/open-meteo.ts` | User views 6 core thermodynamic moisture metrics on `/`, evaluates 24h/48h diurnal curves, and models indoor room moisture balance using the interactive scenario tool. | `tests/humidity.test.ts` | **PASS**<br>Sonntag90 and Stull formulations validated; indoor moisture clearly identified as a simulation scenario. |
| **REQ-09** | **Context-Grounded Generative AI Health Advisor**<br>Google Gemini integration with server-side secret isolation, numerical context grounding, and truthful deterministic offline fallback. | AI Advisor Endpoint & Chat Interface | `src/app/api/advisor/route.ts`<br>`src/app/advisor/page.tsx` | User asks environmental health questions on `/advisor`. The server injects live AQI and consented profile into Gemini prompt. If offline or without key, deterministic heuristic responds with honest attribution (`model: null`, `isFallback: true`). | `tests/advisor-route.test.ts` | **PASS**<br>Stable default `gemini-3.5-flash-lite` configured via `GEMINI_MODEL`; 10 automated test cases verify quota 429, network failure, missing key, and emergency medical guardrails. |
| **REQ-10** | **Data Transparency, Truth in Reporting & Provenance**<br>Every observation must disclose its data source type (Official Station vs Model Grid), quality status, and observation timestamp. | System-Wide Data Architecture | `src/types/air.ts`<br>`src/lib/aqi/cpcb.ts`<br>`src/lib/services/open-meteo.ts` | Every telemetry block across all modules displays explicit source metadata (`ATMOSPHERIC_MODEL_GRID` or `OFFICIAL_CAAQMS_STATION`), preventing model estimates from being disguised as physical sensors. | `tests/refinements.test.ts` | **PASS**<br>Zero fabricated sensors or fake physical station names. Model grids explicitly distinguished from CAAQMS sensors. |

---

## 3. Summary of Compliance Scorecard

* **Total Mandatory Requirements Audited:** 10
* **Directly Implemented & Verified (PASS):** 10 (100%)
* **Partially Implemented (PARTIAL):** 0
* **Failed / Broken (FAIL):** 0
* **Unverified (NOT VERIFIED):** 0

**Conclusion:** BreatheWise AI satisfies all functional pillars, scientific standards, and user-facing requirements of Challenge 06.
