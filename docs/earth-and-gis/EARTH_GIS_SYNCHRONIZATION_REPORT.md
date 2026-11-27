# BREATHEWISE AI — EARTH AND GIS SYNCHRONIZATION REPORT

**System:** BreatheWise AI — Unified Environmental Telemetry State
**Context Providers:** `src/lib/context/AirDataContext.tsx`, `src/lib/context/ProfileContext.tsx`
**Date:** November 27, 2026
**Status:** PASS — Bidirectional Synchronization Verified

---

## 1. Architectural Model

The 3D Planetary Earth (`InteractiveEarth.tsx`) and the GIS Explorer (`LeafletAirMap.tsx`) act as two coordinated viewports into a single synchronized environmental state:

```
                      ┌─────────────────────────────────────────┐
                      │          useAirData & useProfile        │
                      │  (Global Location, AQI, Weather, Focus) │
                      └────────────────────┬────────────────────┘
                                           │
                    ┌──────────────────────┴──────────────────────┐
                    ▼                                             ▼
       ┌─────────────────────────┐                   ┌─────────────────────────┐
       │   3D Interactive Earth  │                   │   Leaflet GIS Explorer  │
       │ (Spherical Coordinates) │                   │  (Planar Map Projection)│
       └────────────┬────────────┘                   └────────────┬────────────┘
                    │                                             │
                    │   User selects city marker on globe         │
                    ├────────────────────────────────────────────►│ Updates Map center & popup
                    │                                             │
                    │   User clicks "Select & Sync" in GIS popup   │
                    │◄────────────────────────────────────────────┤ Rotates Globe to coordinates
```

---

## 2. 19 Configured Monitoring Stations

Both viewports share the exact same 19 configured monitoring hubs across 14 countries:

1. **New Delhi, India** ($28.6139^\circ\text{N}, 77.2090^\circ\text{E}$)
2. **Mumbai, India** ($19.0760^\circ\text{N}, 72.8777^\circ\text{E}$)
3. **Bengaluru, India** ($12.9716^\circ\text{N}, 77.5946^\circ\text{E}$)
4. **Kolkata, India** ($22.5726^\circ\text{N}, 88.3639^\circ\text{E}$)
5. **Chennai, India** ($13.0827^\circ\text{N}, 80.2707^\circ\text{E}$)
6. **Hyderabad, India** ($17.3850^\circ\text{N}, 78.4867^\circ\text{E}$)
7. **London, United Kingdom** ($51.5074^\circ\text{N}, -0.1278^\circ\text{W}$)
8. **Paris, France** ($48.8566^\circ\text{N}, 2.3522^\circ\text{E}$)
9. **Berlin, Germany** ($52.5200^\circ\text{N}, 13.4050^\circ\text{E}$)
10. **New York, United States** ($40.7128^\circ\text{N}, -74.0060^\circ\text{W}$)
11. **San Francisco, United States** ($37.7749^\circ\text{N}, -122.4194^\circ\text{W}$)
12. **Tokyo, Japan** ($35.6762^\circ\text{N}, 139.6503^\circ\text{E}$)
13. **Beijing, China** ($39.9042^\circ\text{N}, 116.4074^\circ\text{E}$)
14. **Singapore** ($1.3521^\circ\text{N}, 103.8198^\circ\text{E}$)
15. **Dubai, UAE** ($25.2048^\circ\text{N}, 55.2708^\circ\text{E}$)
16. **Sydney, Australia** ($-33.8688^\circ\text{S}, 151.2093^\circ\text{E}$)
17. **São Paulo, Brazil** ($-23.5505^\circ\text{S}, -46.6333^\circ\text{W}$)
18. **Cairo, Egypt** ($30.0444^\circ\text{N}, 31.2357^\circ\text{E}$)
19. **Johannesburg, South Africa** ($-26.2041^\circ\text{S}, 28.0473^\circ\text{E}$)

---

## 3. Bidirectional Synchronization Behavior

1. **Earth $\to$ GIS**:
   - Clicking any projected city badge on the 3D Earth triggers `selectLocation(city)`.
   - Navigating to `/explorer` immediately centers the Leaflet map on that station's exact latitude and longitude with its dispersion plume active.
2. **GIS $\to$ Earth**:
   - Clicking "Select & Sync with 3D Earth" inside any GIS station popup updates `profile.location`.
   - Returning to the homepage `/` automatically initiates a smooth camera transition lerp (`diffY * 0.048, diffX * 0.048`) rotating the Earth directly to that geographic coordinate.
3. **No Circular State Feedback**:
   - Transitions use coordinate proximity thresholds ($\Delta < 0.05^\circ$) to prevent duplicate re-renders and circular event loops.
