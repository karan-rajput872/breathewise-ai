# ATMOSPHERIC MOISTURE & THERMODYNAMICS METHODOLOGY
## Separation of Moisture Metrics, Saturation Physics, and Indoor Simulation

**Document:** `docs/data-and-methodology/ATMOSPHERIC_MOISTURE_METHODOLOGY.md`  
**Scientific Basis:** WMO Guide to Meteorological Instruments, Sonntag (1990), Stull (2011)  

---

## 1. Separation of Moisture Parameters

To prevent scientific confusion between relative humidity (temperature-dependent) and actual water content, BreatheWise AI computes six distinct variables:

### 1. Relative Humidity ($RH$, %)
The ratio of actual water vapor pressure to saturation vapor pressure at the current air temperature:
$$RH = \frac{e}{e_s(T)} \times 100\%$$

### 2. Saturation Vapor Pressure ($e_s$, hPa)
Calculated via the Sonntag (1990) formulation of the Magnus formula:
$$e_s(T) = 6.112 \times \exp\left(\frac{17.625 \times T}{243.04 + T}\right)$$

### 3. Actual Water Vapor Pressure ($e$, hPa)
$$e = e_s(T) \times \frac{RH}{100}$$

### 4. Dew Point Temperature ($T_d$, °C)
The temperature to which air must be cooled at constant pressure to reach complete saturation:
$$\alpha(T, RH) = \frac{17.625 \times T}{243.04 + T} + \ln\left(\frac{RH}{100}\right)$$
$$T_d = \frac{243.04 \times \alpha}{17.625 - \alpha}$$

### 5. Absolute Humidity ($AH$, $\text{g/m}^3$)
Water vapor mass per unit volume of ambient air:
$$AH = \frac{216.7 \times e}{T + 273.15}$$

### 6. Wet-Bulb Temperature ($T_{wb}$, °C)
Calculated via Stull's (2011) empirical approximation, representing the lowest temperature achievable through evaporative cooling:
$$T_{wb} = T \arctan(0.151977(RH + 8.313659)^{1/2}) + \arctan(T + RH) - \arctan(RH - 1.676331) + 0.00391838 RH^{3/2} \arctan(0.023101 RH) - 4.686035$$

---

## 2. Condensation Risk & Surface Thermal Margin

The condensation risk on exterior building glass and cold surfaces is derived from the **Surface Thermal Margin**:
$$\Delta T_{margin} = T_{ambient} - T_{dewpoint}$$

* **Severe Risk ($\Delta T \le 1.5^\circ\text{C}$)**: Fog formation, active window condensation, boundary layer inversion trapping.
* **High Risk ($1.5^\circ\text{C} < \Delta T \le 3.0^\circ\text{C}$)**: Elevated hygroscopic aerosol swelling; particulates absorb moisture and increase aerodynamic diameter.
* **Moderate Risk ($3.0^\circ\text{C} < \Delta T \le 6.0^\circ\text{C}$)**: Light dew accumulation on uninsulated surfaces.
* **Low Risk ($\Delta T > 6.0^\circ\text{C}$)**: Clear dry boundary layer.

---

## 3. Indoor Moisture Scenario Modeler

To ensure scientific truthfulness, indoor calculations are explicitly labeled as an **Interactive Scenario Simulation (Non-Sensor Estimation)**:
* Room dimensions: Floor area ($A$) $\times$ standard ceiling height ($2.8\text{ m}$).
* Moisture production: Number of occupants $\times$ standard resting exhalation ($45\text{ g/h/person}$).
* Ventilation Air Changes per Hour ($ACH$): Sealed ($0.35$), Cross-Breeze ($2.5$), Mechanical Exhaust ($5.0$).
* Predicted equilibrium indoor vapor addition:
  $$\Delta AH_{indoor} = \frac{\text{Moisture Production}}{\text{Room Volume} \times ACH}$$
