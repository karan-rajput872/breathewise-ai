'use client';

import React, { useEffect, useRef, useState, useMemo, useCallback } from 'react';
import * as THREE from 'three';
import { GLOBAL_MONITORING_CITIES, GlobalCityPoint } from '../../lib/data/globalCities';
import { getCategoryFromAQI, getCategoryColor } from '../../lib/aqi/cpcb';
import { useAirData } from '../../lib/context/AirDataContext';
import { useProfile } from '../../lib/context/ProfileContext';
import {
  RotateCw,
  Compass,
  Layers,
  ZoomIn,
  ZoomOut,
  AlertCircle
} from 'lucide-react';

interface ProjectedCityBadge {
  city: GlobalCityPoint;
  x: number;
  y: number;
  visible: boolean;
  scale: number;
}

export type GeographicZoomLevel = 'PLANET' | 'CONTINENT' | 'COUNTRY' | 'CITY' | 'STATION';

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

    vec4 normalTex = texture2D(normalMap, vUv);
    vec3 bumpNormal = normalize(normal + vec3((normalTex.r - 0.5) * 0.45, (normalTex.g - 0.5) * 0.45, 0.0));

    float sunDot = dot(bumpNormal, sunDir);
    float dayFactor = smoothstep(-0.18, 0.22, sunDot);
    float nightFactor = 1.0 - smoothstep(-0.24, 0.12, sunDot);

    vec4 dayColor = texture2D(dayTexture, vUv);
    vec4 nightColor = texture2D(nightTexture, vUv);
    vec4 specColor = texture2D(specularMap, vUv);

    float isWater = specColor.r;

    vec3 oceanColor = mix(dayColor.rgb, vec3(0.02, 0.07, 0.18), 0.28);
    vec3 landColor = mix(dayColor.rgb, dayColor.rgb * vec3(1.04, 1.06, 0.96), 0.20);
    vec3 surfaceColor = mix(landColor, oceanColor, isWater);

    vec2 shadowOffset = -sunDir.xy * 0.0035;
    float cloudShadowSample = texture2D(cloudTexture, vUv + shadowOffset).r;
    float shadowFactor = 1.0 - smoothstep(0.10, 0.82, cloudShadowSample) * 0.28 * dayFactor;
    surfaceColor *= shadowFactor;

    float fresnelOcean = 0.04 + 0.96 * pow(1.0 - max(dot(bumpNormal, viewDir), 0.0), 5.0);
    vec3 halfVector = normalize(sunDir + viewDir);
    float specAngle = max(dot(bumpNormal, halfVector), 0.0);
    float specular = pow(specAngle, 38.0) * specColor.r * (1.6 * fresnelOcean) * dayFactor;

    float twilight = exp(-pow((sunDot - 0.02) * 6.0, 2.0)) * 0.42;
    vec3 twilightColor = vec3(0.96, 0.48, 0.16) * twilight;

    float diffuse = max(sunDot, 0.0) * 0.92 + 0.08;
    vec3 litDay = surfaceColor * diffuse + vec3(1.0, 0.96, 0.88) * specular + twilightColor;

    float limbHaze = pow(1.0 - max(dot(bumpNormal, viewDir), 0.0), 3.4) * dayFactor;
    vec3 atmosHaze = vec3(0.08, 0.38, 0.82) * limbHaze * 0.38;
    litDay += atmosHaze;

    vec3 litNight = nightColor.rgb * (1.0 - specColor.r * 0.95) * vec3(1.35, 1.15, 0.82) * nightFactor * 1.85;
    vec3 finalColor = mix(litNight, litDay, dayFactor);

    gl_FragColor = vec4(finalColor, 1.0);
  }
`;

// ─── SHADERS: REALISTIC TRANSLUCENT CLOUD LAYER ───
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
    float cloudDensity = dot(cloudSample.rgb, vec3(0.299, 0.587, 0.114));
    float alpha = smoothstep(0.06, 0.90, cloudDensity) * cloudOpacity;

    float cloudTwilight = exp(-pow((sunDot - 0.04) * 4.8, 2.0)) * 0.38;
    vec3 cloudBase = mix(vec3(0.06, 0.08, 0.16), vec3(1.0, 1.0, 1.0), smoothstep(-0.16, 0.26, sunDot));
    cloudBase += vec3(0.95, 0.52, 0.20) * cloudTwilight;

    vec3 cloudLit = cloudBase * cloudLight;
    gl_FragColor = vec4(cloudLit, alpha);
  }
`;

// ─── SHADERS: RAYLEIGH ATMOSPHERIC SCATTERING RIM ───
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

    float fresnel = pow(1.0 - max(dot(normal, viewDir), 0.0), 4.2);
    float sunDot = dot(normal, sunDir);
    float sunFactor = smoothstep(-0.20, 0.45, sunDot);

    vec3 dayRim = vec3(0.05, 0.68, 1.0);
    vec3 nightRim = vec3(0.012, 0.14, 0.38);
    vec3 rimColor = mix(nightRim, dayRim, sunFactor);

    float intensity = fresnel * (0.28 + 1.22 * sunFactor);
    gl_FragColor = vec4(rimColor, 1.0) * intensity * 1.45;
  }
`;

function checkWebGLSupported(): boolean {
  if (typeof window === 'undefined') return true;
  try {
    const testCanvas = document.createElement('canvas');
    return Boolean(testCanvas.getContext('webgl') || testCanvas.getContext('experimental-webgl'));
  } catch {
    return false;
  }
}

export default function InteractiveEarth() {
  const containerRef = useRef<HTMLDivElement>(null);
  const { aqiResult, selectLocation } = useAirData();
  const { profile } = useProfile();

  // Freshness tracking refs for animation loop
  const profileRef = useRef(profile);
  useEffect(() => {
    profileRef.current = profile;
  }, [profile]);

  const aqiResultRef = useRef(aqiResult);
  useEffect(() => {
    aqiResultRef.current = aqiResult;
  }, [aqiResult]);

  const [projectedBadges, setProjectedBadges] = useState<ProjectedCityBadge[]>([]);
  const [showBorders, setShowBorders] = useState(true);
  const [zoomLevel, setZoomLevel] = useState<GeographicZoomLevel>('PLANET');
  const [webglSupported] = useState(checkWebGLSupported);

  // Critical architectural fix: Use refs for animation variables to prevent Three.js remounting
  const isRotatingRef = useRef(true);
  const prefersReducedMotionRef = useRef(false);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const globeGroupRef = useRef<THREE.Group | null>(null);
  const earthMeshRef = useRef<THREE.Mesh | null>(null);
  const graticuleMeshRef = useRef<THREE.LineSegments | null>(null);
  const cloudsMeshRef = useRef<THREE.Mesh | null>(null);

  // Transition and camera target refs
  const isTransitioningRef = useRef(false);
  const isUserInteractingRef = useRef(false);
  const targetRotYRef = useRef(-Math.PI / 1.35);
  const targetRotXRef = useRef(0.22);
  const targetCameraZRef = useRef(230);
  const idleResumeTimerRef = useRef<NodeJS.Timeout | null>(null);
  const lastBadgeUpdateRef = useRef<number>(0);

  // Fixed Cinematic Sun Direction in Camera View Space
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

  // 3D Point on Sphere to Geographic Coordinates
  const vector3ToLatLon = (vec: THREE.Vector3): { lat: number; lon: number } => {
    const norm = vec.clone().normalize();
    const lat = 90 - Math.acos(norm.y) * (180 / Math.PI);
    let lon = (Math.atan2(norm.z, -norm.x) * (180 / Math.PI)) - 180;
    while (lon < -180) lon += 360;
    while (lon > 180) lon -= 360;
    return { lat: Number(lat.toFixed(2)), lon: Number(lon.toFixed(2)) };
  };

  // Helper for AQI color classification aligned with statutory CPCB breakpoints
  const getAqiColor = (aqi: number | undefined | null, explicitColor?: string) => {
    if (explicitColor) {
      const isDark = explicitColor.toLowerCase() === '#7f1d1d' || explicitColor.toLowerCase() === '#ef4444';
      return { bg: explicitColor, border: '#ffffff', text: isDark ? '#ffffff' : '#020617' };
    }
    if (aqi === undefined || aqi === null) return { bg: '#64748b', border: '#94a3b8', text: '#ffffff' };
    const category = getCategoryFromAQI(aqi);
    const color = getCategoryColor(category);
    const isDark = category === 'Severe' || category === 'Very Poor' || category === 'Poor' || category === 'Good';
    return { bg: color, border: category === 'Moderate' ? '#fbbf24' : '#ffffff', text: isDark ? '#ffffff' : '#020617' };
  };

  // Geographic focus transition without teardown
  const navigateToCoordinates = useCallback((lat: number, lon: number, targetZ: number = 195, level: GeographicZoomLevel = 'CITY') => {
    const targetY = -(lon * (Math.PI / 180)) - Math.PI / 2;
    const targetX = Math.max(-0.55, Math.min(0.55, (lat * (Math.PI / 180)) * 0.6));

    targetRotYRef.current = targetY;
    targetRotXRef.current = targetX;
    targetCameraZRef.current = targetZ;
    isTransitioningRef.current = true;
    isRotatingRef.current = false;
    queueMicrotask(() => {
      setZoomLevel(level);
    });

    if (idleResumeTimerRef.current) {
      clearTimeout(idleResumeTimerRef.current);
    }
  }, []);

  // Synchronize when profile location changes externally
  useEffect(() => {
    const lat = profile.location.latitude || 28.6139;
    const lon = profile.location.longitude || 77.2090;
    navigateToCoordinates(lat, lon, 195, 'CITY');
  }, [profile.location.latitude, profile.location.longitude, navigateToCoordinates]);

  // Update borders visibility without remounting scene
  useEffect(() => {
    if (graticuleMeshRef.current) {
      graticuleMeshRef.current.visible = showBorders;
    }
  }, [showBorders]);

  // ─── INITIALIZE THREE.JS SCENE ONCE ON MOUNT ───
  useEffect(() => {
    if (!containerRef.current || !webglSupported) return;
    const container = containerRef.current;

    // Prefers-reduced-motion check for accessible planetary motion
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    prefersReducedMotionRef.current = motionQuery.matches;
    const handleMotionChange = (e: MediaQueryListEvent) => {
      prefersReducedMotionRef.current = e.matches;
    };
    if (motionQuery.addEventListener) {
      motionQuery.addEventListener('change', handleMotionChange);
    }

    const width = container.clientWidth;
    const height = container.clientHeight || 580;

    // 1. Scene & Camera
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

    // 4. Load Planetary Textures
    const textureLoader = new THREE.TextureLoader();
    const dayMap = textureLoader.load('/textures/planets/earth_atmos_2048.jpg');
    const nightMap = textureLoader.load('/textures/planets/earth_lights_2048.png');
    const specularMap = textureLoader.load('/textures/planets/earth_specular_2048.jpg');
    const normalMap = textureLoader.load('/textures/planets/earth_normal_2048.jpg');
    const cloudsMap = textureLoader.load('/textures/planets/earth_clouds_1024.png');

    [dayMap, nightMap, specularMap, normalMap, cloudsMap].forEach((tex) => {
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.ClampToEdgeWrapping;
    });

    // 5. Earth Sphere
    const radius = 60;
    const earthGeometry = new THREE.SphereGeometry(radius, 64, 64);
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
    const earthMesh = new THREE.Mesh(earthGeometry, earthMaterial);
    earthMeshRef.current = earthMesh;
    globeGroup.add(earthMesh);

    // 6. Orbital Coordinate Graticule (Lat/Lon Grid)
    const graticuleGeom = new THREE.BufferGeometry();
    const graticulePoints: number[] = [];
    for (let latDeg = -80; latDeg <= 80; latDeg += 20) {
      const phi = (90 - latDeg) * (Math.PI / 180);
      const rRing = (radius + 0.3) * Math.sin(phi);
      const yRing = (radius + 0.3) * Math.cos(phi);
      for (let lonDeg = 0; lonDeg <= 360; lonDeg += 5) {
        const theta = lonDeg * (Math.PI / 180);
        graticulePoints.push(rRing * Math.cos(theta), yRing, rRing * Math.sin(theta));
      }
    }
    graticuleGeom.setAttribute('position', new THREE.Float32BufferAttribute(graticulePoints, 3));
    const graticuleMaterial = new THREE.LineBasicMaterial({ color: 0x06b6d4, transparent: true, opacity: 0.18 });
    const graticuleMesh = new THREE.LineSegments(graticuleGeom, graticuleMaterial);
    graticuleMeshRef.current = graticuleMesh;
    globeGroup.add(graticuleMesh);

    // 7. Translucent Atmospheric Cloud Sphere
    const cloudsGeom = new THREE.SphereGeometry(radius + 0.85, 48, 48);
    const cloudsMaterial = new THREE.ShaderMaterial({
      vertexShader: cloudVertexShader,
      fragmentShader: cloudFragmentShader,
      uniforms: {
        cloudTexture: { value: cloudsMap },
        sunDirection: { value: sunDirectionView },
        cloudOpacity: { value: 0.32 },
      },
      transparent: true,
      blending: THREE.NormalBlending,
      depthWrite: false,
    });
    const cloudsMesh = new THREE.Mesh(cloudsGeom, cloudsMaterial);
    cloudsMeshRef.current = cloudsMesh;
    globeGroup.add(cloudsMesh);

    // 8. Rayleigh Rim Halo
    const atmosphereGeom = new THREE.SphereGeometry(radius + 4.2, 48, 48);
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
    const atmosphereMesh = new THREE.Mesh(atmosphereGeom, atmosphereMaterial);
    globeGroup.add(atmosphereMesh);

    // 9. Starfield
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
      starColors[i * 3] = 0.88;
      starColors[i * 3 + 1] = 0.94;
      starColors[i * 3 + 2] = 1.0;
    }
    starsGeom.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
    starsGeom.setAttribute('color', new THREE.BufferAttribute(starColors, 3));
    const starsMaterial = new THREE.PointsMaterial({ size: 1.5, vertexColors: true, transparent: true, opacity: 0.85 });
    const starfield = new THREE.Points(starsGeom, starsMaterial);
    scene.add(starfield);

    globeGroup.rotation.y = targetRotYRef.current;
    globeGroup.rotation.x = targetRotXRef.current;

    // 10. Pointer Interaction: Distinct Click vs Drag Detection
    let isDragging = false;
    let dragStartPos = { x: 0, y: 0 };
    let dragStartTime = 0;
    let previousMousePosition = { x: 0, y: 0 };
    const raycaster = new THREE.Raycaster();
    const mouseNDC = new THREE.Vector2();

    const onPointerDown = (e: MouseEvent | TouchEvent) => {
      isDragging = true;
      isUserInteractingRef.current = true;
      isTransitioningRef.current = false;
      isRotatingRef.current = false;

      const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
      const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;

      dragStartPos = { x: clientX, y: clientY };
      previousMousePosition = { x: clientX, y: clientY };
      dragStartTime = performance.now();
    };

    const onPointerMove = (e: MouseEvent | TouchEvent) => {
      if (!isDragging) return;
      const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
      const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;

      const deltaX = clientX - previousMousePosition.x;
      const deltaY = clientY - previousMousePosition.y;

      globeGroup.rotation.y += deltaX * 0.005;
      globeGroup.rotation.x = Math.max(-0.6, Math.min(0.6, globeGroup.rotation.x + deltaY * 0.005));

      previousMousePosition = { x: clientX, y: clientY };
    };

    const onPointerUp = (e: MouseEvent | TouchEvent) => {
      if (!isDragging) return;
      isDragging = false;
      isUserInteractingRef.current = false;

      const clientX = 'changedTouches' in e ? e.changedTouches[0].clientX : (e as MouseEvent).clientX;
      const clientY = 'changedTouches' in e ? e.changedTouches[0].clientY : (e as MouseEvent).clientY;

      const moveDist = Math.hypot(clientX - dragStartPos.x, clientY - dragStartPos.y);
      const duration = performance.now() - dragStartTime;

      // Click detected (threshold: < 7px and < 350ms)
      if (moveDist < 7 && duration < 350 && container && camera && earthMesh) {
        const rect = container.getBoundingClientRect();
        mouseNDC.x = ((clientX - rect.left) / rect.width) * 2 - 1;
        mouseNDC.y = -((clientY - rect.top) / rect.height) * 2 + 1;

        raycaster.setFromCamera(mouseNDC, camera);
        const intersects = raycaster.intersectObject(earthMesh, false);

        if (intersects.length > 0) {
          const hitPoint = intersects[0].point;
          // Transform hitPoint from world space to globe local space
          const localHit = hitPoint.clone();
          globeGroup.worldToLocal(localHit);
          const { lat, lon } = vector3ToLatLon(localHit);

          // Find closest monitoring city within proximity threshold
          let closestCity: GlobalCityPoint | null = null;
          let minDistance = Infinity;

          GLOBAL_MONITORING_CITIES.forEach((city) => {
            const dist = Math.hypot(city.latitude - lat, city.longitude - lon);
            if (dist < minDistance) {
              minDistance = dist;
              closestCity = city;
            }
          });

          if (closestCity && minDistance < 18) {
            selectLocation({
              name: (closestCity as GlobalCityPoint).name,
              country: (closestCity as GlobalCityPoint).country,
              latitude: (closestCity as GlobalCityPoint).latitude,
              longitude: (closestCity as GlobalCityPoint).longitude,
            });
            navigateToCoordinates((closestCity as GlobalCityPoint).latitude, (closestCity as GlobalCityPoint).longitude, 190, 'CITY');
          } else {
            // General continental/surface focus
            navigateToCoordinates(lat, lon, 210, 'COUNTRY');
          }
        }
      }

      if (idleResumeTimerRef.current) {
        clearTimeout(idleResumeTimerRef.current);
      }
      idleResumeTimerRef.current = setTimeout(() => {
        if (!isUserInteractingRef.current && !isTransitioningRef.current) {
          isRotatingRef.current = true;
        }
      }, 7000);
    };

    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      targetCameraZRef.current = Math.max(140, Math.min(290, targetCameraZRef.current + e.deltaY * 0.15));
      isTransitioningRef.current = true;
    };

    container.addEventListener('mousedown', onPointerDown);
    window.addEventListener('mousemove', onPointerMove);
    window.addEventListener('mouseup', onPointerUp);
    container.addEventListener('wheel', onWheel, { passive: false });

    container.addEventListener('touchstart', onPointerDown, { passive: true });
    window.addEventListener('touchmove', onPointerMove, { passive: true });
    window.addEventListener('touchend', onPointerUp);

    // 11. Animation Frame Loop with Smooth Interpolation and Throttled React Badge Updates
    let animId: number;
    const tempVec = new THREE.Vector3();

    const animate = (time: number) => {
      animId = requestAnimationFrame(animate);

      // Smooth Camera Z Lerp
      if (Math.abs(camera.position.z - targetCameraZRef.current) > 0.2) {
        camera.position.z += (targetCameraZRef.current - camera.position.z) * 0.08;
      }

      // Smooth Focus Transition Lerp (Shortest angular path)
      if (isTransitioningRef.current && globeGroup) {
        let diffY = (targetRotYRef.current - globeGroup.rotation.y) % (Math.PI * 2);
        if (diffY < -Math.PI) diffY += Math.PI * 2;
        if (diffY > Math.PI) diffY -= Math.PI * 2;
        const diffX = targetRotXRef.current - globeGroup.rotation.x;

        globeGroup.rotation.y += diffY * 0.048;
        globeGroup.rotation.x += diffX * 0.048;

        if (Math.abs(diffY) < 0.0012 && Math.abs(diffX) < 0.0012 && Math.abs(camera.position.z - targetCameraZRef.current) < 0.5) {
          globeGroup.rotation.y = targetRotYRef.current;
          globeGroup.rotation.x = targetRotXRef.current;
          camera.position.z = targetCameraZRef.current;
          isTransitioningRef.current = false;
        }
      } else if (isRotatingRef.current && globeGroup && !prefersReducedMotionRef.current) {
        globeGroup.rotation.y += 0.0009;
      }

      if (cloudsMesh && !prefersReducedMotionRef.current) {
        cloudsMesh.rotation.y += 0.0013;
      }
      if (starfield && !prefersReducedMotionRef.current) {
        starfield.rotation.y += 0.00015;
      }

      // Throttle Badge Screen Projections: Run at most once every 120ms to prevent 60fps React thrashing
      if (camera && globeGroup && time - lastBadgeUpdateRef.current > 120) {
        lastBadgeUpdateRef.current = time;
        const w = container.clientWidth;
        const h = container.clientHeight || 580;
        const newBadges: ProjectedCityBadge[] = [];

        const currentProfile = profileRef.current;
        const currentAqi = aqiResultRef.current;

        const targetCities: GlobalCityPoint[] = [...GLOBAL_MONITORING_CITIES];

        // Check if selected location from profile is among presets
        const hasPresetMatch = targetCities.some(
          (c) =>
            (currentProfile.location.displayName && currentProfile.location.displayName.toLowerCase().includes(c.name.toLowerCase())) ||
            (Math.abs(currentProfile.location.latitude - c.latitude) < 0.15 && Math.abs(currentProfile.location.longitude - c.longitude) < 0.15)
        );

        // If user selected a custom or searched location not in presets, add dynamic 3D marker
        if (!hasPresetMatch && currentProfile.location?.latitude && currentProfile.location?.longitude) {
          targetCities.push({
            id: 'custom-selected-pin',
            name: currentProfile.location.city || currentProfile.location.displayName.split(',')[0] || 'Selected Station',
            country: currentProfile.location.country || '',
            countryCode: currentProfile.location.country ? currentProfile.location.country.slice(0, 3).toUpperCase() : 'LOC',
            latitude: currentProfile.location.latitude,
            longitude: currentProfile.location.longitude,
            aqi: currentAqi?.aqi ?? 85,
          });
        }

        targetCities.forEach((city) => {
          const localPos = latLonToVector3(city.latitude, city.longitude, radius + 1.2);
          tempVec.copy(localPos);
          tempVec.applyMatrix4(globeGroup.matrixWorld);

          const toCamera = camera.position.clone().sub(tempVec).normalize();
          const normal = tempVec.clone().normalize();
          const isFrontFacing = normal.dot(toCamera) > 0.05;

          if (isFrontFacing) {
            tempVec.project(camera);
            const screenX = (tempVec.x * 0.5 + 0.5) * w;
            const screenY = (-(tempVec.y * 0.5) + 0.5) * h;
            const dist = camera.position.distanceTo(tempVec);
            const scale = Math.max(0.75, Math.min(1.15, 230 / dist));

            newBadges.push({ city, x: screenX, y: screenY, visible: true, scale });
          }
        });

        setProjectedBadges(newBadges);
      }

      renderer.render(scene, camera);
    };

    animate(performance.now());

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
      if (motionQuery.removeEventListener) {
        motionQuery.removeEventListener('change', handleMotionChange);
      }
      window.removeEventListener('resize', handleResize);
      container.removeEventListener('mousedown', onPointerDown);
      window.removeEventListener('mousemove', onPointerMove);
      window.removeEventListener('mouseup', onPointerUp);
      container.removeEventListener('wheel', onWheel);
      container.removeEventListener('touchstart', onPointerDown);
      window.removeEventListener('touchmove', onPointerMove);
      window.removeEventListener('touchend', onPointerUp);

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
  }, [navigateToCoordinates, selectLocation, sunDirectionView, webglSupported]);

  // Keyboard navigation
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!globeGroupRef.current) return;
    switch (e.key) {
      case 'ArrowLeft':
        globeGroupRef.current.rotation.y -= 0.08;
        isRotatingRef.current = false;
        break;
      case 'ArrowRight':
        globeGroupRef.current.rotation.y += 0.08;
        isRotatingRef.current = false;
        break;
      case 'ArrowUp':
        globeGroupRef.current.rotation.x = Math.min(0.6, globeGroupRef.current.rotation.x + 0.08);
        isRotatingRef.current = false;
        break;
      case 'ArrowDown':
        globeGroupRef.current.rotation.x = Math.max(-0.6, globeGroupRef.current.rotation.x - 0.08);
        isRotatingRef.current = false;
        break;
      case '+':
      case '=':
        targetCameraZRef.current = Math.max(140, targetCameraZRef.current - 25);
        isTransitioningRef.current = true;
        break;
      case '-':
      case '_':
        targetCameraZRef.current = Math.min(290, targetCameraZRef.current + 25);
        isTransitioningRef.current = true;
        break;
      case 'Escape':
        targetCameraZRef.current = 230;
        setZoomLevel('PLANET');
        isTransitioningRef.current = true;
        break;
    }
  };

  const handleZoom = (dir: 'in' | 'out') => {
    const delta = dir === 'in' ? -35 : 35;
    targetCameraZRef.current = Math.max(140, Math.min(290, targetCameraZRef.current + delta));
    isTransitioningRef.current = true;
  };

  const handleResetPlanet = () => {
    targetCameraZRef.current = 230;
    setZoomLevel('PLANET');
    isRotatingRef.current = true;
    isTransitioningRef.current = true;
  };

  if (!webglSupported) {
    return (
      <div className="relative w-full h-[440px] sm:h-[520px] lg:h-[620px] rounded-[32px] overflow-hidden bg-[#040816] flex flex-col items-center justify-center p-8 text-center border border-slate-800">
        <AlertCircle className="w-10 h-10 text-cyan-400 mb-3" />
        <h3 className="text-lg font-bold text-white">Planetary WebGL Acceleration Unavailable</h3>
        <p className="text-xs text-slate-400 max-w-md mt-1">
          Your browser environment does not support WebGL hardware rendering. Switching to 2D Atmospheric telemetry mode.
        </p>
      </div>
    );
  }

  return (
    <div
      tabIndex={0}
      role="region"
      aria-label="Interactive 3D Earth planetary environmental observation globe"
      onKeyDown={handleKeyDown}
      className="relative w-full h-[440px] sm:h-[520px] lg:h-[620px] rounded-[32px] overflow-hidden bg-[#040816] select-none touch-pan-y shadow-2xl border border-cyan-500/20 focus:outline-none focus:ring-1 focus:ring-cyan-500/40"
    >
      {/* ─── REALISTIC SUN LIGHT GLINT & ANAMORPHIC FLARE (TOP-LEFT) ─── */}
      <div className="absolute -top-16 -left-16 w-80 h-80 pointer-events-none z-10">
        <div className="w-full h-full rounded-full bg-[radial-gradient(circle,rgba(255,255,255,0.92)_0%,rgba(253,224,71,0.45)_25%,rgba(56,189,248,0.2)_55%,transparent_75%)] blur-2xl" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[460px] h-1.5 bg-gradient-to-r from-transparent via-amber-200/50 to-transparent rotate-[25deg] blur-[1px]" />
      </div>

      {/* ─── 3D WEBGL EARTH CANVAS ─── */}
      <div ref={containerRef} className="w-full h-full cursor-grab active:cursor-grabbing" />

      {/* ─── PINNED CIRCULAR BADGES OVER CITIES (OCCLUSION PROTECTED) ─── */}
      <div className="absolute inset-0 pointer-events-none z-20">
        {projectedBadges.map(({ city, x, y, scale }) => {
          const isSelected =
            city.id === 'custom-selected-pin' ||
            profile.location.displayName.toLowerCase().includes(city.name.toLowerCase()) ||
            (Math.abs(profile.location.latitude - city.latitude) < 0.2 && Math.abs(profile.location.longitude - city.longitude) < 0.2);

          const displayAqi = isSelected && aqiResult?.aqi !== undefined && aqiResult?.aqi !== null
            ? aqiResult.aqi
            : city.aqi;

          const displayColorCode = isSelected && aqiResult?.colorCode
            ? aqiResult.colorCode
            : undefined;

          const { bg, border, text } = getAqiColor(displayAqi, displayColorCode);

          return (
            <div
              key={city.id}
              role="button"
              tabIndex={0}
              aria-label={`${city.name}, ${city.country}: ${isSelected ? 'Live CPCB ' : ''}AQI ${displayAqi}`}
              style={{
                transform: `translate(${x}px, ${y}px) translate(-50%, -50%) scale(${scale})`,
                transition: 'transform 0.08s ease-out',
              }}
              className="absolute top-0 left-0 pointer-events-auto cursor-pointer group focus:outline-none focus:ring-2 focus:ring-cyan-400 rounded-full"
              onClick={(e) => {
                e.stopPropagation();
                if (city.id !== 'custom-selected-pin') {
                  selectLocation({
                    name: city.name,
                    country: city.country,
                    latitude: city.latitude,
                    longitude: city.longitude,
                  });
                }
                navigateToCoordinates(city.latitude, city.longitude, 190, 'CITY');
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  e.stopPropagation();
                  if (city.id !== 'custom-selected-pin') {
                    selectLocation({
                      name: city.name,
                      country: city.country,
                      latitude: city.latitude,
                      longitude: city.longitude,
                    });
                  }
                  navigateToCoordinates(city.latitude, city.longitude, 190, 'CITY');
                }
              }}
            >
              {/* Pulsing ring on selected city */}
              {isSelected && (
                <div
                  style={{ borderColor: bg }}
                  className="absolute -inset-2 rounded-full border-2 animate-ping opacity-75 pointer-events-none"
                />
              )}

              {/* Numbered Circular Badge */}
              <div
                style={{ backgroundColor: bg, borderColor: border, color: text }}
                className={`w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center font-black text-[11px] sm:text-xs shadow-lg border-2 transition-transform group-hover:scale-125 ${isSelected ? 'ring-4 ring-cyan-400/40 scale-110' : ''
                  }`}
              >
                {displayAqi !== undefined && displayAqi !== null ? displayAqi : '--'}
              </div>

              {/* City Label Popup on Hover or Selection */}
              <div
                className={`absolute left-1/2 -translate-x-1/2 bottom-full mb-1.5 px-2 py-0.5 rounded-md bg-slate-900/90 text-[10px] font-bold text-white whitespace-nowrap border border-slate-700/80 shadow-md backdrop-blur-sm pointer-events-none transition-opacity ${isSelected ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
                  }`}
              >
                {city.name} {city.countryCode ? `(${city.countryCode})` : ''}
              </div>
            </div>
          );
        })}
      </div>

      {/* ─── HIERARCHICAL NAVIGATION BREADCRUMB STRIP (TOP) ─── */}
      <div className="absolute top-4 left-4 z-30 flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-900/85 backdrop-blur-md border border-slate-700/60 text-[11px] font-mono text-slate-300 shadow-lg">
        <button
          onClick={handleResetPlanet}
          aria-label="Reset planetary orbit and view"
          className="hover:text-cyan-400 transition-colors flex items-center gap-1"
        >
          <Compass className="w-3.5 h-3.5 text-cyan-400" />
          <span>Planet Earth</span>
        </button>
        <span className="text-slate-500">/</span>
        <span className="text-slate-200">{profile.location.country || 'Global'}</span>
        <span className="text-slate-500">/</span>
        <span className="text-cyan-300 font-bold">{profile.location.city}</span>
        <span className="px-1.5 py-0.2 rounded bg-cyan-500/20 text-cyan-300 text-[9px] uppercase font-bold tracking-wider">
          {zoomLevel}
        </span>
      </div>

      {/* ─── RESTRAINED PLANETARY CONTROL PALETTE (BOTTOM-RIGHT) ─── */}
      <div className="absolute bottom-4 right-4 z-30 flex items-center gap-1.5 p-1 rounded-2xl bg-slate-900/85 backdrop-blur-md border border-slate-700/60 shadow-lg text-slate-300">
        <button
          onClick={() => handleZoom('in')}
          aria-label="Zoom in closer to planetary surface"
          title="Zoom in closer to planetary surface"
          className="p-2 rounded-xl hover:bg-slate-800 hover:text-white transition-colors"
        >
          <ZoomIn className="w-4 h-4" />
        </button>
        <button
          onClick={() => handleZoom('out')}
          aria-label="Zoom out to whole planet view"
          title="Zoom out to whole planet view"
          className="p-2 rounded-xl hover:bg-slate-800 hover:text-white transition-colors"
        >
          <ZoomOut className="w-4 h-4" />
        </button>
        <button
          onClick={() => setShowBorders((prev) => !prev)}
          aria-label="Toggle orbital coordinate grid"
          aria-pressed={showBorders}
          title="Toggle Lat/Lon Orbital Grid"
          className={`p-2 rounded-xl transition-colors ${showBorders ? 'bg-cyan-500/20 text-cyan-300' : 'hover:bg-slate-800'}`}
        >
          <Layers className="w-4 h-4" />
        </button>
        <button
          onClick={handleResetPlanet}
          aria-label="Reset planetary orbit and view"
          title="Reset globe rotation and orbit"
          className="p-2 rounded-xl hover:bg-slate-800 hover:text-white transition-colors"
        >
          <RotateCw className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
