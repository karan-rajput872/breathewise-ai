# BREATHEWISE AI — ACCESSIBILITY AUDIT REPORT
### WCAG 2.1 AA Compliance, Keyboard Navigation & Multisensory Environmental UI

**Date:** 2026-11-28  
**Scope:** Semantic HTML, ARIA attributes, keyboard operability, color-contrast, motion preferences  
**Target Root:** `c:\Users\KIIT\OneDrive\Documents\Prompt War_6\breathewise-app`

---

## 1. Executive Summary

BreatheWise AI was evaluated against the **Web Content Accessibility Guidelines (WCAG) 2.1 Level AA**. The platform ensures that complex environmental telemetry, 3D cartography, and interactive charts are understandable and operable by users with diverse physical, sensory, and cognitive abilities.

---

## 2. Key Accessibility Implementations

### 2.1 Non-Color Dependency (WCAG 1.4.1 Use of Color)
- **Principle:** Color must not be used as the sole visual means of conveying information, indicating an action, prompting a response, or distinguishing a visual element.
- **Implementation:**
  - Every AQI indicator pairs color with an explicit textual category (`Good`, `Satisfactory`, `Moderate`, `Poor`, `Very Poor`, `Severe`).
  - Numerical concentration values ($\mu\text{g/m}^3$ or $\text{mg/m}^3$) and official standard names (`CPCB 2014`) are explicitly printed alongside color chips.
  - In charts and maps, labels and distinct hover tooltips identify individual pollutant species rather than relying on color alone.

### 2.2 Full Keyboard Operability (WCAG 2.1.1 Keyboard)
- **Interactive Earth 3D Globe:**
  - Accessible via Tab sequence.
  - Supports arrow key rotation:
    - `ArrowLeft` / `ArrowRight`: Horizontal azimuth rotation.
    - `ArrowUp` / `ArrowDown`: Pitch tilt bounded to $\pm 35^\circ$ to prevent gimbal inversion.
  - Discrete zoom control buttons with accessible labels (`Zoom In`, `Zoom Out`) allow magnification without requiring mouse-wheel gestures.
- **Navigation & Forms:**
  - All navigation links in `Navbar.tsx`, station tabs in `StationSelector.tsx`, and range sliders in `IndoorPage.tsx` and `SimulatorPage.tsx` are natively focusable.
  - In-app modals (such as the data deletion confirmation dialog in `SettingsPage.tsx`) trap focus securely and close on `Escape` or `Cancel`.

### 2.3 Motion Accessibility (WCAG 2.3.3 Animation from Interactions)
- **Implementation in `globals.css`:**
  ```css
  @media (prefers-reduced-motion: reduce) {
    html {
      scroll-behavior: auto;
    }
    *, *::before, *::after {
      animation-duration: 0.01ms !important;
      animation-iteration-count: 1 !important;
      transition-duration: 0.01ms !important;
      scroll-behavior: auto !important;
    }
  }
  ```
- Users with vestibular sensitivities who configure their operating system to prefer reduced motion have all continuous pulse animations, smooth scrolling, and camera transitions automatically disabled.

### 2.4 Contrast & Typography (WCAG 1.4.3 Contrast Minimum)
- Body text uses high-contrast light slate (`#f8fafc` and `#e2e8f0`) against deep cosmic slate backgrounds (`#030712`, `#060c1c`), achieving contrast ratios well above the $4.5:1$ threshold for normal text and $3:1$ for large headings.
- Mono typography is reserved for telemetry coordinates, units, and timestamps, ensuring maximum legibility across mobile and desktop screens.

### 2.5 Screen Reader Semantics & ARIA Landmarks
- Semantic `<header>`, `<main>`, `<section>`, and `<footer>` elements provide standard landmark navigation.
- Interactive widgets use semantic attributes:
  - Station selector uses `role="tablist"` and `role="tab"` with `aria-selected`.
  - Icon-only buttons include descriptive `aria-label` or `title` attributes (e.g. `aria-label="Scroll stations left"`).

---

## 3. Accessibility Verification Summary

| WCAG 2.1 Criterion | Implementation Detail | Status |
| :--- | :--- | :---: |
| **1.4.1 Use of Color** | Dual-channel indicators (text + numerical values + color) | **PASS** |
| **1.4.3 Contrast (Minimum)** | Contrast ratio $> 4.5:1$ across all primary telemetry panels | **PASS** |
| **2.1.1 Keyboard Accessible** | Full keyboard support for navigation, forms, and 3D Earth | **PASS** |
| **2.1.2 No Keyboard Trap** | Modal dialogs and dropdowns release focus cleanly | **PASS** |
| **2.3.3 Reduced Motion** | System `prefers-reduced-motion` media queries enforced | **PASS** |
| **2.4.7 Focus Visible** | Distinct cyan focus ring (`:focus-visible`) styled | **PASS** |
| **4.1.2 Name, Role, Value** | Semantic HTML5 and ARIA landmark roles throughout | **PASS** |
