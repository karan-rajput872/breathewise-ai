# BREATHEWISE AI — WEBSITE MOTION AND SMOOTHNESS REPORT
## Motion Tokens, Smooth Scroll Architecture & Micro-Interactions

**Standard**: "Slower Visual Motion, Fast User Response"
**Style System**: Tailwind CSS v4 + Global CSS Motion Tokens
**Status**: Production Validated

---

### 1. Motion Design Philosophy

The BreatheWise AI interface adheres to the core principle: **Slower Visual Motion, Fast User Response**.
- **User input is never delayed**: Buttons, tabs, and form controls acknowledge clicks and taps instantaneously ($\le 16\text{ms}$).
- **Visual transitions are majestic and cinematic**: Cards, modals, globe focus shifts, and scroll reveals glide smoothly without abrupt snapping or nervous micro-animations.

---

### 2. Standardized Motion Tokens (`globals.css`)

```css
:root {
  /* Micro-interactions: hover highlights, tag toggles, icon clicks */
  --motion-micro: 180ms cubic-bezier(0.16, 1, 0.3, 1);

  /* Card elevation, dropdown expansions, metric popups */
  --motion-card: 260ms cubic-bezier(0.16, 1, 0.3, 1);

  /* Page entry, section reveals, tab switching */
  --motion-page: 360ms cubic-bezier(0.16, 1, 0.3, 1);

  /* Cinematic Earth camera transitions and orbital drift */
  --motion-cinematic: 950ms cubic-bezier(0.16, 1, 0.3, 1);
}
```

The cubic-bezier curve `cubic-bezier(0.16, 1, 0.3, 1)` provides natural organic easing (rapid departure followed by a long, gentle deceleration tail).

---

### 3. Scroll Dynamics & Performance Safeguards

1. **Native Smooth Scrolling with Momentum Interpolation**:
   - `html { scroll-behavior: smooth; }` enables browser-level accelerated scrolling without the overhead of heavy third-party JavaScript scroll hijacks.
   - Preserves normal keyboard navigation (Page Up/Down, Space, Arrow keys) and native mobile touch inertia.

2. **Scrollbar Design**:
   - Obsidian track `#060b18` with subtle slate `#1e293b` thumb and sky-blue hover transition `#38bdf8`.

3. **Accessibility & Reduced Motion**:
   - Strictly respects the `prefers-reduced-motion: reduce` media query:
     ```css
     @media (prefers-reduced-motion: reduce) {
       html { scroll-behavior: auto; }
       *, *::before, *::after {
         animation-duration: 0.01ms !important;
         animation-iteration-count: 1 !important;
         transition-duration: 0.01ms !important;
         scroll-behavior: auto !important;
       }
     }
     ```
   - For users with vestibular motion sensitivity, 3D Earth auto-rotation is disabled and transitions occur instantaneously.
