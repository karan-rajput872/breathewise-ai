# BREATHEWISE AI — ENVIRONMENTAL DATA INTEGRITY AUDIT

**Services:** `src/lib/aqi/cpcb.ts`, `src/lib/api/open-meteo.ts`, `src/lib/gis/pollutantLayers.ts`
**Date:** November 27, 2026
**Auditor:** Environmental Data Scientist & Health Informatics Specialist
**Status:** PASS WITH VERIFIED SCIENTIFIC LIMITATIONS

---

## 1. Indian CPCB 2014 Methodology Compliance

The Indian National Air Quality Index (CPCB October 2014 standard) is implemented using piecewise linear interpolation:

$$I_p = \frac{I_{\text{hi}} - I_{\text{lo}}}{B_{\text{hi}} - B_{\text{lo}}} (C_p - B_{\text{lo}}) + I_{\text{lo}}$$

$$\text{Composite AQI} = \max_{p \in \mathcal{P}} I_p$$

### Breakpoint Verification:
- **$\text{PM}_{2.5}$**: Breakpoints at $30, 60, 90, 120, 250\ \mu\text{g/m}^3$ $\to$ **VERIFIED PASS**.
- **$\text{PM}_{10}$**: Breakpoints at $50, 100, 250, 350, 430\ \mu\text{g/m}^3$ $\to$ **VERIFIED PASS**.
- **$\text{NO}_2$**: Breakpoints at $40, 80, 180, 280, 400\ \mu\text{g/m}^3$ $\to$ **VERIFIED PASS**.
- **$\text{SO}_2$**: Breakpoints at $40, 80, 380, 800, 1600\ \mu\text{g/m}^3$ $\to$ **VERIFIED PASS**.
- **$\text{CO}$**: Measured in $\text{mg/m}^3$ ($1.0, 2.0, 10.0, 17.0, 34.0$) $\to$ **VERIFIED PASS**.
- **$\text{O}_3$**: Breakpoints at $50, 100, 168, 208, 748\ \mu\text{g/m}^3$ $\to$ **VERIFIED PASS**.

### Minimum Data Protocol:
- CPCB standard requires at least 3 pollutants with at least one particulate ($\text{PM}_{2.5}$ or $\text{PM}_{10}$).
- `dataCompleteness.hasSufficientDataForStandard` correctly evaluates this requirement and warns users when only partial data exists.
- **Classification:** **VERIFIED PASS**.

---

## 2. Station Dispersion Halos Audit

### Critical Evaluation of 45–65 km Circles:
- **Code:** `L.circle([city.latitude, city.longitude], { radius: 45000, ... })`
- **Physical Reality:** Air pollution dispersion depends on complex atmospheric boundary layer height, planetary boundary layer dynamics, wind shear, and topography.
- **Audit Finding:** The 45 km (regional) and 65 km (active focus) circles are **configured visualization radii** representing illustrative urban mixing zones, NOT calculated Gaussian plume or Eulerian grid dispersion simulations.
- **Scientific Labeling:** The popup footer explicitly clarifies:
  `Influence Halo: ~65 km illustrative mixing radius (Discrete station observation, not a continuous surface)`.
- **Classification:** **PASS WITH LIMITATIONS** (Accurately documented and labeled to prevent misrepresentation).

---

## 3. Data Source Attribution & Transparency

- **Indian Cities (6)**: Attributed to CPCB CAAQMS regulatory monitoring stations.
- **International Cities (13)**: Attributed to Open-Meteo European Reanalysis model estimates computed using the Indian CPCB 2014 algorithmic framework.
- **Fallback / Demonstration**: When offline or network failed, the system activates a calibrated demonstration dataset clearly tagged with `isDemonstrationData = true`.
- **Classification:** **VERIFIED PASS**.
