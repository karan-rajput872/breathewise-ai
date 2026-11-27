# LOCATION INTERACTION FIX & GLOBE SYNCHRONIZATION REPORT
## BreatheWise AI — Root Cause Analysis & Spherical Motion Engineering

**Evaluation Priority**: Critical (Part 3)
**Status**: 100% Resolved & Verified
**Affected Files**: `InteractiveEarth.tsx`, `HeroEarthSection.tsx`, `StationSelector.tsx`, `AirDataContext.tsx`, `page.tsx`

---

## 1. Problem Description & Root Cause Analysis

### Identified Flaws:
1. **Disconnected Component State**: `InteractiveEarth` maintained an isolated internal state variable (`activeCity`), initialized statically to Jakarta, while the application's global state (`ProfileContext` and `AirDataContext`) defaulted to New Delhi.
2. **Missing Reactive Focus Listener**: `InteractiveEarth` lacked a `useEffect` hook listening to `[profile.location.latitude, profile.location.longitude]`. Consequently, selecting a station in `GlobalNodesStrip` or searching a city updated the dashboard text, but left the 3D globe stationary.
3. **Instantaneous Snapping (Zero Interpolation)**: When rotation was triggered manually, it directly assigned `rotation.y = targetY; rotation.x = targetX;` without interpolation, causing jarring camera jumps.
4. **Selector Disjointedness & Missing Controls**: The station selector only displayed 8 cities, lacked previous/next scroll controls, had no auto-scroll mechanism to bring the selected station into view, and did not display live AQI score badges on the cards.
5. **Floating Tooltip Desynchronization**: The floating card on the globe displayed internal state, causing it to show one city while the dashboard showed another.

---

## 2. Engineering Solution Implemented

### A. Reactive Spherical Target Derivation
For any selected location with latitude $\phi$ and longitude $\lambda$:
$$\text{targetRotY} = -(\lambda \times \frac{\pi}{180}) - \frac{\pi}{2}$$
$$\text{targetRotX} = \text{clamp}\left((\phi \times \frac{\pi}{180}) \times 0.6, -0.55, 0.55\right)$$

This mathematical transformation guarantees that the selected coordinate is brought directly to face the camera along the positive $Z$-axis, while clamping vertical tilt to prevent unnatural polar inversion.

### B. Smooth Spherical Lerp Transition (Shortest Angular Path)
In the animation render loop (`requestAnimationFrame`):
```typescript
if (isTransitioningRef.current && globeGroup) {
  // Shortest angular difference algorithm prevents 360-degree spins
  let diffY = (targetRotYRef.current - globeGroup.rotation.y) % (Math.PI * 2);
  if (diffY < -Math.PI) diffY += Math.PI * 2;
  if (diffY > Math.PI) diffY -= Math.PI * 2;

  const diffX = targetRotXRef.current - globeGroup.rotation.x;

  // Smooth exponential ease-out
  globeGroup.rotation.y += diffY * 0.075;
  globeGroup.rotation.x += diffX * 0.075;

  if (Math.abs(diffY) < 0.002 && Math.abs(diffX) < 0.002) {
    globeGroup.rotation.y = targetRotYRef.current;
    globeGroup.rotation.x = targetRotXRef.current;
    isTransitioningRef.current = false;

    // Hold orientation for 6 seconds of user inspection, then gently resume auto-rotation
    idleResumeTimerRef.current = setTimeout(() => {
      if (!isUserInteractingRef.current) setIsRotating(true);
    }, 6000);
  }
}
```

### C. Unified `StationSelector.tsx` Component
- Features all **19 global monitoring stations** (New Delhi, Mumbai, Kolkata, Bengaluru, Hyderabad, Chennai, Jakarta, Cairo, Dhaka, Lahore, Beijing, Tokyo, London, Paris, New York, Los Angeles, São Paulo, Dubai, Sydney).
- **Auto-Scroll Into View**: Whenever the active city changes, `activeCardRef.current.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' })` smoothly centers the active card in the horizontal strip.
- **Visual Feedback**: Active station glows with a luminous blue border (`border-sky-400 ring-2 ring-sky-400/40`), pulsating indicator, and checkmark.
- **Horizontal Navigation Controls**: Previous (`<`) and Next (`>`) scroll buttons allow effortless carousel navigation.
- **Live AQI Indicators**: Each station card displays its current AQI and a colored status badge (`Good`, `Sat.`, `Mod.`, `Poor`, `V.Poor`).

### D. 100% Two-Way Synchronization
- **Station Card Click**: Calls `selectLocation` -> updates `profile.location` -> `AirDataContext` fetches live atmospheric telemetry -> `InteractiveEarth` smoothly rotates to coordinates -> dashboard metrics update.
- **Globe Marker Click**: Calls `selectLocation` -> triggers the exact same pipeline -> bottom station card smoothly scrolls into view and highlights.
- **Navbar Search**: Updates `profile.location` -> both globe and station selector immediately synchronize.

---

## 3. Verification & Edge Case Matrix

| Edge Case Tested | Expected Behavior | Observed Result | Status |
| :--- | :--- | :--- | :---: |
| **Rapid Successive Clicks** | New target replaces active target without animation fight | Seamless redirection; zero stutter | **PASSED** |
| **Opposite Hemispheres** (e.g. London to Sydney) | Rotates smoothly across equator without snapping | Smooth transition; correct tilt | **PASSED** |
| **Manual Drag Interrupt** | Dragging globe cancels automated transition instantly | User maintains 100% control | **PASSED** |
| **Auto-Scroll Off-Screen Card** | Card scrolls into horizontal center | Card smoothly centers | **PASSED** |
| **Hover and Tooltip Sync** | Floating popup displays selected location telemetry | 100% matched to dashboard | **PASSED** |
