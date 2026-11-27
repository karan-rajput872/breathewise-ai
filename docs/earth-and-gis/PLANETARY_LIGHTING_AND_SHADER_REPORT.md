# BREATHEWISE AI — PLANETARY LIGHTING AND SHADER ARCHITECTURE

## 1. Solar Illumination Geometry

The lighting architecture simulates realistic solar illumination of a spherical body in space.

- **Sun Vector**: `uSunDirection = normalize(vec3(4.5, 2.0, 3.5))`
  - Positions the primary sunlight source at an elevated diagonal angle relative to the camera, creating an artistic terminator line running across Europe, Africa, and Central Asia that mirrors the reference image.
- **Camera Position**: `camera.position = (0, 0.4, 5.8)`
  - Delivers a slight downward tilt onto the Northern Hemisphere with natural perspective projection ($42^\circ$ FOV).

---

## 2. GLSL Earth Surface Shader Pipeline

### Vertex Shader
```glsl
varying vec2 vUv;
varying vec3 vNormal;
varying vec3 vViewPosition;

void main() {
  vUv = uv;
  vNormal = normalize(normalMatrix * normal);
  vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
  vViewPosition = -mvPosition.xyz;
  gl_Position = projectionMatrix * mvPosition;
}
```

### Fragment Shader & Optical Blending
```glsl
uniform sampler2D uDayMap;
uniform sampler2D uNightMap;
uniform sampler2D uSpecularMap;
uniform sampler2D uNormalMap;
uniform vec3 uSunDirection;

varying vec2 vUv;
varying vec3 vNormal;
varying vec3 vViewPosition;

void main() {
  vec3 norm = normalize(vNormal);
  vec3 viewDir = normalize(vViewPosition);

  // 1. Calculate solar incidence
  float sunDot = dot(norm, uSunDirection);

  // 2. Smooth twilight terminator transition
  float dayFactor = smoothstep(-0.18, 0.22, sunDot);
  float nightFactor = 1.0 - smoothstep(-0.08, 0.30, sunDot);

  // 3. Sample textures
  vec3 dayColor = texture2D(uDayMap, vUv).rgb;
  vec3 nightColor = texture2D(uNightMap, vUv).rgb;
  vec3 specColor = texture2D(uSpecularMap, vUv).rgb;

  // 4. Boost night city light intensity in golden-amber spectrum
  vec3 litNight = nightColor * vec3(1.35, 1.15, 0.82) * nightFactor * 1.9;

  // 5. Specular ocean reflection (Blinn-Phong)
  vec3 halfVector = normalize(uSunDirection + viewDir);
  float specFactor = pow(max(0.0, dot(norm, halfVector)), 42.0) * specColor.r * 1.5;
  vec3 specular = vec3(0.9, 0.95, 1.0) * specFactor * dayFactor;

  // 6. Day surface direct + ambient lighting
  float diffuse = max(0.05, sunDot * 0.95 + 0.05);
  vec3 litDay = dayColor * diffuse + specular;

  // 7. Composite final planetary surface color
  vec3 finalColor = mix(litNight, litDay, dayFactor);
  gl_FragColor = vec4(finalColor, 1.0);
}
```

---

## 3. Rayleigh Atmospheric Limb Scattering Shader

The atmosphere uses a specialized inverted back-side shell to simulate the blue sky limb seen by astronauts:

```glsl
// Atmosphere Fragment Shader
uniform vec3 uSunDirection;
varying vec3 vNormal;
varying vec3 vViewPosition;

void main() {
  vec3 norm = normalize(vNormal);
  vec3 viewDir = normalize(vViewPosition);

  // Fresnel limb equation
  float rim = pow(1.0 - max(0.0, dot(norm, viewDir)), 3.2);

  // Forward scattering factor towards the sun
  float sunScatter = max(0.0, dot(norm, uSunDirection));

  // Dynamic Rayleigh coloration: electric cyan on day side, deep sapphire on night
  vec3 dayAtmosphere = vec3(0.0, 0.92, 1.0);     // Electric cyan
  vec3 nightAtmosphere = vec3(0.02, 0.08, 0.18); // Deep cosmic navy

  vec3 atmosColor = mix(nightAtmosphere, dayAtmosphere, sunScatter);

  gl_FragColor = vec4(atmosColor, rim * 0.88);
}
```

---

## 4. Cloud Dynamics & Shadows

- **Cloud Sphere**: Geometry scaled to `1.012x` the Earth sphere radius.
- **Differential Rotation**: The Earth rotates at `0.001 rad/frame` while clouds drift at `0.0032 rad/frame` (`+0.0022` differential speed).
- **Transparency Falloff**: Cloud opacity is driven by the texture's alpha channel with soft twilight attenuation to prevent flat gray sheets on the dark side of the globe.
