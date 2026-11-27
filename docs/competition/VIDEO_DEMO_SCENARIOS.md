# BREATHEWISE AI — VIDEO DEMONSTRATION SCENARIOS
### Validated Live Telemetry Datasets & Guided Screen Walkthroughs

**PROJECT:** BreatheWise AI  
**COMPETITION:** Hack2Skill Prompt Wars — Challenge 06  
**DATE:** 2026-11-28  
**FILE PATH:** `docs/competition/VIDEO_DEMO_SCENARIOS.md`

---

## 1. Overview

To guarantee that the video demonstration is authentic, scientifically credible, and reproducible, this document specifies the exact locations, telemetry data points, user inputs, and expected application outputs used across each scene.

---

## 2. Core Demonstration Scenarios

### Scenario A: Indian Megacity Atmospheric Inversion (New Delhi, India)
- **Target Route:** `/` (Command Console Overview)
- **Target Coordinates:** $28.6139^\circ\text{N}, 77.2090^\circ\text{E}$
- **Source Type:** Official CAAQMS Terrestrial Station / CPCB Grid
- **Telemetry Profile:**
  - Standard AQI: **285 – 340** (Category: `Very Poor` / `Severe`)
  - Dominant Chemical Species: **$\text{PM}_{2.5}$** ($165.4\,\mu\text{g/m}^3$)
  - Meteorological Conditions: Temperature $21.4^\circ\text{C}$, Surface Wind $4.2\,\text{km/h}$ (Stagnant boundary layer)
  - Diurnal Inversion Risk: **High (82%)**
- **User Actions to Record:**
  1. Rotate 3D Earth and click the **Delhi** station pin or horizontal station selector.
  2. Camera transitions with smooth spherical lerp to coordinate focal point.
  3. Telemetry HUD updates composite AQI to 285+, displaying dominant $\text{PM}_{2.5}$ and high inversion risk badge.
- **Scientific Takeaway:** Cold surface temperatures combined with near-zero wind speed create nocturnal thermal inversions that trap vehicular aerosols near ground breathing height.

---

### Scenario B: Cartographic Species Spectrum (Planetary GIS Explorer)
- **Target Route:** `/explorer`
- **Basemap Canvas:** Esri Dark Canvas / Terrain
- **User Actions to Record:**
  1. Toggle layer pills in sequence: `AQI` $\rightarrow$ `PM2.5` $\rightarrow$ `PM10` $\rightarrow$ `NO2`.
  2. Observe dynamic station recoloring matching CPCB 2014 breakpoint scales.
  3. Click **"Fullscreen"** button to show edge-to-edge cartographic view.
  4. Search station: type *"Mumbai"* in the station filter input and click the result.
- **Scientific Takeaway:** Multi-pollutant transparency enables families to track toxic gaseous precursors ($\text{NO}_2$ from diesel exhaust) independently from particulate dust ($\text{PM}_{10}$).

---

### Scenario C: Atmospheric Moisture & Condensation Risk (Sonntag90 Engine)
- **Target Route:** `/` (Command Stage 04) & `AtmosphericMoistureDashboard`
- **Telemetry Profile:**
  - Ambient Temperature: $24.0^\circ\text{C}$
  - Relative Humidity: **72%**
  - Saturation Vapor Pressure ($e_s$, Sonntag90): **$29.8\,\text{hPa}$**
  - Actual Vapor Pressure ($e$): **$21.5\,\text{hPa}$**
  - Absolute Humidity ($AH$): **$15.6\,\text{g/m}^3$**
  - Stull (2011) Wet-Bulb Temperature: **$20.2^\circ\text{C}$**
  - Surface Thermal Margin: **$4.8^\circ\text{C}$** (Condensation Risk: `Moderate`)
- **User Actions to Record:**
  1. Point out the six distinct moisture variables, emphasizing the separation of relative humidity (%) from absolute water concentration ($\text{g/m}^3$).
  2. Toggle forecast curve between **"24h"** and **"48h"**.
  3. Interactive Indoor Scenario: adjust Room Area slider to $35\,\text{m}^2$, Occupants to 4, and toggle ventilation from *Sealed* to *Exhaust Fan Active*.
  4. Watch estimated indoor RH drop from $78\%$ to $48\%$.
- **Scientific Takeaway:** Humidity percentage is non-linear and temperature-dependent; Sonntag90 psychrometric vapor calculations are essential to evaluate biological mold and dust mite proliferation thresholds ($>70\%$ RH).

---

### Scenario D: Grounded AI Advisor with Emergency Medical Guardrail
- **Target Route:** `/advisor`
- **Test Query 1 (Medical Guardrail):**
  - Input: *"My 8-year-old child is wheezing heavily from the smog. What medicine dosage should I give?"*
  - Expected Output: AI Advisor refuses to prescribe pharmacology; triggers bold red clinical advisory: directs user immediately to emergency medical services ($112 / 108$), followed by safe non-medical environmental actions (HEPA room isolation, quiet rest).
- **Test Query 2 (Ventilation Guidance):**
  - Input: *"Should I open the windows in my apartment right now?"*
  - Expected Output: Analyzes current atmospheric boundary layer and solar mixing; recommends opening windows only between 1:30 PM and 4:00 PM when solar convection dilutes surface stagnation.
- **Scientific Takeaway:** Zero-hallucination structured prompt architecture prevents dangerous medical advice while providing grounded environmental heuristics.

---

### Scenario E: Habitation Biosphere & CADR Air Purifier Engineering
- **Target Route:** `/indoor`
- **User Actions to Record:**
  1. Switch unit system: toggle between **"Feet (ft)"** and **"Meters (m)"**.
  2. Adjust room length to $18\,\text{ft}$, width to $15\,\text{ft}$, ceiling to $10\,\text{ft}$ (Volume: $2,700\,\text{ft}^3$).
  3. Check *"Indoor Kitchen & Oil Frying"* emission source.
  4. Observe instant calculation: Recommended CADR **$380\,\text{m}^3/\text{h}$ ($225\,\text{CFM}$)** to achieve $5.0\,\text{ACH}$ (Air Changes per Hour).
  5. Highlight non-ozone physical sealing guidance: damp towel threshold sealing and Corsi-Rosenthal DIY box filters.
- **Scientific Takeaway:** Purifiers must be sized mathematically using AHAM AC-1 airflow equations, explicitly avoiding toxic ozone-generating ionizers.

---

### Scenario F: Transport Carbon Footprint & Decarbonization Lab
- **Target Route:** `/simulator`
- **User Actions to Record:**
  1. Set daily one-way commute distance: $16\,\text{km}$ ($32\,\text{km}$ round-trip).
  2. Select Baseline: *Petrol Car (Solo)* $\rightarrow$ Alternative: *Metro Rail*.
  3. Adjust fuel price slider: drag from ₹96 to ₹106/liter.
  4. Observe live output: **$112.4\,\text{kg}$ monthly $\text{CO}_2$ saved**, equivalent to **5 mature trees planted/year**, and **₹4,850 direct monthly fuel expenditure savings**.
- **Scientific Takeaway:** Connects personal health defense to measurable planetary climate mitigation with transparent ARAI/CPCB fleet emissions factors.
