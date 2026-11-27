# BREATHEWISE AI — AQI AND POLLUTANT DATA VALIDATION REPORT

## 1. Scientific Standards Grounding

BreatheWise AI enforces strict data provenance and methodology transparency across all 19 monitored cities:

### 1.1 Ground Observations vs. Modelled Reanalysis
1. **Indian Metropolitan Stations (6 Cities)**:
   - *Cities*: New Delhi (Anand Vihar), Mumbai (Bandra Kurla), Kolkata (Victoria Memorial), Chennai (Alandur), Bengaluru (Silk Board), Hyderabad (Sanathnagar).
   - *Provenance*: Central Pollution Control Board (CPCB) Continuous Ambient Air Quality Monitoring Stations (CAAQMS).
   - *Methodology*: Statutory CPCB 2014 linear interpolation breakpoints.
2. **International Mega-Cities (13 Cities)**:
   - *Cities*: São Paulo, Jakarta, London, New York, Tokyo, Paris, Beijing, Dubai, Singapore, Sydney, Cairo, Bangkok, Berlin.
   - *Provenance*: Copernicus Atmosphere Monitoring Service (CAMS) / Open-Meteo European Reanalysis.
   - *Methodology*: Model-derived AQI estimates computed using the Indian CPCB 2014 algorithmic framework. The UI transparently states: *"Model-derived AQI estimate computed via Indian CPCB 2014 breakpoint algorithm"*.

---

## 2. CPCB Sub-Index Linear Interpolation Verification

$$\begin{aligned}
I_p &= \frac{I_{\text{HI}} - I_{\text{LO}}}{B_{\text{HI}} - B_{\text{LO}}} \cdot (C_p - B_{\text{LO}}) + I_{\text{LO}} \\
AQI &= \max(I_{\text{PM2.5}}, I_{\text{PM10}}, I_{\text{NO2}}, I_{\text{SO2}}, I_{\text{CO}}, I_{\text{O3}})
\end{aligned}$$

- **3-Pollutant Rule**: Requires $\ge 3$ pollutants with at least one particulate matter ($PM_{2.5}$ or $PM_{10}$).
- **Dominant Pollutant**: Accurately determined by the pollutant with the maximum sub-index.
- **Missing Data Handling**: Null or missing values are never zeroed out; they are rendered as `Unavailable` / `Sensor Inactive`.
