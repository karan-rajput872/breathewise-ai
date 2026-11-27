# EXPERIENCE ARCHITECTURE — BREATHEWISE AI
## "EXPLORE THE AIR. UNDERSTAND THE PLANET. MAKE BETTER DECISIONS."

---

### 1. Vision & Emotional Narrative

Air is invisible, yet it is the single environmental medium humans ingest constantly (~11,000 liters per day). Most air quality apps are passive: they display a static number that breeds anxiety without empowerment.

**BreatheWise AI** inverts this paradigm. We frame air quality not as a terrifying statistic, but as a dynamic atmospheric fluid that users can explore globally, understand regionally, and proactively mitigate in their own homes and lives.

```
       [ 1. MACRO PERSPECTIVE ]
   Cinematic 3D Atmospheric Earth
   Global City Air Telemetry Nodes
                 │
                 ▼
       [ 2. MESO PERSPECTIVE ]
   Geospatial Leaflet GIS Explorer
   Micro-District Dispersion Patterns
                 │
                 ▼
       [ 3. MICRO PERSPECTIVE ]
    24-Hour Diurnal Exposure Planner
    Sub-Index Chemical Species Breakdown
                 │
                 ▼
       [ 4. NANO PERSPECTIVE ]
    Indoor CADR Clean Air Purifier Sizing
    Demographic Vulnerability Shield (Kids/Seniors)
    Grounded Gemini AI Ecological Advisor
```

---

### 2. User Journey Architecture

#### Stage 1: Planetary Immersion (The Hero Encounter)
* **Visual Anchor**: Fullscreen WebGL Three.js Earth rendered with realistic atmospheric scattering, continental silhouettes, glowing urban light clusters, and interactive monitoring nodes (Delhi, Mumbai, Beijing, London, New York, Tokyo).
* **Cognitive Impact**: Visitors immediately grasp that air quality is a planetary system.
* **Immediate Local Context**: An integrated high-contrast briefing displays the user's localized CPCB AQI, dominant pollutant ($PM_{2.5}$), and immediate health advice.

#### Stage 2: Meso Exploration (The Regional Geospatial Layer)
* **Component**: Interactive GIS Air Map (`/explorer`) using CartoDB Dark Matter tiles and color-coded CPCB circles.
* **User Agency**: Users can pan across districts, switch between monitoring hubs, and observe urban boundary layer concentrations.

#### Stage 3: Micro Planning (Diurnal Exposure Optimization)
* **Component**: Daily Timeline Planner (`/planner`).
* **Scientific Reality**: Particulate matter peaks during morning inversions (06:00–09:00) and evening rush hours (18:00–21:00).
* **Empowerment**: BreatheWise AI automatically schedules outdoor activities, sports, and commutes into green thermal dispersion windows (typically 12:00–16:00).

#### Stage 4: Nano Action (Household & Demographic Defense)
* **Indoor Air Optimizer (`/indoor`)**: Eliminates guesswork in buying air purifiers using the AHAM 2/3 Clean Air Delivery Rate (CADR) physics rule. Users input room dimensions ($L \times W \times H$) and ACH (air changes per hour) to get precise CADR ratings ($m^3/h$ and $CFM$).
* **Family Protection Shield (`/family`)**: Context-aware protective guidance customized for school-age children, elderly grandparents, outdoor workers, and individuals with asthma.
* **AI Pollution Advisor (`/advisor`)**: A conversational terminal powered by Google Gemini 1.5, grounded strictly in live ambient telemetry with verified zero-hallucination bounds.

---

### 3. Visual & Spatial Choreography

* **Depth Layering**: Background deep space gradient -> Procedural canvas stars & graticules -> 3D WebGL sphere -> Glassmorphic UI surfaces -> Bioluminescent telemetry indicators.
* **Non-Blocking Natural Scrolling**: The website preserves standard browser scrolling mechanics. Interactive 3D widgets are contained with localized drag controls, allowing users to scroll naturally through content sections without trapping mouse gestures.
* **Micro-Interactions**: Hover glows on telemetry cards, pulse rings on severe pollution nodes, and smooth transitions on CADR room dimension sliders.
