# BREATHEWISE AI — PROJECT OVERVIEW
## Hack2Skill Prompt Wars — Challenge 06 Submission

**Product Name**: BreatheWise AI
**Tagline**: Your family's intelligent air-quality companion
**Core Mission**: Transform raw atmospheric pollution data into personalized, understandable, and actionable daily guidance that helps households minimize exposure to hazardous air quality.

---

### 1. Executive Summary & Problem Addressed
Ambient air pollution in urban India and major global metropolitan centers causes severe respiratory illness, cardiovascular distress, and cognitive impairment. While raw AQI values and pollutant concentrations are readily accessible online, standard households cannot easily answer practical daily questions:
- *Should my children play outdoor sports this afternoon?*
- *Should we keep windows open for ventilation, and during which exact hours?*
- *How can we size an indoor purifier without being upsold or buying dangerous ozone ionizers?*
- *How much particulate dose do we inhale on a 35-minute motorcycle commute?*
- *What tangible carbon emissions and fuel expenditure differences do our commute choices make?*

**BreatheWise AI** was developed to bridge this gap between atmospheric science and household-level behavioral protection through a robust, scientific, transparent, and privacy-first intelligence platform.

---

### 2. World-Class Design & 3D Interactive Visualization

1. **Interactive 3D WebGL Earth & Geospatial Intelligence**:
   - Built with Three.js / WebGL featuring realistic atmospheric glow, clouds, latitude/longitude grid, and real-time rotating globe.
   - Pinned with 18 major metropolitan stations across India and global hubs (Delhi, Mumbai, Bengaluru, Kolkata, London, New York, Tokyo, etc.).
   - Interactive node selection with hover tooltips and instant telemetry fly-to.
   - Mobile-optimized with `touch-pan-y` touch handling to prevent scroll trap on smartphones.

2. **Geospatial Air Explorer (Leaflet Map)**:
   - Interactive OpenStreetMap integration with multi-station visualization.
   - **Dynamic Pollutant Layer Filtering**: Toggle between PM2.5, PM10, NO2, O3, SO2, and CO.
   - **Dynamic CPCB Breakpoint Color-Coding**: Station markers dynamically recolor according to the selected pollutant's official CPCB concentration range, accompanied by an adaptive visual legend.
   - Transparent station attribution distinguishing physical CPCB monitoring stations from Open-Meteo High-Resolution Grid Reanalysis estimates.

---

### 3. Original Scientific Innovations & Key Architectural Highlights

1. **Authentic CPCB 2014 Indian AQI Calculation**:
   - Calculates genuine pollutant sub-indices using Central Pollution Control Board (CPCB) linear interpolation breakpoint tables across PM2.5, PM10, NO2, SO2, CO, and O3.
   - Strictly enforces the CPCB 3-pollutant minimum rule (with mandatory particulate matter PM2.5 or PM10).
   - Accurately identifies dominant pollutants and converts CO units from $\mu g/m^3$ to $mg/m^3$.
   - Transparently distinguishes Indian CPCB AQI from US EPA and European AQI standards.

2. **Meteorological Correlation & Predictive Diurnal Trends**:
   - Analyzes boundary layer physics: correlates surface wind speed ($<6\text{ km/h}$ stagnant air trap), thermal inversion, and humidity with particulate accumulation.
   - Visualizes 24-hour predictive trends using interactive Recharts area graphs.

3. **"Your Day, Breathe Better" Personalized Planner**:
   - Generates deterministic, time-of-day exposure schedules across Morning, Afternoon, Evening, and Night.
   - Provides concrete actions, atmospheric reasons, intended beneficiaries, and practical caveats without guaranteeing unrealistic "zero-pollution windows".

4. **Indoor Air Optimizer & CADR Sizing Engine**:
   - Calculates exact room volume and recommended Clean Air Delivery Rate (CADR in CFM and $m^3/h$) targeting 4.8 to 5.5 Air Changes per Hour (ACH).
   - **Metric / Imperial Unit Toggle**: Instant conversion between Meters and Feet with physical volume equivalence.
   - Features zero-cost and affordable non-ozone air sealing strategies and warning against hazardous ozone/ionizer generators.

5. **Family Shield with Direct Vulnerability Toggles**:
   - Personalized risk assessments for Children, Elderly, Asthmatics, and Outdoor Commuters.
   - Instant demographic toggle switches directly on cards syncing bi-directionally with global household profile state.

6. **Green Impact & Commute Cost Simulator**:
   - Real-time emissions comparisons backed by ARAI and CPCB emission factors ($g\text{CO}_2\text{e}/\text{passenger-km}$).
   - **Monthly Fuel Cost (₹) Savings Engine**: Configurable fuel price slider (₹80–₹140/L) calculating direct household wallet savings when switching from private vehicles to public transit.

7. **BreatheWise AI Advisor (Google Gemini 1.5 Flash)**:
   - Grounded strictly in live CPCB AQI telemetry, meteorological factors, and consented household profiles.
   - Enforced structured JSON output schema.
   - **Session Chat Persistence**: Maintains conversation history in `sessionStorage` across turns with an explicit "Clear Chat" control.
   - **Clinical Safety Guardrails**: Strictly refuses medical diagnoses and drug dosages, routing emergencies to 112/108 with explicit medical disclaimers.
   - **Deterministic Offline Fallback**: Generates instant, context-grounded structured advice in <40ms when API keys are absent or network is disconnected.

---

### 4. Verification & Testing Rigor

- **21/21 Automated Unit Tests Passing**: Covering CPCB mathematics, CADR room physics, carbon emission calculations, unit toggles, fuel savings, and pollutant color breakpoints.
- **10/10 AI Scenario Validations Passing**: Validated across acute asthma, window ventilation, morning jogs, indoor frying smoke, infant safety, elder exposure, weather stagnation, long commutes, out-of-scope non-air queries, and offline fallback.
- **Production Build Clean**: 0 errors, 0 warnings across all 12 routes using Next.js Turbopack compiler.
