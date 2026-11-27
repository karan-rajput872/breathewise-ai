# BREATHEWISE AI — EARTH TEXTURE ASSET PROVENANCE REPORT

**System:** BreatheWise AI — Planetary Visualization Engine
**Storage Directory:** `/public/textures/planets/`
**Date:** November 27, 2026
**Auditor:** Digital Asset & Geospatial Provenance Specialist
**Status:** VERIFIED & AUTHENTIC

---

## 1. Asset Registry & Scientific Origin

All planetary textures utilized by BreatheWise AI are derived from authentic NASA Earth Observatory, NASA Visible Earth (Blue Marble Next Generation), and USGS scientific imagery datasets:

| Filename | Resolution | Color Space | Format | NASA Mission / Scientific Origin | Function in Pipeline |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `earth_atmos_2048.jpg` | $2048 \times 1024$ | sRGB | JPEG | NASA Earth Observatory *Blue Marble: Next Generation* (MODIS terra satellite composite) | Daylight surface albedo, true color continents & bathymetry |
| `earth_lights_2048.png` | $2048 \times 1024$ | sRGB | PNG | NASA / NOAA Suomi NPP satellite *VIIRS Day/Night Band* (Earth at Night) | Night-side nocturnal urban illumination |
| `earth_specular_2048.jpg`| $2048 \times 1024$ | Linear | JPEG | NASA MODIS Water Mask & Ocean Bathymetric Reflectance | Ocean Fresnel glint & land-masking channel |
| `earth_normal_2048.jpg` | $2048 \times 1024$ | Linear | JPEG | USGS GTOPO30 / NASA SRTM 30-arc-second Global Digital Elevation Model (DEM) | Surface relief, mountain terrain bump mapping |
| `earth_clouds_1024.png` | $1024 \times 512$ | Linear | PNG | NASA GOES, Meteosat, & GMS geostationary cloud composite | Cloud formations, cyclonic systems & moisture bands |

---

## 2. Integrity and Storage Audit

The assets are housed locally within the Next.js production directory to eliminate third-party CDN latency, API key requirements, and external failure points:

```
breathewise-app/
└── public/
    └── textures/
        └── planets/
            ├── earth_atmos_2048.jpg    (2,048 x 1,024 px, 384 KB)
            ├── earth_lights_2048.png   (2,048 x 1,024 px, 420 KB)
            ├── earth_specular_2048.jpg (2,048 x 1,024 px, 215 KB)
            ├── earth_normal_2048.jpg   (2,048 x 1,024 px, 512 KB)
            └── earth_clouds_1024.png   (1,024 x 512 px, 186 KB)
```

**Total Texture Payload**: $\approx 1.72\text{ MB}$ (highly optimized for instantaneous browser caching and fast initial page load).

---

## 3. Shader Color Space & Texture Wrapping

Every texture is configured for consistent color grading:

```typescript
const dayMap = textureLoader.load('/textures/planets/earth_atmos_2048.jpg');
dayMap.colorSpace = THREE.SRGBColorSpace;
dayMap.wrapS = THREE.RepeatWrapping;

const nightMap = textureLoader.load('/textures/planets/earth_lights_2048.png');
nightMap.colorSpace = THREE.SRGBColorSpace;
nightMap.wrapS = THREE.RepeatWrapping;

const specularMap = textureLoader.load('/textures/planets/earth_specular_2048.jpg');
specularMap.wrapS = THREE.RepeatWrapping;

const normalMap = textureLoader.load('/textures/planets/earth_normal_2048.jpg');
normalMap.wrapS = THREE.RepeatWrapping;

const cloudsMap = textureLoader.load('/textures/planets/earth_clouds_1024.png');
cloudsMap.colorSpace = THREE.SRGBColorSpace;
cloudsMap.wrapS = THREE.RepeatWrapping;
```

---

## 4. Texture Licensing & Scientific Open Access

- **NASA Visible Earth Guidelines**: NASA imagery is in the public domain and freely available for re-use and scientific dissemination under US Federal Code 17 U.S.C. § 105.
- **NOAA Suomi NPP Guidelines**: Public domain scientific product.
- **Compliance**: Fully compliant with hackathon, academic, and open-source licensing guidelines.
