# BREATHEWISE AI — ENVIRONMENTAL MAP DESIGN REPORT

## 1. Visual Philosophy: "Midnight Environmental Cartography"

The BreatheWise AI GIS Explorer has been redesigned to reflect an advanced planetary monitoring laboratory:

- **Surface Harmony**: Deep midnight navy background (`#040f26` to `#070d1e`) creates an integrated experience with the 3D Earth hero on the homepage.
- **Basemap Palette**:
  - Landmasses: Dark charcoal slate (`#1e2530`).
  - Oceans & Water: Muted obsidian blue (`#10141d`).
  - Country Borders: Subtle thin gray dividers (`#334155`).
  - Labels: Soft light slate (`#94a3b8`) for geographic context without visual noise.

---

## 2. Layer Control Toolbar

The map toolbar provides instant switching across **7 atmospheric layers**:

1. **CPCB Composite AQI**: Multi-pollutant composite based on the Indian statutory standard.
2. **PM2.5 (Fine Particulates)**: $\le 2.5\,\mu\text{m}$ combustion aerosols.
3. **PM10 (Coarse Dust)**: $\le 10\,\mu\text{m}$ mechanical dust.
4. **NO2 (Nitrogen Dioxide)**: Vehicular combustion emissions.
5. **SO2 (Sulphur Dioxide)**: Industrial thermal power emissions.
6. **CO (Carbon Monoxide)**: Traffic exhaust gas ($\text{mg/m}^3$).
7. **O3 (Ground-Level Ozone)**: Secondary photochemical smog.

---

## 3. Dynamic Legend Architecture

Whenever a user switches the active layer, the legend dynamically updates its title, units, and threshold ranges:

- **AQI Legend**: Displays CPCB Index ranges (0-50 Good, 51-100 Satisfactory, 101-200 Moderate, 201-300 Poor, 301-400 Very Poor, 401-500 Severe).
- **PM2.5 Legend**: Displays concentration brackets in $\mu\text{g/m}^3$ (0-30, 31-60, 61-90, 91-120, 121-250, 250+).
- **CO Legend**: Displays concentration brackets in $\text{mg/m}^3$ (0-1.0, 1.1-2.0, 2.1-10.0, 10.1-17.0, 17.1-34.0, 34.0+).

Units and thresholds are never mixed or conflated.
