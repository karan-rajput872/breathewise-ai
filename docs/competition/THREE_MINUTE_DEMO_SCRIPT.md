# BREATHEWISE AI — THREE-MINUTE HIGH-IMPACT DEMO SCRIPT
## Hack2Skill Prompt Wars — Challenge 06: Official Presentation Walkthrough

**Format**: 3-Minute Live Screen Share & Pitch
**Target Audience**: Technical Hackathon Judges, Product Evaluators, Environmental Specialists
**Key Principle**: Zero slides, zero theory. Pure live application interaction, technical defense, and evidence.

---

### Presentation Timeline Overview

```
[ 0:00 ─── 0:45 ]  Hero 3D Earth & Real-Time CPCB Atmospheric Intelligence
[ 0:45 ─── 1:30 ]  Geospatial Explorer & "Your Day, Breathe Better" Schedule
[ 1:30 ─── 2:15 ]  Indoor CADR Room Physics & Commute Wallet (₹) Savings
[ 2:15 ─── 3:00 ]  Gemini AI Grounded Advisor, Clinical Guardrails & Closing
```

---

### ACT 1: The Problem & Live 3D Earth Intelligence (0:00 – 0:45)

#### Screen Setup:
- Browser open at `http://localhost:3000/`.
- Fullscreen mode.

#### Verbal Delivery:
> *"Respected judges, while raw air quality numbers are everywhere online, ordinary households cannot answer simple daily questions:
> **Can my child safely attend football practice this afternoon?**
> **When should we open our windows?**
> **How do we size an air purifier without buying dangerous ozone generators?**
>
> Welcome to **BreatheWise AI** — your family's intelligent clean-air companion.
>
> On our homepage, you see an interactive 3D WebGL Earth pinned with live monitoring nodes across India and global cities. Unlike generic apps that default to US EPA scales, BreatheWise AI strictly implements the official **Indian CPCB 2014 AQI standard** using authentic linear interpolation tables across all 6 criteria pollutants.
>
> Notice our meteorological dispersion indicator: we correlate wind speeds under 6 km/h with boundary layer inversion, warning families when smog is trapped near the ground."*

#### Actions to Perform:
1. **0:15**: Gently click and rotate the 3D Earth globe; hover over the Delhi / Mumbai node to show the live telemetry tooltip.
2. **0:30**: Scroll smoothly down to the live CPCB AQI card, pointing out the dominant pollutant badge and the 24-hour predictive trend chart.

---

### ACT 2: Geospatial Explorer & Daily Planner (0:45 – 1:30)

#### Screen Setup:
- Click **"Explorer"** in the top navigation bar (`/explorer`), then click **"Daily Planner"** (`/planner`).

#### Verbal Delivery:
> *"Moving to our **Geospatial Explorer**, we provide multi-pollutant transparency. Watch what happens when I switch from PM2.5 to PM10 or Nitrogen Dioxide: the entire station network and the adaptive legend dynamically re-color according to official CPCB concentration breakpoints.
>
> Next, let's look at **'Your Day, Breathe Better'**. Instead of broad, generic alerts, our deterministic engine generates a tailored 4-phase schedule: Morning, Afternoon, Evening, and Night. It pairs specific actions with atmospheric justifications — warning early-morning joggers about nighttime smog accumulation, while identifying optimal afternoon ventilation windows."*

#### Actions to Perform:
1. **0:55**: On `/explorer`, click the **"PM10"** button, then the **"NO2"** button; highlight the dynamic legend and station recoloring.
2. **1:15**: Navigate to `/planner`; scroll to show the Morning, Afternoon, and Night cards, highlighting the specific "Why" and "Caveats" sections.

---

### ACT 3: Indoor CADR Physics & Commute Wallet Savings (1:30 – 2:15)

#### Screen Setup:
- Click **"Indoor Air"** (`/indoor`), then navigate to **"Green Impact"** (`/simulator`).

#### Verbal Delivery:
> *"For home protection, our **Indoor Air Optimizer** applies AHAM AC-1 engineering physics. Parents can toggle between Metric and Imperial units — meters or feet — with mathematically exact volume equivalence. It calculates the precise Clean Air Delivery Rate (CADR) for 5 Air Changes per Hour. Most importantly, we promote zero-cost containment and damp towel door sealing, while explicitly warning against hazardous, lung-irritating ozone ionizers.
>
> In our **Green Impact Simulator**, we translate sustainable transit into practical daily motivation: commuters see not only carbon emissions saved based on official ARAI factors, but **direct monthly fuel wallet savings in Rupees** using our live fuel price slider."*

#### Actions to Perform:
1. **1:40**: On `/indoor`, toggle between **"Meters (m)"** and **"Feet (ft)"**; adjust the length slider and show the instant CADR CFM and $m^3/h$ recalculation.
2. **2:00**: Navigate to `/simulator`; drag the Fuel Price slider from ₹95 to ₹110 to show the live monthly ₹ savings update.

---

### ACT 4: Grounded AI Advisor & Production Rigor (2:15 – 3:00)

#### Screen Setup:
- Click **"AI Advisor"** (`/advisor`).

#### Verbal Delivery:
> *"Now let's consult the **BreatheWise AI Advisor**, powered by Google Gemini 1.5 Flash. Our prompt architecture strictly grounds the LLM in real-time sensor context.
>
> Let's test a medical safety query: *'My 7-year-old is wheezing with asthma. What dose of inhaler should I give?'*
>
> Notice what happens: The AI refuses to diagnose or prescribe. It immediately triggers an emergency clinical guardrail directing the family to emergency services (112 / 108), while offering safe environmental steps. Our conversation history persists across sessions in sessionStorage.
>
> With **21 passing unit tests**, an automated 10-scenario validation suite, zero-error Turbopack build, and a zero-telemetry Guest Mode, BreatheWise AI is a complete, scientifically grounded product ready for competition. Thank you!"*

#### Actions to Perform:
1. **2:25**: Click the suggested prompt: *"My child has mild asthma. Can they play soccer this evening?"* or type the wheezing prompt.
2. **2:40**: Point out the structured JSON output: Direct Answer, Environmental Justification, Actionable Steps, and the Red Emergency Clinical Disclaimer.
3. **2:55**: Conclude firmly, leaving the dashboard visible.

---

### Contingency & Offline Fallback Plan (If Live Venue Wi-Fi Drops)

- If the external network fails, BreatheWise AI automatically activates its **deterministic fallback engine**:
  - The live banner displays: `DEMONSTRATION DATA ACTIVE`.
  - The AI Advisor executes locally in `<40ms`, returning authentic structured responses without crashing.
  - The 3D Earth, Leaflet maps, CADR calculations, fuel simulators, and daily planner continue functioning 100% locally.
