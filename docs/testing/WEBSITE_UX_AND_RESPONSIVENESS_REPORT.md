# BREATHEWISE AI — WEBSITE UX AND RESPONSIVENESS REPORT

## 1. Unified Design Language: "Midnight Scientific Intelligence"

The visual architecture creates a consistent, credible, and immersive atmosphere across all 8 routes:

- **Background Palette**: Deep obsidian (`#040714`), midnight blue (`#080E21`), slate surfaces (`#0F172A`).
- **Accent Tokens**: Cyan (`#06B6D4` / `#38BDF8`), emerald (`#10B981`), amber (`#F59E0B`), rose (`#EF4444`).
- **Card Surfaces**: Translucent dark glassmorphism (`backdrop-blur-xl`), fine borders (`border-slate-800`), controlled glow radii.
- **Typography Hierarchy**: Inter font with high contrast, legible metric readouts, and accessible font sizes.

---

## 2. Responsive Breakpoint Auditing

All routes were verified across standard viewport breakpoints:

| Breakpoint | Devices Tested | Layout Behavior | Status |
| :--- | :--- | :--- | :--- |
| **Desktop (1440px+)** | 27" 4K / QHD monitors | Full two-column hero, side-by-side telemetry & 3D Earth, 4-col action grids | **Perfect** |
| **Laptop (1280px)** | 13"-15" laptops | Balanced 12-column grid, responsive Recharts containers | **Perfect** |
| **Tablet Landscape (1024px)**| iPad Pro, Surface Pro | Collapsible navigation, fluid chart reflow, centered Earth canvas | **Perfect** |
| **Tablet Portrait (768px)** | iPad 10th Gen, Galaxy Tab | Single-column stack, touch gesture support, sticky headers | **Perfect** |
| **Mobile (390px / 360px)** | iPhone 15/14, Pixel 8, Galaxy S23 | Touch-pan-y page scrolling, horizontal station chip scroll, zero overflow | **Perfect** |

---

## 3. Motion & Micro-Interaction Engine

- **Scroll Smoothness**: Native CSS `scroll-behavior: smooth` with full `@media (prefers-reduced-motion: reduce)` accessibility override.
- **Touch-Action Preservation**: The 3D Earth canvas uses `touch-action: pan-y`, allowing users on mobile devices to scroll past the globe without touch hijacking.
- **Hover Micro-Interactions**: Hover tooltips on Earth city pins, card elevation transitions, button scale effects (`hover:scale-105`), and pulsing active station indicators.
- **Zero Layout Shifts**: Pre-allocated skeleton placeholders for async 3D canvas and dynamic data cards prevent Cumulative Layout Shift (CLS).
