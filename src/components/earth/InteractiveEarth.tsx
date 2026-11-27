'use client';

import React, { useEffect, useRef, useState, useMemo } from 'react';
import * as THREE from 'three';
import { GLOBAL_MONITORING_CITIES, GlobalCityPoint } from '../../lib/data/globalCities';
import { useAirData } from '../../lib/context/AirDataContext';
import { useProfile } from '../../lib/context/ProfileContext';
import {
  RotateCw,
  Compass,
  Wind,
  Droplets,
  Thermometer,
  ExternalLink
} from 'lucide-react';
import Link from 'next/link';

interface ProjectedCityBadge {
  city: GlobalCityPoint;
  x: number;
  y: number;
  visible: boolean;
  scale: number;
}

// ─── SHADERS: PHOTOREALISTIC EARTH SURFACE WITH DAY/NIGHT & OCEAN SPECULARITY ───
const earthVertexShader = `
  varying vec3 vNormal;
  varying vec3 vPosition;
  varying vec2 vUv;

  void main() {
    vNormal = normalize(normalMatrix * normal);
    vPosition = (modelViewMatrix * vec4(position, 1.0)).xyz;
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const earthFragmentShader = `
  uniform sampler2D dayTexture;
  uniform sampler2D nightTexture;
  uniform sampler2D specularMap;
  uniform sampler2D normalMap;
  uniform sampler2D cloudTexture;
  uniform vec3 sunDirection;

  varying vec3 vNormal;
  varying vec3 vPosition;
  varying vec2 vUv;

  void main() {
    vec3 normal = normalize(vNormal);
    vec3 viewDir = normalize(-vPosition);
    vec3 sunDir = normalize(sunDirection);

    // Sample normal relief map for mountain ranges and surface topology
    vec4 normalTex = texture2D(normalMap, vUv);
    vec3 bumpNormal = normalize(normal + vec3((normalTex.r - 0.5) * 0.45, (normalTex.g - 0.5) * 0.45, 0.0));

    // Normal dot product with sun direction in view space
    float sunDot = dot(bumpNormal, sunDir);

    // Smooth atmospheric terminator twilight transition
    float dayFactor = smoothstep(-0.18, 0.22, sunDot);
    // Night lights fade smoothly as daylight increases
    float nightFactor = 1.0 - smoothstep(-0.24, 0.12, sunDot);

    // Sample texture maps
    vec4 dayColor = texture2D(dayTexture, vUv);
    vec4 nightColor = texture2D(nightTexture, vUv);
    vec4 specColor = texture2D(specularMap, vUv);

    // Water vs Land separation using specular map (specular = 1 on oceans/seas, 0 on land)
    float isWater = specColor.r;

    // Deep natural ocean tint vs rich natural continental landscape
    vec3 oceanColor = mix(dayColor.rgb, vec3(0.02, 0.07, 0.18), 0.28);
    vec3 landColor = mix(dayColor.rgb, dayColor.rgb * vec3(1.04, 1.06, 0.96), 0.20);
    vec3 surfaceColor = mix(landColor, oceanColor, isWater);

    // Realistic cloud shadow projected onto terrain & oceans (depth enhancement)
    vec2 shadowOffset = -sunDir.xy * 0.0035;
    float cloudShadowSample = texture2D(cloudTexture, vUv + shadowOffset).r;
    float shadowFactor = 1.0 - smoothstep(0.10, 0.82, cloudShadowSample) * 0.28 * dayFactor;
    surfaceColor *= shadowFactor;

    // Schlick Fresnel specular ocean reflection (Sun glint with grazing angle enhancement on water only)
    float fresnelOcean = 0.04 + 0.96 * pow(1.0 - max(dot(bumpNormal, viewDir), 0.0), 5.0);
    vec3 halfVector = normalize(sunDir + viewDir);
    float specAngle = max(dot(bumpNormal, halfVector), 0.0);
    float specular = pow(specAngle, 38.0) * specColor.r * (1.6 * fresnelOcean) * dayFactor;

    // Planetary twilight band (warm sunset scattering belt along terminator)
    float twilight = exp(-pow((sunDot - 0.02) * 6.0, 2.0)) * 0.42;
    vec3 twilightColor = vec3(0.96, 0.48, 0.16) * twilight;

    // Daytime diffuse lighting with subtle ambient cosmic fill
    float diffuse = max(sunDot, 0.0) * 0.92 + 0.08;
    vec3 litDay = surfaceColor * diffuse + vec3(1.0, 0.96, 0.88) * specular + twilightColor;

    // Forward Rayleigh atmospheric haze across daylight landmasses and water
    float limbHaze = pow(1.0 - max(dot(bumpNormal, viewDir), 0.0), 3.4) * dayFactor;
    vec3 atmosHaze = vec3(0.08, 0.38, 0.82) * limbHaze * 0.38;
    litDay += atmosHaze;

    // Night side city lights (warm golden civilizational clusters strictly on landmasses)
    vec3 litNight = nightColor.rgb * (1.0 - specColor.r * 0.95) * vec3(1.35, 1.15, 0.82) * nightFactor * 1.85;

    // Combined final planetary surface
    vec3 finalColor = mix(litNight, litDay, dayFactor);

    gl_FragColor = vec4(finalColor, 1.0);
  }
`;

// ─── SHADERS: REALISTIC TRANSLUCENT CLOUD LAYER WITH DIRECTIONAL ILLUMINATION ───
const cloudVertexShader = `
  varying vec3 vNormal;
  varying vec3 vPosition;
  varying vec2 vUv;

  void main() {
    vNormal = normalize(normalMatrix * normal);
    vPosition = (modelViewMatrix * vec4(position, 1.0)).xyz;
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const cloudFragmentShader = `
  uniform sampler2D cloudTexture;
  uniform vec3 sunDirection;
  uniform float cloudOpacity;

  varying vec3 vNormal;
  varying vec3 vPosition;
  varying vec2 vUv;

  void main() {
    vec3 normal = normalize(vNormal);
    vec3 sunDir = normalize(sunDirection);

    float sunDot = dot(normal, sunDir);
    float cloudLight = max(sunDot, 0.0) * 0.88 + 0.06;

    vec4 cloudSample = texture2D(cloudTexture, vUv);

    // Cloud density based on luminance
    float cloudDensity = dot(cloudSample.rgb, vec3(0.299, 0.587, 0.114));

    // Soft non-linear gamma curve: thin wisps are transparent (0.08 - 0.18),
    // thick storm systems reach 0.28 - 0.34, keeping continents clearly visible!
    float alpha = smoothstep(0.06, 0.90, cloudDensity) * cloudOpacity;

    // Twilight cloud scatter (subtle warm sunset illumination along twilight edge)
    float cloudTwilight = exp(-pow((sunDot - 0.04) * 4.8, 2.0)) * 0.38;
    vec3 cloudBase = mix(vec3(0.06, 0.08, 0.16), vec3(1.0, 1.0, 1.0), smoothstep(-0.16, 0.26, sunDot));
    cloudBase += vec3(0.95, 0.52, 0.20) * cloudTwilight;

    vec3 cloudLit = cloudBase * cloudLight;

    gl_FragColor = vec4(cloudLit, alpha);
  }
`;

// ─── SHADERS: RAYLEIGH ATMOSPHERIC SCATTERING RIM HALO (THIN & NATURAL) ───
const atmosphereVertexShader = `
  varying vec3 vNormal;
  varying vec3 vPosition;

  void main() {
    vNormal = normalize(normalMatrix * normal);
    vPosition = (modelViewMatrix * vec4(position, 1.0)).xyz;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const atmosphereFragmentShader = `
  uniform vec3 sunDirection;
  varying vec3 vNormal;
  varying vec3 vPosition;

  void main() {
    vec3 normal = normalize(vNormal);
    vec3 viewDir = normalize(-vPosition);
    vec3 sunDir = normalize(sunDirection);

    // Fresnel limb calculation: thin electric rim concentrated at the grazing horizon
    float fresnel = pow(1.0 - max(dot(normal, viewDir), 0.0), 4.2);

    // Sunlight forward scattering (stronger towards sunlit hemisphere)
    float sunDot = dot(normal, sunDir);
    float sunFactor = smoothstep(-0.20, 0.45, sunDot);

    // Natural Rayleigh electric-cyan on daylight side, deep twilight sapphire on dark side
    vec3 dayRim = vec3(0.05, 0.68, 1.0);
    vec3 nightRim = vec3(0.012, 0.14, 0.38);
    vec3 rimColor = mix(nightRim, dayRim, sunFactor);

    float intensity = fresnel * (0.28 + 1.22 * sunFactor);
    gl_FragColor = vec4(rimColor, 1.0) * intensity * 1.45;
  }
`;

export default function InteractiveEarth() {
  const containerRef = useRef<HTMLDivElement>(null);
  const { aqiResult, weather, selectLocation, isDemonstrationData } = useAirData();
  const { profile } = useProfile();

  const [projectedBadges, setProjectedBadges] = useState<ProjectedCityBadge[]>([]);
  const [isRotating, setIsRotating] = useState(true);
  const [showBorders, setShowBorders] = useState(true);
  const [activeMode, setActiveMode] = useState<'3d' | 'map'>('3d');

  // References for Three.js objects
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const globeGroupRef = useRef<THREE.Group | null>(null);
  const graticuleMeshRef = useRef<THREE.LineSegments | null>(null);
  const cloudsMeshRef = useRef<THREE.Mesh | null>(null);
  const earthMatRef = useRef<THREE.ShaderMaterial | null>(null);
  const cloudsMatRef = useRef<THREE.ShaderMaterial | null>(null);
  const atmosMatRef = useRef<THREE.ShaderMaterial | null>(null);

  // Animation Transition Refs (Avoid Stale Closures)
  const isTransitioningRef = useRef(false);
  const isUserInteractingRef = useRef(false);
  const targetRotYRef = useRef(-Math.PI / 1.35);
  const targetRotXRef = useRef(0.22);
  const idleResumeTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Fixed Cinematic Sun Direction in Camera View Space (Sun coming from upper-left)
  const sunDirectionView = useMemo(() => new THREE.Vector3(-1.0, 0.45, 0.75).normalize(), []);

  // Coordinate Conversion (Lat/Lon to 3D Sphere Vector)
  const latLonToVector3 = (lat: number, lon: number, radius: number): THREE.Vector3 => {
    const phi = (90 - lat) * (Math.PI / 180);
    const theta = (lon + 180) * (Math.PI / 180);
    const x = -(radius * Math.sin(phi) * Math.cos(theta));
    const z = radius * Math.sin(phi) * Math.sin(theta);
    const y = radius * Math.cos(phi);
    return new THREE.Vector3(x, y, z);
  };

  // Helper for AQI color classification
  const getAqiColor = (aqi: number) => {
    if (aqi <= 50) return { bg: '#10b981', border: '#34d399', text: '#ffffff' };
    if (aqi <= 100) return { bg: '#eab308', border: '#facc15', text: '#000000' };
    if (aqi <= 150) return { bg: '#f97316', border: '#fb923c', text: '#ffffff' };
    if (aqi <= 200) return { bg: '#ef4444', border: '#f87171', text: '#ffffff' };
    return { bg: '#8b5cf6', border: '#a78bfa', text: '#ffffff' };
  };

  // Active City matching profile location
  const currentCity = GLOBAL_MONITORING_CITIES.find(
    (c) =>
      profile.location.displayName.toLowerCase().includes(c.name.toLowerCase()) ||
      (Math.abs(profile.location.latitude - c.latitude) < 0.1 && Math.abs(profile.location.longitude - c.longitude) < 0.1)
  ) || {
    id: 'current',
    name: profile.location.city || 'Local Station',
    country: profile.location.country || 'India',
    countryCode: profile.location.country === 'India' ? 'IND' : 'GLO',
    latitude: profile.location.latitude || 28.6139,
    longitude: profile.location.longitude || 77.2090,
    aqi: aqiResult?.aqi || 78,
    aqiStandard: profile.location.country === 'India' ? 'CPCB AQI' : 'Global AQI',
    healthStatus: aqiResult?.category ? `${aqiResult.category} air quality` : 'Monitoring live atmospheric concentrations',
    temp: weather?.temperature || 28,
    humidity: weather?.humidity || 55,
    windSpeed: weather?.windSpeed || 11.2,
  };

  // REACTIVE GLOBE FOCUS: When profile.location changes, smoothly rotate globe to that coordinate
  useEffect(() => {
    const lat = profile.location.latitude || 28.6139;
    const lon = profile.location.longitude || 77.2090;

    const targetY = -(lon * (Math.PI / 180)) - Math.PI / 2;
    const targetX = Math.max(-0.55, Math.min(0.55, (lat * (Math.PI / 180)) * 0.6));

    targetRotYRef.current = targetY;
    targetRotXRef.current = targetX;
    isTransitioningRef.current = true;
    queueMicrotask(() => {
      setIsRotating(false);
    });

    if (idleResumeTimerRef.current) {
      clearTimeout(idleResumeTimerRef.current);
    }
  }, [profile.location.latitude, profile.location.longitude]);

  // Quick Focus Region Helper
  const focusRegion = (lat: number, lon: number) => {
    const targetY = -(lon * (Math.PI / 180)) - Math.PI / 2;
    const targetX = Math.max(-0.55, Math.min(0.55, (lat * (Math.PI / 180)) * 0.6));
    targetRotYRef.current = targetY;
    targetRotXRef.current = targetX;
    isTransitioningRef.current = true;
    queueMicrotask(() => {
      setIsRotating(false);
    });

    if (idleResumeTimerRef.current) {
      clearTimeout(idleResumeTimerRef.current);
    }
  };

  useEffect(() => {
    if (graticuleMeshRef.current) {
      graticuleMeshRef.current.visible = showBorders;
    }
  }, [showBorders]);

  useEffect(() => {
    if (!containerRef.current) return;
    const container = containerRef.current;
    const width = container.clientWidth;
    const height = container.clientHeight || 580;

    // 1. Scene & Camera Setup
    const scene = new THREE.Scene();
    sceneRef.current = scene;

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 1000);
    camera.position.set(0, 0, 230);
    cameraRef.current = camera;

    // 2. High-Performance WebGL Renderer
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    // 3. Globe Master Group
    const globeGroup = new THREE.Group();
    scene.add(globeGroup);
    globeGroupRef.current = globeGroup;

    // 4. LOAD HIGH-RESOLUTION PHOTOREALISTIC NASA BLUE MARBLE TEXTURES
    const textureLoader = new THREE.TextureLoader();

    // Asynchronously load planetary textures from local Next.js public directory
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

    // 5. EARTH SURFACE MESH WITH CUSTOM DAY/NIGHT & SPECULAR SHADER
    const radius = 68;
    const earthGeometry = new THREE.SphereGeometry(radius, 96, 96);
    const earthMaterial = new THREE.ShaderMaterial({
      vertexShader: earthVertexShader,
      fragmentShader: earthFragmentShader,
      uniforms: {
        dayTexture: { value: dayMap },
        nightTexture: { value: nightMap },
        specularMap: { value: specularMap },
        normalMap: { value: normalMap },
        cloudTexture: { value: cloudsMap },
        sunDirection: { value: sunDirectionView },
      },
    });
    earthMatRef.current = earthMaterial;
    const earthMesh = new THREE.Mesh(earthGeometry, earthMaterial);
    globeGroup.add(earthMesh);

    // 5B. GEOGRAPHICAL GRATICULE & BORDERS LAYER
    const graticuleGeom = new THREE.BufferGeometry();
    const graticuleCoords: number[] = [];

    // Parallels every 30 degrees + Equator (0) + Tropics (+/-23.5) + Polar Circles (+/-66.5)
    const latitudes = [-66.5, -60, -30, -23.5, 0, 23.5, 30, 60, 66.5];
    latitudes.forEach((lat) => {
      const step = 2; // degrees
      for (let lon = -180; lon <= 180; lon += step) {
        const p1 = latLonToVector3(lat, lon, radius * 1.002);
        const p2 = latLonToVector3(lat, lon + step, radius * 1.002);
        graticuleCoords.push(p1.x, p1.y, p1.z, p2.x, p2.y, p2.z);
      }
    });

    // Meridians every 30 degrees
    for (let lon = -180; lon < 180; lon += 30) {
      const step = 2; // degrees
      for (let lat = -80; lat <= 80; lat += step) {
        const p1 = latLonToVector3(lat, lon, radius * 1.002);
        const p2 = latLonToVector3(lat + step, lon, radius * 1.002);
        graticuleCoords.push(p1.x, p1.y, p1.z, p2.x, p2.y, p2.z);
      }
    }

    graticuleGeom.setAttribute('position', new THREE.Float32BufferAttribute(graticuleCoords, 3));
    const graticuleMaterial = new THREE.LineBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.16,
      depthWrite: false,
    });
    const graticuleMesh = new THREE.LineSegments(graticuleGeom, graticuleMaterial);
    graticuleMesh.visible = graticuleMeshRef.current ? graticuleMeshRef.current.visible : true;
    globeGroup.add(graticuleMesh);
    graticuleMeshRef.current = graticuleMesh;

    // 6. INDEPENDENT REALISTIC CLOUD LAYER
    const cloudsGeom = new THREE.SphereGeometry(radius * 1.012, 96, 96);
    const cloudsMaterial = new THREE.ShaderMaterial({
      vertexShader: cloudVertexShader,
      fragmentShader: cloudFragmentShader,
      uniforms: {
        cloudTexture: { value: cloudsMap },
        sunDirection: { value: sunDirectionView },
        cloudOpacity: { value: 0.28 },
      },
      transparent: true,
      blending: THREE.NormalBlending,
      depthWrite: false,
    });
    cloudsMatRef.current = cloudsMaterial;
    const cloudsMesh = new THREE.Mesh(cloudsGeom, cloudsMaterial);
    globeGroup.add(cloudsMesh);
    cloudsMeshRef.current = cloudsMesh;

    // 7. RAYLEIGH ATMOSPHERIC SCATTERING SHELL
    const atmosphereGeom = new THREE.SphereGeometry(radius * 1.045, 96, 96);
    const atmosphereMaterial = new THREE.ShaderMaterial({
      vertexShader: atmosphereVertexShader,
      fragmentShader: atmosphereFragmentShader,
      uniforms: {
        sunDirection: { value: sunDirectionView },
      },
      blending: THREE.AdditiveBlending,
      side: THREE.BackSide,
      transparent: true,
      depthWrite: false,
    });
    atmosMatRef.current = atmosphereMaterial;
    const atmosphereMesh = new THREE.Mesh(atmosphereGeom, atmosphereMaterial);
    globeGroup.add(atmosphereMesh);

    // 8. CINEMATIC DEEP-SPACE STARFIELD (1,200 Distant Stars)
    const starsGeom = new THREE.BufferGeometry();
    const starCount = 1200;
    const starPositions = new Float32Array(starCount * 3);
    const starColors = new Float32Array(starCount * 3);

    for (let i = 0; i < starCount; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      const dist = 360 + Math.random() * 220;

      starPositions[i * 3] = dist * Math.sin(phi) * Math.cos(theta);
      starPositions[i * 3 + 1] = dist * Math.sin(phi) * Math.sin(theta);
      starPositions[i * 3 + 2] = dist * Math.cos(phi);

      const colorType = Math.random();
      if (colorType > 0.85) {
        starColors[i * 3] = 0.98; starColors[i * 3 + 1] = 0.88; starColors[i * 3 + 2] = 0.7; // Warm amber
      } else if (colorType > 0.4) {
        starColors[i * 3] = 0.88; starColors[i * 3 + 1] = 0.94; starColors[i * 3 + 2] = 1.0; // Blue-white
      } else {
        starColors[i * 3] = 0.92; starColors[i * 3 + 1] = 0.92; starColors[i * 3 + 2] = 0.96; // Pure white
      }
    }

    starsGeom.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
    starsGeom.setAttribute('color', new THREE.BufferAttribute(starColors, 3));

    const starsMaterial = new THREE.PointsMaterial({
      size: 1.5,
      vertexColors: true,
      transparent: true,
      opacity: 0.85,
      sizeAttenuation: true,
    });
    const starfield = new THREE.Points(starsGeom, starsMaterial);
    scene.add(starfield);

    // Initial globe orientation
    globeGroup.rotation.y = targetRotYRef.current;
    globeGroup.rotation.x = targetRotXRef.current;

    // 9. Interactive Drag & Orbit
    let isDragging = false;
    let previousMousePosition = { x: 0, y: 0 };

    const onMouseDown = (e: MouseEvent) => {
      isDragging = true;
      isUserInteractingRef.current = true;
      isTransitioningRef.current = false;
      setIsRotating(false);
      previousMousePosition = { x: e.clientX, y: e.clientY };
    };

    const onMouseMove = (e: MouseEvent) => {
      if (!isDragging) return;
      const deltaX = e.clientX - previousMousePosition.x;
      const deltaY = e.clientY - previousMousePosition.y;

      globeGroup.rotation.y += deltaX * 0.005;
      globeGroup.rotation.x = Math.max(-0.6, Math.min(0.6, globeGroup.rotation.x + deltaY * 0.005));

      previousMousePosition = { x: e.clientX, y: e.clientY };
    };

    const onMouseUp = () => {
      isDragging = false;
      isUserInteractingRef.current = false;
      if (idleResumeTimerRef.current) {
        clearTimeout(idleResumeTimerRef.current);
      }
      idleResumeTimerRef.current = setTimeout(() => {
        if (!isUserInteractingRef.current && !isTransitioningRef.current) {
          setIsRotating(true);
        }
      }, 7000);
    };

    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      camera.position.z = Math.max(140, Math.min(290, camera.position.z + e.deltaY * 0.15));
    };

    // Touch handlers for mobile
    let touchStartPos = { x: 0, y: 0 };
    const onTouchStart = (e: TouchEvent) => {
      if (e.touches.length === 1) {
        isDragging = true;
        isUserInteractingRef.current = true;
        isTransitioningRef.current = false;
        setIsRotating(false);
        touchStartPos = { x: e.touches[0].clientX, y: e.touches[0].clientY };
      }
    };
    const onTouchMove = (e: TouchEvent) => {
      if (!isDragging || e.touches.length !== 1) return;
      const deltaX = e.touches[0].clientX - touchStartPos.x;
      const deltaY = e.touches[0].clientY - touchStartPos.y;

      globeGroup.rotation.y += deltaX * 0.006;
      globeGroup.rotation.x = Math.max(-0.6, Math.min(0.6, globeGroup.rotation.x + deltaY * 0.006));

      touchStartPos = { x: e.touches[0].clientX, y: e.touches[0].clientY };
    };
    const onTouchEnd = () => {
      isDragging = false;
      isUserInteractingRef.current = false;
    };

    container.addEventListener('mousedown', onMouseDown);
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);
    container.addEventListener('wheel', onWheel, { passive: false });

    container.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchmove', onTouchMove, { passive: true });
    window.addEventListener('touchend', onTouchEnd);

    // 10. Animation Loop & Strict Occlusion Check
    let animId: number;
    const tempVec = new THREE.Vector3();

    const animate = () => {
      animId = requestAnimationFrame(animate);

      // A. Smooth Focus Transition Lerp (Shortest angular distance)
      if (isTransitioningRef.current && globeGroup) {
        let diffY = (targetRotYRef.current - globeGroup.rotation.y) % (Math.PI * 2);
        if (diffY < -Math.PI) diffY += Math.PI * 2;
        if (diffY > Math.PI) diffY -= Math.PI * 2;

        const diffX = targetRotXRef.current - globeGroup.rotation.x;

        globeGroup.rotation.y += diffY * 0.048;
        globeGroup.rotation.x += diffX * 0.048;

        if (Math.abs(diffY) < 0.0015 && Math.abs(diffX) < 0.0015) {
          globeGroup.rotation.y = targetRotYRef.current;
          globeGroup.rotation.x = targetRotXRef.current;
          isTransitioningRef.current = false;

          if (idleResumeTimerRef.current) {
            clearTimeout(idleResumeTimerRef.current);
          }
          idleResumeTimerRef.current = setTimeout(() => {
            if (!isUserInteractingRef.current && !isTransitioningRef.current) {
              setIsRotating(true);
            }
          }, 6500);
        }
      } else if (isRotating && globeGroup) {
        // Slower cinematic planetary rotation (approx 1 revolution per ~110 seconds)
        globeGroup.rotation.y += 0.0009;
      }

      // Independent cloud rotation (slightly faster differential atmospheric drift)
      if (cloudsMesh) {
        cloudsMesh.rotation.y += 0.0014;
      }

      // Very subtle celestial starfield drift
      if (starfield) {
        starfield.rotation.y += 0.00015;
      }

      // Project 3D City Coordinates onto 2D Screen Space with Strict Front-Hemisphere Occlusion
      if (camera && globeGroup) {
        const w = container.clientWidth;
        const h = container.clientHeight || 580;
        const newBadges: ProjectedCityBadge[] = [];

        GLOBAL_MONITORING_CITIES.forEach((city) => {
          const localPos = latLonToVector3(city.latitude, city.longitude, radius + 1.2);
          tempVec.copy(localPos);
          tempVec.applyMatrix4(globeGroup.matrixWorld);

          // Vector from point to camera
          const toCamera = camera.position.clone().sub(tempVec).normalize();
          // Normal vector of the point on the sphere
          const normal = tempVec.clone().normalize();
          // Strict occlusion check: dot > 0.05 means strictly on the front hemisphere!
          const isFrontFacing = normal.dot(toCamera) > 0.05;

          if (isFrontFacing) {
            tempVec.project(camera);
            const screenX = (tempVec.x * 0.5 + 0.5) * w;
            const screenY = (-(tempVec.y * 0.5) + 0.5) * h;
            const dist = camera.position.distanceTo(tempVec);
            const scale = Math.max(0.75, Math.min(1.15, 230 / dist));

            newBadges.push({
              city,
              x: screenX,
              y: screenY,
              visible: true,
              scale,
            });
          }
        });

        setProjectedBadges(newBadges);
      }

      renderer.render(scene, camera);
    };

    animate();

    const handleResize = () => {
      if (!containerRef.current || !rendererRef.current || !cameraRef.current) return;
      const w = containerRef.current.clientWidth;
      const h = containerRef.current.clientHeight || 580;
      cameraRef.current.aspect = w / h;
      cameraRef.current.updateProjectionMatrix();
      rendererRef.current.setSize(w, h);
    };

    window.addEventListener('resize', handleResize);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', handleResize);
      container.removeEventListener('mousedown', onMouseDown);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
      container.removeEventListener('wheel', onWheel);
      container.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('touchend', onTouchEnd);

      // Clean disposal of WebGL resources to prevent memory leaks
      dayMap.dispose();
      nightMap.dispose();
      specularMap.dispose();
      normalMap.dispose();
      cloudsMap.dispose();
      earthGeometry.dispose();
      graticuleGeom.dispose();
      cloudsGeom.dispose();
      atmosphereGeom.dispose();
      starsGeom.dispose();
      earthMaterial.dispose();
      graticuleMaterial.dispose();
      cloudsMaterial.dispose();
      atmosphereMaterial.dispose();
      starsMaterial.dispose();
      renderer.dispose();
    };
  }, [isRotating, sunDirectionView]);

  const handleMarkerClick = (city: GlobalCityPoint) => {
    selectLocation({
      name: city.name,
      country: city.country,
      latitude: city.latitude,
      longitude: city.longitude,
    });
  };

  const handleZoom = (dir: 'in' | 'out') => {
    if (!cameraRef.current) return;
    const delta = dir === 'in' ? -30 : 30;
    cameraRef.current.position.z = Math.max(140, Math.min(290, cameraRef.current.position.z + delta));
  };

  const handleReset = () => {
    const lat = profile.location.latitude || 28.6139;
    const lon = profile.location.longitude || 77.2090;
    targetRotYRef.current = -(lon * (Math.PI / 180)) - Math.PI / 2;
    targetRotXRef.current = Math.max(-0.55, Math.min(0.55, (lat * (Math.PI / 180)) * 0.6));
    isTransitioningRef.current = true;
    if (cameraRef.current) cameraRef.current.position.z = 230;
    setIsRotating(true);
  };

  return (
    <div className="relative w-full h-[440px] sm:h-[520px] lg:h-[620px] rounded-[32px] overflow-hidden bg-[#040816] select-none touch-pan-y shadow-2xl border border-slate-800/80">
      {/* ─── REALISTIC SUN LIGHT GLINT & ANAMORPHIC FLARE (TOP-LEFT) ─── */}
      <div className="absolute -top-16 -left-16 w-80 h-80 pointer-events-none z-10">
        <div className="w-full h-full rounded-full bg-[radial-gradient(circle,rgba(255,255,255,0.92)_0%,rgba(253,224,71,0.45)_25%,rgba(56,189,248,0.2)_55%,transparent_75%)] blur-2xl" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[460px] h-1.5 bg-gradient-to-r from-transparent via-amber-200/50 to-transparent rotate-[25deg] blur-[1px]" />
      </div>

      {/* ─── 3D WEBGL EARTH CANVAS ─── */}
      <div ref={containerRef} className="w-full h-full cursor-grab active:cursor-grabbing" />

      {/* ─── PINNED NUMBERED CIRCULAR BADGES OVER CITIES (OCCLUSION PROTECTED) ─── */}
      <div className="absolute inset-0 pointer-events-none z-20">
        {projectedBadges.map(({ city, x, y, scale }) => {
          const isSelected =
            profile.location.displayName.toLowerCase().includes(city.name.toLowerCase()) ||
            (Math.abs(profile.location.latitude - city.latitude) < 0.08 &&
              Math.abs(profile.location.longitude - city.longitude) < 0.08);

          const aqi = isSelected && aqiResult?.aqi ? aqiResult.aqi : city.aqi || 85;
          const { bg, border, text } = getAqiColor(aqi);

          return (
            <div
              key={city.id}
              style={{
                left: `${x}px`,
                top: `${y}px`,
                transform: `translate(-50%, -50%) scale(${scale})`,
              }}
              className="absolute pointer-events-auto transition-transform duration-75 cursor-pointer group"
              onClick={() => handleMarkerClick(city)}
            >
              {isSelected ? (
                // Selected marker with golden sunburst ring and tooltip
                <div className="relative flex items-center justify-center">
                  <div className="w-12 h-12 rounded-full bg-amber-400/30 animate-ping absolute inset-0 -m-1" />
                  <div className="w-11 h-11 rounded-full bg-amber-400 shadow-[0_0_24px_rgba(251,191,36,0.9)] flex items-center justify-center border-2 border-white text-slate-950 font-black text-sm tracking-tight z-10">
                    {aqi}
                  </div>
                  <div className="absolute -top-3 -right-3 w-4 h-4 bg-amber-400/80 rounded-full blur-[2px]" />
                  {/* Floating Hover Tooltip */}
                  <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2.5 px-2.5 py-1 rounded-lg bg-slate-950/95 text-white text-[10px] font-bold whitespace-nowrap opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity border border-amber-400/40 shadow-xl z-30 flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                    <span>{city.name}, {city.country}</span>
                  </div>
                </div>
              ) : (
                // Circular numbered badge with hover tooltip
                <div className="relative flex items-center justify-center">
                  <div
                    className="px-2.5 py-1 min-w-[34px] rounded-full text-center font-bold text-xs shadow-xl backdrop-blur-md transition-all group-hover:scale-125 border"
                    style={{
                      backgroundColor: `${bg}cc`,
                      borderColor: border,
                      color: text,
                    }}
                  >
                    {aqi}
                  </div>
                  {/* Floating Hover Tooltip */}
                  <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2.5 py-1 rounded-lg bg-slate-950/95 text-slate-100 text-[10px] font-bold whitespace-nowrap opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity border border-slate-700 shadow-xl z-30 flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: bg }} />
                    <span>{city.name}, {city.country}</span>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* ─── SYNCHRONIZED FLOATING LOCATION POPUP CARD (MATCHING CURRENTLY ACTIVE CITY) ─── */}
      <div className="absolute top-[36%] left-[48%] sm:left-[52%] -translate-y-1/2 z-30 p-4 rounded-2xl bg-[#131b34]/95 backdrop-blur-xl border border-slate-700/80 shadow-[0_12px_40px_rgba(0,0,0,0.6)] w-[265px] sm:w-[290px] space-y-3 pointer-events-auto animate-in fade-in zoom-in-95 duration-200">
        {/* Card Header */}
        <div className="flex items-center justify-between text-xs">
          <div className="flex items-center gap-1.5 text-slate-200 font-semibold truncate max-w-[180px]">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="truncate">
              {profile.location.displayName.split(',')[0]}, {profile.location.country}
            </span>
          </div>
          <Link
            href="/explorer"
            className="text-[11px] text-sky-400 hover:text-sky-300 font-medium transition-colors flex items-center gap-0.5"
          >
            <span>Details</span>
            <ExternalLink className="w-3 h-3" />
          </Link>
        </div>

        {/* Card Body: AQI Badge + Health Statement */}
        <div className="flex items-center gap-2.5">
          <div
            className="px-2.5 py-1.5 rounded-lg text-xs font-black tracking-tight text-white shadow-md flex flex-col items-center justify-center min-w-[54px]"
            style={{ backgroundColor: aqiResult?.colorCode || getAqiColor(currentCity.aqi || 78).bg }}
          >
            <span className="text-base leading-none font-black">{aqiResult?.aqi || currentCity.aqi || 78}</span>
            <span className="text-[8px] font-mono opacity-90 uppercase pt-0.5">
              {profile.location.country === 'India' ? 'CPCB' : 'AQI'}
            </span>
          </div>
          <p className="text-xs font-semibold text-slate-100 leading-snug">
            {aqiResult?.category
              ? `${aqiResult.category} — ${aqiResult.healthStatement || 'Active atmospheric monitoring'}`
              : currentCity.healthStatus || 'Monitoring atmospheric conditions'}
          </p>
        </div>

        {/* Card Footer: Weather Metrics Row */}
        <div className="pt-2 border-t border-slate-700/60 flex items-center justify-between text-[11px] text-slate-300 font-medium">
          <div className="flex items-center gap-1">
            <Thermometer className="w-3.5 h-3.5 text-amber-400" />
            <span>{weather?.temperature ? `${weather.temperature.toFixed(0)}°C` : `${currentCity.temp}°C`}</span>
          </div>
          <div className="flex items-center gap-1">
            <Droplets className="w-3.5 h-3.5 text-sky-400" />
            <span>{weather?.humidity ? `${weather.humidity}%` : `${currentCity.humidity}%`}</span>
          </div>
          <div className="flex items-center gap-1">
            <Wind className="w-3.5 h-3.5 text-teal-400" />
            <span>{weather?.windSpeed ? `${weather.windSpeed.toFixed(1)} km/h` : `${currentCity.windSpeed} km/h`}</span>
          </div>
        </div>

        {/* Data Attribution Footnote */}
        <div className="text-[9px] text-slate-400 font-mono flex items-center justify-between pt-0.5">
          <span>{profile.location.country === 'India' ? 'Source: CPCB CAAQMS' : 'Source: CAMS Reanalysis'}</span>
          <span>{isDemonstrationData ? 'Calibrated Model' : 'Live Feeds'}</span>
        </div>
      </div>

      {/* ─── BOTTOM CENTER PILL TOGGLE: [ 3D GLOBE | IQ AIR MAP ] ─── */}
      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-20 flex items-center p-1 rounded-full bg-[#0a1024]/90 backdrop-blur-xl border border-slate-700/70 shadow-2xl">
        <button
          onClick={() => setActiveMode('3d')}
          className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all ${activeMode === '3d'
            ? 'bg-blue-600 text-white shadow-[0_0_16px_rgba(37,99,235,0.6)]'
            : 'text-slate-400 hover:text-white'
            }`}
        >
          3D GLOBE
        </button>
        <Link
          href="/explorer"
          className="px-4 py-1.5 rounded-full text-xs font-bold text-slate-400 hover:text-white transition-all flex items-center gap-1.5"
        >
          <span>IQ AIR MAP</span>
          <ExternalLink className="w-3 h-3 text-slate-500" />
        </Link>
      </div>

      {/* ─── BOTTOM RIGHT ZOOM & RESET CONTROLS ─── */}
      <div className="absolute bottom-6 right-6 z-20 flex items-center gap-2">
        <button
          onClick={handleReset}
          className="px-2.5 py-1.5 rounded-full bg-slate-800/90 hover:bg-slate-700 text-slate-300 hover:text-white flex items-center gap-1 text-[11px] font-semibold border border-slate-700 shadow-lg transition-colors"
          title="Reset globe view to active city"
        >
          <Compass className="w-3 h-3 text-sky-400" />
          <span className="hidden sm:inline">Center</span>
        </button>
        <button
          onClick={() => handleZoom('in')}
          className="w-8 h-8 rounded-full bg-slate-800/90 hover:bg-slate-700 text-white flex items-center justify-center font-bold text-sm border border-slate-700 shadow-lg transition-colors"
          title="Zoom In"
        >
          +
        </button>
        <button
          onClick={() => handleZoom('out')}
          className="w-8 h-8 rounded-full bg-slate-800/90 hover:bg-slate-700 text-white flex items-center justify-center font-bold text-sm border border-slate-700 shadow-lg transition-colors"
          title="Zoom Out"
        >
          -
        </button>
      </div>

      {/* ─── TOP RIGHT CONTROLS: BORDERS & AUTO ROTATE ─── */}
      <div className="absolute top-5 right-5 z-20 flex items-center gap-2">
        {/* Continent Quick Focus Selector */}
        <div className="hidden md:flex items-center p-0.5 rounded-xl bg-slate-900/80 backdrop-blur-md border border-slate-700/60 text-[10px]">
          <button
            onClick={() => focusRegion(22.5, 78.5)}
            className="px-2 py-1 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800/80 font-semibold transition-all"
            title="Focus Indian Subcontinent"
          >
            India
          </button>
          <button
            onClick={() => focusRegion(50.0, 10.0)}
            className="px-2 py-1 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800/80 font-semibold transition-all"
            title="Focus Europe"
          >
            Europe
          </button>
          <button
            onClick={() => focusRegion(38.0, -98.0)}
            className="px-2 py-1 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800/80 font-semibold transition-all"
            title="Focus Americas"
          >
            Americas
          </button>
          <button
            onClick={() => focusRegion(35.0, 115.0)}
            className="px-2 py-1 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800/80 font-semibold transition-all"
            title="Focus East Asia"
          >
            Asia
          </button>
          <button
            onClick={() => focusRegion(2.0, 25.0)}
            className="px-2 py-1 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800/80 font-semibold transition-all"
            title="Focus Africa"
          >
            Africa
          </button>
        </div>

        {/* Geographic Graticule Toggle Button */}
        <button
          onClick={() => setShowBorders(!showBorders)}
          className={`px-2.5 py-1.5 rounded-xl text-[11px] font-bold backdrop-blur-md border transition-all ${showBorders
            ? 'bg-sky-500/20 text-sky-300 border-sky-500/40 shadow-sm shadow-sky-500/20'
            : 'bg-slate-900/80 text-slate-400 hover:text-white border-slate-700/60'
            }`}
          title={showBorders ? 'Hide Geographic Graticule (Parallels & Meridians)' : 'Show Geographic Graticule (Parallels & Meridians)'}
        >
          {showBorders ? 'Graticule: ON' : 'Graticule: OFF'}
        </button>

        {/* Auto Rotate Toggle */}
        <button
          onClick={() => setIsRotating(!isRotating)}
          className={`p-2 rounded-xl bg-slate-900/80 backdrop-blur-md border border-slate-700/60 transition-colors ${isRotating ? 'text-sky-400 hover:text-white' : 'text-slate-400 hover:text-slate-200'
            }`}
          title={isRotating ? 'Pause Rotation' : 'Resume Auto Rotation'}
        >
          <RotateCw className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
