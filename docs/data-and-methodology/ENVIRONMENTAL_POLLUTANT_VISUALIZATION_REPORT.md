# BREATHEWISE AI — ENVIRONMENTAL POLLUTANT VISUALIZATION REPORT

**System:** BreatheWise AI — Multi-Layer Environmental Telemetry Engine
**Configuration File:** `src/lib/gis/pollutantLayers.ts`
**Date:** November 27, 2026
**Status:** PASS — 7 Layers with Distinct Units & Validated Scales

---

## 1. Supported Atmospheric Chemical Species

BreatheWise AI supports independent visualization for all seven statutory atmospheric species:

| Layer ID | Chemical Formula | Full Scientific Name | Measurement Unit | Indian CPCB Standard Thresholds | Primary Emission Sources |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `aqi` | **AQI** | CPCB Composite Air Quality Index | Index (0–500) | Worst sub-index dominance | Multi-pollutant composite |
| `pm2_5`| **$\text{PM}_{2.5}$** | Fine Particulate Matter ($\le 2.5\ \mu\text{m}$) | $\mu\text{g/m}^3$ | 0–30 (Good) to 250+ (Severe) | Vehicular exhaust, crop burning, industrial boilers |
| `pm10` | **$\text{PM}_{10}$** | Inhalable Coarse Particulate ($\le 10\ \mu\text{m}$) | $\mu\text{g/m}^3$ | 0–50 (Good) to 430+ (Severe) | Road dust, construction fly ash, quarrying |
| `no2`  | **$\text{NO}_2$** | Reactive Nitrogen Dioxide | $\mu\text{g/m}^3$ | 0–40 (Good) to 400+ (Severe) | High-temperature diesel/petrol combustion, power plants |
| `so2`  | **$\text{SO}_2$** | Sulphur Dioxide | $\mu\text{g/m}^3$ | 0–40 (Good) to 1600+ (Severe) | Coal combustion, petroleum refining, smelters |
| `co`   | **$\text{CO}$** | Carbon Monoxide | $\text{mg/m}^3$ | 0.0–1.0 (Good) to 34.0+ (Severe) | Incomplete vehicular combustion, bio-waste burning |
| `o3`   | **$\text{O}_3$** | Ground-Level Photochemical Ozone | $\mu\text{g/m}^3$ | 0–50 (Good) to 748+ (Severe) | Secondary pollutant ($\text{VOC} + \text{NO}_x + \text{Sunlight}$) |

---

## 2. Indian CPCB 2014 Color Palette Standard

Every pollutant layer adheres to the statutory Indian National Air Quality Index color coding:

```
[Good]         0 – 50      #10B981  (Emerald Green)
[Satisfactory] 51 – 100    #84CC16  (Light Lime)
[Moderate]     101 – 200   #F59E0B  (Amber)
[Poor]         201 – 300   #F97316  (Orange)
[Very Poor]    301 – 400   #EF4444  (Red)
[Severe]       401 – 500+  #7F1D1D  (Maroon)
```

---

## 3. Individual Pollutant Legend Scales

Unlike generic dashboards that apply an AQI 0–500 scale to all gases, BreatheWise AI provides dedicated unit scales:
- **Carbon Monoxide ($\text{CO}$)**: Measured strictly in $\text{mg/m}^3$ with fractional decimal steps ($0.0 - 1.0, 1.1 - 2.0, \dots, 34.0+$).
- **Fine Particulate ($\text{PM}_{2.5}$)**: Strict $24$-hour average breakpoints ($30, 60, 90, 120, 250\ \mu\text{g/m}^3$).
- **Coarse Dust ($\text{PM}_{10}$)**: Calibrated dust storm breakpoints ($50, 100, 250, 350, 430\ \mu\text{g/m}^3$).
- **Gaseous Species ($\text{NO}_2, \text{SO}_2, \text{O}_3$)**: Continuous atmospheric density bands reflecting acute pulmonary risks.

---

## 4. UI Layer Switching

Selecting any layer pill in the GIS toolbar immediately:
1. Re-renders all station markers and dispersion footprints with that specific pollutant's concentration.
2. Updates the legend to display the exact scientific unit, category ranges, and source description.
3. Updates map popups to highlight the selected chemical species.
