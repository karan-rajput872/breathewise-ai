# AQI DATA PROVENANCE & PIPELINE ARCHITECTURE
## Data Ingestion, Normalization, and Verification Standards

**Document:** `docs/data-and-methodology/AQI_DATA_PROVENANCE.md`  
**Standard:** Indian National Air Quality Index (CPCB 2014) & WMO Guidelines  

---

## 1. Unified Environmental Ingestion Pipeline

BreatheWise AI processes ambient air quality and meteorological observations through a strictly validated ingestion pipeline:

```
[ Open-Meteo European CAMS / ECMWF Reanalysis Feed ]
                         │
                         ▼
             [ HTTP Retrieval (600s ISR Cache) ]
                         │
                         ▼
        [ Unit Normalization & Plausibility Gate ]
        - PM2.5, PM10, NO2, SO2, O3: µg/m³
        - CO: converted from µg/m³ to mg/m³ (/ 1000)
        - Temperature: °C, Wind: km/h, RH: %
                         │
                         ▼
    [ CPCB 2014 Minimum-Data & Breakpoint Engine ]
    - Requires ≥ 3 pollutants including PM2.5 or PM10
    - If criteria unmet: composite AQI = null
                         │
                         ▼
        [ Thermodynamic Derived Calculations ]
        - Vapor Pressure (Sonntag90)
        - Dew Point (Magnus-Tetens)
        - Absolute Humidity (g/m³)
        - Wet-Bulb Temperature (Stull 2011)
        - Condensation Thermal Margin
                         │
                         ▼
     [ Context Injection & Client Visualization ]
     (Explicit Source Attribution: Model Grid vs CAAQMS)
```

---

## 2. Parameter Normalization Table

| Parameter | Input Raw Unit | Normalization Target | Formula / Conversion | Plausibility Range |
| :--- | :---: | :---: | :---: | :---: |
| **PM2.5** | µg/m³ | µg/m³ | $1:1$ | $0 - 1000\text{ }\mu\text{g/m}^3$ |
| **PM10** | µg/m³ | µg/m³ | $1:1$ | $0 - 1500\text{ }\mu\text{g/m}^3$ |
| **NO2** | µg/m³ | µg/m³ | $1:1$ | $0 - 1000\text{ }\mu\text{g/m}^3$ |
| **SO2** | µg/m³ | µg/m³ | $1:1$ | $0 - 2500\text{ }\mu\text{g/m}^3$ |
| **O3** | µg/m³ | µg/m³ | $1:1$ | $0 - 1000\text{ }\mu\text{g/m}^3$ |
| **CO** | µg/m³ | **mg/m³** | $\text{value} / 1000$ | $0 - 100\text{ mg/m}^3$ |
| **NH3** | µg/m³ | µg/m³ | $1:1$ | $0 - 2500\text{ }\mu\text{g/m}^3$ |
| **Lead (Pb)**| µg/m³ | µg/m³ | $1:1$ | $0 - 10\text{ }\mu\text{g/m}^3$ |
| **Relative Humidity** | % | % | Clamp $[1, 100]$ | $1 - 100\%$ |
| **Temperature** | °C | °C | $1:1$ | $-50^\circ\text{C} - +60^\circ\text{C}$ |
| **Wind Speed** | km/h | km/h | $1:1$ | $0 - 200\text{ km/h}$ |

---

## 3. Sensor Failure & Outage Protocols

1. **Transient Outages**: If the Open-Meteo API returns non-200 or times out, the platform seamlessly serves the **`DEMONSTRATION AIR DATA`** dataset.
2. **Mandatory Notification**: Whenever fallback data is activated, the top banner states:
   `DEMONSTRATION DATA ACTIVE: Live atmospheric feeds unreachable. Calibrated model active for review.`
3. **Never Fabricate**: The platform never generates artificial random numbers or fake fluctuations to simulate live data.
