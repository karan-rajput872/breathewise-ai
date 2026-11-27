# GLOBE INTERACTION REPAIR & THREE.JS ARCHITECTURE
## Elimination of Scene Flickering, Canvas Destruction, and Rendering Thrashing

**Module:** `src/components/earth/InteractiveEarth.tsx`  
**Engineer:** Three.js Graphics & WebGL Performance Specialist  
**Status:** Repaired & Verified  

---

## 1. Issue Diagnosis & Root Cause

### Reported Symptom
Clicking on the 3D globe or selecting a city caused visual stuttering, black frame flashing, globe disappearance, and momentary texture reloads.

### Technical Root Cause
The root cause was located in `InteractiveEarth.tsx` line 708:
```typescript
// DEFECTIVE IMPLEMENTATION:
useEffect(() => {
  // ... Massive Three.js setup, scene creation, texture loading ...
  return () => {
    // ... Disposal of textures, shaders, WebGLRenderer, innerHTML wipe ...
  };
}, [isRotating, sunDirectionView]); // <-- isRotating was in dependency array!
```
Whenever a user clicked a pin or touched the globe, `setIsRotating(false)` was triggered. Because `isRotating` was a reactive React state variable in the `useEffect` dependencies, React immediately executed the cleanup function:
1. `cancelAnimationFrame(animId)`
2. `dayMap.dispose()`, `nightMap.dispose()`, `specularMap.dispose()`, etc.
3. `renderer.dispose()`
4. `container.innerHTML = ''` (the canvas was physically removed from the DOM!)
5. The effect ran again, re-creating the WebGL context and asynchronously re-fetching all 5 planetary textures. This produced the flashing, disappearing globe, and jerky interaction.

### Secondary Issue: 60 FPS React Reconciliation Thrashing
Inside the `requestAnimationFrame(animate)` loop, `setProjectedBadges(newBadges)` was being called on **every frame** (60–120 times/sec). This forced React to execute reconciliation and DOM diffing constantly, introducing high CPU spikes and interfering with smooth mouse drags.

---

## 2. Implemented Architecture & Solutions

### Solution 1: Decouple Animation Variables from React Lifecycle
* Replaced `isRotating` state with `isRotatingRef.current`.
* Bound the Three.js initialization effect strictly to mount `[]` (with memoized callbacks).
* The WebGL canvas is mounted once and remains mounted for the lifetime of the component session.

### Solution 2: Distinct Click vs. Drag Detection & Raycasting
* Added a pointer threshold tracker:
  - Records `dragStartPos = { x, y }` and `dragStartTime = performance.now()` on pointer down.
  - On pointer up: if $\Delta \text{distance} < 7\text{px}$ and $\Delta \text{duration} < 350\text{ms}$, it is classified as a **Click**.
  - On Click: Raycaster projects from camera NDC into the Earth mesh geometry, computing the exact intersection point $(x, y, z)$.
  - Converts $(x, y, z)$ to $(\text{lat}, \text{lon})$, finds the closest monitored node, and triggers smooth camera lerp.

### Solution 3: Smooth Camera & Angular Lerp
* Camera transitions smoothly via angular shortest-path lerp:
  ```typescript
  let diffY = (targetRotYRef.current - globeGroup.rotation.y) % (Math.PI * 2);
  if (diffY < -Math.PI) diffY += Math.PI * 2;
  if (diffY > Math.PI) diffY -= Math.PI * 2;
  globeGroup.rotation.y += diffY * 0.048;
  globeGroup.rotation.x += (targetRotXRef.current - globeGroup.rotation.x) * 0.048;
  ```
* Camera Z distance interpolates smoothly towards the target level without snapping.

### Solution 4: Throttled Badge Projections
* Projected 2D screen badges are calculated and updated at most once every **120ms** (or on significant camera movement), reducing React state updates from 60/sec to ~8/sec when idle.

### Solution 5: WebGL Feature Detection Fallback
* Added hardware capability check (`canvas.getContext('webgl')`). If WebGL is disabled or unsupported, a graceful 2D planetary telemetry HUD is displayed instead of throwing uncaught runtime errors.
