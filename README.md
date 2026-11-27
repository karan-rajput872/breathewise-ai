# BreatheWise AI - Your Family's Intelligent Air-Quality Companion

> **A Scientific, Cinematic Environmental Intelligence Platform Transforming Atmospheric Telemetry into Actionable Household Health Protection.**

[![Next.js](https://img.shields.io/badge/Next.js-16.4.6-000000?style=for-the-badge&logo=next.js&logoColor=white)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19.3.0-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.9.3-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-4.3.3-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
[![Three.js](https://img.shields.io/badge/Three.js-WebGL_3D_Earth-black?style=for-the-badge&logo=three.js)](https://threejs.org/)
[![Leaflet](https://img.shields.io/badge/Leaflet-1.9.4_GIS_Engine-199900?style=for-the-badge&logo=leaflet&logoColor=white)](https://leafletjs.com/)
[![Vitest](https://img.shields.io/badge/Vitest-48%2F48_Passed-6E9F18?style=for-the-badge&logo=vitest&logoColor=white)](https://vitest.dev/)
[![ESLint](https://img.shields.io/badge/ESLint-0_Errors_|_0_Warnings-4B32C3?style=for-the-badge&logo=eslint&logoColor=white)](https://eslint.org/)
[![CPCB Standard](https://img.shields.io/badge/Standard-CPCB_2014_Compliant-059669?style=for-the-badge)](https://cpcb.nic.in/)

---

## Table of Contents

1. [Project Overview & Purpose](#1-project-overview--purpose)
2. [Application Features](#2-application-features)
3. [Technology Stack](#3-technology-stack)
4. [Source Code Architecture](#4-source-code-architecture)
5. [Scientific Methodology & Calculations](#5-scientific-methodology--calculations)
6. [Data Sources & Attribution](#6-data-sources--attribution)
7. [Visual Showcase & Screenshot Guide](#7-visual-showcase--screenshot-guide)
8. [Installation & Local Setup](#8-installation--local-setup)
9. [Environment Variables & Offline Fallback](#9-environment-variables--offline-fallback)
10. [Verification & Build Commands](#10-verification--build-commands)
11. [Deployment Instructions (Vercel & Self-Hosted)](#11-deployment-instructions-vercel--self-hosted)
12. [Privacy & Security Architecture](#12-privacy--security-architecture)
13. [Limitations & Health Disclaimers](#13-limitations--health-disclaimers)
14. [Documentation Library Index](#14-documentation-library-index)

---

## 1. Project Overview & Purpose

Urban air pollution is one of the leading global drivers of preventable respiratory and cardiovascular illness. While continuous monitoring stations publish ambient pollutant concentrations and numerical Air Quality Index (AQI) values, ordinary families face a significant interpretation barrier:

- Raw indices rarely communicate **specific, timely household actions** (such as when to open or seal windows, or whether pediatric outdoor activities should be rescheduled).
- Commercial room purifiers are frequently purchased without understanding the required **Clean Air Delivery Rate (CADR)** for specific room volumes.
- Families often lack visibility into how **humidity and thermal inversions** physically trap ground-level particulate matter (PM2.5).

**BreatheWise AI** bridges the gap between raw atmospheric telemetry and actionable household health protection. Built with a reactive Next.js 16 App Router stack, WebGL planetary visualization, and grounded environmental science, it delivers privacy-first guidance, deterministic calculations, and interactive geospatial mapping.

---

## 2. Application Features

### 1. Photorealistic 3D Earth Planetary Engine
- **Three.js WebGL Visualization**: Custom GLSL vertex and fragment shaders rendering the globe using public domain NASA Visible Earth albedo textures, topographical relief normals, and specular masks.
- **Physical Optical Effects**:
  - Rayleigh atmospheric limb scattering with sunset twilight gradients.
  - Schlick Fresnel ocean specular glint (F0 = 0.04).
  - Land-masked nocturnal city luminescence that prevents light leakage into water bodies.
  - Independent cloud layer dynamics with differential atmospheric rotation.
- **Planetary Telemetry Synchronization**: Interactive selection across 19 global and Indian metropolitan monitoring nodes.

### 2. GIS Air Quality Cartographic Explorer
- **High-Performance Geospatial Mapping**: Powered by Leaflet 1.9.4 with dark canvas cartography and resilient OpenStreetMap fallback.
- **Seven Dedicated Environmental Overlays**:
  1. Composite Air Quality Index (CPCB AQI)
  2. Fine Particulate Matter (PM2.5)
  3. Coarse Inhalable Particulate Matter (PM10)
  4. Nitrogen Dioxide (NO2)
  5. Ground-Level Photochemical Ozone (O3)
  6. Sulphur Dioxide (SO2)
  7. Carbon Monoxide (CO)
- **Station Influence Halos**: Visual representation of station dispersion buffers and live numerical popups.

### 3. AI Environmental Health Advisor
- **Server-Side LLM Proxy**: Powered by Google Gemini through Next.js server-side API routes (`/api/advisor`), using the stable `gemini-3.5-flash-lite` model by default (configurable via `GEMINI_MODEL`), protecting API credentials from browser exposure.
- **Numerical Context Injection**: Grounded directly in live AQI, dominant pollutant, wind speed, temperature, and user-consented household vulnerability profiles.
- **Deterministic Offline Fallback Engine**: If no API key is configured or the external Gemini API call is unreachable, times out, or encounters quota/model errors, the system executes an offline heuristic engine that returns calibrated, science-grounded advice with zero service interruption. Never reports false Gemini success when fallback data is served.
- **Strict Guardrails**: Hardcoded refusal heuristics preventing clinical diagnostic claims or unauthorized drug prescriptions.

### 4. Indoor Air Quality & Purifier Sizing Modeler
- **AHAM AC-1 Engineering Physics**: Calculates minimum required CADR in Cubic Feet per Minute (CFM = Room Volume x ACH / 60) and target Air Changes per Hour (ACH).
- **Indoor Source Modeling**: Adjusts filtration requirements based on indoor factors (cooking fumes, pet dander, structural building infiltration).
- **Metric & Imperial Support**: Seamless conversion between m2 / m3 and ft2 / ft3.
- **Safety Warnings**: Explicit alerts against dangerous ionizing air cleaners and ozone generators.

### 5. "Your Day, Breathe Better" Diurnal Activity Planner
- **Diurnal Time-of-Day Segments**: Morning, Afternoon, Evening, and Night windows evaluated against boundary layer stagnation cycles.
- **Household Sensitivity Alignment**: Recommendations dynamically tailored for children, seniors, individuals with asthma/COPD, and outdoor workers.

### 6. Green Commute & Tailpipe Emissions Simulator
- **Carbon Accounting**: Computes tailpipe CO2e emissions saved across 8 transit modes (Metro, Bus, EV, Carpool, Petrol Car, Diesel SUV, Two-Wheeler, Walking/Cycling).
- **Economic & Ecological Metrics**: Directly calculates daily and monthly emissions averted (kg CO2e) and estimated fuel cost differentials (INR).

### 7. Atmospheric Moisture & Dew Point Dashboard
- **Sonntag90 Magnus-Tetens Thermodynamics**: Computes saturation vapor pressure and dew point temperature (Td) to evaluate hygroscopic particulate swelling risks.
- **Diurnal Saturation Curves**: Visual gauges and multi-horizon trend charts for humidity inversion trapping.

---

## 3. Technology Stack

| Layer | Technology | Version | Purpose |
| :--- | :--- | :---: | :--- |
| **Framework** | Next.js (App Router, Turbopack) | `16.4.6` | Server-side rendering, API routes, routing |
| **UI Library** | React | `19.3.0` | Declarative component UI |
| **Language** | TypeScript (Strict Mode) | `5.9.3` | Type safety and domain contracts |
| **Styling** | Tailwind CSS | `4.3.3` | Utility-first responsive design system |
| **3D Graphics** | Three.js | `0.187.0` | WebGL 3D Earth, custom GLSL shaders |
| **Geospatial GIS** | Leaflet | `1.9.4` | Interactive tile maps, pollutant layers |
| **Data Charts** | Recharts | `3.11.1` | Diurnal trend lines and telemetry visualizations |
| **Iconography** | Lucide React | `^1.80.0` | Accessible vector icons |
| **Testing** | Vitest | `5.1.2` | Unit and integration test runner |
| **Code Quality** | ESLint & eslint-config-next | `9.x / 16.4.6` | Static code analysis and linting |
| **Telemetry APIs** | Open-Meteo Air Quality & Weather | Public REST | Live ambient atmospheric observations |
| **AI Engine** | Google Gemini (Default: `gemini-3.5-flash-lite`) | v1beta REST | Context-grounded health advisory |

---

## 4. Source Code Architecture

```
breathewise-app/
|-- src/
|   |-- app/                          # Next.js App Router (12 Static & Dynamic Routes)
|   |   |-- page.tsx                  # Home Hub: 3D Earth, Atmospheric Gauge, Station Picker
|   |   |-- explorer/page.tsx         # Geospatial Leaflet Map Explorer
|   |   |-- planner/page.tsx          # Diurnal Activity Schedule Planner
|   |   |-- indoor/page.tsx           # CADR Room Purifier Physics Calculator
|   |   |-- family/page.tsx           # Family Health Vulnerability Profiles
|   |   |-- advisor/page.tsx          # Interactive AI Environmental Health Advisor
|   |   |-- simulator/page.tsx        # Green Commute Emissions & Fuel Cost Modeler
|   |   |-- settings/page.tsx         # Privacy, Consent & Local Data Controls
|   |   |-- layout.tsx                # Root Application Shell & Navigation
|   |   |-- globals.css               # Design Tokens & Leaflet CSS Overrides
|   |   +-- api/advisor/route.ts      # Server-Side Secure Gemini Proxy & Fallback
|   |-- components/                   # Modular React Components
|   |   |-- common/                   # Navbar, Footer, Layout Shell
|   |   |-- dashboard/                # Telemetry Cards, Gauges, Recharts Charts
|   |   |-- earth/                    # Three.js 3D Earth WebGL Canvas & Shaders
|   |   +-- map/                      # Leaflet Map Engine & Station Markers
|   |-- lib/                          # Domain Logic, Physics & APIs
|   |   |-- aqi/cpcb.ts               # Indian National CPCB 2014 AQI Algorithm
|   |   |-- calculators/              # AHAM CADR Room Math & Transport Emissions
|   |   |-- context/                  # React Context (AirDataContext, ProfileContext)
|   |   |-- data/globalCities.ts      # 19 Configured Planetary Monitoring Nodes
|   |   |-- gis/                      # Tile Providers & Pollutant Overlays
|   |   +-- services/open-meteo.ts    # Environmental Telemetry Client & Calibrated Fallbacks
|   +-- types/                        # Strict TypeScript Domain Interfaces
|       |-- air.ts                    # Air Quality, Pollutants & Weather Types
|       |-- planner.ts                # Schedule & Activity Types
|       +-- profile.ts                # Household Profile & Consent Types
|-- docs/                             # Curated Documentation Library
|   |-- README.md                     # Comprehensive Documentation Index
|   |-- architecture/                 # System Design & Technical Reports
|   |-- data-and-methodology/         # Scientific Formulas & Calculations
|   |-- earth-and-gis/                # WebGL Shaders & Cartography Specifications
|   |-- testing/                      # Test Evidence & Verification Logs
|   |-- deployment/                   # Production Deployment & Hosting Runbooks
|   |-- competition/                  # Hackathon Pitch & Demonstration Materials
|   +-- assets/                       # Visual Showcase Assets & Screenshot Guide
|-- public/                           # Static Web Assets
|   +-- textures/planets/             # High-Resolution NASA Planetary Textures
+-- tests/                            # Vitest Test Suites (48 Automated Tests)
    |-- engine.test.ts                # Core CPCB AQI & CADR Physics Tests
    |-- extended-engine.test.ts       # Diurnal Planning & Sensitivity Tests
    |-- gis-mapping.test.ts           # Leaflet Layers & Tile Provider Tests
    |-- humidity.test.ts              # Dew Point & Moisture Math Tests
    |-- location-interaction.test.ts  # Node Selection & Two-Way Sync Tests
    |-- master-transformation.test.ts # WebGL Shader & Cartography Tests
    +-- refinements.test.ts           # Error Boundaries & Edge Case Tests
```

---

## 5. Scientific Methodology & Calculations

### 1. Indian National CPCB 2014 AQI Formulation
The Air Quality Index is computed following the Central Pollution Control Board (CPCB) piecewise linear interpolation:

$$I_p = \frac{I_{\text{HI}} - I_{\text{LO}}}{B_{\text{HI}} - B_{\text{LO}}} \cdot (C_p - B_{\text{LO}}) + I_{\text{LO}}$$

Where:
- $C_p$: Truncated ambient pollutant concentration.
- $B_{\text{HI}}, B_{\text{LO}}$: Upper and lower concentration breakpoints.
- $I_{\text{HI}}, I_{\text{LO}}$: Corresponding AQI sub-index breakpoints.

**Statutory Criterion**: Overall composite AQI is defined as $\max(I_p)$, requiring at least **3 pollutants** to be monitored, including at least one particulate species (PM2.5 or PM10). If fewer than 3 pollutants are present, the index is marked invalid in accordance with CPCB regulatory rules.

### 2. Thermodynamic Dew Point (Sonntag90 Magnus-Tetens)
Atmospheric dew point ($T_d$) is derived using the Sonntag90 formulation for saturation vapor pressure over water:

$$T_d = \frac{243.04 \cdot \alpha}{17.625 - \alpha}, \quad \text{where } \alpha = \frac{17.625 \cdot T}{243.04 + T} + \ln\left(\frac{RH}{100}\right)$$

Where $T$ is ambient temperature in degrees Celsius and $RH$ is relative humidity percentage (0 to 100%).

### 3. Indoor CADR Purifier Sizing (AHAM AC-1)
Required clean air delivery volume is computed using room geometry and target air turnover:

$$\text{CADR (CFM)} = \frac{\text{Room Volume } (ft^3) \times \text{ACH}}{60}$$

---

## 6. Data Sources & Attribution

- **Global & Indian Ambient Telemetry**: Open-Meteo Air Quality API, integrating real-time ground-station observations and Copernicus Atmosphere Monitoring Service (CAMS) atmospheric models.
- **Surface Weather Observations**: Open-Meteo Weather Forecast API, grounded in European Centre for Medium-Range Weather Forecasts (ECMWF) IFS models.
- **3D Planetary Textures**: NASA Visible Earth (Blue Marble Next Generation albedo, Black Marble nighttime city lights, water masks, and SRTM elevation normals). Public domain imagery distributed with Three.js examples under the MIT License.
- **Basemap Cartography**: Esri World Dark Gray Canvas and OpenStreetMap contributors under Open Database License (ODbL).

---

## 7. Visual Showcase & Screenshot Guide

Application visual assets and screenshots are maintained in [`docs/assets/`](docs/assets/).

Before publishing the project to public showcases or hackathon presentations, maintainers should capture high-resolution browser screenshots (1920x1080) for the following core views:

| Screenshot File Target | Recommended View & Content |
| :--- | :--- |
| `docs/assets/earth-3d-view.png` | **3D Earth Orbital View**: Homepage showing the planetary Rayleigh atmospheric limb, ocean specular glint, and city luminescence. |
| `docs/assets/gis-explorer.png` | **GIS Pollution Explorer**: Geospatial map with station influence halos and active pollutant layer selection. |
| `docs/assets/moisture-dashboard.png` | **Moisture & Dew Point**: Thermodynamic circular gauge, saturation index, and diurnal trend chart. |
| `docs/assets/ai-advisor.png` | **AI Health Advisor**: Grounded chat interaction displaying numerical context injection and actionable steps. |
| `docs/assets/cadr-purifier.png` | **CADR Room Purifier**: Sizing calculator showing room dimensions, filtration airflow, and air changes per hour. |

---

## 8. Installation & Local Setup

### System Prerequisites
- **Node.js**: Version `18.18+`, `20.x`, or `22.x LTS` (tested on Node 20.x and 24.x).
- **Package Manager**: `npm` (v9+) or `pnpm` (v8+).
- **Supported OS**: Windows 10/11, macOS (Apple Silicon / Intel), or Linux (Ubuntu, Debian, Fedora).

### Step-by-Step Installation

```bash
# 1. Clone the repository (replace with your actual repository URL)
git clone <YOUR_GITHUB_REPOSITORY_URL>
cd breathewise-app

# 2. Install dependencies cleanly
npm install

# 3. Configure environment variables (optional for local testing)
cp .env.example .env.local

# 4. Start the local development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 9. Environment Variables & Offline Fallback

Copy the configuration template:
```bash
cp .env.example .env.local
```

| Variable | Required | Default / Description |
| :--- | :---: | :--- |
| `GEMINI_API_KEY` | **Optional** | Google Gemini API key (from [Google AI Studio](https://aistudio.google.com)). Used for structured LLM recommendations. |
| `GEMINI_MODEL` | No | `gemini-3.5-flash-lite` (configurable server-side stable model identifier). |
| `OPEN_METEO_AQI_BASE_URL` | No | `https://air-quality-api.open-meteo.com/v1/air-quality` |
| `OPEN_METEO_WEATHER_BASE_URL` | No | `https://api.open-meteo.com/v1/forecast` |
| `OPEN_METEO_GEOCODING_BASE_URL`| No | `https://geocoding-api.open-meteo.com/v1/search` |

### Zero-Dependency Deterministic Fallback Mode
BreatheWise AI is designed for **zero-dependency execution**. No external API keys, tokens, or paid subscriptions are required to run the application.

If `GEMINI_API_KEY` is not provided in `.env.local`, or if the external Google Gemini API call fails, times out, or encounters quota/model errors, the server-side API route (`/api/advisor`) transparently switches to its calibrated heuristic fallback engine. The application generates mathematically grounded environmental advice matching the user's specific telemetry context without throwing network errors or failing requests, and truthfully reports its fallback operation.

---

## 10. Verification & Build Commands

All quality gates can be executed locally from the repository root:

```bash
# Run ESLint static analysis (enforces 0 errors, 0 warnings)
npm run lint

# Run strict TypeScript compilation check (no emitted files)
npx tsc --noEmit

# Execute Vitest automated unit and integration tests (48 tests across 7 suites)
npx vitest run

# Build optimized production bundle with Next.js Turbopack
npm run build

# Start the local production server
npm start
```

---

## 11. Deployment Instructions (Vercel & Self-Hosted)

### Deploying to Vercel (Recommended)

1. Push the repository to your GitHub account.
2. Sign in to [Vercel](https://vercel.com) and click **Add New Project**.
3. Select your repository. If the project is nested, set the **Root Directory** to `breathewise-app`.
4. Build Settings:
   - **Framework Preset**: `Next.js`
   - **Build Command**: `npm run build`
   - **Output Directory**: `.next`
5. Environment Variables:
   - Add `GEMINI_API_KEY` with your Google AI Studio API key (optional).
6. Click **Deploy**. Vercel will build and deploy the serverless application.

### Self-Hosted / Container Deployment
```bash
npm ci --only=production
npm run build
PORT=3000 NODE_ENV=production npm start
```

---

## 12. Privacy & Security Architecture

- **Server-Side API Security**: `GEMINI_API_KEY` is referenced solely on the server inside `src/app/api/advisor/route.ts`. It is never prefixed with `NEXT_PUBLIC_` and is never exposed to client browsers.
- **Local-First Privacy**: Family health profiles, vulnerability flags, and settings are stored locally in the browser's `localStorage`. No personal health data is uploaded to remote servers.
- **Public Domain Assets**: All textures and basemap layers use public domain or open-access sources with zero third-party tracking scripts.
- **Strict `.gitignore`**: Secret files (`.env.local`), local caches (`.next/`), and backup files (`*.bak`, `*.backup`) are strictly excluded from version control.

---

## 13. Limitations & Health Disclaimers

1. **Non-Medical Advisory Disclaimer**: BreatheWise AI provides informational exposure mitigation heuristics based on outdoor ambient telemetry. It is **not** a certified medical diagnostic device and does not provide clinical diagnosis, personalized drug prescriptions, or emergency medical treatment. Individuals experiencing acute respiratory or cardiovascular symptoms must seek immediate evaluation from licensed medical professionals.
2. **Outdoor Ambient vs. Indoor Microclimate**: Outdoor telemetry reflects regional monitoring stations (~65 km mixing radius). Indoor exposure varies based on kitchen ventilation, window sealing, air cleaner operation, and localized building dynamics.
3. **Sensor Coverage**: Station readings represent urban agglomerations. Micro-scale topography and traffic corridors may exhibit localized variations from regional station reports.

---

## 14. Documentation Library Index

For comprehensive technical, architectural, and mathematical documentation, consult the [`docs/`](docs/) directory:

- **[Documentation Index](docs/README.md)**: Master directory and reading guide.
- **[Architecture & Design](docs/architecture/)**: Component inventories, design tokens, and technical architecture.
- **[Data & Methodology](docs/data-and-methodology/)**: CPCB statutory formula validation, dew point physics, and CADR calculations.
- **[Earth & GIS Engineering](docs/earth-and-gis/)**: Three.js WebGL shader mathematics, optical physics, and Leaflet GIS integration.
- **[Testing & Verification](docs/testing/)**: Vitest execution reports, accessibility audits, and verification logs.
- **[Deployment & Runbooks](docs/deployment/)**: Vercel configuration, environment checklists, and security audits.
- **[Competition & Pitch Materials](docs/competition/)**: Challenge 06 presentation scripts, Q&A defense manuals, and checklists.
- **[Visual Showcase Guide](docs/assets/)**: Screenshot capture instructions and specifications.
