# BREATHEWISE AI — KNOWN LIMITATIONS & FUTURE ROADMAP
## Hack2Skill Prompt Wars — Challenge 06: Engineering Transparency Disclosure

To ensure scientific honesty, transparency, and professional software engineering standards, this document discloses known system boundaries, environmental data constraints, and our post-hackathon enhancement roadmap.

---

### 1. Environmental Data & Atmospheric Telemetry Boundaries

1. **Spatial Resolution vs. Microclimate Variability**:
   - *Current Implementation*: Open-Meteo Air Quality feeds are derived from the Copernicus Atmosphere Monitoring Service (CAMS) European reanalysis model, operating on an approximate $11\text{ km} \times 11\text{ km}$ grid resolution.
   - *Limitation*: Atmospheric models capture broad regional air quality trends effectively, but cannot detect localized microclimate spikes — such as street-level vehicular exhaust canyons, neighborhood trash burning, or construction dust plumes occurring 200 meters from a residence.
   - *Roadmap*: Integrate real-time hyper-local CAAQMS scrapers directly from the Central Pollution Control Board (CPCB) National Air Quality Index portal, and ingest community IoT low-cost sensors via the OpenAQ v3 API.

2. **Temporal Latency & Hourly Averages**:
   - *Current Implementation*: Model reanalysis data is refreshed hourly with a 600-second Next.js edge caching layer.
   - *Limitation*: In dynamic meteorology (such as sudden dust storms or squall lines), rapid PM10 shifts may experience a 30- to 60-minute reporting lag compared to instantaneous optical particle counters.
   - *Roadmap*: Implement client-side WebSocket streaming for live continuous sensor telemetry in tier-1 Indian metros.

---

### 2. Indoor Air Quality & CADR Physics Assumptions

1. **Well-Mixed Air Assumption**:
   - *Current Implementation*: The Clean Air Delivery Rate (CADR) calculation in `src/lib/calculators/cadr.ts` follows the standard AHAM AC-1 formula, which assumes the air volume within a closed room is thoroughly mixed.
   - *Limitation*: In real-world bedrooms with complex furniture layouts, heavy curtains, or high ceilings without ceiling fans, stagnant air pockets can exist where particle settling rates differ from the theoretical 5 ACH model.
   - *Roadmap*: Introduce a multi-zone CFD (Computational Fluid Dynamics) simplified airflow simulator accounting for fan placement and window orientation.

2. **Absence of Direct Hardware Feedback**:
   - *Current Implementation*: The Indoor Optimizer provides predictive recommendations based on room dimensions, door sealing status, and outdoor baseline AQI.
   - *Limitation*: The application cannot verify whether the resident's physical air purifier filters are clogged or whether windows are physically latched.
   - *Roadmap*: Develop Bluetooth Low Energy (BLE) and Home Assistant Matter/Tuya integrations to read live indoor particulate sensors (e.g. Sensirion SPS30, IKEA Vindriktning, Kaiterra).

---

### 3. Artificial Intelligence & Clinical Guardrails

1. **Refusal of Direct Medical Diagnostics**:
   - *Design Choice*: The AI Advisor strictly enforces non-clinical boundaries. When users report severe symptoms (e.g. wheezing, asthma exacerbation), it refuses to provide pharmaceutical dosage advice and routes them to emergency healthcare (112 / 108).
   - *Judicial Transparency*: This intentional guardrail protects user health and complies with medical ethics, but users expecting medical prescriptions will be redirected.

2. **Deterministic Offline Fallback Tone**:
   - *Current Implementation*: When `GEMINI_API_KEY` is not present or an upstream network timeout occurs, the system generates structured JSON responses via rule-based heuristic templates.
   - *Limitation*: Fallback responses are factual, grounded, and prompt, but lack the conversational linguistic flexibility of Google Gemini 1.5 Flash.

---

### 4. Client-Side Persistence & Multi-Device Sync

1. **Local Storage Isolation (Privacy Trade-off)**:
   - *Current Implementation*: Household profiles are stored in browser `localStorage`, and AI conversation history is stored in `sessionStorage`.
   - *Limitation*: Because BreatheWise AI operates in a zero-registration Guest Mode to safeguard privacy, profile preferences do not automatically synchronize if a user switches from their laptop to their smartphone.
   - *Roadmap*: Introduce optional end-to-end encrypted (E2EE) decentralized profile synchronization via WebCrypto keys stored in QR codes or passkeys.

---

### 5. Summary Table: Current vs. Roadmap

| Feature Area | Current Competition Implementation | Post-Hackathon Production Roadmap |
| :--- | :--- | :--- |
| **Data Provider** | Open-Meteo Global Atmospheric Reanalysis (11 km grid) | Hybrid CPCB CAAQMS + OpenAQ v3 + Open-Meteo |
| **Indoor Sizing** | AHAM AC-1 CADR (4.8–5.5 ACH) with Metric/Imperial toggles | Multi-zone airflow simulation + Smart Filter replacement alerts |
| **AI Processing** | Google Gemini 1.5 Flash + <40ms deterministic fallback | Hybrid Edge-LLM (WebLLM / Gemma-2B in-browser) for 100% offline AI |
| **Hardware** | Zero hardware requirement (pure software accessibility) | Matter / Apple HomeKit / Home Assistant BLE sensor sync |
| **Privacy Mode** | Zero-telemetry Guest Mode with browser storage | Optional E2EE multi-device profile sync via QR WebCrypto |
