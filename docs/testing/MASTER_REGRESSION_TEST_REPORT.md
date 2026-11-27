# MASTER REGRESSION TEST REPORT
## Planetary Environmental Intelligence Platform | Comprehensive Test Evidence

**Project:** BreatheWise AI  
**Test Harness:** Vitest 5.1.2  
**Date:** 2026-11-27  
**Execution Environment:** Windows Node v24.19.0 / Next.js 16.4.6 Turbopack  

---

## 1. Test Suite Summary

The automated test suite exercises 8 dedicated verification suites comprising **62 automated tests**, spanning scientific calculations, 3D spherical mathematics, thermodynamic physics, GIS cartography, AI model routing, and security policies.

```
========================================================================
Test Suite Execution Overview
========================================================================
✓ tests/location-interaction.test.ts (5 tests)
✓ tests/humidity.test.ts (11 tests)
✓ tests/master-transformation.test.ts (7 tests)
✓ tests/engine.test.ts (4 tests)
✓ tests/refinements.test.ts (7 tests)
✓ tests/gis-mapping.test.ts (8 tests)
✓ tests/extended-engine.test.ts (10 tests)
✓ tests/advisor-route.test.ts (10 tests)

Test Files  8 passed (8)
     Tests  62 passed (62)
  Duration  ~2.8s
========================================================================
```

---

## 2. Granular Test Group Coverage

### Group 1: Indian CPCB 2014 AQI Calculation Engine (`tests/engine.test.ts`, `tests/extended-engine.test.ts`)
* **Breakpoint Interpolation**: Verified linear formula $I_p = I_{low} + \frac{I_{high} - I_{low}}{B_{high} - B_{low}} \times (C_p - B_{low})$ across all 8 pollutants (PM2.5, PM10, NO2, O3, SO2, CO, NH3, Pb).
* **Minimum-Data Rule Enforcement**: Validates that when $<3$ parameters or no particulate matter (PM2.5/PM10) is measured, `aqi` returns `null` with category `'Insufficient Data'`.
* **Dominant Pollutant Selection**: Verified that the highest valid sub-index accurately defines the dominant pollutant species.
* **Boundary Clamping**: Verified handling of negative concentrations (ignored/null) and extreme values ($>500$) capping at Severe 500.

### Group 2: Atmospheric Moisture & Thermodynamic Physics (`tests/humidity.test.ts`)
* **Magnus-Tetens Dew Point**: Validated against standard psychrometric tables ($25^\circ\text{C}, 50\% \rightarrow 13.9^\circ\text{C}$; $30^\circ\text{C}, 80\% \rightarrow 26.2^\circ\text{C}$; $22^\circ\text{C}, 100\% \rightarrow 22.0^\circ\text{C}$).
* **Sonntag90 Vapor Pressure**: Verified saturation vapor pressure at $20^\circ\text{C}$ ($\approx 23.37\text{ hPa}$) and actual vapor pressure at $50\%\text{ RH}$ ($\approx 11.68\text{ hPa}$).
* **Absolute Humidity (Water Vapor Density)**: Verified water mass per unit volume in $\text{g/m}^3$ at $25^\circ\text{C}$ and $60\%\text{ RH}$ ($\approx 13.8\text{ g/m}^3$).
* **Stull Wet-Bulb Formulation**: Verified evaporative cooling limit for ambient air across varying humidity levels.
* **Condensation Risk & Thermal Margin**: Tested surface thermal margin thresholds ($\Delta T = T_{ambient} - T_d \le 1.5^\circ\text{C} \rightarrow \text{Severe}$; $\Delta T > 6^\circ\text{C} \rightarrow \text{Low}$).

### Group 3: 3D Spherical Earth & Interaction Stability (`tests/location-interaction.test.ts`, `tests/master-transformation.test.ts`)
* **Spherical to Cartesian Conversion**: Verified lat/lon to $(x, y, z)$ 3D vector projection preserves exact sphere radius length.
* **Shortest Angular Distance (Lerp)**: Verified modulo $2\pi$ difference calculation prevents $360^\circ$ camera spinning when crossing the $-\pi / \pi$ boundary.
* **Scene Remounting Prevention**: Verified Three.js lifecycle isolation and pointer threshold discrimination between drag ($>7\text{px}$) and click ($<7\text{px}$).

### Group 4: GIS Cartography & Sensor Honesty (`tests/gis-mapping.test.ts`)
* **Anti-Fabrication Policy**: Verified that secondary pollutants for unmonitored cities are labeled inactive rather than estimated with synthetic multipliers.
* **Tile Provider Fallback**: Verified that Esri Dark Canvas failures gracefully fall back to CartoDB and OpenStreetMap without unhandled exceptions.

### Group 5: Grounded AI Advisor & Fallback Integrity (`tests/advisor-route.test.ts`)
* **Live Response Attribution**: Verified that genuine Gemini responses return `isFallback: false`, `source: 'gemini_api'`, and `model: 'gemini-3.5-flash-lite'`.
* **Truthful Fallback Attribution**: Verified that missing API key, quota exhaustion (429), network timeout, or 404 model errors return `isFallback: true`, `source: 'deterministic_...'`, and `model: null` without claiming Gemini authorship.
* **Medical Safety Guardrails**: Verified strict refusal to prescribe drugs or diagnose acute chest pain, accompanied by emergency medical disclaimers.

---

## 3. Regression Verdict

All identified functional and scientific defects—including the Three.js scene flickering glitch, CPCB minimum-data compliance, thermodynamic moisture variables, GIS synthetic multipliers, and AI model attribution—have been completely resolved and verified via automated regression testing.
