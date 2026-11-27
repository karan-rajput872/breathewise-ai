# API SPECIFICATION & DATA SOURCES
## BreatheWise AI Environmental Telemetry Architecture

This document specifies all external data providers, endpoints, response schemas, and fallback protocols utilized across BreatheWise AI.

---

### 1. Open-Meteo Air Quality API
- **Base Endpoint**: `https://air-quality-api.open-meteo.com/v1/air-quality`
- **Protocol**: HTTP GET, JSON response, Next.js Edge Cache revalidated every 600 seconds (10 minutes).
- **Parameters**:
  - `latitude`, `longitude`: Geospatial decimal coordinates.
  - `current`: `pm10,pm2_5,carbon_monoxide,nitrogen_dioxide,sulphur_dioxide,ozone`
  - `hourly`: `pm10,pm2_5,nitrogen_dioxide,ozone`
  - `forecast_days`: 2
  - `timezone`: `auto`
- **Unit Conversions & Ingestion**:
  - `pm2_5`, `pm10`, `nitrogen_dioxide`, `sulphur_dioxide`, `ozone`: Measured in $\mu g/m^3$.
  - `carbon_monoxide`: Provided by Open-Meteo in $\mu g/m^3$. Correctly divided by 1000 to convert to $mg/m^3$ to comply with official Indian CPCB standard tables.
- **Data Provenance & Transparency**:
  - Data sourced from high-resolution atmospheric models and Copernicus Atmosphere Monitoring Service (CAMS) reanalysis.
  - To prevent misleading users, BreatheWise AI explicitly labels station readings: physical CPCB continuous ambient air quality monitoring stations (CAAQMS) are identified for Indian metropolitan locations, while international grid points are clearly attributed to Open-Meteo High-Resolution Atmospheric Model Reanalysis.

---

### 2. Open-Meteo Weather Forecast API
- **Base Endpoint**: `https://api.open-meteo.com/v1/forecast`
- **Protocol**: HTTP GET, JSON response, 600s revalidation.
- **Parameters**:
  - `latitude`, `longitude`: Decimal coordinates.
  - `current`: `temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code,wind_speed_10m,wind_direction_10m`
  - `hourly`: `temperature_2m,relative_humidity_2m,wind_speed_10m`
  - `forecast_days`: 2
  - `timezone`: `auto`
- **Boundary Inversion Detection**:
  - Evaluates `wind_speed_10m`. Winds below $6.0\text{ km/h}$ ($1.66\text{ m/s}$) are flagged as `isStagnantAir: true` (smog trap conditions).
  - Ventilation Index derived as `Good` (>15 km/h), `Moderate` (7–15 km/h), or `Poor` (<7 km/h).

---

### 3. Open-Meteo Geocoding API
- **Base Endpoint**: `https://geocoding-api.open-meteo.com/v1/search`
- **Parameters**:
  - `name`: User search string (e.g. "Delhi", "Bengaluru", "London").
  - `count`: 6
  - `language`: `en`
  - `format`: `json`
- **Response Fields**: `name`, `latitude`, `longitude`, `country`, `admin1` (State/Province).

---

### 4. Google Gemini Generative AI API
- **Base Endpoint**: `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent` (configurable via `GEMINI_MODEL`)
- **Protocol**: Server-side HTTP POST from `/api/advisor/route.ts` via server environment variable `GEMINI_API_KEY`.
- **Structured Schema Enforced**:
  ```json
  {
    "directAnswer": "string",
    "environmentalJustification": "string",
    "actionableSteps": ["string"],
    "householdBeneficiary": "string",
    "safetyOrMedicalDisclaimer": "string",
    "confidenceLevel": "High | Moderate | Indicative"
  }
  ```
- **Fallback Protocol**: If `GEMINI_API_KEY` is missing, invalid, or the remote call fails, the server seamlessly executes `generateDeterministicAdvisorResponse()`, returning an authentic context-grounded structured response in <40ms.

---

### 5. Calibrated Fallback Dataset (`DEMONSTRATION DATA`)
If third-party APIs experience an outage or network rate-limiting occurs, the platform activates a realistic demonstration dataset:
- `current`: PM2.5 = 148.5, PM10 = 242.0, NO2 = 68.4, O3 = 42.1, SO2 = 18.2, CO = 1.8.
- `weather`: Temp = 24.5°C, Humidity = 62%, Wind = 4.8 km/h (stagnant).
- **Banner Requirement**: Displays a top notification: `DEMONSTRATION DATA ACTIVE: Live atmospheric feeds unreachable. Calibrated model active for review.`
