# TECHNICAL ARCHITECTURE DOCUMENTATION
## BreatheWise AI — System & Engineering Specifications

### 1. High-Level System Architecture

BreatheWise AI is architected as an edge-ready, server-first modern web application built on **Next.js 16+ (App Router)** and **TypeScript**, integrating 3D WebGL visualizations, geospatial mapping, and server-isolated Gemini AI generation.

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                       Client Browser UI (React 19)                          │
│                                                                             │
│  ┌───────────────────────┐  ┌──────────────────────┐  ┌──────────────────┐  │
│  │ Three.js 3D Earth     │  │ Leaflet Dynamic Map  │  │ Recharts Trends  │  │
│  │ (WebGL Globe / Pointers│  │ (Multi-Pollutant UI) │  │ (24h Diurnal AQI)│  │
│  └───────────────────────┘  └──────────────────────┘  └──────────────────┘  │
│                                                                             │
│  ┌───────────────────────────────────────────────────────────────────────┐  │
│  │ React Context Providers: AirDataContext + ProfileContext               │  │
│  │ Session Persistence: sessionStorage (AI Chat) + localStorage (Profile) │  │
│  └───────────────────────────────────────────────────────────────────────┘  │
└──────────────────────────────────────┬──────────────────────────────────────┘
                                       │
                                       ▼
         [ Next.js App Router: Server Components & Edge BFF API Routes ]
                                       │
        ┌──────────────────────────────┼──────────────────────────────┐
        ▼                              ▼                              ▼
  [ /api/advisor ]            [ Open-Meteo AQI ]             [ Open-Meteo Weather ]
  (Server-Side Proxy)         (Hourly Reanalysis Grid)       (Wind, Temp, Humidity,
        │                     (PM2.5, PM10, NO2, SO2, CO, O3) Boundary Inversion)
        ▼
  [ Google Gemini 1.5 ]
  (Structured JSON Schema)
        │ (or Deterministic Fallback <40ms)
        ▼
  [ Client UI Render ]
```

---

### 2. Module Directory Structure

```
breathewise-app/
├── src/
│   ├── app/
│   │   ├── layout.tsx                     # Global layout, Google Fonts (Plus Jakarta Sans)
│   │   ├── page.tsx                       # Air Intelligence Dashboard & 3D Earth Hero
│   │   ├── explorer/page.tsx              # Geospatial Leaflet Map with Pollutant Filters
│   │   ├── planner/page.tsx               # "Your Day, Breathe Better" Time-of-Day Plan
│   │   ├── indoor/page.tsx                # CADR Sizer & Room Geometry (Metric/Imperial)
│   │   ├── family/page.tsx                # Vulnerability-Specific Protection & Toggles
│   │   ├── simulator/page.tsx             # Carbon Emissions & Fuel Cost (₹) Simulator
│   │   ├── advisor/page.tsx               # Gemini AI Advisor with Session History
│   │   ├── settings/page.tsx              # Household Profile & Privacy Guest Mode
│   │   └── api/
│   │       └── advisor/route.ts           # Server-side Gemini API Proxy & Fallback
│   ├── components/
│   │   ├── 3d/
│   │   │   └── InteractiveEarth.tsx       # Three.js WebGL rotating Earth & markers
│   │   ├── common/
│   │   │   ├── Navbar.tsx                 # Brand navigation, live city search & AQI badge
│   │   │   └── Footer.tsx                 # CPCB attribution, disclaimer & legal links
│   │   ├── dashboard/
│   │   │   ├── AirOverview.tsx            # CPCB score gauge, weather & alerts
│   │   │   ├── PollutantGrid.tsx          # Sub-index cards & dominant pollutant badge
│   │   │   ├── TrendChart.tsx             # Recharts 24h predictive diurnal area trend
│   │   │   ├── ActionSummary.tsx          # Quick-action shortcut matrix
│   │   │   └── GlobalNodesStrip.tsx       # Live metropolitan monitoring node ticker
│   │   └── map/
│   │       └── LeafletAirMap.tsx          # Dynamic OpenStreetMap with pollutant layers
│   ├── lib/
│   │   ├── aqi/cpcb.ts                    # Official CPCB 2014 calculation engine
│   │   ├── calculators/cadr.ts            # CADR CFM/m3/h sizing engine & unit physics
│   │   ├── calculators/emissions.ts       # Transport carbon models & fuel expenditure
│   │   ├── recommendations/plannerEngine.ts # Deterministic schedule engine
│   │   ├── services/open-meteo.ts         # Atmospheric API client with in-memory cache
│   │   ├── context/ProfileContext.tsx     # Household profile state & storage sync
│   │   ├── context/AirDataContext.tsx     # Global environmental state
│   │   └── utils/cn.ts                    # Tailwind class merger
│   └── types/
│       ├── air.ts                         # Environmental telemetry interfaces
│       ├── planner.ts                     # Time-of-day recommendation schemas
│       └── profile.ts                     # Household demographic schemas
├── tests/
│   ├── engine.test.ts                     # Core mathematical & CPCB test suite (7 tests)
│   ├── extended-engine.test.ts            # Boundary & resilience test suite (7 tests)
│   └── refinements.test.ts                # Post-audit feature refinement suite (7 tests)
└── scripts/
    └── test_advisor_scenarios.mjs         # 10-scenario automated AI validation suite
```

---

### 3. Mathematical & Environmental Calculations

#### A. Indian CPCB 2014 AQI Calculation
- Linear interpolation formula:
  $$I_p = I_{low} + \frac{I_{high} - I_{low}}{B_{high} - B_{low}} \times (C_p - B_{low})$$
- Breakpoint Brackets ($B_{low} - B_{high}$ in $\mu g/m^3$, CO in $mg/m^3$):
  - **Good (0–50)**: PM2.5 0–30, PM10 0–50, NO2 0–40, O3 0–50, SO2 0–40, CO 0–1.0
  - **Satisfactory (51–100)**: PM2.5 31–60, PM10 51–100, NO2 41–80, O3 51–100, SO2 41–80, CO 1.1–2.0
  - **Moderate (101–200)**: PM2.5 61–90, PM10 101–250, NO2 81–180, O3 101–168, SO2 81–380, CO 2.1–10.0
  - **Poor (201–300)**: PM2.5 91–120, PM10 251–350, NO2 181–280, O3 169–208, SO2 381–800, CO 10.1–17.0
  - **Very Poor (301–400)**: PM2.5 121–250, PM10 351–430, NO2 281–400, O3 209–748, SO2 801–1600, CO 17.1–34.0
  - **Severe (401–500)**: PM2.5 251–500, PM10 431–600, NO2 401–1000, O3 749–1000, SO2 1601–2500, CO 34.1–50.0
- **Minimum Data Requirement**: Enforces minimum 3 parameters with at least PM2.5 or PM10 present. Dominant pollutant = $\text{argmax}(I_p)$.

#### B. Clean Air Delivery Rate (CADR) & Room Sizing
- Room Volume:
  - Metric: $V_{m^3} = L_m \times W_m \times H_m$
  - Imperial: $V_{cu.ft} = L_{ft} \times W_{ft} \times H_{ft}$
  - Equivalence conversion: $V_{cu.ft} = V_{m^3} \times 35.3147$
- Target Air Changes per Hour ($\text{ACH}$): 4.8 baseline; 5.0 for Severe pollution; 5.5 if indoor cooking/incense active.
- Formulas:
  $$\text{CADR (CFM)} = \frac{V_{cu.ft} \times \text{ACH}}{60}, \quad \text{CADR } (m^3/h) = \text{CADR (CFM)} \times 1.699$$

#### C. Commute Carbon Emissions & Fuel Savings
- Factors in $g\text{CO}_2\text{e} / \text{passenger-km}$ based on ARAI/CPCB data:
  - Solo Petrol Car: 175 | Solo Diesel Car: 195 | Carpool Petrol: 87.5
  - Petrol Motorcycle: 55 | EV (Coal Grid Mix): 65 | Electric Scooter: 18
  - CNG City Bus: 35 | Metro Rapid Transit: 14 | Walking/Cycling: 0
- Fuel Expenditure Model:
  $$\text{Monthly Fuel Saved (₹)} = \left(\frac{\text{Distance (km)} \times 2 \times 22 \text{ days}}{\text{Mileage (km/L)}}\right) \times \text{Fuel Price (₹/L)}$$

---

### 4. AI Prompt Engineering & Grounding Architecture

- **Endpoint**: `/api/advisor/route.ts` (Next.js Node/Edge runtime)
- **Model**: Google Gemini 1.5 Flash
- **Output Schema**: Structured JSON enforced via `generationConfig: { responseMimeType: "application/json", temperature: 0.2 }`
- **Context Injection**: Live CPCB AQI, category, dominant pollutant, wind speed, temperature, humidity, and consented household profile details (children, elderly, sensitivities, commute mode).
- **Safety System Instructions**:
  - Strictly prohibits pharmacological prescription or clinical diagnosis.
  - Intercepts acute clinical distress (e.g. asthma wheezing) with immediate referral to emergency services (112 / 108).
  - Out-of-scope non-air queries are politely redirected to clean air and atmospheric health topics.
- **Deterministic Offline Fallback**: In the absence of an API key or during network disruptions, generates a fully grounded, schema-compliant JSON response in <40ms.
