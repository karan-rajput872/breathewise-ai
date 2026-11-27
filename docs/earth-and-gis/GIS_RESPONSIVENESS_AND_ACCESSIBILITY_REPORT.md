# BREATHEWISE AI — GIS RESPONSIVENESS AND ACCESSIBILITY REPORT

## 1. Responsive Viewport Auditing

The GIS Explorer was audited across standard industry screen viewports:

| Breakpoint | Dimensions | Layout Adjustments | Status |
| :--- | :--- | :--- | :--- |
| **Desktop Ultra** | $1440\text{px} \times 900\text{px}+$ | Full 12-column grid: 8-col map frame + 4-col station directory and scientific protocols. | **Pass** |
| **Laptop Standard**| $1280\text{px} \times 800\text{px}$ | Balanced spacing, full toolbar with 7 layer buttons, visible dynamic legend. | **Pass** |
| **Tablet Landscape**| $1024\text{px} \times 768\text{px}$ | Responsive wrap for layer pills; 580px map height preserved; scrollable station list. | **Pass** |
| **Tablet Portrait** | $768\text{px} \times 1024\text{px}$ | Stacked layout: map appears top, station directory below; touch pan enabled. | **Pass** |
| **Mobile Large** | $390\text{px} \times 844\text{px}$ | Compact horizontal scroll for layer pills; touch-friendly popup padding; zero CLS. | **Pass** |
| **Mobile Small** | $360\text{px} \times 740\text{px}$ | Clean vertical flow, no horizontal overflow (`overflow-x: hidden`), accessible touch targets. | **Pass** |

---

## 2. Fullscreen & Canvas Recalculation

- Implemented in-app Fullscreen Toggle (`Maximize2` / `Minimize2`).
- Seamlessly expands the map container across the entire viewport.
- Correctly dispatches Leaflet `map.invalidateSize()` to prevent tile clipping or rendering artifacts during window resizing.

---

## 3. Usability and Accessibility (WCAG 2.1 AA)

- **Contrast Ratios**: Dark popups use `#f8fafc` text over `#0f172a` background with `#334155` borders (contrast ratio $> 12:1$).
- **Colorblind-Safe Design**: Environmental categories use both distinct color codes (green, light green, amber, orange, red, maroon) AND explicit text labels (`Good`, `Satisfactory`, `Moderate`, `Poor`, `Very Poor`, `Severe`).
- **Focus Rings**: Accessible `:focus-visible` outline for keyboard navigation across all layer pills and station buttons.
- **Reduced Motion**: Respects `@media (prefers-reduced-motion: reduce)` by bypassing animated camera pans.
