# BREATHEWISE AI — ATMOSPHERIC MOISTURE / HUMIDITY MODULE IMPLEMENTATION REPORT

## 1. Overview
The Atmospheric Moisture and Humidity Intelligence module (`src/components/dashboard/AtmosphericMoistureDashboard.tsx`) transforms atmospheric moisture from an overlooked metric into an essential environmental intelligence dimension.

---

## 2. Scientific & Engineering Foundation

### 2.1 The Magnus-Tetens Dew Point Formulation
Dew point ($T_d$) is the temperature to which air must be cooled at constant pressure to achieve saturation (100% relative humidity). BreatheWise AI implements the Sonntag (1990) variant of the Magnus-Tetens formula:

$$\alpha(T, RH) = \frac{a \cdot T}{b + T} + \ln\left(\frac{RH}{100}\right)$$

$$T_d = \frac{b \cdot \alpha(T, RH)}{a - \alpha(T, RH)}$$

where:
- $a = 17.625$
- $b = 243.04^\circ\text{C}$
- $T$ = Dry bulb temperature in $^\circ\text{C}$
- $RH$ = Relative humidity percentage ($1 \le RH \le 100$)

### 2.2 Humidity Categorization Matrix
| Category | Range | Physiological & Environmental Meaning |
| :--- | :--- | :--- |
| **Very Dry** | $< 30\%$ RH | Arid air; accelerates skin dehydration and mucosal drying. |
| **Dry** | $30\% - 44\%$ RH | Crisp air; low condensation risk; comfortable for outdoor workouts. |
| **Moderate** | $45\% - 59\%$ RH | Optimal human comfort zone; inhibits viral suspension and mold spores. |
| **Humid** | $60\% - 74\%$ RH | Elevated moisture; impairs evaporative sweat cooling; aerosol swelling. |
| **Very Humid**| $\ge 75\%$ RH | Moisture saturation; promotes nocturnal radiation fog and smog trapping. |

---

## 3. Dashboard Component Architecture

### A. Radial Circular Gauge
- SVG half-circle arc with linear multi-stop gradient (`#38bdf8` $\to$ `#10b981` $\to$ `#f59e0b` $\to$ `#6366f1`).
- Center readout: large bold percentage, categorized badge, and dynamic comfort explanation.

### B. Thermodynamic Saturation Balance Card
- Displays dry bulb temperature, apparent ("feels-like") temperature, and calculated dew point.
- Explains the spread $(T - T_d)$: spreads $< 3^\circ\text{C}$ signify imminent fog/mist condensation.

### C. Dew Point Comfort Index Card
- Compares current dew point against biological comfort thresholds:
  - $< 10^\circ\text{C}$: Crisp / Dry
  - $10^\circ\text{C} - 15^\circ\text{C}$: Optimal human comfort
  - $16^\circ\text{C} - 20^\circ\text{C}$: Noticeably muggy
  - $> 20^\circ\text{C}$: Oppressive / Severely reduced sweat evaporation

### D. Interactive 24-Hour & 48-Hour Forecast Chart
- Recharts responsive dual-axis Area & Line chart.
- Toggle between 24-Hour and 48-Hour horizons.
- Visualizes Relative Humidity (%), Dry Bulb Temperature ($^\circ\text{C}$), and Dew Point ($^\circ\text{C}$) over time.

### E. Aerosol Hygroscopic Swelling Dynamics
- Explains that water-soluble aerosols (sulfates, nitrates) absorb moisture at $RH > 60\%-70\%$, swelling in physical diameter and scattering more ambient light.
- Reaffirms the statutory boundary: CPCB AQI breakpoints are strictly based on mass concentration ($\mu\text{g/m}^3$), not adjusted by humidity.

### F. Indoor Moisture Safeguards
- Target indoor humidity: $40\% - 50\%$ RH.
- High outdoor humidity protocol: close windows during smog spikes, operate AC in "Dry Mode" or use dehumidifiers.
- Low outdoor humidity protocol: use shallow water trays or cool-mist humidifiers (never ozone-emitting devices).
- Explicit notice distinguishing outdoor station telemetry from unmeasured private indoor bedrooms.
