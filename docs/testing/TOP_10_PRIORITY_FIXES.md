# TOP 10 PRIORITY FIXES — BREATHEWISE AI
## Ranked by Potential Impact on Hackathon Competition Judging

---

### Priority Ranking & Impact Matrix

The following 10 items represent the most consequential polish and functional opportunities across BreatheWise AI. They are ranked in descending order of judging impact, from critical functional continuity to micro-interaction polish.

---

### 1. Connect Explorer Pollutant Layer Filter to Leaflet Map Markers
* **Affected Route**: `/explorer`
* **Current Behavior**: The pollutant filter buttons (`CPCB Composite`, `PM2.5`, `PM10`, `NO2`) update local React state, but the map circle marker in `LeafletAirMap` always shows composite CPCB AQI.
* **Why It Matters to Judges**: Judges testing the GIS explorer will click the pollutant tabs and expect the map circle color, label, and popup to switch from composite AQI to specific $\text{PM}_{2.5}$ or $\text{NO}_2$ concentrations.
* **Fix**: Pass `activePollutantView` as a prop into `LeafletAirMap`. Update the circle marker color and popup text according to the selected chemical species concentration and sub-index.
* **Severity**: **High** | **Effort**: Low (15 mins)

---

### 2. Form State Re-synchronization on Profile Reset/Delete in Settings
* **Affected Route**: `/settings`
* **Current Behavior**: Clicking "Delete Profile Data" clears `localStorage` and resets context, but the input fields on the screen stay populated with the previously entered values until a manual page refresh.
* **Why It Matters to Judges**: Demonstrates lack of reactive state binding in form inputs if a judge clicks "Delete Profile Data" and sees the input values remain unchanged.
* **Fix**: Add a `useEffect` in `SettingsPage` listening to `profile` from `useProfile()` and updating all local state setters (`setHouseholdSize`, `setHasChildren`, etc.).
* **Severity**: **High** | **Effort**: Very Low (5 mins)

---

### 3. Mobile Touch Scroll Trapping on 3D Earth Globe
* **Affected Route**: `/` (Homepage)
* **Current Behavior**: The 3D Earth canvas has a fixed height of `520px`. When browsing on mobile, a user trying to scroll down the page who touches the middle of the screen rotates the globe instead of scrolling down.
* **Why It Matters to Judges**: Reviewers evaluating the site on phones or Chrome Device Mode will experience awkward gesture trapping.
* **Fix**: Add `touch-action: pan-y` CSS property or a two-finger gesture overlay on mobile devices (`"Drag with two fingers to rotate globe • One finger to scroll page"`), and reduce mobile canvas height to `h-[340px]` on `<640px` screens.
* **Severity**: **High** | **Effort**: Low (10 mins)

---

### 4. Direct Household Demographic Toggles on Family Shield Page
* **Affected Route**: `/family`
* **Current Behavior**: The page displays demographic cards (Children, Elderly, Asthmatics) with badges like `"Active in Household"`. However, users cannot toggle them on this page; they must navigate to `/settings`.
* **Why It Matters to Judges**: Adds friction to the core user journey. A parent viewing the "Children & Infants" card should be able to click a switch right there to personalize their household profile.
* **Fix**: Add an interactive toggle switch directly on each demographic card in `/family` that calls `updateProfile({ hasChildren: !profile.hasChildren })`.
* **Severity**: **Medium** | **Effort**: Low (15 mins)

---

### 5. Multi-City Global Cluster Pins on Leaflet GIS Map
* **Affected Route**: `/explorer`
* **Current Behavior**: The Leaflet map only renders a single marker for the currently selected city.
* **Why It Matters to Judges**: An environmental GIS explorer looks much more powerful when visitors can see all 18 major international monitoring stations simultaneously plotted across continents with their real-time color status.
* **Fix**: Loop through `GLOBAL_MONITORING_CITIES` in `LeafletAirMap.tsx` and render small circle markers for all cities, highlighting the selected city with the larger animated pulse ring.
* **Severity**: **Medium** | **Effort**: Low (20 mins)

---

### 6. AI Advisor Chat History Retention in Session Storage
* **Affected Route**: `/advisor`
* **Current Behavior**: Chat conversation resets to the initial welcome message whenever the user switches routes and returns.
* **Why It Matters to Judges**: If a judge asks the AI Advisor an insightful question, clicks to `/planner` to verify the schedule, and returns to `/advisor`, their previous conversation history is gone.
* **Fix**: Store chat messages in `sessionStorage` (`breathewise_advisor_chat_v1`) so the thread survives internal route changes during the active session.
* **Severity**: **Medium** | **Effort**: Low (15 mins)

---

### 7. Metric / Imperial Unit Toggle for Indoor CADR Sizer
* **Affected Route**: `/indoor`
* **Current Behavior**: Room sliders are labeled solely in feet (Length: 16 ft, Width: 14 ft).
* **Why It Matters to Judges**: Many international evaluators and Indian urban apartment dwellers calculate room sizes in meters (e.g. $4.5m \times 4m$).
* **Fix**: Add a simple toggle switch (`Imperial (ft)` vs `Metric (m)`). Convert input values seamlessly while maintaining exact underlying volume mathematics.
* **Severity**: **Medium** | **Effort**: Low (20 mins)

---

### 8. Economic Fuel Cost Savings Metric in Green Commute Simulator
* **Affected Route**: `/simulator`
* **Current Behavior**: Outputs carbon savings in kg $CO_2$ and tree equivalence, but no direct monetary savings.
* **Why It Matters to Judges**: "Which practical and affordable actions reduce exposure?" (Problem Statement Question 5) is strongly reinforced when users can see that switching from a solo petrol car to the metro saves both 750 kg of $CO_2$ and ~₹3,500 in monthly fuel expense.
* **Fix**: Add an estimated monthly fuel cost savings calculation card based on average petrol prices (₹100/L @ 14 km/L).
* **Severity**: **Medium** | **Effort**: Low (15 mins)

---

### 9. Dynamic Current-Hour Highlighting in Daily Planner
* **Affected Route**: `/planner`
* **Current Behavior**: Time slots are listed statically from Morning to Night regardless of what time of day the user visits.
* **Why It Matters to Judges**: If judged during an evening review session, the Morning slot is still displayed first, forcing the judge to scroll down or click the evening filter.
* **Fix**: Inspect client device hour (`new Date().getHours()`) and place an active pulse ring or glowing badge on the recommendation slot corresponding to the current time of day.
* **Severity**: **Low** | **Effort**: Low (10 mins)

---

### 10. Recharts Tooltip Contrast & Visual Focus
* **Affected Route**: `/` (Homepage) & `/simulator`
* **Current Behavior**: The dark tooltip box blends closely with the dark page canvas on some non-HDR screens.
* **Why It Matters to Judges**: Smooth, high-contrast chart hover cards communicate visual polish and enterprise finish.
* **Fix**: Add a subtle border glow (`border-teal-500/40`) and slight elevation shadow (`shadow-2xl`) to `<CustomTooltip />` in `TrendChart.tsx` and `SimulatorPage.tsx`.
* **Severity**: **Low** | **Effort**: Very Low (5 mins)
