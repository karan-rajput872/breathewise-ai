# BREATHEWISE AI — ENVIRONMENTAL DATA INTEGRITY REPORT

## 1. Statutory Standards & Methodological Grounding

BreatheWise AI is built upon authoritative public health and atmospheric science standards:

### 1.1 Indian National CPCB 2014 Standard
- **Methodology**: Follows the Ministry of Environment, Forest and Climate Change (MoEFCC) CPCB guidelines.
- **Linear Interpolation**: Sub-index $I_p$ for pollutant concentration $C_p$:
  $$I_p = \frac{I_{\text{HI}} - I_{\text{LO}}}{B_{\text{HI}} - B_{\text{LO}}} \cdot (C_p - B_{\text{LO}}) + I_{\text{LO}}$$
- **Composite AQI**: $AQI = \max(I_1, I_2, \dots, I_n)$.
- **Minimum Data Criteria**: Requires at least three pollutants with at least one particulate matter ($PM_{2.5}$ or $PM_{10}$) to declare a valid statutory CPCB AQI.
- **Extreme Value Capping**: Values beyond the maximum breakpoint ($> 500$) are capped at Severe ($500$).

### 1.2 Data Source Attribution
1. **Indian Metropolitan Cities**: Ground observations attributed to Central Pollution Control Board Continuous Ambient Air Quality Monitoring Stations (CAAQMS).
2. **International Hubs**: Modelled atmospheric reanalysis attributed to Copernicus Atmosphere Monitoring Service (CAMS) / Open-Meteo European Reanalysis.
3. **Transparent Fallback**: When live API endpoints are unreachable, the system activates a clearly labelled "Calibrated Demonstration Fallback Dataset" with a persistent amber warning banner, never pretending fake physical sensors exist.

---

## 2. Scientific Boundaries & Ethical Commitments

1. **No Conflation of Humidity with AQI**: Relative humidity influences dispersion and optical light scattering, but does not alter statutory mass-based AQI calculations.
2. **Clear Outdoor vs. Indoor Distinction**: Ambient outdoor weather feeds are never falsely presented as indoor bedroom sensor data.
3. **Medical Disclaimer Protocol**: Non-medical heuristics only. The system explicitly declines to prescribe prescription medications, inhaler dosages, or medical diagnoses, instructing users in acute distress to contact emergency medical services immediately.
4. **Non-Ozone Indoor Interventions**: Emphasizes genuine mechanical HEPA filtration and non-ozone sealing (Corsi-Rosenthal boxes, weatherstripping), warning against harmful ionizers or ozone generators.
