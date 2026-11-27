# PLANETARY UI/UX DESIGN SYSTEM SPECIFICATION
## Cosmic Environmental Intelligence & Planetary Observation System

**Project:** BreatheWise AI  
**Design Direction:** Cosmic Planetary Observation System / Earth Environmental Command Console  
**Version:** 2.0 (Master Transformation)  

---

## 1. Visual Philosophy & Identity

BreatheWise AI is designed not as a generic SaaS dashboard with repetitive white/gray boxes and nested card grids, but as an **integrated planetary environmental intelligence command console**. 

The interface reflects the visual aesthetics and scientific precision of:
- **Earth observation satellite telemetry consoles**
- **Planetary atmospheric physics laboratories**
- **Geospatial cartographic mission operations**

### Core Metaphor
> *"Understand the atmosphere. Explore the planet. Protect the people who breathe its air."*

The 3D Earth serves as the focal anchor of the entire platform. Environmental metrics are rendered as floating telemetry HUD elements, thin orbital divider rings, and contextual data panels rather than heavy rectangular cards.

---

## 2. Cosmic Color System & Semantic Mapping

| Color Token | Hex Code | Semantic Role |
| :--- | :---: | :--- |
| **Deep Space Black** | `#040714` / `#060b18` | Base background viewport, cosmic void contrast |
| **Midnight Navy** | `#080d1e` / `#091534` | Frosted glass panel backgrounds (`backdrop-blur-xl`) |
| **Electric Cyan** | `#06b6d4` / `#22d3ee` | Primary atmospheric accents, orbital graticules, telemetry highlights |
| **Deep Ocean Sapphire** | `#1e3a8a` / `#0369a1` | Specular ocean reflections, twilight limb haze |
| **Good AQI (Emerald)** | `#10b981` | Safe CPCB Air Quality (0–50), clean air delivery indicators |
| **Satisfactory (Lime)** | `#84cc16` | CPCB Satisfactory (51–100), minor respiratory notice |
| **Moderate (Solar Amber)** | `#f59e0b` | CPCB Moderate (101–200), sensitive group thresholds |
| **Poor (Warning Orange)** | `#f97316` | CPCB Poor (201–300), outdoor activity restriction |
| **Very Poor (Crimson Red)**| `#ef4444` | CPCB Very Poor (301–400), N95 mask requirement |
| **Severe (Maroon / Burgundy)** | `#7f1d1d` | CPCB Severe (401–500+), acute hazard lockdown |
| **Inactive / Incomplete** | `#64748b` | Neutral slate for unrecorded sensor species |

*Accessibility Guarantee:* Color is never used as the sole indicator of hazard; every numerical metric is accompanied by text labels, units, and clear category badges.

---

## 3. Typographic Hierarchy

1. **Editorial & Atmospheric Titles**: Heavy, bold sans-serif with tight letter-spacing (`font-black tracking-tight`).
2. **Scientific Telemetry & Values**: Clean numerals with clear units (`text-5xl sm:text-6xl font-black` + `font-light text-cyan-400`).
3. **Observation Metadata & Formulations**: Monospaced small labels (`font-mono text-[10px] sm:text-[11px]`).
4. **Actionable Health Instructions**: Highly legible prose with high-contrast text (`text-slate-200 text-xs sm:text-sm leading-relaxed`).

---

## 4. Layout Architecture & Container Guidelines

### Anti-Patterns Eliminated
* ❌ Repeated rectangular SaaS cards with thick static borders.
* ❌ Generic floating card grids with unequal heights and redundant padding.
* ❌ Arbitrary decorative gradients with no scientific meaning.

### Design Principles Adopted
* ✅ **Transparent Atmospheric Overlays**: Background blur (`backdrop-blur-xl`) over deep cosmic gradients.
* ✅ **Thin Orbital Dividers**: `border border-cyan-500/20` and `border-slate-800/80`.
* ✅ **Circular & Radial Gauges**: SVG semi-circular arcs and radial indicators for moisture and AQI.
* ✅ **Spatial Telemetry Strips**: Horizontal telemetry nodes for rapid station switching without page reloads.
