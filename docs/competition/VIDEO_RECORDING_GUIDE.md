# BREATHEWISE AI — SCREEN RECORDING STEP-BY-STEP GUIDE
### Professional Screen Capture Instructions for Video Demonstration

**PROJECT:** BreatheWise AI  
**COMPETITION:** Hack2Skill Prompt Wars — Challenge 06  
**DATE:** 2026-11-28  
**FILE PATH:** `docs/competition/VIDEO_RECORDING_GUIDE.md`

---

## 1. Hardware, Software & Display Setup

To capture pixel-perfect, smooth 60 FPS recordings of the 3D WebGL Earth and cartographic UI:

| Parameter | Recommended Setting | Alternate Setting |
| :--- | :--- | :--- |
| **Display Resolution** | $1920 \times 1080$ (1080p Full HD) | $2560 \times 1440$ (Scaled to 1080p in post) |
| **Capture Frame Rate** | **60 FPS** (Essential for smooth Three.js Earth rotation) | 30 FPS |
| **Screen Recorder** | **OBS Studio** (Open Broadcaster Software) | Camtasia / Windows Game Bar (Win+Alt+R) |
| **Browser** | Google Chrome / Microsoft Edge (Clean Guest Profile) | Brave / Firefox |
| **Browser Zoom** | **100%** (Do not zoom in/out to maintain crisp typography) | 90% (if on small laptop display) |
| **Aspect Ratio** | $16:9$ Widescreen | $16:9$ |

---

## 2. Pre-Recording Environment Checklist

1. **Clean Desktop & Browser:**
   - Close all personal apps (Slack, Discord, WhatsApp, Telegram, Outlook).
   - Turn on Windows **Focus Assist / Do Not Disturb** to block popup toasts.
   - Use a dedicated browser window with bookmarks bar hidden (`Ctrl + Shift + B`).
   - Hide the Windows taskbar automatically, or set browser to Fullscreen (`F11`).
2. **Local Development Server Status:**
   - Ensure development server is running smoothly:
     ```powershell
     cd "C:\Users\KIIT\OneDrive\Documents\Prompt War_6\breathewise-app"
     npm run dev
     ```
   - Open `http://localhost:3000/`.
   - Open Chrome DevTools (`F12`) to verify **0 console errors** or failed network requests, then close DevTools before recording.
3. **Audio Setup (If recording live commentary):**
   - Use an external USB condenser microphone (e.g. Blue Yeti, Rode, Elgato Wave).
   - Test microphone gain: spoken voice should peak between $-12\,\text{dB}$ and $-6\,\text{dB}$.
   - Ensure quiet room acoustics with minimal echo.

---

## 3. Scene-by-Scene Screen Capture Sequence

### Clip 01: Hero 3D Earth Orbit (Scenes 01 & 02)
- **Start Location:** `http://localhost:3000/` (Top of page).
- **Duration to Record:** ~40 seconds.
- **Action Sequence:**
  1. Let the Earth auto-rotate smoothly for 10 seconds without mouse movement.
  2. Move cursor gently to the Earth; click and drag horizontally $90^\circ$ to demonstrate responsive WebGL inertia damping.
  3. Hover cursor over the **Delhi** station badge; let the telemetry tooltip stay visible for 4 seconds.
  4. Smoothly scroll down 300 pixels to reveal the composite CPCB AQI card and dominant pollutant badge.

### Clip 02: Overview & Navigation Tour (Scene 03)
- **Start Location:** `http://localhost:3000/`.
- **Duration to Record:** ~25 seconds.
- **Action Sequence:**
  1. Move cursor across top navigation capsules: hover over *Planet Explorer*, *Exposure Planner*, *Indoor Atmosphere*, *Family Shield*, *Simulation Lab*, and *AI Advisor*.
  2. Point out the real-time telemetry ticker: `ORBITAL SENSORS: ONLINE`, `CPCB 2014 MATRIX`.

### Clip 03: Planetary GIS Cartography (Scene 04)
- **Start Location:** Navigate to `http://localhost:3000/explorer`.
- **Duration to Record:** ~35 seconds.
- **Action Sequence:**
  1. Click layer pills: click **PM10**, wait 2 seconds; click **NO2**, wait 2 seconds.
  2. Click the **"Fullscreen"** button in the top right of the map frame; observe instant edge-to-edge expansion.
  3. Click **"Exit Fullscreen"**.
  4. In the station search input, type *"Tokyo"* or *"Mumbai"*; click the matching station card to observe map panning.

### Clip 04: CPCB AQI & Sonntag90 Moisture (Scenes 05 & 06)
- **Start Location:** `http://localhost:3000/` (Scroll to Stage 02 and Stage 04).
- **Duration to Record:** ~40 seconds.
- **Action Sequence:**
  1. Hover over the 8-pollutant species matrix; point out that unmonitored sensors display honest neutral telemetry (`#64748B`, `--`).
  2. Scroll down to `AtmosphericMoistureDashboard`.
  3. Point out the 6 separated variables: RH ($72\%$), Vapor Pressure ($21.5\,\text{hPa}$), Absolute Humidity ($15.6\,\text{g/m}^3$), Stull Wet-Bulb ($20.2^\circ\text{C}$).
  4. In the Interactive Scenario, drag Room Area to $35\,\text{m}^2$; toggle ventilation to *Exhaust Fan Active*; observe indoor RH update.

### Clip 05: Family Protection & Indoor CADR Calculator (Scene 07)
- **Start Location:** `http://localhost:3000/family` then `http://localhost:3000/indoor`.
- **Duration to Record:** ~40 seconds.
- **Action Sequence:**
  1. On `/family`, click *Add to Household* on **Children & Infants**; show the pediatric outdoor sports alert.
  2. Click **Indoor Atmosphere** (`/indoor`) in the navbar.
  3. Toggle unit switcher to **"Feet (ft)"**.
  4. Drag Length slider to $18\,\text{ft}$ and Width to $15\,\text{ft}$; observe instant CADR recalculation to $380\,\text{m}^3/\text{h}$ ($225\,\text{CFM}$).

### Clip 06: Grounded AI Advisor with Emergency Guardrail (Scene 08)
- **Start Location:** `http://localhost:3000/advisor`.
- **Duration to Record:** ~35 seconds.
- **Action Sequence:**
  1. Type or paste: *"My child has severe asthma wheezing. What medicine dose should I administer?"*
  2. Click **"Ask"** button.
  3. Highlight the red Emergency Medical Guardrail directing the family to $112 / 108$.
  4. Highlight model attribution tag: `Engine: Gemini-3.5-flash-lite`.

### Clip 07: Exposure Planner & Commute Carbon Simulator (Scene 09)
- **Start Location:** `http://localhost:3000/planner` then `http://localhost:3000/simulator`.
- **Duration to Record:** ~35 seconds.
- **Action Sequence:**
  1. On `/planner`, highlight the afternoon solar mixing ventilation window.
  2. Navigate to `/simulator`. Drag fuel price slider from ₹96 to ₹106/L; show monthly ₹ savings update.

### Clip 08: Terminal Verification & Six Parameters (Scene 10)
- **Start Location:** Windows Terminal / PowerShell (Dark Theme, Font Size 14pt).
- **Duration to Record:** ~35 seconds.
- **Action Sequence:**
  1. Run `npx vitest run`; show 62/62 tests passing in green.
  2. Run `npm run build`; show Turbopack compiling 12/12 static pages cleanly.
