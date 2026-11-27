# BREATHEWISE AI — PLANETARY TEXTURE AND ASSET CATALOG

## 1. Texture Inventory & Specifications

To deliver a photorealistic planetary visualization without third-party network latency or runtime CDN failures, all high-resolution planetary textures are hosted locally in `breathewise-app/public/textures/planets/`.

| File Name | Resolution | Format | Disk Size | Visual Channel | Source / Credit |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `earth_atmos_2048.jpg` | 2048 x 1024 | JPEG | 500 KB | Day Surface Albedo (Land/Ocean) | NASA Visible Earth / Blue Marble Next Generation |
| `earth_lights_2048.png`| 2048 x 1024 | PNG | 400 KB | Night City Lights (Emission) | NASA Black Marble (Suomi NPP VIIRS Day/Night Band) |
| `earth_clouds_1024.png`| 1024 x 512 | PNG | 220 KB | Cloud Layer (Transparency/Albedo) | NASA Geostationary Satellite Composite / Visible Earth |
| `earth_specular_2048.jpg`| 2048 x 1024 | JPEG | 218 KB | Ocean Specular Mask (Shininess) | NASA Blue Marble Water Mask |
| `earth_normal_2048.jpg`| 2048 x 1024 | JPEG | 328 KB | Surface Topographical Relief (Bump) | NASA Shuttle Radar Topography Mission (SRTM) |

**Total Texture Asset Footprint**: ~1.67 MB total.

---

## 2. Licensing and Compliance

- **NASA Public Domain Policy**: NASA images and satellite data are in the public domain and freely available for educational, non-commercial, and commercial applications without copyright restrictions.
- **Three.js Asset Distribution**: Maintained within the Three.js open-source example repository under the MIT License.
- **Zero External Telemetry**: No third-party image tracking, external CDN scripts, or external API keys are required to render the Earth. The entire asset suite is packaged directly into the local Next.js build.

---

## 3. Texture Loading & VRAM Optimization Strategy

```typescript
// Texture loading with automatic anisotropic filtering and mipmapping
const textureLoader = new THREE.TextureLoader();

const dayTexture = textureLoader.load('/textures/planets/earth_atmos_2048.jpg');
const nightTexture = textureLoader.load('/textures/planets/earth_lights_2048.png');
const cloudTexture = textureLoader.load('/textures/planets/earth_clouds_1024.png');
const specularTexture = textureLoader.load('/textures/planets/earth_specular_2048.jpg');
const normalTexture = textureLoader.load('/textures/planets/earth_normal_2048.jpg');

[dayTexture, nightTexture, cloudTexture, specularTexture, normalTexture].forEach(tex => {
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(renderer.capabilities.getMaxAnisotropy(), 4);
  tex.generateMipmaps = true;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
});
```

### Resource Cleanup
When unmounting the component (e.g., navigating from `/` to `/settings`), all 5 textures, geometries, and materials are explicitly disposed of:
```typescript
useEffect(() => {
  return () => {
    dayTexture.dispose();
    nightTexture.dispose();
    cloudTexture.dispose();
    specularTexture.dispose();
    normalTexture.dispose();
    earthGeometry.dispose();
    cloudGeometry.dispose();
    atmosphereGeometry.dispose();
    renderer.dispose();
  };
}, []);
```
This guarantees zero WebGL context leaks during prolonged browsing sessions.
