# CPCB AQI VALIDATION REPORT
## Mathematical Verification of the Indian National Air Quality Index (2014 Standard)

**Document:** `docs/data-and-methodology/CPCB_AQI_VALIDATION.md`  
**Reference Document:** Central Pollution Control Board, Ministry of Environment, Forest and Climate Change, Government of India (October 2014)  

---

## 1. Linear Interpolation Sub-Index Formula

For each monitored pollutant $p$, the sub-index $I_p$ is calculated as:

$$I_p = I_{low} + \frac{I_{high} - I_{low}}{B_{high} - B_{low}} \times (C_p - B_{low})$$

Where:
* $C_p$ = Observed ambient pollutant concentration
* $B_{high}$ = Breakpoint concentration greater than or equal to $C_p$
* $B_{low}$ = Breakpoint concentration less than or equal to $C_p$
* $I_{high}$ = AQI sub-index value corresponding to $B_{high}$
* $I_{low}$ = AQI sub-index value corresponding to $B_{low}$

---

## 2. Official 8-Pollutant Breakpoint Matrix

| Category | AQI Range | PM2.5 (24h) | PM10 (24h) | NO2 (24h) | O3 (8h) | SO2 (24h) | CO (8h) | NH3 (24h) | Pb (24h) |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **Units** | — | $\mu\text{g/m}^3$ | $\mu\text{g/m}^3$ | $\mu\text{g/m}^3$ | $\mu\text{g/m}^3$ | $\mu\text{g/m}^3$ | $\text{mg/m}^3$ | $\mu\text{g/m}^3$ | $\mu\text{g/m}^3$ |
| **Good** | 0 – 50 | 0 – 30 | 0 – 50 | 0 – 40 | 0 – 50 | 0 – 40 | 0.0 – 1.0 | 0 – 200 | 0.0 – 0.5 |
| **Satisfactory** | 51 – 100 | 31 – 60 | 51 – 100 | 41 – 80 | 51 – 100 | 41 – 80 | 1.1 – 2.0 | 201 – 400 | 0.6 – 1.0 |
| **Moderate** | 101 – 200 | 61 – 90 | 101 – 250 | 81 – 180 | 101 – 168 | 81 – 380 | 2.1 – 10.0 | 401 – 800 | 1.1 – 2.0 |
| **Poor** | 201 – 300 | 91 – 120 | 251 – 350 | 181 – 280 | 169 – 208 | 381 – 800 | 10.1 – 17.0 | 801 – 1200 | 2.1 – 3.0 |
| **Very Poor** | 301 – 400 | 121 – 250 | 351 – 430 | 281 – 400 | 209 – 748 | 801 – 1600 | 17.1 – 34.0 | 1201 – 1800 | 3.1 – 3.5 |
| **Severe** | 401 – 500 | 251 – 500 | 431 – 600 | 401 – 1000 | 749 – 1000 | 1601 – 2500 | 34.1 – 50.0 | 1801 – 2500 | 3.6 – 5.0 |

---

## 3. Strict Minimum Data Criteria Enforcement

Under the official CPCB protocol:
1. **Parameter Threshold**: A composite AQI can be officially calculated **ONLY** if at least **3 pollutants** are measured.
2. **Mandatory Particulate Rule**: Out of the measured parameters, at least one **MUST be PM2.5 or PM10**.
3. **Composite Rule**: When valid, composite $\text{AQI} = \max(I_1, I_2, \dots, I_k)$.
4. **Insufficient Data Treatment**:
   ```typescript
   const hasSufficientData = validCount >= 3 && hasPM;
   const aqi = hasSufficientData ? maxSubIndex : null;
   ```
   If fewer than 3 pollutants or no particulate data is present, the composite AQI is returned as **`null`**, and the category is marked **`'Insufficient Data'`**. Individual measured sub-indices remain visible to the user as indicative telemetry.
