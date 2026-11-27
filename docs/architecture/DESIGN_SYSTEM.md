# DESIGN SYSTEM — BREATHEWISE AI
## Scientific Atmospheric Intelligence Design System & Style Guide

---

### 1. Color Palette & Atmospheric Physics

The BreatheWise AI design tokens reflect nighttime orbital space, bioluminescent aurora emissions, and official environmental risk color codes.

#### 1.1 Core Atmosphere & Surface Tokens
* **Void Space**: `#020617` (Deepest canvas background)
* **Atmospheric Navy**: `#040b18` (Primary background container)
* **Orbital Blue**: `#081530` (Secondary elevation card background)
* **Glass Slate Surface**: `rgba(15, 23, 42, 0.85)` with `backdrop-filter: blur(16px)`
* **Surface Border**: `rgba(51, 65, 85, 0.6)` (Subtle technical borders)
* **Bioluminescent Teal (Primary Brand)**: `#14B8A6` (Accents, active nodes, focus indicators)
* **Cyber Emerald**: `#10B981` (Safe metrics, good air, clean air CADR indicators)
* **Solar Cyan**: `#06B6D4` (Wind vectors, reanalysis data feeds)

#### 1.2 Official CPCB 2014 Environmental Risk Colors
* **Good (0–50 AQI)**: `#10B981` (Emerald) — Minimal impact.
* **Satisfactory (51–100 AQI)**: `#84CC16` (Lime) — Minor breathing discomfort to sensitive people.
* **Moderate (101–200 AQI)**: `#F59E0B` (Amber) — Breathing discomfort to people with lungs, asthma, and heart diseases.
* **Poor (201–300 AQI)**: `#EF4444` (Red) — Breathing discomfort to most people on prolonged exposure.
* **Very Poor (301–400 AQI)**: `#8B5CF6` (Purple/Indigo) — Respiratory illness on prolonged exposure.
* **Severe (401–500 AQI)**: `#7F1D1D` (Deep Maroon) — Affects healthy people and seriously impacts those with existing diseases.

---

### 2. Typography & Hierarchies

* **Font Family**: Inter, SF Pro Display, system-ui, sans-serif.
* **Data Monospace**: `ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace` for sensor telemetry, coordinates, and CADR measurements.
* **Scale**:
  * **Display Numbers (AQI Score)**: `text-6xl` to `text-7xl` font-black tracking-tighter.
  * **Section Headings**: `text-2xl` to `text-3xl` font-extrabold tracking-tight.
  * **Feature Headings**: `text-base` to `text-lg` font-bold text-white.
  * **Telemetry Labels**: `text-[10px]` to `text-xs` font-semibold uppercase tracking-wider text-slate-400.
  * **Body Prose**: `text-xs` to `text-sm` leading-relaxed text-slate-300.

---

### 3. Glassmorphic Surfaces & Elevation Tokens

* **Level 1 (Card Container)**: `bg-slate-900/80 border border-slate-800 rounded-2xl shadow-xl backdrop-blur-md`
* **Level 2 (Interactive Floating Widget)**: `bg-slate-900/90 border border-slate-700/80 rounded-2xl shadow-2xl hover:border-teal-500/40 transition-all`
* **Level 3 (Modal / Floating Tooltip)**: `bg-slate-950/95 border border-teal-500/30 rounded-xl shadow-[0_0_30px_rgba(20,184,166,0.15)]`

---

### 4. Interactive Components & States

* **Buttons**:
  * *Primary Action*: Gradient from `teal-500` to `emerald-400`, text `slate-950` font-bold, shadow `shadow-teal-500/20`.
  * *Secondary Technical*: `bg-slate-900 border border-slate-700 text-slate-200 hover:text-white hover:border-slate-500`.
* **Telemetry Badges**: Rounded-full pill tags with subtle border and `bg-opacity-10`.
* **Motion & Animations**:
  * Earth rotation: 0.0012 rad/s smooth idle spin.
  * Breathing pulse: `animate-pulse` on active sensor indicators.
  * Transitions: `transition-all duration-200 ease-out`.
  * Reduced Motion: Respects user `prefers-reduced-motion` settings.
