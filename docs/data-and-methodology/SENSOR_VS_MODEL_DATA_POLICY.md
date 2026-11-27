# SENSOR VS. MODEL DATA POLICY
## Strict Scientific Transparency and Anti-Fabrication Principles

**Document:** `docs/data-and-methodology/SENSOR_VS_MODEL_DATA_POLICY.md`  
**Compliance Authority:** CPCB CAAQMS / Copernicus CAMS Operational Protocols  

---

## 1. Five Mandatory Data Classifications

Every environmental observation rendered in BreatheWise AI is tagged with a mandatory `sourceType` metadata classification:

1. **`OFFICIAL_CAAQMS_STATION`**: Physical reference Continuous Ambient Air Quality Monitoring Station operated by official government bodies (CPCB, State PCB, US EPA, UK DEFRA).
2. **`VERIFIED_SENSOR`**: Physical, calibrated low-cost or commercial air monitor with documented calibration factors.
3. **`ATMOSPHERIC_MODEL_GRID`**: Modeled mathematical reanalysis or numerical prediction grid (e.g., Open-Meteo European CAMS / ECMWF global reanalysis grid cell).
4. **`HISTORICAL_OBSERVATION`**: Archived official observation for retrospective analysis.
5. **`UNAVAILABLE` / `CALIBRATED_FALLBACK`**: Fallback demonstration dataset activated only during upstream API outages.

---

## 2. Anti-Fabrication Rules

1. **No Synthetic Multipliers**: The platform strictly prohibits fabricating secondary pollutant concentrations (e.g. estimating PM10 by multiplying AQI by 0.95, or NO2 by multiplying AQI by 0.42). If a monitoring station lacks a verified sensor for a chemical species, it is labeled **`Sensor Telemetry Inactive`**.
2. **Never Label Model Grids as Physical Stations**: Numerical grid cell data from Open-Meteo/CAMS is displayed as **`Atmospheric Model Grid Point: Lat, Lon`** and never given fabricated physical monitoring station names (such as "Central Monitoring Mast 04").
3. **No Fictitious Curfews or Sensors**: The AI Advisor and front-end components are hard-coded to refuse inventing imaginary municipal sensor IDs or fictitious government emergency curfews.
