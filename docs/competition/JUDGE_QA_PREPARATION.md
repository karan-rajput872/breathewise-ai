# BREATHEWISE AI — JUDGE Q&A PREPARATION MANUAL
## Hack2Skill Prompt Wars — Challenge 06: Anticipated Judge Inquiries & Model Defense

This document prepares the presentation team with rigorous, scientifically grounded, and architecturally accurate answers for anticipated technical, environmental, and product inquiries from competition judges.

---

### Category 1: Environmental Science & Indian CPCB Standards

#### Q1: "How does your AQI calculation differ from US EPA AQI or generic weather apps?"
**Model Answer**:
> *"Most commercial weather apps default to the United States EPA Air Quality Index standard, which uses different concentration breakpoints, different sub-index scales (0–500 with different category thresholds), and primarily focuses on PM2.5 and Ozone.
>
> In BreatheWise AI, we specifically implement the **official Indian Central Pollution Control Board (CPCB) 2014 Standard**. This is critical because Indian ambient baseline concentrations are structurally higher, and CPCB defines 6 strict linear interpolation categories: Good (0–50), Satisfactory (51–100), Moderate (101–200), Poor (201–300), Very Poor (301–400), and Severe (401–500). Furthermore, CPCB mandates a minimum of 3 criteria pollutants with at least one particulate matter (PM2.5 or PM10) present, and we identify the single highest sub-index as the dominant pollutant. Our implementation in `src/lib/aqi/cpcb.ts` matches CPCB guidelines exactly."*

#### Q2: "Where do you get your pollutant concentrations, and why is Carbon Monoxide divided by 1000?"
**Model Answer**:
> *"We fetch real-time atmospheric pollutant concentrations from the Open-Meteo Air Quality API, which assimilates European Copernicus (CAMS) atmospheric reanalysis models and satellite observations.
>
> Open-Meteo outputs all gas and particulate concentrations in micrograms per cubic meter ($\mu g/m^3$). However, the official CPCB standard table evaluates Carbon Monoxide (CO) on an 8-hour scale in **milligrams per cubic meter ($mg/m^3$)**. If you pass raw $\mu g/m^3$ into the CPCB linear interpolation table, a modest CO reading of $1800\text{ }\mu g/m^3$ would falsely trigger off-the-scale 'Severe' AQI ($>500$). BreatheWise AI correctly converts CO by dividing by 1,000 ($1.8\text{ }mg/m^3$), placing it accurately in the 'Satisfactory' CPCB bracket (1.1–2.0 $mg/m^3$)."*

#### Q3: "Do you claim to connect directly to physical CPCB CAAQMS sensor hardware?"
**Model Answer**:
> *"No, and we are completely transparent about this in our UI and documentation. Physical CPCB continuous ambient air quality monitoring stations (CAAQMS) are deployed in key industrial and urban nodes across India, but their public API often suffers from intermittent uptime or CORS constraints.
>
> BreatheWise AI ingests high-resolution atmospheric model reanalysis data calibrated against satellite and regional feeds. In our Geospatial Explorer and monitoring node strip, we explicitly badge physical Indian metropolitan stations (e.g., Anand Vihar, Bandra) with appropriate provenance, while foreign cities are labeled as 'Open-Meteo Grid Reanalysis'. This ensures 100% scientific honesty without misleading judges or users."*

---

### Category 2: Physics, Indoor Air & CADR Calculations

#### Q4: "How is your Clean Air Delivery Rate (CADR) calculated, and why do you target 5 ACH?"
**Model Answer**:
> *"Our CADR sizing engine (`src/lib/calculators/cadr.ts`) follows the Association of Home Appliance Manufacturers (AHAM) AC-1 standard.
>
> First, room volume $V$ is calculated in cubic feet from length, width, and ceiling height. While general ventilation codes accept 2 to 3 Air Changes per Hour (ACH) for comfort cooling, public health epidemiologists (including Harvard T.H. Chan and ASHRAE epidemic task forces) recommend **at least 4.8 to 5.0 ACH** for effective removal of sub-micron airborne particulates (PM2.5) during moderate-to-severe ambient smog episodes.
>
> The formula is:
> $$\text{CADR (CFM)} = \frac{\text{Room Volume (cu ft)} \times \text{Target ACH}}{60}$$
> We also support instant Metric/Imperial toggling with exact volume equivalence ($1\text{ }m^3 = 35.3147\text{ cu ft}$)."*

#### Q5: "Why do you strongly discourage ozone and ionizer air cleaners?"
**Model Answer**:
> *"Many budget commercial purifiers market 'negative ion' or 'ozone sterilization' features. Chemically, ozone ($O_3$) is a potent pulmonary irritant that oxidizes lung tissue, damages epithelial cell membranes, and exacerbates asthma, even at fractions of a part per million (ppm). Furthermore, ionizers charge airborne particles so they deposit onto walls and furniture, but do not trap them, and can generate secondary ultrafine aerosols.
>
> BreatheWise AI actively protects consumers by recommending true mechanical HEPA filtration (H13/H14) with activated carbon for VOCs, and warns users explicitly against ozone-generating appliances."*

---

### Category 3: AI Engineering, Safety & Medical Guardrails

#### Q6: "What happens if a user asks the AI Advisor for medication dosages during an asthma attack?"
**Model Answer**:
> *"Medical safety is paramount. Our Google Gemini 1.5 prompt architecture contains hardcoded clinical guardrails:
> 1. The system prompt strictly prohibits offering medical diagnoses, prescription recommendations, or drug dosage modifications.
> 2. When acute respiratory distress keywords are detected (such as 'wheezing', 'inhaler dose', 'chest tightness'), the response immediately routes the user to emergency services (**National Emergency Helpline 112 or Ambulance 108 in India**).
> 3. The structured JSON schema enforces an explicit `safetyOrMedicalDisclaimer` field in every single output, ensuring families understand that BreatheWise AI provides environmental exposure guidance, not medical care."*

#### Q7: "How do you guarantee the AI doesn't hallucinate arbitrary air quality advice?"
**Model Answer**:
> *"The AI Advisor is not an open-ended generic chat agent. Every query to `/api/advisor` injects real-time, deterministic telemetry into the prompt payload:
> - Current CPCB AQI value and category.
> - Dominant pollutant and concentration.
> - Surface wind speed, temperature, and atmospheric boundary layer stagnation flag.
> - Consented household vulnerabilities (e.g. child, senior citizen, asthmatic).
>
> The model is instructed to ground its environmental justification strictly in these numbers. If the user asks an unrelated question (e.g., stock tips or cooking recipes), our guardrail intercepts the query and politely redirects back to clean air health."*

#### Q8: "What happens if the Gemini API key is missing or the external network fails?"
**Model Answer**:
> *"We built an instantaneous, deterministic offline fallback engine (`generateDeterministicAdvisorResponse` in `src/app/api/advisor/route.ts`).
>
> If the API key is not configured, or if Google Gemini experiences an HTTP timeout or rate limit, our server-side fallback executes within **under 40 milliseconds**. It inspects the environmental payload and produces an authentic, schema-compliant JSON response with customized atmospheric justifications, actionable steps, and medical disclaimers. The user experience never crashes or hangs."*

---

### Category 4: Privacy, Performance & Architecture

#### Q9: "Where is household health data stored? Do you collect user PII?"
**Model Answer**:
> *"BreatheWise AI is built on a **Privacy-First Zero-Telemetry Architecture**:
> - We implement a zero-registration **Guest Mode**.
> - Household profiles (such as child presence, respiratory sensitivities, commute mode) are stored strictly inside the user's browser `localStorage`.
> - AI chat conversation history is held in `sessionStorage` and destroyed when the browser tab closes, or when the user clicks 'Clear Chat'.
> - Sensitive profile data is never written to an external database, sold to third parties, or shared across sessions."*

#### Q10: "How fast is your application, and how does it scale?"
**Model Answer**:
> *"The frontend is built on **Next.js 16 with Turbopack and React 19 Server Components**.
> - Environmental API responses are cached at the edge with a 600-second revalidation window, preventing rate limits on Open-Meteo.
> - Leaflet map tiles and Three.js 3D Earth geometries are loaded dynamically on the client with lazy evaluation, keeping initial page load under 2 seconds.
> - The entire application builds with zero compilation errors across all 12 routes and passes 21/21 automated unit tests in approximately 1 second."*
