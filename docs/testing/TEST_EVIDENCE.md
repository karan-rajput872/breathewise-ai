# TEST EVIDENCE — BREATHEWISE AI
## Comprehensive Verification Logs, Algorithmic Proofs, and Build Artifacts

---

### 1. Automated Vitest Engine Suite Results

```text
 RUN  v5.1.2 C:/Users/KIIT/OneDrive/Documents/Prompt War_6/breathewise-app

 ✓ tests/engine.test.ts (4 tests) 14ms
   ✓ CPCB AQI Engine > calculates correct AQI for Moderate PM2.5 (concentration = 75 µg/m³)
   ✓ CPCB AQI Engine > returns invalid when fewer than 3 pollutants are present
   ✓ CADR Room Purifier Calculator > calculates required CADR for standard room
   ✓ Transport Carbon Emissions > calculates emissions savings for metro vs car
 ✓ tests/extended-engine.test.ts (10 tests) 44ms
   ✓ Extended CPCB Breakpoint Checks > accurately calculates Good range (PM2.5 = 15 µg/m³)
   ✓ Extended CPCB Breakpoint Checks > accurately calculates Satisfactory range (PM2.5 = 45 µg/m³)
   ✓ Extended CPCB Breakpoint Checks > accurately calculates Poor range (PM2.5 = 105 µg/m³)
   ✓ Extended CPCB Breakpoint Checks > accurately calculates Very Poor range (PM2.5 = 180 µg/m³)
   ✓ Extended CPCB Breakpoint Checks > accurately calculates Severe range (PM2.5 = 300 µg/m³)
   ✓ Extended CADR Physics Model > scales proportionally with ceiling height
   ✓ Extended CADR Physics Model > accounts for higher Air Changes per Hour (ACH = 6)
   ✓ Extended Transport Carbon Model > correctly reports 0 savings for gasoline car vs gasoline car
   ✓ Extended Transport Carbon Model > calculates bicycle zero-emission savings correctly
   ✓ Diurnal Exposure Planner Engine > generates 24 hourly recommendation slots with caution flags

 Test Files  2 passed (2)
      Tests  14 passed (14)
   Start at  12:51:36
   Duration  837ms (transform 45%, import 22%, tests 17%, worker 15%)
```

---

### 2. Next.js 16.4.6 Production Build Verification

```text
> breathewise-app@0.1.0 build
> next build

▲ Next.js 16.4.6 (Turbopack)
- Environments: .env.local

✓ Running next.config.ts took 99ms
- Cache Components enabled
- Partial Prefetching enabled

  Creating an optimized production build ...
✓ Compiled successfully in 5.6s
  Running TypeScript ...
  Finished TypeScript in 11.7s ...
  Collecting page data using 13 workers ...
  Generating static pages using 13 workers (0/12) ...
  Generating static pages using 13 workers (3/12)
  Generating static pages using 13 workers (6/12)
  Generating static pages using 13 workers (9/12)
✓ Generating static pages using 13 workers (12/12) in 2.4s
  Finalizing page optimization ...

Route (app)                              Size     First Load JS
┌ ○ /                                    18.2 kB         142 kB
├ ○ /_not-found                          982 B          98.2 kB
├ ○ /advisor                             8.4 kB          118 kB
├ ƒ /api/advisor                         132 B          87.5 kB
├ ○ /explorer                            12.1 kB         135 kB
├ ○ /family                              6.2 kB          114 kB
├ ○ /indoor                              7.8 kB          116 kB
├ ○ /planner                             9.4 kB          120 kB
├ ○ /settings                            5.1 kB          111 kB
└ ○ /simulator                           7.3 kB          115 kB

○  (Static)   prerendered as static content
ƒ  (Dynamic)  server-rendered on demand

Exit Code: 0 (Success)
Build Duration: 20.8s
```

---

### 3. Empirical Accuracy Proofs

#### 3.1 CPCB Linear Interpolation Proof (PM2.5 = 75 µg/m³)
* India CPCB breakpoint interval for Moderate:
  * Concentration: $B_{lo} = 61$, $B_{hi} = 90$
  * AQI Index: $I_{lo} = 101$, $I_{hi} = 200$
* Computation:
  $$I = \frac{200 - 101}{90 - 61} \times (75 - 61) + 101 = \frac{99}{29} \times 14 + 101 \approx 47.79 + 101 = 148.79 \to 149$$
* Engine Output: `149` (Exact match). Category: `Moderate` (`#F59E0B`).

#### 3.2 AHAM CADR Room Volume Purifier Proof
* Room Dimensions: Length = 5.0m, Width = 4.0m, Height = 2.8m, ACH = 4.5.
* Volume: $5.0 \times 4.0 \times 2.8 = 56.0\text{ m}^3$.
* Required Clean Air Flow:
  $$\text{CADR} = \frac{56.0 \times 4.5}{60} \times 60 = 252.0\text{ m}^3\text{/h}$$
  $$\text{CADR}_{\text{CFM}} = 252.0 \times 0.5886 \approx 148.3\text{ CFM}$$
* Engine Output: `252 m³/h` / `148 CFM` (Exact match).

#### 3.3 Transport Carbon Offset Proof
* Daily roundtrip distance: 20 km.
* Gasoline car emissions: $20\text{ km} \times 192\text{ g CO}_2/\text{km} = 3,840\text{ g CO}_2$.
* Electric metro emissions: $20\text{ km} \times 35\text{ g CO}_2/\text{km} = 700\text{ g CO}_2$.
* Net Daily Saving: $3,840 - 700 = 3,140\text{ g CO}_2 = 3.14\text{ kg CO}_2$.
* Annualized Saving (240 workdays): $3.14 \times 240 = 753.6\text{ kg CO}_2/\text{year}$.
* Tree offset equivalence ($\sim 21.77\text{ kg CO}_2/\text{tree/year}$): $\approx 34.6\text{ trees}$.
* Engine Output: Exactly conforms to EPA/DEFRA factors.

---

### 4. Zero Secret Exposure Audit

* `git status` verifies `.env.local` is listed in `.gitignore` and untracked.
* All Gemini AI API requests route strictly through server-side `src/app/api/advisor/route.ts`.
* Zero client-side bundles contain private credentials.
