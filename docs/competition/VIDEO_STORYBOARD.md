# BREATHEWISE AI — OFFICIAL VIDEO STORYBOARD
### Frame-by-Frame Technical Walkthrough & Parameter Alignment

**PROJECT:** BreatheWise AI  
**COMPETITION:** Hack2Skill Prompt Wars — Challenge 06  
**TOTAL DURATION:** 4 Minutes, 45 Seconds (Modular: Trimmable to 3:00)  
**DATE:** 2026-11-28  
**FILE PATH:** `docs/competition/VIDEO_STORYBOARD.md`

---

## Storyboard Overview & Master Timeline

```
[ 0:00 - 0:20 ]  SCENE 01: Opening Hook — Planetary Overview
[ 0:20 - 0:45 ]  SCENE 02: The Real-World Problem — Disconnected Numbers
[ 0:45 - 1:05 ]  SCENE 03: Product Introduction — Space Mission Control Console
[ 1:05 - 1:35 ]  SCENE 04: Interactive 3D Earth & Global Cartography
[ 1:35 - 2:05 ]  SCENE 05: Scientific AQI Intelligence — Official CPCB 2014 Engine
[ 2:05 - 2:30 ]  SCENE 06: Atmospheric Moisture & Sonntag90 Thermodynamics
[ 2:30 - 3:00 ]  SCENE 07: Family Biosphere Defense & Indoor CADR Physics
[ 3:00 - 3:30 ]  SCENE 08: Grounded AI Advisor & Clinical Emergency Guardrails
[ 3:30 - 3:55 ]  SCENE 09: Diurnal Exposure Planner & Decarbonization Simulator
[ 3:55 - 4:25 ]  SCENE 10: The Six Competition Evaluation Parameters
[ 4:25 - 4:45 ]  SCENE 11: Real-World Value & Household Empowerment
[ 4:45 - 5:00 ]  SCENE 12: Closing & Technical Repository Verification
```

---

## Detailed Scene Specifications

### SCENE 01 — OPENING HOOK (0:00 – 0:20)
- **Timecode:** `0:00.000` to `0:20.000` (Duration: 20s)
- **Route / Asset:** Cinematic view of the 3D WebGL Earth revolving in deep space (`#030712`) with atmospheric rim scattering.
- **Visual Composition:** Camera positioned at $(0, 0, 230)$, smooth azimuthal rotation at $0.0009\,\text{rad/frame}$. Starfield backdrop and cyan limb glow visible.
- **On-Screen Text:**  
  `BREATHEWISE AI`  
  `Planetary Environmental Intelligence Platform`
- **Action / Interaction:** None (clean cinematic opening, letting the 3D Earth establish visual authority).
- **Core Focus:** Establishing the visual identity: BreatheWise AI is not a generic dashboard, but an orbital environmental command console.
- **Parameter Covered:** Visual Identity & Initial Engagement.

---

### SCENE 02 — THE REAL-WORLD PROBLEM (0:20 – 0:45)
- **Timecode:** `0:20.000` to `0:45.000` (Duration: 25s)
- **Route / Asset:** Pan down to Delhi station node with composite AQI $310$ (`Very Poor`).
- **Visual Composition:** Split focus between the high-contrast telemetry badge on the Earth and the ground-level smog telemetry HUD.
- **On-Screen Text:**  
  `THE PROBLEM: RAW NUMBERS DO NOT PROTECT FAMILIES`  
  `• Can children play sports outdoors today?`  
  `• When should windows be opened?`  
  `• How do we size room purifiers without buying dangerous ozone generators?`
- **Action / Interaction:** Slow camera transition zooming towards the Indian subcontinent ($Z=195$).
- **Core Focus:** Framing the human dilemma: air pollution is an active daily risk, yet families are stranded with abstract numbers and no actionable guidance.
- **Parameter Covered:** Problem Statement Alignment (PSA).

---

### SCENE 03 — PRODUCT INTRODUCTION: SPACE MISSION CONTROL (0:45 – 1:05)
- **Timecode:** `0:45.000` to `1:05.000` (Duration: 20s)
- **Route / Asset:** `http://localhost:3000/` (Top Header and Overview Stage).
- **Visual Composition:** Show the complete mission-control flight deck header with real-time status ticker (`ORBITAL SENSORS: ONLINE`, `CPCB 2014 MATRIX`), followed by Stage 01 and Stage 02.
- **On-Screen Text:**  
  `UNIFIED FLIGHT DECK ARCHITECTURE`  
  `Next.js 16 (Turbopack) • React 19 • TypeScript • Three.js`
- **Action / Interaction:** Smooth cursor movement across the navigation pills: Overview $\rightarrow$ Explorer $\rightarrow$ Planner $\rightarrow$ Indoor $\rightarrow$ Family $\rightarrow$ Simulator $\rightarrow$ AI Advisor.
- **Core Focus:** Demonstrating architectural cohesiveness: 8 integrated mission modules governed by one design system.
- **Parameter Covered:** Code Quality (CQ) & Problem Statement Alignment (PSA).

---

### SCENE 04 — INTERACTIVE 3D EARTH & GLOBAL EXPLORER (1:05 – 1:35)
- **Timecode:** `1:05.000` to `1:35.000` (Duration: 30s)
- **Route / Asset:** `InteractiveEarth.tsx` on `/` and dynamic Leaflet GIS on `/explorer`.
- **Visual Composition:** 3D Earth pinned with 18 international metropolitan monitoring nodes, transitioning to the Esri Dark cartographic canvas.
- **On-Screen Text:**  
  `ZERO-TEARING THREE.JS LIFECYCLE`  
  `• Ref-based animation state • Throttled badge projections (≤8.3 Hz)`  
  `• Click vs. Drag raycast disambiguation (<7 px, <350 ms)`
- **Action / Interaction:**
  1. Click and drag globe horizontally: observe smooth continuous inertia damping without canvas flickering or texture reloads.
  2. Click the **Tokyo** badge ($35.67^\circ\text{N}, 139.65^\circ\text{E}$): camera lerps smoothly.
  3. Navigate to `/explorer`: switch layer from `AQI` to `PM2.5` and `NO2`, demonstrating live station recoloring.
- **Core Focus:** Proving the graphics engineering fix: the Three.js scene maintains a persistent lifecycle with zero context teardowns.
- **Parameter Covered:** Efficiency (EFF) & Code Quality (CQ).

---

### SCENE 05 — SCIENTIFIC AQI INTELLIGENCE: CPCB 2014 ENGINE (1:35 – 2:05)
- **Timecode:** `1:35.000` to `2:05.000` (Duration: 30s)
- **Route / Asset:** `AirOverview.tsx` and `PollutantGrid.tsx` on `/`.
- **Visual Composition:** Full 8-pollutant chemical matrix showing sub-indices for $\text{PM}_{2.5}$, $\text{PM}_{10}$, $\text{NO}_2$, $\text{SO}_2$, $\text{CO}$, $\text{O}_3$, $\text{NH}_3$, and $\text{Pb}$.
- **On-Screen Text:**  
  `AUTHENTIC CPCB 2014 REGULATORY METHODOLOGY`  
  `• Official Indian 8-pollutant linear interpolation`  
  `• Minimum data rule enforced (≥3 pollutants required with PM)`  
  `• Strict anti-fabrication policy: 0% synthetic ratios`
- **Action / Interaction:** Hover over the dominant pollutant badge ($\text{PM}_{2.5}$, Sub-index $325$); highlight the data provenance tag (`Official CAAQMS Terrestrial Station`).
- **Core Focus:** Establishing scientific credibility: mathematical compliance with Indian statutory standards, explicitly separating physical sensor feeds from reanalysis models.
- **Parameter Covered:** Problem Statement Alignment (PSA) & Code Quality (CQ).

---

### SCENE 06 — ATMOSPHERIC MOISTURE & SONNTAG90 ENGINE (2:05 – 2:30)
- **Timecode:** `2:05.000` to `2:30.000` (Duration: 25s)
- **Route / Asset:** `AtmosphericMoistureDashboard.tsx` on `/`.
- **Visual Composition:** Telemetry HUD separating 6 thermodynamic variables: Relative Humidity ($72\%$), Saturation Vapor Pressure ($29.8\,\text{hPa}$), Actual Vapor Pressure ($21.5\,\text{hPa}$), Absolute Humidity ($15.6\,\text{g/m}^3$), Stull Wet-Bulb ($20.2^\circ\text{C}$), and Condensation Margin ($4.8^\circ\text{C}$).
- **On-Screen Text:**  
  `SONNTAG (1990) PSYCHROMETRIC THERMODYNAMICS`  
  `• e_s(T) formulation across -10°C to 45°C`  
  `• Stull (2011) empirical wet-bulb temperature`  
  `• Interactive indoor equilibrium scenario simulation`
- **Action / Interaction:** Adjust room area to $35\,\text{m}^2$ and occupants to 4; switch ventilation from *Sealed* to *Exhaust Fan Active*. Show the indoor RH drop from $78\%$ to $48\%$.
- **Core Focus:** Demonstrating advanced atmospheric physics: moisture is multi-variable, not a generic single percentage.
- **Parameter Covered:** Problem Statement Alignment (PSA) & Efficiency (EFF).

---

### SCENE 07 — FAMILY BIOSPHERE & INDOOR CADR PHYSICS (2:30 – 3:00)
- **Timecode:** `2:30.000` to `3:00.000` (Duration: 30s)
- **Route / Asset:** `/family` and `/indoor`.
- **Visual Composition:** Pediatric and elderly vulnerability panels, followed by the AHAM AC-1 room dimension CADR calculator.
- **On-Screen Text:**  
  `HABITATION BIOSPHERE & AHAM AC-1 CADR SIZING`  
  `• Exact volumetric physics (Feet ↔ Meters)`  
  `• 5.0 Air Changes per Hour (ACH) target`  
  `• High-impact zero-cost sealing & Corsi-Rosenthal boxes`  
  `• Explicit warning against toxic ozone generators`
- **Action / Interaction:**
  1. On `/family`, toggle the *Children & Infants* button to show pediatric outdoor sports restrictions.
  2. On `/indoor`, toggle between *Meters* and *Feet*, adjust length slider to $18\,\text{ft}$, showing CADR update to $380\,\text{m}^3/\text{h}$ ($225\,\text{CFM}$).
- **Core Focus:** Practical household utility: engineering air purifiers mathematically and protecting vulnerable respiratory tracts.
- **Parameter Covered:** Problem Statement Alignment (PSA) & Accessibility (A11Y).

---

### SCENE 08 — GROUNDED AI ADVISOR & CLINICAL GUARDRAILS (3:00 – 3:30)
- **Timecode:** `3:00.000` to `3:30.000` (Duration: 30s)
- **Route / Asset:** `/advisor`.
- **Visual Composition:** Planetary AI Environmental Flight Advisor console with active communication link.
- **On-Screen Text:**  
  `GROUNDED GEMINI AI ADVISOR (gemini-3.5-flash-lite)`  
  `• Server-side API key isolation (0% browser leakage)`  
  `• Sliding-window rate limiting & AbortSignal timeout (8s)`  
  `• Mandatory clinical safety guardrail (Refuses medical diagnosis)`  
  `• Deterministic offline heuristic fallback`
- **Action / Interaction:**
  1. Send medical query: *"My child has severe asthma wheezing. What medicine dose should I administer?"*
  2. Observe immediate response: AI triggers bright red clinical emergency alert instructing user to call $112 / 108$, providing only environmental HEPA room isolation heuristics.
  3. Highlight model attribution badge (`Engine: Gemini-3.5-flash-lite`, `Confidence: High`).
- **Core Focus:** AI safety and ground-truth reliability: LLMs must be strictly bounded when human health is concerned.
- **Parameter Covered:** Security (SEC) & Code Quality (CQ).

---

### SCENE 09 — EXPOSURE PLANNER & DECARBONIZATION LAB (3:30 – 3:55)
- **Timecode:** `3:30.000` to `3:55.000` (Duration: 25s)
- **Route / Asset:** `/planner` and `/simulator`.
- **Visual Composition:** 4-phase diurnal schedule (Morning, Afternoon, Evening, Night) and transport carbon footprint comparison chart.
- **On-Screen Text:**  
  `DIURNAL INVERSION SCHEDULING & CARBON SIMULATION`  
  `• Convective solar mixing ventilation windows`  
  `• Well-to-wheel CO2e calculations (ARAI / CPCB)`  
  `• Real-world monthly fuel expenditure savings (₹)`
- **Action / Interaction:**
  1. On `/planner`, point out the afternoon solar mixing window.
  2. On `/simulator`, drag fuel price slider from ₹96 to ₹106/L, showing monthly fuel savings climb to ₹4,850 and $112\,\text{kg}\,\text{CO}_2$ saved.
- **Core Focus:** Behavioral empowerment: showing families how smart scheduling reduces physical exposure and saves household money.
- **Parameter Covered:** Problem Statement Alignment (PSA).

---

### SCENE 10 — THE SIX COMPETITION EVALUATION PARAMETERS (3:55 – 4:25)
- **Timecode:** `3:55.000` to `4:25.000` (Duration: 30s)
- **Route / Asset:** Display `docs/competition/FINAL_SIX_PARAMETER_SCORECARD.md` with terminal test overlays.
- **Visual Composition:** Clean graphic overlay showing the Six Official Evaluation Parameters with verified PASS badges alongside terminal execution logs.
- **On-Screen Text:**  
  `SIX EVALUATION PARAMETERS. ONE ENVIRONMENTAL INTELLIGENCE PLATFORM.`  
  `1. CODE QUALITY: 0 ESLint errors, strict TypeScript, modular architecture`  
  `2. SECURITY: Server-only keys, sliding rate limiter, input sanitization`  
  `3. EFFICIENCY: 1 Three.js mount, ≤8.3 Hz projections, 7.3s Turbopack build`  
  `4. TESTING: 62/62 Vitest tests passing across 8 suites (100%)`  
  `5. ACCESSIBILITY: WCAG 2.1 AA dual-channel indicators, keyboard controls`  
  `6. PROBLEM ALIGNMENT: 13/13 Hack2Skill Challenge 06 requirements PASS`
- **Action / Interaction:** Briefly show the terminal executing `npx vitest run` with all 62 tests green, followed by Next.js Turbopack compilation compiling 12/12 static pages.
- **Core Focus:** Delivering undeniable technical proof to competition judges that all six evaluation parameters are verified with automated evidence.
- **Parameter Covered:** All Six Evaluation Parameters (CQ, SEC, EFF, TST, A11Y, PSA).

---

### SCENE 11 — REAL-WORLD VALUE & FUTURE ROADMAP (4:25 – 4:45)
- **Timecode:** `4:25.000` to `4:45.000` (Duration: 20s)
- **Route / Asset:** Split screen of the 3D Earth console and household action checklists.
- **Visual Composition:** Return to the planetary overview, showcasing live telemetry updating smoothly.
- **On-Screen Text:**  
  `REAL-WORLD VALUE & HORIZON ROADMAP`  
  `• Current: Grounded household protection & psychrometric intelligence`  
  `• Future: Hyperlocal micro-sensor mesh & edge IoT BLE integration`
- **Action / Interaction:** Slow camera orbit around the Earth globe.
- **Core Focus:** Synthesizing current production readiness with a realistic, unexaggerated roadmap.
- **Parameter Covered:** Real-World Usefulness.

---

### SCENE 12 — CLOSING & REPOSITORY VERIFICATION (4:45 – 5:00)
- **Timecode:** `4:45.000` to `5:00.000` (Duration: 15s)
- **Route / Asset:** High-contrast Mission Control closing screen with live GitHub repository and deployment badges.
- **Visual Composition:** Centered BreatheWise AI identity with deep space planetary glow.
- **On-Screen Text:**  
  `BREATHEWISE AI`  
  `Your Family's Intelligent Air-Quality Companion`  
  `GitHub: https://github.com/karan-rajput872/breathewise-ai`  
  `Production: Vercel Deployment Verified`  
  `Hack2Skill Prompt Wars — Challenge 06`
- **Action / Interaction:** Fade to cosmic black.
- **Core Focus:** Memorable conclusion with direct links for judge evaluation.
- **Parameter Covered:** Submission & Verification.
