# BREATHEWISE AI — KNOWN LIMITATIONS AND FUTURE IMPROVEMENTS

## 1. Current Implementation Status

| Feature / Domain | Status | Notes |
| :--- | :--- | :--- |
| **3D Planetary Earth** | **Implemented & Tested** | Multi-layer Three.js canvas, day/night terminator, clouds, Rayleigh halo, stars. |
| **Humidity / Moisture Module**| **Implemented & Tested** | Radial gauge, Magnus-Tetens dew point, 24h/48h chart, mold guidance. |
| **19 Monitoring Stations** | **Implemented & Tested** | 6 Indian CPCB stations + 13 international hubs, shortest-arc rotation, occlusion. |
| **8 Application Routes** | **Implemented & Tested** | Complete UI/UX coverage across `/`, `/explorer`, `/planner`, `/indoor`, etc. |
| **AI Advisor Guardrails** | **Implemented & Tested** | 100% deterministic fallback, non-medical safety, zero hallucination. |
| **Mobile & Touch UX** | **Implemented & Tested** | `touch-action: pan-y` preserved, responsive layout across all breakpoints. |

---

## 2. Known Scientific & Technical Limitations

1. **Resolution of Atmospheric Reanalysis**:
   - For locations outside physical ground monitoring networks, Open-Meteo utilizes ~11 km grid reanalysis. Micro-climates (e.g., street canyons, construction sites) may experience localized particulate spikes differing from grid-level estimates.
2. **Indoor Sensor Telemetry**:
   - While BreatheWise AI computes exact room-sized CADR air exchange requirements, it does not physically poll unmonitored private indoor spaces. Guidance is clearly flagged as heuristic modeling.
3. **Hardware Accelerators**:
   - Devices with WebGL disabled fall back to interactive high-resolution CartoDB Leaflet mapping.

---

## 3. Roadmap for Future Enhancements

1. **IoT Sensor Ingestion Protocol**:
   - Support for DIY indoor air quality monitors (AirGradient, PurpleAir, SCD41 CO2 sensors) via local Web Bluetooth or local Home Assistant MQTT integration.
2. **Satellite Plume Vector Visualization**:
   - Ingesting Sentinel-5P TROPOMI tropospheric NO2 and aerosol optical depth (AOD) plume trails to visualize trans-boundary agricultural stubble burning.
3. **Pollen & Biogenic Aerosol Layer**:
   - Adding tree, grass, and weed pollen forecasts to the atmospheric moisture dashboard to correlate allergy triggers with relative humidity.
