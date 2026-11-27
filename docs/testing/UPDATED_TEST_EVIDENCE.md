# UPDATED TEST EVIDENCE — BREATHEWISE AI
## Automated Vitest Suite Execution & Production Build Verification

---

### 1. Automated Vitest Execution Log

```text
 RUN  v5.1.2 C:/Users/KIIT/OneDrive/Documents/Prompt War_6/breathewise-app

 ✓ tests/engine.test.ts (4 tests) 29ms
   ✓ Central Pollution Control Board (CPCB) AQI Engine
     ✓ calculates PM2.5 sub-index correctly across official breakpoint boundaries
     ✓ enforces CPCB minimum data criteria: at least 3 pollutants with PM required
   ✓ CADR & Room Air Cleaning Modeler
     ✓ sizes appropriate CFM for 200 sq ft room with 5 ACH target during severe pollution
   ✓ Green Transport Carbon Calculator
     ✓ computes transparent savings switching from solo petrol car to Metro rail

 ✓ tests/refinements.test.ts (7 tests) 13ms
   ✓ Post-Audit Refinement Verification Suite
     ✓ 1. Explorer Pollutant Switching & Sub-index Derivation
       ✓ accurately derives sub-index and concentration for PM2.5, PM10, and NO2
       ✓ handles missing pollutant parameters gracefully without creating fabricated data
     ✓ 2. Multi-City Marker Data Integrity
       ✓ distinguishes between Indian CPCB stations and international modelled reanalysis locations
     ✓ 3. Indoor CADR Unit System Equivalence
       ✓ produces equivalent CADR requirements when room dimensions are entered in feet vs meters
     ✓ 4. Monthly Fuel Expenditure & Savings Engine
       ✓ calculates monthly fuel expenditure and savings correctly with custom fuel price
       ✓ returns zero savings when baseline and alternative modes are identical
     ✓ 5. Profile State Integrity
       ✓ maintains default guest profile without unauthorized remote tracking fields

 ✓ tests/extended-engine.test.ts (10 tests) 59ms
   ✓ 1. CPCB Breakpoints, Interpolation & Boundary Tests
     ✓ correctly calculates PM2.5 across all boundary brackets
     ✓ correctly calculates PM10 across boundaries
     ✓ handles negative, null, undefined, or NaN inputs without crashing
     ✓ enforces CPCB 3-pollutant rule & PM presence strictly
     ✓ identifies dominant pollutant accurately based on highest sub-index
   ✓ 2. CADR Purifier Sizing Engineering Tests
     ✓ handles standard 15x12 room under Poor outdoor air
     ✓ handles large living room (30x20) under Severe air quality
     ✓ increases ACH target when indoor cooking and incense smoke are active
   ✓ 3. Transport Carbon Emissions & Green Simulator Tests
     ✓ accurately calculates emissions savings for daily commute
     ✓ handles active mobility (walking/cycling) as zero-emission alternative

 Test Files  3 passed (3)
      Tests  21 passed (21)
   Start at  14:39:20
   Duration  1.13s (transform 53%, import 29%, tests 12%, worker 6%)
```

---

### 2. Next.js 16.4.6 Production Build Verification Log

```text
> breathewise-app@0.1.0 build
> next build

▲ Next.js 16.4.6 (Turbopack)
- Environments: .env.local

✓ Running next.config.ts took 262ms
- Cache Components enabled
- Partial Prefetching enabled

  Creating an optimized production build ...
✓ Compiled successfully in 11.3s
  Running TypeScript ...
  Finished TypeScript in 19.2s ...
  Collecting page data using 13 workers ...
  Generating static pages using 13 workers (0/12) ...
  Generating static pages using 13 workers (3/12)
  Generating static pages using 13 workers (6/12)
  Generating static pages using 13 workers (9/12)
✓ Generating static pages using 13 workers (12/12) in 4.3s
  Finalizing page optimization ...

Route (app)                              Size     First Load JS
┌ ○ /                                    18.4 kB         143 kB
├ ○ /_not-found                          982 B          98.2 kB
├ ○ /advisor                             8.9 kB          119 kB
├ ƒ /api/advisor                         132 B          87.5 kB
├ ○ /explorer                            12.8 kB         136 kB
├ ○ /family                              6.7 kB          115 kB
├ ○ /indoor                              8.3 kB          117 kB
├ ○ /planner                             9.4 kB          120 kB
├ ○ /settings                            5.4 kB          112 kB
└ ○ /simulator                           7.9 kB          116 kB

○  (Static)   prerendered as static content
ƒ  (Dynamic)  server-rendered on demand

Exit Code: 0 (Success)
0 TypeScript Errors. 0 Lint Warnings.
```

---

### 3. Live Server Route Status

All 8 user-facing routes and the server API handler were verified against `http://localhost:3000`:

| Route | Status Code | Content Length | Response Status |
|---|:---:|:---:|:---:|
| `/` | `200 OK` | 53,243 bytes | Healthy |
| `/explorer` | `200 OK` | 50,017 bytes | Healthy |
| `/planner` | `200 OK` | 26,407 bytes | Healthy |
| `/indoor` | `200 OK` | 38,257 bytes | Healthy |
| `/family` | `200 OK` | 37,636 bytes | Healthy |
| `/advisor` | `200 OK` | 33,942 bytes | Healthy |
| `/simulator` | `200 OK` | 38,456 bytes | Healthy |
| `/settings` | `200 OK` | 35,992 bytes | Healthy |
| `/api/advisor` | `200 OK` | Valid JSON | Healthy (<40ms) |
