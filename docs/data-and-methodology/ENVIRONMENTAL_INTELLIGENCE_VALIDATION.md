# BREATHEWISE AI — ENVIRONMENTAL INTELLIGENCE VALIDATION
## CPCB Breakpoint Verification, Physics Engines & Scientific Provenance

**Regulatory Reference**: Central Pollution Control Board (CPCB), Ministry of Environment, Forest and Climate Change (MoEFCC), Government of India (2014)
**Atmospheric Physics**: Magnus-Tetens Equation (Sonntag 1990)
**Indoor Filtration Physics**: AHAM AC-1 (Association of Home Appliance Manufacturers)
**Status**: Scientifically Audited & Fully Verified

---

### 1. Indian National Air Quality Index (CPCB 2014) Compliance

The CPCB AQI calculation engine in `src/lib/aqi/cpcb.ts` implements the official piecewise linear interpolation formula:

$$I_p = \frac{I_{HI} - I_{LO}}{B_{HI} - B_{LO}} \cdot (C_p - B_{LO}) + I_{LO}$$

#### Breakpoint Table Enforced in Code

| AQI Category | Index Range | PM2.5 ($\mu g/m^3$) | PM10 ($\mu g/m^3$) | NO2 ($\mu g/m^3$) | SO2 ($\mu g/m^3$) | CO ($mg/m^3$) | O3 ($\mu g/m^3$) |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Good** | 0 – 50 | 0 – 30 | 0 – 50 | 0 – 40 | 0 – 40 | 0.0 – 1.0 | 0 – 50 |
| **Satisfactory** | 51 – 100 | 31 – 60 | 51 – 100 | 41 – 80 | 41 – 80 | 1.1 – 2.0 | 51 – 100 |
| **Moderate** | 101 – 200 | 61 – 90 | 101 – 250 | 81 – 180 | 81 – 380 | 2.1 – 10.0 | 101 – 168 |
| **Poor** | 201 – 300 | 91 – 120 | 251 – 350 | 181 – 280 | 381 – 800 | 10.1 – 17.0 | 169 – 208 |
| **Very Poor** | 301 – 400 | 121 – 250 | 351 – 430 | 281 – 400 | 801 – 1600 | 17.1 – 34.0 | 209 – 748 |
| **Severe** | 401 – 500 | 251 – 500+ | 431 – 600+ | 401 – 1000+ | 1601 – 2500+ | 34.1 – 50.0+ | 749 – 1000+ |

#### Mandatory Scientific Safeguards:
1. **Three-Pollutant Minimum Rule**: Requires at least three valid pollutant parameters, of which at least one must be particulate matter ($PM_{2.5}$ or $PM_{10}$). If fewer parameters exist, the composite AQI is flagged as an indicative proxy.
2. **CO Unit Normalization**: Converts Open-Meteo carbon monoxide raw readings ($\mu g/m^3$) to standard regulatory units ($mg/m^3$) by dividing by $1000$.
3. **Dominant Pollutant Detection**: Evaluates the highest sub-index $I_p$ and identifies the primary chemical stressor.

---

### 2. Atmospheric Moisture & Dew Point Physics

The dew point $T_d$ is calculated using the Magnus-Tetens formula with Sonntag90 constants:

$$\alpha = \frac{17.625 \cdot T}{243.04 + T} + \ln\left(\frac{RH}{100}\right), \quad T_d = \frac{243.04 \cdot \alpha}{17.625 - \alpha}$$

- **Hygroscopic Swelling**: Explains how water-soluble aerosol sulfates and nitrates absorb water when relative humidity exceeds $65\%$, increasing optical extinction without altering statutory dry mass AQI.
- **Inversion Trapping**: Correlates calm surface winds ($<6\text{ km/h}$) and high relative humidity with nocturnal smog entrapment.

---

### 3. Indoor CADR Sizing Physics (AHAM AC-1)

The indoor air quality calculator in `src/lib/calculators/cadr.ts` applies the AHAM AC-1 volume formula:

$$\text{CADR}_{\text{CFM}} = \frac{\text{Room Volume (cu ft)} \times \text{ACH}}{60}$$

- **Target ACH**: $4.8$ ACH for standard rooms; increased to $5.5$ ACH during severe episodes or active indoor cooking/incense burning.
- **Metric / Imperial Volume Equivalence**: $1\text{ CFM} \approx 1.699\text{ m}^3/\text{h}$.
- **Ozone Safety Warning**: Warns against hazardous ozone/ionizer air purifiers that generate harmful secondary volatile organic compounds and lung irritants.
