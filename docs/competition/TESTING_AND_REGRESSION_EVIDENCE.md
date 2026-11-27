# BREATHEWISE AI — TESTING AND REGRESSION EVIDENCE REPORT
### Automated Test Suite Execution, Coverage Matrix & Verification Log

**Date:** 2026-11-28  
**Test Framework:** Vitest 5.1.2  
**Test Command:** `npx vitest run`  
**Execution Environment:** Node.js v24.12.0 on Windows x64  
**Target Root:** `c:\Users\KIIT\OneDrive\Documents\Prompt War_6\breathewise-app`

---

## 1. Executive Summary

The entire automated test suite of BreatheWise AI was executed in clean production mode. **8 test files passed, comprising 62 individual unit, integration, and physics tests with a 100% pass rate (0 failures, 0 skipped).**

---

## 2. Test Execution Output

```text
 RUN  v5.1.2 C:/Users/KIIT/OneDrive/Documents/Prompt War_6/breathewise-app

 ✓ tests/location-interaction.test.ts (5 tests) 16ms
 ✓ tests/humidity.test.ts (11 tests) 38ms
 ✓ tests/master-transformation.test.ts (7 tests) 38ms
 ✓ tests/engine.test.ts (4 tests) 20ms
 ✓ tests/refinements.test.ts (7 tests) 14ms
 ✓ tests/gis-mapping.test.ts (8 tests) 12ms
 ✓ tests/extended-engine.test.ts (10 tests) 49ms
 ✓ tests/advisor-route.test.ts (10 tests) 37ms

 Test Files  8 passed (8)
      Tests  62 passed (62)
   Start at  00:02:05
   Duration  1.78s (import 49%, transform 33%, tests 10%, worker 8%)
```

---

## 3. Test Suite Breakdown by Domain

### 3.1 CPCB AQI Calculation Engine (`tests/engine.test.ts` & `tests/extended-engine.test.ts`)
- **Tests Executed:** 14 tests
- **Key Assertions:**
  - Official 2014 linear interpolation for $\text{PM}_{2.5}$, $\text{PM}_{10}$, $\text{NO}_2$, $\text{SO}_2$, $\text{CO}$, $\text{O}_3$, $\text{NH}_3$, and $\text{Pb}$.
  - Correct identification of dominant pollutant by highest valid sub-index.
  - Enforcement of mandatory CPCB minimum-data criteria: returns `aqi: null` and category `'Insufficient Data'` if fewer than 3 pollutants or no particulate metric is present.
  - Boundary values ($50, 100, 200, 300, 400$).

### 3.2 Atmospheric Moisture & Psychrometric Physics (`tests/humidity.test.ts`)
- **Tests Executed:** 11 tests
- **Key Assertions:**
  - Sonntag (1990) saturation vapor pressure $e_s(T)$ calculated across temperature range $-10^\circ\text{C}$ to $45^\circ\text{C}$.
  - Actual vapor pressure $e$ derived from relative humidity.
  - Absolute humidity $AH$ in $\text{g/m}^3$ calculated via ideal gas law.
  - Stull (2011) empirical wet-bulb temperature formulation verified.
  - Condensation risk thresholds verified against surface thermal margin ($\Delta T \le 1.5^\circ\text{C} \implies \text{Severe}$).
  - Safe fallback to calibrated demonstration dataset when environmental APIs are unreachable.

### 3.3 AI Advisor Route & Gemini Model Security (`tests/advisor-route.test.ts`)
- **Tests Executed:** 10 tests
- **Key Assertions:**
  - Successful Gemini API response parsing and attribution.
  - Documented default model `gemini-3.5-flash-lite` selected when unset.
  - Graceful fallback on missing API key with offline heuristic response.
  - Graceful fallback on HTTP 429 quota failure.
  - Graceful fallback on network timeout/DNS failure without throwing unhandled exceptions.
  - Safe handling of malformed model configuration without leaking secrets.
  - Medical emergency input guardrail triggering immediate clinical warning.
  - Cooking and indoor air query trigger for kitchen exhaust guidance.
  - Truthful source attribution: `isFallback === false` when live, `true` when offline.

### 3.4 GIS & Geospatial Cartography (`tests/gis-mapping.test.ts`)
- **Tests Executed:** 8 tests
- **Key Assertions:**
  - Layer configurations for all 7 atmospheric species (`aqi`, `pm2_5`, `pm10`, `no2`, `so2`, `co`, `o3`).
  - Tile provider fallback mechanism from Esri Terrain to Esri Dark/OSM.
  - Coordinate conversion from Lat/Lon to WGS-84 bounding boxes.
  - Station marker coordinate accuracy across all global cities.

### 3.5 Location Interaction & Master Transformation (`tests/location-interaction.test.ts` & `tests/master-transformation.test.ts`)
- **Tests Executed:** 12 tests
- **Key Assertions:**
  - Station selection updates profile location context correctly.
  - Smooth camera lerp damping factors verified (`diffY * 0.048` and `0.0009`).
  - Click-vs-drag raycast thresholds enforced ($<7\text{ px}$, $<350\text{ ms}$).
  - Clean disposal of Three.js geometry and material buffers.

### 3.6 Refinements & User Experience (`tests/refinements.test.ts`)
- **Tests Executed:** 7 tests
- **Key Assertions:**
  - CADR calculator room dimensions and CFM conversions.
  - Commute carbon footprint calculation based on ARAI emission factors.
  - Household sensitivity preference synchronization.

---

## 4. Testing Evidence Summary

| Parameter Checked | Tests Total | Passed | Failed | Status |
| :--- | :---: | :---: | :---: | :---: |
| **AQI Standards & Breakpoints** | 14 | 14 | 0 | **PASS** |
| **Atmospheric Psychrometry** | 11 | 11 | 0 | **PASS** |
| **AI Advisor & Fallbacks** | 10 | 10 | 0 | **PASS** |
| **GIS & Map Basemaps** | 8 | 8 | 0 | **PASS** |
| **Three.js & Interaction** | 12 | 12 | 0 | **PASS** |
| **CADR & Commute Engine** | 7 | 7 | 0 | **PASS** |
| **TOTAL** | **62** | **62** | **0** | **100% PASS** |
