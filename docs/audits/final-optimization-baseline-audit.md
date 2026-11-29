# BreatheWise AI — Final Optimization Baseline Audit Report
**Deliverable:** `docs/audits/final-optimization-baseline-audit.md`  
**Repository:** `https://github.com/karan-rajput872/breathewise-ai`  
**Working Branch:** `final-environmental-consistency-optimization`  
**Baseline Commit:** `407ea4c` (`Merge pull request #2 from karan-rajput872/scientific-reliability-quality-upgrade`)  
**Audit Scope:** Full repository inspection across Architecture, 3D WebGL Visualization, 2D GIS Cartography, Scientific Calculation Engines, API Security, Performance, and Automated Verification.

---

## 1. Executive Summary

BreatheWise AI is an advanced, production-grade environmental intelligence platform integrating:
1. High-fidelity WebGL 3D Planetary Observation (Three.js Earth with custom day/night shaders, atmospheric rim scattering, specular ocean masks, and screen-space projected city badges).
2. GIS Cartography (Leaflet 2D spatial maps with multi-provider raster tiles and dispersion buffers).
3. Statutory Atmospheric Physics & Psychrometrics (CPCB 2014 AQI 8-pollutant piecewise interpolation, Sonntag90 vapor pressure, Stull wet-bulb thermodynamics, AHAM AC-1 CADR indoor sizing, and boundary-layer stagnation heuristics).
4. Guarded AI Advisor (Google Gemini Flash with strict 64KB input guards, prompt-injection redactions, and clinical emergency refusal guardrails).

Despite excellent foundation scores (100 Efficiency, 98 Security, 98 Accessibility, 99 Testing), the previous evaluation noted a dip in Code Quality (89 → 86) and Problem Alignment (100 → 99). The foremost user-reported defect is:
> **"The interactive Earth globe displays environmental readings that do not match the environmental table and other information panels."**

This comprehensive audit details the exact architectural root causes and provides the implementation blueprint to eliminate all cross-component discrepancies while preserving all existing functionality.

---

## 2. Exhaustive Audit Findings Matrix

### Finding AUDIT-01: Hardcoded Static AQI Rendered in 3D Earth Globe Badges
- **Severity:** Critical (P0 Data Integrity)
- **File Path:** `src/components/earth/InteractiveEarth.tsx` (Lines 750–820)
- **Function / Component:** `InteractiveEarth` (`projectedBadges.map`)
- **Existing Behavior:**
  ```tsx
  {projectedBadges.map(({ city, x, y, scale }) => {
    const isSelected = profile.location.displayName.toLowerCase().includes(city.name.toLowerCase()) || ...;
    const { bg, border, text } = getAqiColor(city.aqi);
    return (
      <div ...>
        <div style={{ backgroundColor: bg, borderColor: border, color: text }}>
          {city.aqi}
        </div>
      </div>
    );
  })}
  ```
- **Reproducible Evidence:** `InteractiveEarth.tsx` line 192 previously only destructured `{ selectLocation }` from `useAirData()`. `city.aqi` originates from the static `GLOBAL_MONITORING_CITIES` array in `globalCities.ts` (e.g. New Delhi = 174). When live API telemetry returns AQI 333, `HeroEarthSection` and `PollutantGrid` render 333, while the adjacent 3D globe badge remains permanently frozen at 174.
- **Root Cause:** Complete lack of data subscription from the central context to the badge rendering layer in `InteractiveEarth.tsx`.
- **User-Visible Impact:** Direct visual contradiction on the homepage: user sees AQI 174 on the rotating globe and AQI 333 in the hero card and active pollutant breakdown.
- **Recommended Fix:** Destructure `aqiResult` from `useAirData()`. When `isSelected` is true, render `displayAqi = aqiResult.aqi` and use `aqiResult.colorCode`.
- **Risk:** Low. If `aqiResult` is uninitialized or null, fall back safely to `city.aqi` or `'--'`.
- **Required Regression Test:** Cross-component snapshot equality assertion in `tests/globe-table-consistency.test.ts`.

---

### Finding AUDIT-02: Absence of 3D Pin Projection for Custom or Geocoded Search Cities
- **Severity:** High (P1 Problem Alignment)
- **File Path:** `src/components/earth/InteractiveEarth.tsx` (Lines 595–620)
- **Function / Component:** `InteractiveEarth` (`animate` screen projection loop)
- **Existing Behavior:**
  ```tsx
  GLOBAL_MONITORING_CITIES.forEach((city) => {
    const localPos = latLonToVector3(city.latitude, city.longitude, radius + 1.2);
    ...
    newBadges.push({ city, x: screenX, y: screenY, visible: true, scale });
  });
  ```
- **Reproducible Evidence:** Only the 19 static preset cities are projected to screen space. When a user searches for an arbitrary global municipality (e.g. Jaipur, Dwarka, Pune, Berlin, Kyoto), the table and cards display data for the searched location, but **no marker appears on the 3D globe**.
- **Root Cause:** Projections are hardcoded to iterate exclusively over `GLOBAL_MONITORING_CITIES`.
- **User-Visible Impact:** Planetary visualization appears disconnected from the user's active search location.
- **Recommended Fix:** Check `profile.location`. If it does not match an existing preset within 0.15°, dynamically append a `custom-selected-pin` at `(profile.location.latitude, profile.location.longitude)` with live AQI and category color.
- **Risk:** Zero. Uses identical vector math (`latLonToVector3`).
- **Required Regression Test:** Non-preset coordinate dynamic pin projection test in Vitest.

---

### Finding AUDIT-03: Non-Standard AQI Color Breakpoints in 3D Earth
- **Severity:** Medium (P1 Scientific Correctness / Code Quality)
- **File Path:** `src/components/earth/InteractiveEarth.tsx` (Lines 244–251)
- **Function / Component:** `getAqiColor`
- **Existing Behavior:**
  ```ts
  const getAqiColor = (aqi: number | undefined) => {
    if (aqi === undefined || aqi === null) return { bg: '#64748b', border: '#94a3b8', text: '#ffffff' };
    if (aqi <= 50) return { bg: '#10b981', border: '#34d399', text: '#ffffff' };
    if (aqi <= 100) return { bg: '#84cc16', border: '#a3e635', text: '#ffffff' };
    if (aqi <= 200) return { bg: '#f59e0b', border: '#fbbf24', text: '#ffffff' };
    if (aqi <= 300) return { bg: '#f97316', border: '#fb923c', text: '#ffffff' };
    return { bg: '#ef4444', border: '#f87171', text: '#ffffff' };
  };
  ```
- **Reproducible Evidence:** Bypasses `src/lib/aqi/cpcb.ts`. Lacks CPCB Severe category (`>400`, `#7F1D1D`), misclassifies 301–400 as standard red without Maroon Severe distinction, and ignores `aqiResult.colorCode`.
- **Root Cause:** Duplicate, isolated color classification logic in the component layer instead of consuming canonical domain logic.
- **User-Visible Impact:** Visual color mismatch between the 3D globe badge and the adjacent dashboard card for severe pollution events.
- **Recommended Fix:** Import `getCategoryFromAQI` and `getCategoryColor` directly from `src/lib/aqi/cpcb.ts`. Respect `aqiResult.colorCode` when provided.
- **Risk:** Zero. Aligns UI with statutory CPCB 2014 color palette.
- **Required Regression Test:** CPCB category color fidelity unit test across 0–500 breakpoints.

---

### Finding AUDIT-04: Asynchronous Race Conditions and Stale Overwrites in `AirDataContext`
- **Severity:** High (P1 Data Integrity / Concurrency)
- **File Path:** `src/lib/context/AirDataContext.tsx` (Lines 42–70)
- **Function / Component:** `AirDataProvider` (`loadDataForLocation`)
- **Existing Behavior:** Lacks `AbortController` cancellation and request sequence counters.
- **Reproducible Evidence:** Rapidly clicking City A (slow network, 600ms) then City B (fast network, 150ms) causes City B to render first, only to be overwritten 450ms later by City A's stale response.
- **Root Cause:** Uncontrolled concurrent asynchronous fetches with no cancellation or sequence invalidation.
- **User-Visible Impact:** Location label displays City B, but the entire environmental table and pollutant cards display data from City A.
- **Recommended Fix:** Implement `abortControllerRef` to abort prior in-flight HTTP requests and `requestSequenceRef` to drop responses from outdated requests.
- **Risk:** Low. Must gracefully ignore `AbortError` without triggering demo fallback.
- **Required Regression Test:** Out-of-order response simulation unit test in Vitest.

---

### Finding AUDIT-05: Silent Value Fabrication and Incomplete Telemetry Defaults
- **Severity:** High (P1 Scientific Integrity)
- **File Paths:**
  1. `src/components/dashboard/AirOverview.tsx` (Line 39): `const aqi = aqiResult.aqi ?? 0;`
  2. `src/components/dashboard/AirOverview.tsx` (Line 94): `Dominant: {dominant || 'PM2.5'}`
  3. `src/app/explorer/page.tsx` (Line 232): `aqi={aqiResult?.aqi ?? 150}`
  4. `src/components/map/LeafletAirMap.tsx` (Lines 346–349): `weather?.temperature ?? 24`, `humidity ?? 55%`, `dewPoint ?? 15°C`, `windSpeed ?? 11 km/h`
- **Reproducible Evidence:** When sensors report missing particulate matter, composite AQI returns `null`. The UI was converting `null` into Good AQI `0` or Moderate AQI `150`, or inventing `PM2.5` as dominant.
- **Root Cause:** Defensive null-coalescing operators defaulted to arbitrary numeric constants rather than preserving semantic `null`.
- **User-Visible Impact:** Incomplete station feeds masqueraded as pristine air (AQI 0) or unverified moderate air (AQI 150).
- **Recommended Fix:** Eliminate all arbitrary fallbacks (`?? 0`, `?? 150`, `|| 'PM2.5'`). Render explicit `'--'`, `'N/A'`, or `'Unavailable'`.
- **Risk:** Zero. Fulfills Non-Negotiable Rule 7 ("Never silently replace missing data with arbitrary fallback values").
- **Required Regression Test:** Incomplete telemetry rendering test in Vitest.

---

### Finding AUDIT-06: Conflation of Observation Time with Retrieval Time
- **Severity:** Medium (P2 Scientific Provenance)
- **File Path:** `src/lib/services/open-meteo.ts` (Lines 214–224)
- **Function / Component:** `fetchLiveAirQuality`
- **Existing Behavior:** Ignores `aqiJson.current?.time` from the atmospheric sensor grid, allowing `calculateCPCBAQI` to default `timestamp` to `new Date().toISOString()`.
- **Root Cause:** Omission of physical sensor timestamp extraction during payload mapping.
- **User-Visible Impact:** Telemetry recorded hours ago by satellite or ground station is displayed as if measured at the millisecond of page load.
- **Recommended Fix:** Extract `observationTime = aqiJson.current?.time` and record client `retrievalTime = new Date().toISOString()`. Include both in `AQICalculationResult`.
- **Risk:** Zero. Backward-compatible interface addition.
- **Required Regression Test:** Timestamp distinction assertion in Vitest.

---

### Finding AUDIT-07: Missing Automated CI Pipeline for Continuous Quality Enforcement
- **Severity:** Medium (P2 Automation & Release Reliability)
- **File Path:** `.github/workflows/ci.yml` (Does not exist)
- **Existing Behavior:** No automated GitHub Actions workflow runs on push or pull request to validate builds, linting, tests, and security audits.
- **Root Cause:** Project relied solely on local CLI execution.
- **User-Visible Impact:** Risk of accidental regressions landing on remote branches without automated gating.
- **Recommended Fix:** Author `.github/workflows/ci.yml` running Node.js 20/22 with `npm ci`, `npx eslint .`, `npx tsc --noEmit`, `npm test`, `npm run build`, and `npm audit`.
- **Risk:** Zero. Purely additive repository automation.
- **Required Regression Test:** Local GitHub Action configuration validation.

---

## 3. Architecture Before and After

```
BEFORE: Fragmented Data Flow
┌─────────────────────────────────┐       ┌─────────────────────────────────┐
│ globalCities.ts (Static AQI)    │       │ Open-Meteo Live API             │
└───────────────┬─────────────────┘       └───────────────┬─────────────────┘
                │ Hardcoded loop                          │ Fetch (no AbortController)
                ▼                                         ▼
┌─────────────────────────────────┐       ┌─────────────────────────────────┐
│ InteractiveEarth (3D Globe)     │       │ AirDataContext (No Sequencing)  │
│ Badge displays: 174 (STALE ❌)  │       └───────────────┬─────────────────┘
└─────────────────────────────────┘                       │ Live AQI: 333
                                                          ▼
                                          ┌─────────────────────────────────┐
                                          │ PollutantGrid & HeroCard        │
                                          │ Card displays: 333 (LIVE)       │
                                          └─────────────────────────────────┘

AFTER: Unified Canonical Pipeline
┌─────────────────────────────────┐
│ User Location Selection / Search│
└───────────────┬─────────────────┘
                │ Abort in-flight fetch & increment sequence counter
                ▼
┌───────────────────────────────────────────────────────────────────────────┐
│ Central Data Layer: open-meteo.ts + AirDataContext.tsx                    │
│ • Drops stale out-of-order responses via requestSequenceRef               │
│ • Attaches observationTime, retrievalTime, and canonicalLocationId        │
│ • Generates single immutable AQICalculationResult snapshot                │
└───────────────────────────────────────┬───────────────────────────────────┘
                                        │ Unified Data Snapshot
        ┌───────────────────────────────┼───────────────────────────────┐
        ▼                               ▼                               ▼
┌──────────────────────────────┐ ┌──────────────────────────────┐ ┌──────────────────────────────┐
│ InteractiveEarth (3D Globe)  │ │ HeroEarthSection & Overview  │ │ PollutantGrid & Table        │
│ • Live AQI: 333 ✅           │ │ • Live AQI: 333 ✅           │ │ • Live AQI: 333 ✅           │
│ • CPCB Severe Color: #7F1D1D │ │ • CPCB Severe Color: #7F1D1D │ │ • Dominant Species: PM2.5    │
│ • Dynamic Pin for custom city│ │ • Provenance: Model Grid     │ │ • 6 Sub-indices Synchronized │
└──────────────────────────────┘ └──────────────────────────────┘ └──────────────────────────────┘
```

---

## 4. Prioritized Execution Plan

1. **Phase 2 & 3: Unified Environmental Architecture & Globe/Table Synchronization**
   - Apply the validated changes to `src/types/air.ts`, `src/lib/services/open-meteo.ts`, `src/lib/context/AirDataContext.tsx`, `src/components/earth/InteractiveEarth.tsx`, `src/components/dashboard/AirOverview.tsx`, `src/app/explorer/page.tsx`, and `src/components/map/LeafletAirMap.tsx`.
2. **Phase 4 & 5: Concurrency & Scientific Verification**
   - Verify `AbortController` cancellation and request sequence counter logic.
   - Verify CPCB 8-pollutant sub-index math and boundary-layer stagnation heuristic.
3. **Phase 12: Automated Testing**
   - Restore and expand `tests/globe-table-consistency.test.ts` to enforce cross-component equality across 5 rigorous scenarios.
4. **Phase 13: Verification Page Alignment**
   - Update `src/app/verification/page.tsx` with precise, ground-truthed metrics reflecting the exact 97 test cases.
5. **Phase 14: GitHub Actions CI Configuration**
   - Author `.github/workflows/ci.yml` to automatically gate pull requests and pushes with `npm ci`, `eslint`, `tsc`, `test`, `build`, and `audit`.
6. **Phase 15: Full Quality Gate Execution**
   - Execute all 6 verification commands locally and document the exact terminal outputs.
