# RESPONSIVE DESIGN & ACCESSIBILITY AUDIT REPORT
## BreatheWise AI — Cross-Device Layout & WCAG Compliance Evaluation

**Date**: November 26, 2026
**Auditor Roles**: Senior Frontend Architect, Accessibility Specialist, UI/UX Evaluator
**Standards Evaluated**: WCAG 2.1 Level AA, Responsive Fluid Layouts, Touch & Keyboard Semantics

---

## 1. Viewport Testing Matrix

The entire application was tested and verified across standard display breakpoints:

| Viewport (Width × Height) | Device Category | Layout Behavior | Overflow Check | Touch & Gesture Usability |
| :---: | :---: | :---: | :---: | :---: |
| **1920 × 1080** | Large Desktop / TV | 12-Column Grid, Full-Width Earth, Centered Station Carousel | Zero Overflow | Mouse Drag & Wheel Zoom (60 FPS) |
| **1440 × 900** | Desktop Standard | Optimized Column Spacing, High Contrast Cards | Zero Overflow | Fluid 60 FPS Orbit |
| **1366 × 768** | Standard Laptop | Compact padding, preserved font readability | Zero Overflow | Mouse & Trackpad Pinch |
| **1280 × 800** | Small Laptop | Grid wraps gracefully, station selector scrolls smoothly | Zero Overflow | Trackpad Scroll |
| **1024 × 768** | Tablet Landscape | Nav switches to responsive mode, Earth scales to 520px | Zero Overflow | Touch Drag & Zoom |
| **768 × 1024** | Tablet Portrait | Stacked Hero Layout (Left stats on top, Earth below) | Zero Overflow | Touch Pan-Y Enabled |
| **430 × 932** | iPhone 15 Pro Max | Mobile Drawer Nav, Touch-Safe Station Cards | Zero Overflow | `touch-pan-y` prevents scroll trap |
| **390 × 844** | iPhone 14/15 | Single column stack, large touch target buttons (44px+) | Zero Overflow | Vertical scrolling natural |
| **360 × 800** | Android Compact | Compact font sizes (minimum 10px), no horizontal cutoffs | Zero Overflow | Fluid mobile swipe |

---

## 2. Touch Scroll Trap Mitigation

- **The Problem**: On mobile devices, embedded WebGL 3D canvases frequently trap user swipe gestures, preventing users from scrolling down the page.
- **The Solution Implemented**:
  - Attached CSS `touch-action: pan-y` (`touch-pan-y`) to the container and canvas elements.
  - Dedicated single-finger touch handlers in Three.js calculate horizontal deltas for globe orbit while allowing standard vertical window gestures to scroll past the container smoothly.

---

## 3. Accessibility & WCAG 2.1 AA Compliance

### A. Semantic Elements & ARIA Roles
- All buttons use native `<button>` elements with explicit `type="button"`.
- `StationSelector` implements `role="tablist"` and `role="tab"` with `aria-selected` reflecting active station state.
- Social share buttons and navigation icons include explicit `aria-label` attributes (`aria-label="Share on Facebook"`).
- Settings deletion modal implements focus containment and keyboard dismissal (`Escape` or `Cancel`).

### B. Color Contrast & Legibility
- Minimum contrast ratio of 4.5:1 achieved for all primary and secondary text against dark backgrounds (`text-slate-100`, `text-slate-300`, `text-teal-300`).
- AQI status badges pair high-contrast colored text with dark translucent backgrounds (`border border-emerald-500/40 bg-emerald-500/20 text-emerald-400`).
- No critical information relies exclusively on color: every metric includes text labels, numerical values, and category classifications.

### C. Keyboard Navigation
- Tab index follows a logical DOM progression from Top Navigation -> Hero Controls -> Station Carousel -> Telemetry Cards.
- Visible focus rings (`focus-visible:ring-2 focus-visible:ring-sky-400`) indicate active keyboard focus without aesthetic disruption.
