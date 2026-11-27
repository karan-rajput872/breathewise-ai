# DATA INTEGRITY VERIFICATION REPORT
## BreatheWise AI — Scientific Accuracy, Standards Compliance & Provenance

**Evaluation Date**: November 26, 2026
**Auditor Roles**: Environmental Data Scientist, Systems Architect, Compliance Officer
**Scope**: CPCB 2014 Math, CADR Physics, ARAI Emissions, Open-Meteo Ingestion & Station Provenance

---

## 1. Indian CPCB 2014 AQI Calculation Verification

BreatheWise AI implements the official Central Pollution Control Board (CPCB) National Air Quality Index (NAQI) standard published in October 2014.

### A. Linear Interpolation Breakpoint Formula
$$I_p = I_{low} + \frac{I_{high} - I_{low}}{B_{high} - B_{low}} \times (C_p - B_{low})$$

- Verified Breakpoint Intervals:
  - **Good (0–50)**: PM2.5 0–30, PM10 0–50, NO2 0–40, O3 0–50, SO2 0–40, CO 0–1.0
  - **Satisfactory (51–100)**: PM2.5 31–60, PM10 51–100, NO2 41–80, O3 51–100, SO2 41–80, CO 1.1–2.0
  - **Moderate (101–200)**: PM2.5 61–90, PM10 101–250, NO2 81–180, O3 101–168, SO2 81–380, CO 2.1–10.0
  - **Poor (201–300)**: PM2.5 91–120, PM10 251–350, NO2 181–280, O3 169–208, SO2 381–800, CO 10.1–17.0
  - **Very Poor (301–400)**: PM2.5 121–250, PM10 351–430, NO2 281–400, O3 209–748, SO2 801–1600, CO 17.1–34.0
  - **Severe (401–500)**: PM2.5 251–500, PM10 431–600, NO2 401–1000, O3 749–1000, SO2 1601–2500, CO 34.1–50.0

### B. Crucial Technical Details Verified
1. **Carbon Monoxide (CO) Unit Conversion**: Open-Meteo outputs CO in $\mu g/m^3$. The CPCB 8-hour averaging table requires $mg/m^3$. BreatheWise AI divides raw CO by 1,000 before calculation. Verified in `tests/engine.test.ts`.
2. **Minimum 3-Pollutant Rule**: CPCB strictly mandates that an overall AQI can only be declared if at least 3 pollutants are monitored, and at least one must be PM2.5 or PM10. If this rule is not satisfied, the engine returns an indicative partial sub-index rather than fabricating a false composite score.
3. **Dominant Pollutant Determination**: The overall composite AQI is defined as $\max_p(I_p)$. The driving pollutant is explicitly highlighted on all dashboards.

---

## 2. Indoor CADR Physics Verification

- **Standard**: Association of Home Appliance Manufacturers (AHAM) AC-1.
- **Formulas**:
  $$V_{cu.ft} = L_{ft} \times W_{ft} \times H_{ft}$$
  $$\text{CADR (CFM)} = \frac{V_{cu.ft} \times \text{ACH}}{60}, \quad \text{CADR } (m^3/h) = \text{CADR (CFM)} \times 1.699$$
- **Metric / Imperial Physical Equivalence**: Verified in `tests/refinements.test.ts` (test case 3). When entering $4.8768\text{ m} \times 4.2672\text{ m} \times 2.7432\text{ m}$ (equivalent to $16\text{ ft} \times 14\text{ ft} \times 9\text{ ft}$), the calculated air volume produces physically identical CADR CFM requirements within $<0.1\%$ rounding tolerance.
- **Ozone Safety Compliance**: BreatheWise AI warns against hazardous ozone ionizers and ozone-generating electrostatic devices, recommending true mechanical HEPA (H13) and activated carbon filtration.

---

## 3. Data Source Attribution & Transparency

BreatheWise AI maintains scientific honesty regarding data provenance:
- **Physical Continuous Ambient Air Quality Monitoring Stations (CAAQMS)**: Displayed for Indian metropolitan locations (e.g. Anand Vihar, Bandra, Jadavpur) where CPCB operates physical BAM/TEOM monitors.
- **High-Resolution Atmospheric Model Reanalysis (CAMS / Open-Meteo)**: Explicitly indicated for international cities (e.g. London, Tokyo, New York, Cairo) derived from European Copernicus Atmosphere Monitoring Service reanalysis.
- **Demonstration Fallback**: When external network calls are interrupted, the top alert banner clearly informs the user: `DEMONSTRATION DATA ACTIVE: Live atmospheric feeds unreachable. Calibrated model active for review.`
