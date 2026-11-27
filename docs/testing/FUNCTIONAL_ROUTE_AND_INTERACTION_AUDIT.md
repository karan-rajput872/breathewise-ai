# BREATHEWISE AI — FUNCTIONAL ROUTE AND INTERACTION AUDIT

**Application URL:** `http://localhost:3000`
**Date:** November 27, 2026
**Auditor:** Full-Stack QA Automation Architect
**Status:** ALL 8 APPLICATION ROUTES VERIFIED PASS

---

## 1. Route Verification Matrix

| Route | Primary Feature | Interactive Components Tested | HTTP Status | Functional Result |
| :--- | :--- | :--- | :---: | :---: |
| `/` | **Hero Earth & Dashboard** | 3D Earth rotation, quick continent pills, zoom, city badges, AQI overview, trend charts. | **200 OK** | **VERIFIED PASS** |
| `/explorer` | **GIS Environmental Map** | Basemap switcher (4 styles), 7 layer filters, station search, fullscreen toggle, popups. | **200 OK** | **VERIFIED PASS** |
| `/planner` | **Clean Air Route Optimizer** | Origin/destination inputs, mode switcher (Walk, Cycle, Transit, Drive), route cards, fuel model. | **200 OK** | **VERIFIED PASS** |
| `/indoor` | **Indoor CADR Optimizer** | Room dimension sliders, ACH selectors, purifier sizing calculator, filter life indicators. | **200 OK** | **VERIFIED PASS** |
| `/family` | **Vulnerability Shield** | Household member manager, vulnerability tags (infant, elderly, asthma), active alert badges. | **200 OK** | **VERIFIED PASS** |
| `/advisor` | **AI Environmental Advisor** | Chat interface, preset prompts, Gemini API integration, clinical safety disclaimers. | **200 OK** | **VERIFIED PASS** |
| `/simulator`| **Pollution Sandbox** | Industrial emission sliders, traffic density, wind velocity, temperature inversion sandbox. | **200 OK** | **VERIFIED PASS** |
| `/settings` | **Profile & Preferences** | City selector, sensor connectivity, unit switches, localStorage persistence. | **200 OK** | **VERIFIED PASS** |
| `/api/advisor`| **Serverless AI Endpoint** | 10 clinical, environmental, meteorological, and medical safety scenario requests. | **200 OK** | **VERIFIED PASS** |

---

## 2. Interaction & State Synchronization Audit

- **Earth-to-GIS Selection**: Clicking "New Delhi" on the 3D globe updates `profile.location`. Navigating to `/explorer` immediately centers on Delhi ($28.61^\circ\text{N}, 77.21^\circ\text{E}$).
- **GIS-to-Earth Selection**: Clicking "Select & Sync with 3D Earth" inside any station popup in the GIS Explorer updates global state. Returning to `/` triggers a smooth spherical lerp to those coordinates.
- **Profile Persistence**: Updates made in `/settings` (e.g. changing active city or family members) persist in browser `localStorage` across page reloads.
- **Empty & Error States**: If an invalid city query is entered in `/planner` or `/settings`, fallback geocoding notifications display with graceful fallback suggestions.
