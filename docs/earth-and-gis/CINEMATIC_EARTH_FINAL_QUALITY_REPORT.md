# BREATHEWISE AI — CINEMATIC EARTH FINAL QUALITY REPORT
## Photorealistic Planetary Rendering & WebGL Shader Architecture

**Module**: `src/components/earth/InteractiveEarth.tsx`
**Framework**: Three.js WebGL / Next.js Client Component
**Status**: Production Ready & Fully Validated

---

### 1. Planetary Shading Architecture

The 3D Earth visualization incorporates NASA Blue Marble satellite imagery and custom GLSL vertex and fragment shaders:

1. **Surface Relief & Normal Perturbation**:
   - The surface shader binds `/textures/planets/earth_normal_2048.jpg` to `uniform sampler2D normalMap`.
   - Normal vectors are perturbed dynamically in view space:
     ```glsl
     vec4 normalTex = texture2D(normalMap, vUv);
     vec3 bumpNormal = normalize(normal + vec3((normalTex.r - 0.5) * 0.45, (normalTex.g - 0.5) * 0.45, 0.0));
     float sunDot = dot(bumpNormal, sunDir);
     ```
   - This produces realistic topographical relief shadowing across the Himalayas, Tibetan Plateau, Andes, Rockies, and continental shelf boundaries.

2. **Schlick Fresnel Specular Ocean Reflection**:
   - Rather than applying uniform metallic gloss, ocean specularity is modulated by the Schlick Fresnel approximation:
     ```glsl
     float fresnelOcean = 0.04 + 0.96 * pow(1.0 - max(dot(bumpNormal, viewDir), 0.0), 5.0);
     vec3 halfVector = normalize(sunDir + viewDir);
     float specAngle = max(dot(bumpNormal, halfVector), 0.0);
     float specular = pow(specAngle, 36.0) * specColor.r * (1.6 * fresnelOcean) * dayFactor;
     ```
   - Specular glint is focused exclusively over liquid water surfaces, with enhanced reflection towards grazing horizon angles.

3. **Atmospheric Terminator Twilight Scattering**:
   - Along the day/night boundary ($sunDot \approx 0$), a narrow band of Rayleigh twilight scattering illuminates the horizon:
     ```glsl
     float twilight = exp(-pow((sunDot - 0.02) * 6.0, 2.0)) * 0.42;
     vec3 twilightColor = vec3(0.96, 0.48, 0.16) * twilight;
     ```
   - This replicates the golden-hour orbital sunset horizon observed from low Earth orbit.

4. **Civilizational Night Lights**:
   - Night lights from `/textures/planets/earth_lights_2048.png` smoothly fade in as daylight recedes:
     ```glsl
     float nightFactor = 1.0 - smoothstep(-0.24, 0.12, sunDot);
     vec3 litNight = nightColor.rgb * vec3(1.35, 1.15, 0.82) * nightFactor * 1.85;
     ```
   - City clusters emit warm golden illumination without sharp boundary popping.

5. **Independent Atmospheric Cloud System**:
   - Rendered on a concentric sphere (`radius * 1.012`) with differential rotation speed (`0.0014` rad/frame).
   - Clouds feature sunset twilight edge scatter (`cloudTwilight`), soft alpha transparency, and directional sunlight absorption.

6. **Rayleigh Scattering Shell**:
   - Inverted back-side sphere (`radius * 1.15`) with additive blending.
   - Forward sunlight scattering produces an electric-cyan limb on the sunlit hemisphere (`vec3(0.06, 0.72, 1.0)`) and deep sapphire on the dark limb (`vec3(0.015, 0.16, 0.42)`).

---

### 2. Interaction & Camera Motion Mechanics

- **Cinematic Slower Rotation**: Automatic idle rotation is calibrated to `0.0009` rad/frame ($\sim 110$ seconds per complete revolution), evoking a tranquil orbital perspective.
- **Damped Shortest-Angle Focus**: When a user selects any of the 19 global monitoring stations, the globe rotates along the shortest spherical angular delta with a lerp damping factor of `0.048`.
- **Front-Hemisphere Occlusion**: Screen projection uses strict vector-to-camera dot products ($\mathbf{v} \cdot \mathbf{n} > 0.08$) to hide markers on the far side of the planet, preventing visual clutter.
- **HUD Controls**: Features quick Zoom In/Out, Center Active City, Auto-Rotate Toggle, and Floating Telemetry Card.
