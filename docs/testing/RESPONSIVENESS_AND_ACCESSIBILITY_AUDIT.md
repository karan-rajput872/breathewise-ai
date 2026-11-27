# BREATHEWISE AI — RESPONSIVENESS AND ACCESSIBILITY AUDIT
## Multi-Device Viewport Validation & Accessibility Compliance

**Target Viewports**: 360px, 390px, 430px, 768px, 1024px, 1280px, 1440px
**Compliance Standard**: WCAG 2.1 Level AA
**Status**: 100% Validated & Responsive

---

### 1. Viewport Adaptation Audit

| Screen Width | Target Device Category | Layout Behavior | Audit Result |
| :--- | :--- | :--- | :--- |
| **360px – 390px** | Compact Smartphones (iPhone SE, Galaxy S21) | Single-column stacking; 3D Earth height 440px with `touch-pan-y` to avoid scroll trapping; mobile drawer menu; font sizes scaled down for small viewports. | **PASS (Zero horizontal overflow)** |
| **430px** | Large Smartphones (iPhone 15 Pro Max) | Clean padding; cards take full width; SVG gauges centered; interactive station selector displays horizontally scrollable pills. | **PASS (Smooth touch interaction)** |
| **768px** | Tablets & Foldables (iPad Mini, Surface) | Two-column pollutant species grid; side-by-side weather metrics; GIS map height 520px; responsive table reflow. | **PASS (Fluid layout)** |
| **1024px – 1280px** | Laptops & Desktop Displays | 5:7 hero grid ratio; floating city telemetry card; full horizontal navbar; Recharts charts take optimal aspect ratio. | **PASS (Flawless)** |
| **1440px+** | Large Desktop & 4K Monitors | Max-width 7xl (1280px) centered container; map fullscreen toggle expands to full display for environmental command-center monitoring. | **PASS (Crisp & sharp)** |

---

### 2. Accessibility & Usability (WCAG 2.1 AA)

1. **Color Contrast & Luminosity**:
   - Primary foreground text is `#f8fafc` (Slate 50) and `#e2e8f0` (Slate 200) over `#080e21` background, delivering a contrast ratio exceeding **12:1** (far exceeding the 4.5:1 requirement).
   - Environmental category indicators pair color with numerical indices and bold textual labels (e.g., "Good", "Moderate", "Very Poor"), ensuring users with deuteranopia or protanopia are not reliant on color alone.

2. **Touch Targets & Interactive Ergonomics**:
   - All interactive buttons, tabs, and station badges maintain minimum touch targets of **44px $\times$ 44px**.
   - Touch drag on the 3D Earth uses `touch-pan-y` CSS property, preventing the globe from trapping vertical mobile page scroll.

3. **Keyboard Navigation & Focus Management**:
   - Focusable controls feature a visible, high-contrast cyan focus ring (`:focus-visible { outline: 2px solid #38bdf8; outline-offset: 2px; }`).
   - Modal dialogs (delete profile, location search) support Escape key dismissal and return focus cleanly upon closure.

4. **Vestibular Safety & Reduced Motion**:
   - The `@media (prefers-reduced-motion: reduce)` media query zeroes all CSS transition durations and halts 3D Three.js auto-rotation.
