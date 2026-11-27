# BREATHEWISE AI — REMAINING LIMITATIONS AND SCIENTIFIC BOUNDARIES
## Engineering Transparency Disclosure & Post-Hackathon Roadmap

**Product**: BreatheWise AI
**Challenge**: Hack2Skill Prompt Wars Challenge 06
**Status**: Disclosure and Scope Boundaries Documented

---

### 1. Scientific & Environmental Telemetry Boundaries

1. **Reanalysis Grid vs. Street-Level Microclimates**:
   - *Current Implementation*: Atmospheric telemetry for international stations is drawn from the Copernicus Atmosphere Monitoring Service (CAMS) high-resolution European reanalysis models ($\sim 11\text{ km} \times 11\text{ km}$ grid resolution).
   - *Limitation*: While regional synoptic trends are accurately captured, hyper-local street-level emission spikes (e.g. traffic exhaust canyons or neighborhood cooking smoke 150 meters away) cannot be detected without hyper-local IoT sensors.
   - *Roadmap*: Ingest community OpenAQ v3 sensors and live CPCB CAAQMS portal endpoints for street-level resolution.

2. **Temporal Update Frequency**:
   - *Current Implementation*: Telemetry is refreshed hourly with Next.js edge caching (600s cache window).
   - *Limitation*: Sudden transient meteorological phenomena (such as sudden dust squall lines) may experience up to 30–60 minutes of reporting delay compared to instantaneous optical particle counters.
   - *Roadmap*: Introduce direct WebSocket streaming for tier-1 Indian metropolitan monitoring stations.

---

### 2. Indoor Air Quality Assumptions

1. **Well-Mixed Air Assumption (AHAM AC-1)**:
   - *Current Implementation*: CADR calculations assume standard well-mixed air within a closed room volume.
   - *Limitation*: Real-world rooms with heavy furniture, partitions, or high ceilings without ceiling fans can develop stagnant air micro-pockets.
   - *Roadmap*: Develop a simplified multi-zone airflow simulator accounting for fan placement and window orientation.

2. **Unmonitored Filter Saturation**:
   - *Current Implementation*: Recommendations are predictive based on room dimensions, baseline outdoor AQI, and door sealing status.
   - *Limitation*: Cannot detect whether the user's physical HEPA filter is clogged with particulate loading.
   - *Roadmap*: Pair with Matter / Home Assistant smart plugs to estimate filter loading from cumulative fan run-time and particulate exposure.

---

### 3. Artificial Intelligence Guardrails

1. **Strict Non-Clinical Boundary**:
   - *Design Choice*: The AI Advisor explicitly refuses to diagnose asthma or prescribe pharmaceutical medication, immediately providing emergency telephone numbers (112 / 108).
   - *Limitation*: Users seeking personalized drug dosage adjustments will be redirected to licensed physicians. This is a deliberate medical safety restriction.

2. **Deterministic Offline Fallback Tone**:
   - *Current Implementation*: If `GEMINI_API_KEY` is not populated or an upstream network outage occurs, the system generates grounded structured responses via heuristic templates.
   - *Limitation*: Fallback advice is factual and safe, but less conversational than real-time Google Gemini 1.5/2.0 generation.

---

### 4. Summary Table

| Domain | Current Production Implementation | Post-Hackathon Roadmap |
| :--- | :--- | :--- |
| **Metropolitan Telemetry** | 19 Global Hubs (CPCB Indian Ground + CAMS Reanalysis) | 500+ CAAQMS Stations + OpenAQ IoT Mesh |
| **Indoor Purification** | AHAM AC-1 Clean Air Delivery Rate Sizing | Bluetooth / Matter Smart Purifier Sensor Integration |
| **Profile Sync** | Client-Side Zero-Server LocalStorage (Privacy-First) | End-to-End Encrypted (E2EE) WebCrypto Passkey Sync |
| **AI Advisor** | Gemini 1.5 Flash + Grounded Rule Fallback | Multi-Turn Environmental Health History Memory |
