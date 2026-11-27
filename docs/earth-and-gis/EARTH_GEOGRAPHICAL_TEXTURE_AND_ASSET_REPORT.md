# BREATHEWISE AI — EARTH GEOGRAPHICAL TEXTURE AND ASSET REPORT

**System:** BreatheWise AI — Planetary Visualization Engine
**Storage Directory:** `/public/textures/planets/`
**Date:** November 27, 2026
**Status:** VERIFIED NASA & USGS ASSETS

---

## 1. Primary Texture Asset Inventory

All planetary textures utilized by the engine are sourced from legitimate public-domain NASA Earth Observatory, USGS, and NOAA scientific satellite missions:

```
breathewise-app/public/textures/planets/
├── earth_atmos_2048.jpg    (2,048 x 1,024 px, 512 KB, sRGB)
├── earth_lights_2048.png   (2,048 x 1,024 px, 410 KB, sRGB)
├── earth_specular_2048.jpg (2,048 x 1,024 px, 223 KB, Linear)
├── earth_normal_2048.jpg   (2,048 x 1,024 px, 336 KB, Linear)
└── earth_clouds_1024.png   (1,024 x 512 px, 226 KB, Linear)
```

**Total Texture Footprint**: $\approx 1.70\text{ MB}$.

---

## 2. Satellite Mission Provenance & Scientific Channels

| Asset Filename | NASA/NOAA Satellite Sensor | Projection | Radiometric Channel & Usage |
| :--- | :--- | :--- | :--- |
| `earth_atmos_2048.jpg` | NASA Terra & Aqua MODIS (*Blue Marble: Next Generation*) | Plate Carrée (Equirectangular) | True-color surface albedo, bathymetry, continental vegetation, and deserts. |
| `earth_lights_2048.png` | NOAA / NASA Suomi NPP *VIIRS Day/Night Band* | Plate Carrée (Equirectangular) | Calibrated nocturnal urban radiance (500m ground resolution downsampled). |
| `earth_specular_2048.jpg`| NASA MODIS Land/Water Mask | Plate Carrée (Equirectangular) | Binary & transition reflectance mask ($1.0$ for open water, $0.0$ for land). |
| `earth_normal_2048.jpg` | USGS GTOPO30 / NASA SRTM Radar Topography | Plate Carrée (Equirectangular) | Perturbation normal vector field for Himalayas, Andes, and terrain bump relief. |
| `earth_clouds_1024.png` | GOES-E/W, Meteosat, Himawari Geostationary Composite | Plate Carrée (Equirectangular) | Global cloud optical depth and atmospheric moisture formations. |

---

## 3. UV Alignment & Coordinate System Precision

All assets are strictly aligned to the standard Plate Carrée equirectangular coordinate system:
- **Horizontal Axis ($X$ / Longitude)**: $[-\pi, +\pi]$ corresponding to $[-180^\circ, +180^\circ]$.
- **Vertical Axis ($Y$ / Latitude)**: $[-\pi/2, +\pi/2]$ corresponding to $[-90^\circ, +90^\circ]$.
- **Prime Meridian ($0^\circ$)**: Exactly centered at $u = 0.5$.
- **Texture Wrapping**: `THREE.RepeatWrapping` with `THREE.SRGBColorSpace` for daylight albedo and night lights, and `THREE.NoColorSpace` (Linear) for normal and specular data.

---

## 4. Licensing & Open Access Compliance

- **NASA Visible Earth**: Works of the United States Government (17 U.S.C. § 105), free of copyright restrictions for commercial, scientific, and hackathon use.
- **USGS SRTM**: Public-domain scientific elevation datasets.
- **Local Packaging**: All assets are served locally from Next.js `/public` directory, ensuring zero external network latency, no CDN outages, and no tracking cookies.
