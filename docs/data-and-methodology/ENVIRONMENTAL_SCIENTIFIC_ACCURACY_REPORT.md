# BREATHEWISE AI — ENVIRONMENTAL SCIENTIFIC ACCURACY REPORT
## CPCB Breakpoint Interpolation, Boundary Layer Physics & Indoor Air Quality Standards

**Statutory Standard**: Central Pollution Control Board (CPCB), MoEFCC, India (2014)
**Boundary Layer Model**: Thermal Radiation Inversion & Boundary Layer Height (<6 km/h Stagnation)
**Indoor Sizing Standard**: AHAM AC-1 Clean Air Delivery Rate (CADR)
**Status**: 100% Scientifically Audited

---

### 1. CPCB 2014 Indian National AQI Engine

The calculation engine (`src/lib/aqi/cpcb.ts`) executes piecewise linear interpolation for every monitored chemical species:

$$I_p = \frac{I_{HI} - I_{LO}}{B_{HI} - B_{LO}} \cdot (C_p - B_{LO}) + I_{LO}$$

#### Key Scientific Safeguards Enforced:
1. **Three-Pollutant Minimum Rule**:
   - The CPCB protocol requires data for at least 3 pollutants, of which at least one MUST be particulate matter ($PM_{2.5}$ or $PM_{10}$).
   - If particulate matter is absent or fewer than 3 pollutants are available, `dataCompleteness.hasSufficientDataForStandard` is set to `false`, and the composite AQI is flagged as an indicative proxy.
2. **CO Unit Normalization**:
   - Open-Meteo feeds provide CO in $\mu g/m^3$. The CPCB regulatory breakpoint table is defined in $mg/m^3$.
   - The engine automatically divides raw CO by $1000$ before calculating the sub-index.
3. **Dominant Stressor Identification**:
   - Identifies the maximum sub-index and designates that specific pollutant as the primary risk driver.

---

### 2. Meteorological Boundary Layer Physics

- **Thermal Radiation Inversion**: When night-time surface radiative cooling occurs under calm surface winds ($<6\text{ km/h}$), the Planetary Boundary Layer (PBL) compresses from $1,500\text{ m}$ down to $<150\text{ m}$.
- **Entrapment Curve**: Correlates nocturnal boundary layer compression with early morning particulate accumulation peaks ($07:00 – 09:30\text{ AM}$).
- **Ventilation Index**: Evaluates wind speed ($>15\text{ km/h}$ Good, $7-15\text{ km/h}$ Moderate, $<7\text{ km/h}$ Poor).

---

### 3. Indoor CADR & Air Purification Physics (AHAM AC-1)

- **Volume Formula**:
  $$\text{CADR}_{\text{CFM}} = \frac{\text{Room Area (sq ft)} \times \text{Height (ft)} \times \text{ACH}}{60}$$
- **Air Changes per Hour (ACH)**:
  - Standard HEPA baseline: $4.8$ ACH.
  - High outdoor pollution episode (Very Poor / Severe): increased to $\ge 5.0$ ACH.
  - Active indoor combustion (cooking, incense): increased to $\ge 5.5$ ACH.
- **Ozone Safety Alert**: Highlights the acute respiratory hazard of ozone/ionizer air purifiers, which react with indoor terpenes to produce toxic formaldehyde and ultrafine aerosols.
