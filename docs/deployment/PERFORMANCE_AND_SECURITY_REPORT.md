# BREATHEWISE AI — PERFORMANCE AND SECURITY REPORT
## Resource Optimization, WebGL Lifecycle, Memory & Cryptographic Security

**Platform**: Next.js 16.4.6 / Turbopack / Vercel Edge Runtime
**Status**: Production Verified

---

### 1. Performance & Resource Engineering

1. **WebGL Lifecycle & Three.js Memory Management**:
   - The Three.js canvas dynamically initializes on mount and binds a single continuous `requestAnimationFrame` loop.
   - Upon unmounting, the component disposes geometries (`SphereGeometry.dispose()`), materials (`ShaderMaterial.dispose()`), textures (`Texture.dispose()`), and calls `renderer.dispose()`.
   - Prevents WebGL context leaks during client-side route navigation.

2. **Bundle Optimization & Dynamic Imports**:
   - `InteractiveEarth` is loaded via Next.js dynamic client import with SSR disabled (`next/dynamic(..., { ssr: false })`), ensuring that Three.js and shader programs do not inflate server-side initial HTML payloads.
   - `LeafletAirMap` is dynamically imported on `/explorer`, avoiding premature Leaflet DOM bindings during server render.

3. **Production Build Metrics**:
   - **Compilation Engine**: Turbopack
   - **Build Duration**: **10.0 seconds**
   - **Static Prerendering**: 9 routes prerendered as static HTML/JSON with client hydration.
   - **Dynamic Server Route**: 1 route (`/api/advisor`) configured for on-demand server execution.

---

### 2. Application Security & Privacy Architecture

1. **API Key Isolation (Server-Side Boundary)**:
   - `GEMINI_API_KEY` is referenced exclusively inside `src/app/api/advisor/route.ts` via `process.env.GEMINI_API_KEY`.
   - No public environment variable prefix (`NEXT_PUBLIC_`) is applied to Gemini credentials.
   - Search of the client-side JavaScript bundles reveals zero embedded private API keys.

2. **Repository Protection & .gitignore Enforcement**:
   - `.gitignore` strictly excludes `.env`, `.env.local`, `.env*.local`, `.env.development.local`, and `.env.production.local`.
   - The sanitized template `.env.example` is explicitly tracked with placeholder tokens (`your_gemini_api_key_here`), preventing accidental developer leakage.

3. **Zero-Server Health Logging**:
   - Household profile details (family size, vulnerability indicators, commute mode) are stored locally in the user's browser `localStorage`.
   - AI conversation history resides in `sessionStorage` and is never sent to third-party tracking or advertising endpoints.

4. **Clinical Boundary Enforcement**:
   - The AI Advisor pipeline includes hardcoded deterministic safety filters that detect severe medical symptoms (wheezing, acute chest pain, cyanosis) and immediately redirect the user to emergency healthcare (112 / 108).
