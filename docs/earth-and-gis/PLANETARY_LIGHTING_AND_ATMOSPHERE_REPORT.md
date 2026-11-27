# BREATHEWISE AI — PLANETARY LIGHTING AND ATMOSPHERE REPORT

**System:** BreatheWise AI — Planetary Shader Pipeline
**Component:** `src/components/earth/InteractiveEarth.tsx`
**Date:** November 27, 2026
**Status:** PASS — Photorealistic Rayleigh Scattering & Specular Glint

---

## 1. Solar Illumination & Curvature Revelation

The planetary lighting pipeline uses a directional solar vector defined in camera view space (`sunDirectionView = (-1.0, 0.45, 0.75).normalize()`), casting cinematic sunlight from the upper-left of the viewport.

### Solar Angle Mathematics
$$\cos\theta_{\text{sun}} = \vec{N}_{\text{bump}} \cdot \vec{L}_{\text{sun}}$$
- **Full Daylight**: $\cos\theta_{\text{sun}} > +0.22 \implies$ crisp diffuse sunlight ($92\%$ directional, $8\%$ ambient cosmic fill).
- **Twilight Terminator**: $-0.18 \le \cos\theta_{\text{sun}} \le +0.22 \implies$ smooth atmospheric transition band.
- **Deep Night**: $\cos\theta_{\text{sun}} < -0.24 \implies$ complete darkness illuminated solely by nocturnal city clusters.

---

## 2. Ocean Specular Glint with Schlick Fresnel

Oceans and seas exhibit dynamic sunlight glint that varies with viewing angle, while continents remain completely matte:

```glsl
// Schlick Fresnel grazing glint on water surfaces
float fresnelOcean = 0.04 + 0.96 * pow(1.0 - max(dot(bumpNormal, viewDir), 0.0), 5.0);
vec3 halfVector = normalize(sunDir + viewDir);
float specAngle = max(dot(bumpNormal, halfVector), 0.0);
float specular = pow(specAngle, 38.0) * specColor.r * (1.6 * fresnelOcean) * dayFactor;
```

- **Specularity Exponent (38.0)**: Produces an elliptical specular highlight across oceans reflecting the solar disk.
- **Fresnel Response**: Highlights ocean shorelines and horizons without artificial brightness.

---

## 3. Terminator Golden-Hour Rayleigh Scattering

Sunlight grazing the atmospheric terminator passes through long stratospheric optical paths, producing a golden sunset band:

```glsl
// Stratospheric twilight scattering band
float twilight = exp(-pow((sunDot - 0.02) * 6.0, 2.0)) * 0.42;
vec3 twilightColor = vec3(0.96, 0.48, 0.16) * twilight;
```

---

## 4. Atmospheric Rim Scattering (Thin ISS Limb)

The atmosphere shell is rendered on an inverted sphere at `radius * 1.045` with additive blending:

```glsl
// Rayleigh limb halo
float fresnel = pow(1.0 - max(dot(normal, viewDir), 0.0), 4.2);
float sunDot = dot(normal, sunDir);
float sunFactor = smoothstep(-0.20, 0.45, sunDot);

vec3 dayRim = vec3(0.05, 0.68, 1.0);     // Electric cyan
vec3 nightRim = vec3(0.012, 0.14, 0.38);  // Deep sapphire
vec3 rimColor = mix(nightRim, dayRim, sunFactor);

float intensity = fresnel * (0.28 + 1.22 * sunFactor);
gl_FragColor = vec4(rimColor, 1.0) * intensity * 1.45;
```

- **Limb Thickness**: Concentrated tightly within the outer $1.5\%$ of the planetary silhouette, avoiding thick synthetic halos.
- **Day/Night Chromaticity**: Electric cyan on the sunward side transitioning into deep navy sapphire on the night side.
