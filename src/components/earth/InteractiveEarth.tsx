'use client';

import React, { useEffect, useRef, useState, useMemo, useCallback } from 'react';
import Link from 'next/link';
import * as THREE from 'three';
import { GLOBAL_MONITORING_CITIES, GlobalCityPoint } from '../../lib/data/globalCities';
import { getCategoryFromAQI, getCategoryColor } from '../../lib/aqi/cpcb';
import { useAirData } from '../../lib/context/AirDataContext';
import { useProfile } from '../../lib/context/ProfileContext';
import {
  getResolvedBadgeViewModel,
  buildDynamicSelectedPin,
  isLocationSelected,
  isValidCoordinate,
} from '../../lib/environmental-data/selectors';
import { GlobeLayerKey, resolveLayerReading } from '../../lib/environmental-data/globeControls';
import { HourlyForecastItem } from '../../types/air';
import {
  RotateCw,
  Compass,
  Layers,
  ZoomIn,
  ZoomOut,
  AlertCircle,
  Globe2,
  Map as MapIcon,
} from 'lucide-react';

export type GeographicZoomLevel = 'PLANET' | 'CONTINENT' | 'COUNTRY' | 'CITY' | 'STATION';

// Frame-rate-independent angular velocity targets (radians per second)
const EARTH_ROTATION_RAD_PER_SEC = 0.012;
const CLOUD_ROTATION_RAD_PER_SEC = 0.004;

// Exponential damping rates (1/sec)
const CAMERA_ZOOM_DAMPING = 4.6;
const FOCUS_TRANSITION_DAMPING = 2.4;
const DRAG_FOLLOW_DAMPING = 16.0;
const DRAG_INERTIA_DAMPING = 4.2;
const AUTO_ROTATE_RAMP_DAMPING = 1.4;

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
    vec3 bumpNormal = normalize(normal + vec3((normalTex.r - 0.5) * 0.52, (normalTex.g - 0.5) * 0.52, 0.0));

    float sunDot = dot(bumpNormal, sunDir);
    float dayFactor = smoothstep(-0.20, 0.24, sunDot);
    float nightFactor = 1.0 - smoothstep(-0.26, 0.14, sunDot);

    vec4 dayColor = texture2D(dayTexture, vUv);
    vec4 nightColor = texture2D(nightTexture, vUv);
    vec4 specColor = texture2D(specularMap, vUv);

    float isWater = smoothstep(0.18, 0.82, specColor.r);

    vec3 oceanColor = mix(dayColor.rgb, vec3(0.015, 0.06, 0.18), 0.30);
    vec3 landColor = mix(dayColor.rgb, dayColor.rgb * vec3(1.04, 1.05, 0.98), 0.22);
    vec3 surfaceColor = mix(landColor, oceanColor, isWater);

    // Subtle cloud shadow projection on daytime terrain/ocean
    vec2 shadowOffset = -sunDir.xy * 0.0032;
    float cloudShadowSample = texture2D(cloudTexture, vUv + shadowOffset).r;
    float shadowFactor = 1.0 - smoothstep(0.12, 0.84, cloudShadowSample) * 0.24 * dayFactor;
    surfaceColor *= shadowFactor;

    // Ocean Fresnel & sun specular glint (smoothly filtered to avoid texture block artifacts)
    float fresnelOcean = 0.04 + 0.96 * pow(1.0 - max(dot(bumpNormal, viewDir), 0.0), 5.0);
    vec3 halfVector = normalize(sunDir + viewDir);
    float specAngle = max(dot(bumpNormal, halfVector), 0.0);
    float specular = pow(specAngle, 26.0) * isWater * (0.75 * fresnelOcean) * dayFactor;

    // Warm atmospheric terminator twilight band
    float twilight = exp(-pow((sunDot - 0.02) * 5.8, 2.0)) * 0.36;
    vec3 twilightColor = vec3(0.95, 0.48, 0.18) * twilight;

    float diffuse = max(sunDot, 0.0) * 0.92 + 0.08;
    vec3 litDay = surfaceColor * diffuse + vec3(1.0, 0.96, 0.88) * specular + twilightColor;

    // Atmospheric limb scattering haze
    float limbHaze = pow(1.0 - max(dot(bumpNormal, viewDir), 0.0), 3.3) * dayFactor;
    vec3 atmosHaze = vec3(0.10, 0.44, 0.92) * limbHaze * 0.42;
    litDay += atmosHaze;

    // Crisp city illumination on the night hemisphere
    vec3 litNight = nightColor.rgb * (1.0 - isWater * 0.95) * vec3(1.4, 1.18, 0.82) * nightFactor * 2.0;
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
    float cloudLight = max(sunDot, 0.0) * 0.88 + 0.07;

    vec4 cloudSample = texture2D(cloudTexture, vUv);
    float cloudDensity = dot(cloudSample.rgb, vec3(0.299, 0.587, 0.114));
    float alpha = smoothstep(0.08, 0.90, cloudDensity) * cloudOpacity;

    float cloudTwilight = exp(-pow((sunDot - 0.04) * 4.8, 2.0)) * 0.32;
    vec3 cloudBase = mix(vec3(0.05, 0.08, 0.16), vec3(1.0, 1.0, 1.0), smoothstep(-0.16, 0.26, sunDot));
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

    float fresnel = pow(1.0 - max(dot(normal, viewDir), 0.0), 4.0);
    float sunDot = dot(normal, sunDir);
    float sunFactor = smoothstep(-0.22, 0.45, sunDot);

    vec3 dayRim = vec3(0.12, 0.65, 1.0);
    vec3 nightRim = vec3(0.02, 0.16, 0.44);
    vec3 rimColor = mix(nightRim, dayRim, sunFactor);

    float intensity = fresnel * (0.28 + 1.15 * sunFactor);
    gl_FragColor = vec4(rimColor, 1.0) * intensity * 1.35;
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

function latLonToVector3Into(lat: number, lon: number, radius: number, out: THREE.Vector3): THREE.Vector3 {
  const phi = (90 - lat) * (Math.PI / 180);
  const theta = (lon + 180) * (Math.PI / 180);
  out.x = -(radius * Math.sin(phi) * Math.cos(theta));
  out.z = radius * Math.sin(phi) * Math.sin(theta);
  out.y = radius * Math.cos(phi);
  return out;
}

function vector3ToLatLon(vec: THREE.Vector3): { lat: number; lon: number } {
  const norm = vec.clone().normalize();
  const lat = 90 - Math.acos(Math.max(-1, Math.min(1, norm.y))) * (180 / Math.PI);
  let lon = (Math.atan2(norm.z, -norm.x) * (180 / Math.PI)) - 180;
  while (lon < -180) lon += 360;
  while (lon > 180) lon -= 360;
  return { lat: Number(lat.toFixed(2)), lon: Number(lon.toFixed(2)) };
}

export interface InteractiveEarthProps {
  activeLayer?: GlobeLayerKey;
  forecastItem?: HourlyForecastItem | null;
}

export default function InteractiveEarth({
  activeLayer = 'aqi',
  forecastItem = null,
}: InteractiveEarthProps = {}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const { aqiResult, selectLocation, isDemonstrationData, readingStatus } = useAirData();
  const { profile } = useProfile();

  const layerReading = useMemo(
    () => resolveLayerReading(aqiResult, activeLayer, forecastItem),
    [aqiResult, activeLayer, forecastItem]
  );

  // Stable refs for animation loop access without re-mounting WebGL
  const profileRef = useRef(profile);
  useEffect(() => {
    profileRef.current = profile;
  }, [profile]);

  const aqiResultRef = useRef(aqiResult);
  useEffect(() => {
    aqiResultRef.current = aqiResult;
  }, [aqiResult]);

  const selectLocationRef = useRef(selectLocation);
  useEffect(() => {
    selectLocationRef.current = selectLocation;
  }, [selectLocation]);

  const [showBorders, setShowBorders] = useState(true);
  const [zoomLevel, setZoomLevel] = useState<GeographicZoomLevel>('PLANET');
  const [webglSupported] = useState(checkWebGLSupported);
  const [contextLost, setContextLost] = useState(false);
  const [texturesReady, setTexturesReady] = useState(false);
  const [hoveredCityId, setHoveredCityId] = useState<string | null>(null);

  // Critical architectural stability refs (one renderer, one loop, zero per-frame React state)
  const isRotatingRef = useRef(true);
  const autoRotateBlendRef = useRef(1);
  const prefersReducedMotionRef = useRef(false);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const globeGroupRef = useRef<THREE.Group | null>(null);
  const graticuleMeshRef = useRef<THREE.LineSegments | null>(null);
  const orbitalGroupRef = useRef<THREE.Group | null>(null);

  // Transition & inertia refs (Quaternion target for shortest-arc slerp)
  const isTransitioningRef = useRef(false);
  const isUserInteractingRef = useRef(false);
  const targetRotYRef = useRef(-Math.PI / 1.35);
  const targetRotXRef = useRef(0.22);
  const targetQuatRef = useRef(new THREE.Quaternion().setFromEuler(new THREE.Euler(0.22, -Math.PI / 1.35, 0, 'YXZ')));
  const targetCameraZRef = useRef(238);
  const dragVelocityRef = useRef({ x: 0, y: 0 });
  const idleResumeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Marker DOM refs updated directly inside rAF at full display refresh rate
  const badgeElsRef = useRef<Map<string, HTMLDivElement>>(new Map());

  // Compute the stable list of cities (19 presets + optional dynamic custom pin)
  const targetCities = useMemo<GlobalCityPoint[]>(() => {
    const list: GlobalCityPoint[] = [...GLOBAL_MONITORING_CITIES];
    const hasPresetMatch = list.some((c) => isLocationSelected(c, profile.location));
    if (!hasPresetMatch && isValidCoordinate(profile.location?.latitude, profile.location?.longitude)) {
      const dynamicPin = buildDynamicSelectedPin(profile.location, aqiResult);
      if (dynamicPin) {
        list.push(dynamicPin);
      }
    }
    return list;
  }, [profile.location, aqiResult]);

  const targetCitiesRef = useRef(targetCities);
  useEffect(() => {
    targetCitiesRef.current = targetCities;
  }, [targetCities]);

  // Fixed Cinematic Sun Direction in Camera View Space
  const sunDirectionView = useMemo(() => new THREE.Vector3(-1.0, 0.42, 0.78).normalize(), []);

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

  // Smooth shortest-path Quaternion focus transition without teardown
  const navigateToCoordinates = useCallback((lat: number, lon: number, targetZ: number = 214, level: GeographicZoomLevel = 'CITY') => {
    const targetY = -(lon * (Math.PI / 180)) - Math.PI / 2;
    const targetX = Math.max(-0.55, Math.min(0.55, (lat * (Math.PI / 180)) * 0.6));

    targetRotYRef.current = targetY;
    targetRotXRef.current = targetX;
    targetQuatRef.current.setFromEuler(new THREE.Euler(targetX, targetY, 0, 'YXZ'));
    targetCameraZRef.current = targetZ;
    dragVelocityRef.current = { x: 0, y: 0 };
    isTransitioningRef.current = true;
    isRotatingRef.current = false;
    autoRotateBlendRef.current = 0;

    queueMicrotask(() => {
      setZoomLevel(level);
    });

    if (idleResumeTimerRef.current) {
      clearTimeout(idleResumeTimerRef.current);
    }
    idleResumeTimerRef.current = setTimeout(() => {
      if (!isUserInteractingRef.current && !isTransitioningRef.current) {
        isRotatingRef.current = true;
      }
    }, 8000);
  }, []);

  const navigateToCoordinatesRef = useRef(navigateToCoordinates);
  useEffect(() => {
    navigateToCoordinatesRef.current = navigateToCoordinates;
  }, [navigateToCoordinates]);

  // Synchronize when profile location changes externally
  useEffect(() => {
    const lat = isValidCoordinate(profile.location.latitude, profile.location.longitude)
      ? profile.location.latitude
      : 28.6139;
    const lon = isValidCoordinate(profile.location.latitude, profile.location.longitude)
      ? profile.location.longitude
      : 77.2090;
    navigateToCoordinates(lat, lon, 214, 'CITY');
  }, [profile.location.latitude, profile.location.longitude, navigateToCoordinates]);

  // Update orbital grid & satellite path visibility without remounting scene
  useEffect(() => {
    if (graticuleMeshRef.current) {
      graticuleMeshRef.current.visible = showBorders;
    }
    if (orbitalGroupRef.current) {
      orbitalGroupRef.current.visible = showBorders;
    }
  }, [showBorders]);

  // ─── INITIALIZE THREE.JS SCENE ONCE ON MOUNT ───
  useEffect(() => {
    if (!containerRef.current || !webglSupported) return;
    const container = containerRef.current;

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    prefersReducedMotionRef.current = motionQuery.matches;
    const handleMotionChange = (e: MediaQueryListEvent) => {
      prefersReducedMotionRef.current = e.matches;
    };
    if (motionQuery.addEventListener) {
      motionQuery.addEventListener('change', handleMotionChange);
    }

    let lastWidth = container.clientWidth || 640;
    let lastHeight = container.clientHeight || 580;

    // 1. Scene & Camera
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(39, lastWidth / lastHeight, 0.1, 1000);
    camera.position.set(0, 0, targetCameraZRef.current);
    cameraRef.current = camera;

    // 2. High-Performance WebGL Renderer
    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setSize(lastWidth, lastHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, lastWidth < 640 ? 1.5 : 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    const handleContextLost = (event: Event) => {
      event.preventDefault();
      setContextLost(true);
    };
    renderer.domElement.addEventListener('webglcontextlost', handleContextLost);

    // 3. Globe Master Group
    const globeGroup = new THREE.Group();
    scene.add(globeGroup);
    globeGroupRef.current = globeGroup;

    // 4. Load Planetary Textures with LoadingManager, ColorSpace & Anisotropy
    const loadingManager = new THREE.LoadingManager();
    loadingManager.onLoad = () => {
      setTexturesReady(true);
    };
    const textureLoader = new THREE.TextureLoader(loadingManager);
    const maxAniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    const onTextureError = () => {
      setContextLost(true);
    };
    const dayMap = textureLoader.load('/textures/planets/earth_atmos_2048.jpg', undefined, undefined, onTextureError);
    const nightMap = textureLoader.load('/textures/planets/earth_lights_2048.png');
    const specularMap = textureLoader.load('/textures/planets/earth_specular_2048.jpg');
    const normalMap = textureLoader.load('/textures/planets/earth_normal_2048.jpg');
    const cloudsMap = textureLoader.load('/textures/planets/earth_clouds_1024.png');

    [dayMap, nightMap, cloudsMap].forEach((tex) => {
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.ClampToEdgeWrapping;
      tex.anisotropy = maxAniso;
    });

    [specularMap, normalMap].forEach((tex) => {
      tex.colorSpace = THREE.NoColorSpace;
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.ClampToEdgeWrapping;
      tex.anisotropy = maxAniso;
    });

    // 5. Earth Sphere
    const radius = 60;
    const earthGeometry = new THREE.SphereGeometry(radius, 72, 72);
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
    earthMesh.renderOrder = 1;
    globeGroup.add(earthMesh);

    // 6. Orbital Coordinate Graticule (Lat/Lon Grid)
    const graticuleGeom = new THREE.BufferGeometry();
    const graticulePoints: number[] = [];
    for (let latDeg = -80; latDeg <= 80; latDeg += 20) {
      const phi = (90 - latDeg) * (Math.PI / 180);
      const rRing = (radius + 0.35) * Math.sin(phi);
      const yRing = (radius + 0.35) * Math.cos(phi);
      for (let lonDeg = 0; lonDeg <= 360; lonDeg += 5) {
        const theta = lonDeg * (Math.PI / 180);
        graticulePoints.push(rRing * Math.cos(theta), yRing, rRing * Math.sin(theta));
      }
    }
    graticuleGeom.setAttribute('position', new THREE.Float32BufferAttribute(graticulePoints, 3));
    const graticuleMaterial = new THREE.LineBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.14 });
    const graticuleMesh = new THREE.LineSegments(graticuleGeom, graticuleMaterial);
    graticuleMesh.renderOrder = 2;
    graticuleMeshRef.current = graticuleMesh;
    globeGroup.add(graticuleMesh);

    // 7. Translucent Atmospheric Cloud Sphere
    const cloudsGeom = new THREE.SphereGeometry(radius + 0.9, 56, 56);
    const cloudsMaterial = new THREE.ShaderMaterial({
      vertexShader: cloudVertexShader,
      fragmentShader: cloudFragmentShader,
      uniforms: {
        cloudTexture: { value: cloudsMap },
        sunDirection: { value: sunDirectionView },
        cloudOpacity: { value: 0.30 },
      },
      transparent: true,
      blending: THREE.NormalBlending,
      depthWrite: false,
    });
    const cloudsMesh = new THREE.Mesh(cloudsGeom, cloudsMaterial);
    cloudsMesh.renderOrder = 3;
    globeGroup.add(cloudsMesh);

    // 8. Rayleigh Rim Halo
    const atmosphereGeom = new THREE.SphereGeometry(radius + 4.4, 56, 56);
    const atmosphereMaterial = new THREE.ShaderMaterial({
      vertexShader: atmosphereVertexShader,
      fragmentShader: atmosphereFragmentShader,
      uniforms: {
        sunDirection: { value: sunDirectionView },
      },
      blending: THREE.AdditiveBlending,
      side: THREE.BackSide,
      transparent: true,
      depthTest: true,
      depthWrite: false,
    });
    const atmosphereMesh = new THREE.Mesh(atmosphereGeom, atmosphereMaterial);
    atmosphereMesh.renderOrder = 4;
    globeGroup.add(atmosphereMesh);

    // 9. Stationary Deep-Space Starfield
    const starsGeom = new THREE.BufferGeometry();
    const starCount = 1100;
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
    const starsMaterial = new THREE.PointsMaterial({ size: 1.4, vertexColors: true, transparent: true, opacity: 0.72 });
    const starfield = new THREE.Points(starsGeom, starsMaterial);
    starfield.renderOrder = 0;
    scene.add(starfield);

    // 9b. Subtle Inclined Orbital Data Paths & Satellite Indicators (Model 5)
    const orbitalGroup = new THREE.Group();
    const orbitRadiusA = radius + 7.4;
    const orbitRadiusB = radius + 9.2;
    const makeOrbitRing = (r: number, tiltX: number, tiltZ: number) => {
      const pts: number[] = [];
      for (let deg = 0; deg <= 360; deg += 4) {
        const rad = (deg * Math.PI) / 180;
        const nextRad = ((deg + 4) * Math.PI) / 180;
        pts.push(r * Math.cos(rad), 0, r * Math.sin(rad));
        pts.push(r * Math.cos(nextRad), 0, r * Math.sin(nextRad));
      }
      const geom = new THREE.BufferGeometry();
      geom.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
      const mat = new THREE.LineBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.14 });
      const line = new THREE.LineSegments(geom, mat);
      line.rotation.set(tiltX, 0, tiltZ);
      return { line, geom, mat };
    };

    const orbitA = makeOrbitRing(orbitRadiusA, 0.42, 0.18);
    const orbitB = makeOrbitRing(orbitRadiusB, -0.35, 0.52);
    orbitalGroup.add(orbitA.line);
    orbitalGroup.add(orbitB.line);

    const satGeom = new THREE.SphereGeometry(0.65, 10, 10);
    const satMat = new THREE.MeshBasicMaterial({ color: 0x7dd3fc, transparent: true, opacity: 0.9 });
    const satA = new THREE.Mesh(satGeom, satMat);
    const satB = new THREE.Mesh(satGeom, satMat);
    orbitA.line.add(satA);
    orbitB.line.add(satB);
    orbitalGroupRef.current = orbitalGroup;
    scene.add(orbitalGroup);

    globeGroup.rotation.order = 'YXZ';
    globeGroup.rotation.y = targetRotYRef.current;
    globeGroup.rotation.x = targetRotXRef.current;

    // 10. Unified Pointer Interaction with Pointer Capture, Pinch-to-Zoom, Damped Following & Smooth Inertia
    let activePointerId: number | null = null;
    const activePointers = new Map<number, { x: number; y: number }>();
    let lastPinchDist: number | null = null;
    let dragStartPos = { x: 0, y: 0 };
    let dragStartTime = 0;
    let previousPointerPos = { x: 0, y: 0 };
    let lastMoveTime = 0;
    let dragTargetRotX = globeGroup.rotation.x;
    let dragTargetRotY = globeGroup.rotation.y;
    const raycaster = new THREE.Raycaster();
    const mouseNDC = new THREE.Vector2();

    const onPointerDown = (e: PointerEvent) => {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (activePointers.size === 2) {
        const pts = Array.from(activePointers.values());
        lastPinchDist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
        isUserInteractingRef.current = false;
        return;
      }
      activePointerId = e.pointerId;
      isUserInteractingRef.current = true;
      isTransitioningRef.current = false;
      isRotatingRef.current = false;
      autoRotateBlendRef.current = 0;
      dragVelocityRef.current = { x: 0, y: 0 };
      dragTargetRotX = globeGroup.rotation.x;
      dragTargetRotY = globeGroup.rotation.y;

      dragStartPos = { x: e.clientX, y: e.clientY };
      previousPointerPos = { x: e.clientX, y: e.clientY };
      dragStartTime = performance.now();
      lastMoveTime = dragStartTime;

      try {
        container.setPointerCapture(e.pointerId);
      } catch {
        // Ignore if capture is unsupported in synthetic environments
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (activePointers.has(e.pointerId)) {
        activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      }
      if (activePointers.size === 2) {
        const pts = Array.from(activePointers.values());
        const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
        if (lastPinchDist !== null) {
          const pinchDelta = lastPinchDist - dist;
          targetCameraZRef.current = Math.max(142, Math.min(285, targetCameraZRef.current + pinchDelta * 0.35));
        }
        lastPinchDist = dist;
        return;
      }
      if (activePointerId !== e.pointerId || !isUserInteractingRef.current) return;
      const now = performance.now();
      const dtMove = Math.max(0.008, (now - lastMoveTime) / 1000);

      const deltaX = e.clientX - previousPointerPos.x;
      const deltaY = e.clientY - previousPointerPos.y;

      // Symmetric zoom-proportional sensitivity for horizontal & vertical dragging
      const sensitivity = 0.0042 * (camera.position.z / 238);
      const rotStepY = deltaX * sensitivity;
      const rotStepX = deltaY * sensitivity;

      dragTargetRotY += rotStepY;
      dragTargetRotX = Math.max(-1.15, Math.min(1.15, dragTargetRotX + rotStepX));

      // Low-pass filtered angular velocity prevents release jitter or opposite-direction flicks
      const instVelY = Math.max(-2.2, Math.min(2.2, rotStepY / dtMove));
      const instVelX = Math.max(-1.6, Math.min(1.6, rotStepX / dtMove));
      dragVelocityRef.current.y = dragVelocityRef.current.y * 0.65 + instVelY * 0.35;
      dragVelocityRef.current.x = dragVelocityRef.current.x * 0.65 + instVelX * 0.35;

      previousPointerPos = { x: e.clientX, y: e.clientY };
      lastMoveTime = now;
    };

    const onPointerUp = (e: PointerEvent) => {
      activePointers.delete(e.pointerId);
      if (activePointers.size < 2) {
        lastPinchDist = null;
      }
      if (activePointerId !== e.pointerId) return;
      activePointerId = null;
      isUserInteractingRef.current = false;

      // Zero out inertia if pointer paused before release
      if (performance.now() - lastMoveTime > 70) {
        dragVelocityRef.current = { x: 0, y: 0 };
      }

      try {
        if (container.hasPointerCapture(e.pointerId)) {
          container.releasePointerCapture(e.pointerId);
        }
      } catch {
        // Ignore
      }

      const moveDist = Math.hypot(e.clientX - dragStartPos.x, e.clientY - dragStartPos.y);
      const duration = performance.now() - dragStartTime;

      // Click detected (threshold: < 7px and < 350ms)
      if (moveDist < 7 && duration < 350) {
        dragVelocityRef.current = { x: 0, y: 0 };
        const rect = container.getBoundingClientRect();
        mouseNDC.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        mouseNDC.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

        raycaster.setFromCamera(mouseNDC, camera);
        const intersects = raycaster.intersectObject(earthMesh, false);

        if (intersects.length > 0) {
          const hitPoint = intersects[0].point;
          const localHit = hitPoint.clone();
          globeGroup.worldToLocal(localHit);
          const { lat, lon } = vector3ToLatLon(localHit);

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
            const matched = closestCity as GlobalCityPoint;
            selectLocationRef.current({
              name: matched.name,
              country: matched.country,
              latitude: matched.latitude,
              longitude: matched.longitude,
            });
            navigateToCoordinatesRef.current(matched.latitude, matched.longitude, 214, 'CITY');
          } else {
            navigateToCoordinatesRef.current(lat, lon, 224, 'COUNTRY');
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
      }, 4500);
    };

    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      targetCameraZRef.current = Math.max(142, Math.min(285, targetCameraZRef.current + e.deltaY * 0.12));
    };

    container.addEventListener('pointerdown', onPointerDown);
    container.addEventListener('pointermove', onPointerMove);
    container.addEventListener('pointerup', onPointerUp);
    container.addEventListener('pointercancel', onPointerUp);
    container.addEventListener('wheel', onWheel, { passive: false });

    // 11. Single Controlled Delta-Time Animation Loop (Zero React Re-renders Per Frame)
    let animId = 0;
    let lastFrameTime = performance.now();

    // Reset clock on tab visibility return so delta-time never spikes
    const handleVisibilityChange = () => {
      if (!document.hidden) {
        lastFrameTime = performance.now();
      }
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);

    // Pre-allocated scratch objects (Zero GC / allocation overhead inside rAF)
    const scratchLocal = new THREE.Vector3();
    const scratchWorld = new THREE.Vector3();
    const scratchToCam = new THREE.Vector3();
    const scratchNormal = new THREE.Vector3();
    const scratchProj = new THREE.Vector3();
    const scratchEuler = new THREE.Euler(0, 0, 0, 'YXZ');
    let orbitPhase = 0;

    // Position satellites initially so reduced-motion still displays them cleanly
    satA.position.set(orbitRadiusA, 0, 0);
    satB.position.set(-orbitRadiusB, 0, 0);

    const animate = (now: number) => {
      animId = requestAnimationFrame(animate);

      // Compute clamped frame-rate-independent deltaTime (max 50ms)
      const rawDt = (now - lastFrameTime) / 1000;
      lastFrameTime = now;
      const dt = Math.min(Math.max(rawDt, 0), 0.05);

      // 1. Frame-rate-independent Camera Z Zoom Damping
      const camZDiff = targetCameraZRef.current - camera.position.z;
      if (Math.abs(camZDiff) > 0.05) {
        const camAlpha = 1 - Math.exp(-CAMERA_ZOOM_DAMPING * dt);
        camera.position.z += camZDiff * camAlpha;
      } else {
        camera.position.z = targetCameraZRef.current;
      }

      // 2. Globe Rotation State Machine (Quaternion Slerp Focus vs Damped Drag vs Smooth Inertia vs Slow Auto-Rotation)
      if (isTransitioningRef.current) {
        const rotAlpha = 1 - Math.exp(-FOCUS_TRANSITION_DAMPING * dt);
        globeGroup.quaternion.slerp(targetQuatRef.current, rotAlpha);
        scratchEuler.setFromQuaternion(globeGroup.quaternion, 'YXZ');
        globeGroup.rotation.x = scratchEuler.x;
        globeGroup.rotation.y = scratchEuler.y;
        globeGroup.rotation.z = scratchEuler.z;

        if (globeGroup.quaternion.angleTo(targetQuatRef.current) < 0.0012) {
          isTransitioningRef.current = false;
        }
      } else if (isUserInteractingRef.current) {
        const dragAlpha = 1 - Math.exp(-DRAG_FOLLOW_DAMPING * dt);
        globeGroup.rotation.y += (dragTargetRotY - globeGroup.rotation.y) * dragAlpha;
        globeGroup.rotation.x += (dragTargetRotX - globeGroup.rotation.x) * dragAlpha;
      } else {
        // Apply smooth inertia damping after pointer release
        const velY = dragVelocityRef.current.y;
        const velX = dragVelocityRef.current.x;
        if (Math.abs(velY) > 0.002 || Math.abs(velX) > 0.002) {
          globeGroup.rotation.y += velY * dt;
          globeGroup.rotation.x = Math.max(-1.15, Math.min(1.15, globeGroup.rotation.x + velX * dt));
          const decay = Math.exp(-DRAG_INERTIA_DAMPING * dt);
          dragVelocityRef.current.y *= decay;
          dragVelocityRef.current.x *= decay;
        } else {
          dragVelocityRef.current.y = 0;
          dragVelocityRef.current.x = 0;
        }

        // Smoothly ramp up continuous planetary rotation
        if (isRotatingRef.current && !prefersReducedMotionRef.current) {
          const blendAlpha = 1 - Math.exp(-AUTO_ROTATE_RAMP_DAMPING * dt);
          autoRotateBlendRef.current += (1 - autoRotateBlendRef.current) * blendAlpha;
          globeGroup.rotation.y += EARTH_ROTATION_RAD_PER_SEC * autoRotateBlendRef.current * dt;
        }
      }

      // 3. Independent Subtle Cloud & Orbital Satellite Motion (Stars remain stationary)
      if (!prefersReducedMotionRef.current) {
        cloudsMesh.rotation.y += CLOUD_ROTATION_RAD_PER_SEC * dt;
        orbitPhase += 0.14 * dt;
        satA.position.set(orbitRadiusA * Math.cos(orbitPhase), 0, orbitRadiusA * Math.sin(orbitPhase));
        satB.position.set(orbitRadiusB * Math.cos(-orbitPhase * 0.78 + 1.8), 0, orbitRadiusB * Math.sin(-orbitPhase * 0.78 + 1.8));
      }

      // 4. Update Matrices & Project Marker DOM Transforms Directly (60/120fps, Zero Stutter)
      globeGroup.updateMatrixWorld();
      camera.updateMatrixWorld();

      const cities = targetCitiesRef.current;
      for (let i = 0; i < cities.length; i++) {
        const city = cities[i];
        const el = badgeElsRef.current.get(city.id);
        if (!el) continue;

        latLonToVector3Into(city.latitude, city.longitude, radius + 1.2, scratchLocal);
        scratchWorld.copy(scratchLocal).applyMatrix4(globeGroup.matrixWorld);

        scratchToCam.copy(camera.position).sub(scratchWorld).normalize();
        scratchNormal.copy(scratchWorld).normalize();
        const dot = scratchNormal.dot(scratchToCam);

        if (dot > 0.06) {
          scratchProj.copy(scratchWorld).project(camera);
          const screenX = (scratchProj.x * 0.5 + 0.5) * lastWidth;
          const screenY = (-(scratchProj.y * 0.5) + 0.5) * lastHeight;
          const dist = camera.position.distanceTo(scratchWorld);
          const scale = Math.max(0.76, Math.min(1.14, 224 / dist));

          // Smooth horizon fade near the planetary limb
          const horizonOpacity = Math.min(1, (dot - 0.06) / 0.14);

          el.style.transform = `translate3d(${screenX.toFixed(1)}px, ${screenY.toFixed(1)}px, 0) translate(-50%, -50%) scale(${scale.toFixed(3)})`;
          el.style.opacity = horizonOpacity.toFixed(2);
          el.style.pointerEvents = 'auto';
        } else {
          el.style.opacity = '0';
          el.style.pointerEvents = 'none';
        }
      }

      renderer.render(scene, camera);
    };

    animId = requestAnimationFrame(animate);

    // Loop-safe ResizeObserver
    const updateSize = () => {
      if (!containerRef.current || !rendererRef.current || !cameraRef.current) return;
      const w = containerRef.current.clientWidth;
      const h = containerRef.current.clientHeight || 580;
      if (w > 0 && h > 0 && (w !== lastWidth || h !== lastHeight)) {
        lastWidth = w;
        lastHeight = h;
        cameraRef.current.aspect = w / h;
        cameraRef.current.updateProjectionMatrix();
        rendererRef.current.setSize(w, h);
      }
    };

    let resizeObserver: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(updateSize);
      resizeObserver.observe(container);
    }
    window.addEventListener('resize', updateSize);

    return () => {
      cancelAnimationFrame(animId);
      if (idleResumeTimerRef.current) {
        clearTimeout(idleResumeTimerRef.current);
      }
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      if (motionQuery.removeEventListener) {
        motionQuery.removeEventListener('change', handleMotionChange);
      }
      if (resizeObserver) {
        resizeObserver.disconnect();
      }
      window.removeEventListener('resize', updateSize);
      container.removeEventListener('pointerdown', onPointerDown);
      container.removeEventListener('pointermove', onPointerMove);
      container.removeEventListener('pointerup', onPointerUp);
      container.removeEventListener('pointercancel', onPointerUp);
      container.removeEventListener('wheel', onWheel);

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
      orbitA.geom.dispose();
      orbitA.mat.dispose();
      orbitB.geom.dispose();
      orbitB.mat.dispose();
      satGeom.dispose();
      satMat.dispose();
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
      renderer.dispose();
    };
  }, [sunDirectionView, webglSupported]);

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
        targetCameraZRef.current = Math.max(142, targetCameraZRef.current - 24);
        break;
      case '-':
      case '_':
        targetCameraZRef.current = Math.min(285, targetCameraZRef.current + 24);
        break;
      case 'Escape':
        targetCameraZRef.current = 238;
        setZoomLevel('PLANET');
        break;
    }
  };

  const handleZoom = (dir: 'in' | 'out') => {
    const delta = dir === 'in' ? -28 : 28;
    targetCameraZRef.current = Math.max(142, Math.min(285, targetCameraZRef.current + delta));
  };

  const handleResetPlanet = () => {
    targetCameraZRef.current = 238;
    setZoomLevel('PLANET');
    dragVelocityRef.current = { x: 0, y: 0 };
    isTransitioningRef.current = false;
    isRotatingRef.current = true;
    autoRotateBlendRef.current = 0;
  };

  if (!webglSupported || contextLost) {
    return (
      <div className="relative w-full h-[360px] sm:h-[460px] xl:h-[520px] rounded-[32px] overflow-hidden bg-[#040816] flex flex-col items-center justify-center p-8 text-center border border-slate-800/80 space-y-4">
        <AlertCircle className="w-10 h-10 text-teal-400" />
        <div className="space-y-1.5 max-w-md">
          <h3 className="text-lg font-bold text-white">3D Globe Unavailable in This Browser</h3>
          <p className="text-xs text-slate-300 leading-relaxed">
            WebGL hardware rendering is disabled or unsupported here. You can still inspect live readings in the summary cards or open the 2D interactive air-quality map.
          </p>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/explorer"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-500 text-white text-xs font-semibold transition-colors"
          >
            <MapIcon className="w-4 h-4" />
            <span>Open 2D Air Quality Map</span>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div
      tabIndex={0}
      role="region"
      aria-label="Interactive 3D Earth planetary environmental observation globe"
      onKeyDown={handleKeyDown}
      className="relative w-full h-[360px] sm:h-[460px] xl:h-[520px] rounded-[28px] overflow-hidden bg-transparent select-none touch-pan-y focus:outline-none focus:ring-1 focus:ring-cyan-500/40"
    >
      {/* ─── SUBTLE CINEMATIC SUN GLINT (TOP-LEFT) ─── */}
      <div className="absolute -top-20 -left-16 w-72 h-72 pointer-events-none z-10 opacity-75">
        <div className="w-full h-full rounded-full bg-[radial-gradient(circle,rgba(255,255,255,0.45)_0%,rgba(147,197,253,0.18)_32%,rgba(56,189,248,0.06)_60%,transparent_75%)] blur-2xl" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[380px] h-px bg-gradient-to-r from-transparent via-sky-200/35 to-transparent rotate-[26deg] blur-[1px]" />
      </div>

      {/* ─── 3D WEBGL EARTH CANVAS ─── */}
      <div ref={containerRef} className="w-full h-full cursor-grab active:cursor-grabbing touch-pan-y" />

      {!texturesReady && (
        <div
          aria-live="polite"
          className="pointer-events-none absolute top-3 right-3 z-30 px-2.5 py-1 rounded-full bg-[#091026]/85 border border-white/10 text-[11px] text-sky-200 backdrop-blur-md"
        >
          Loading Earth imagery...
        </div>
      )}

      {/* ─── PINNED CIRCULAR BADGES OVER CITIES (DIRECT RAF TRANSFORM, ZERO JITTER) ─── */}
      <div className="absolute inset-0 pointer-events-none z-20 overflow-hidden">
        {targetCities.map((city) => {
          const badgeVM = getResolvedBadgeViewModel(
            city,
            profile.location,
            aqiResult,
            isDemonstrationData
          );

          const { bg, border, text } = getAqiColor(badgeVM.aqi, badgeVM.colorCode);
          const isHovered = hoveredCityId === city.id;

          return (
            <div
              key={city.id}
              ref={(el) => {
                if (el) {
                  badgeElsRef.current.set(city.id, el);
                } else {
                  badgeElsRef.current.delete(city.id);
                }
              }}
              role="button"
              tabIndex={0}
              aria-label={badgeVM.ariaLabel}
              style={{
                opacity: 0,
                willChange: 'transform, opacity',
                zIndex: badgeVM.isSelected ? 35 : isHovered ? 30 : 20,
              }}
              className="absolute top-0 left-0 cursor-pointer group focus:outline-none focus:ring-2 focus:ring-cyan-400 rounded-full"
              onMouseEnter={() => setHoveredCityId(city.id)}
              onMouseLeave={() => setHoveredCityId(null)}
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
                navigateToCoordinates(city.latitude, city.longitude, 214, 'CITY');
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
                  navigateToCoordinates(city.latitude, city.longitude, 214, 'CITY');
                }
              }}
            >
              {/* Subtle ambient ring on selected city */}
              {badgeVM.isSelected && (
                <div
                  style={{ borderColor: bg }}
                  className="absolute -inset-1.5 rounded-full border-2 opacity-65 motion-safe:animate-pulse pointer-events-none"
                />
              )}

              {/* Numbered Circular Badge */}
              <div
                style={{ backgroundColor: bg, borderColor: border, color: text }}
                className={`flex items-center justify-center font-black shadow-lg border-2 transition-transform duration-300 ease-out group-hover:scale-110 rounded-full ${badgeVM.isSelected
                  ? 'w-9 h-9 sm:w-10 sm:h-10 text-xs sm:text-sm ring-4 ring-white/20 scale-105'
                  : 'w-7 h-7 text-[11px] opacity-90 hover:opacity-100'
                  }`}
              >
                {badgeVM.isSelected && (activeLayer !== 'aqi' || forecastItem)
                  ? layerReading.valueText
                  : badgeVM.displayAqiText}
              </div>

              {/* Compact Hover-Only Tooltip (Never Permanently Blocks Globe) */}
              <div
                className={`absolute left-1/2 -translate-x-1/2 bottom-full mb-2 px-3 py-2 rounded-xl bg-[#0b132b]/95 text-[11px] text-white whitespace-nowrap border border-white/15 shadow-xl backdrop-blur-xl pointer-events-none transition-all duration-200 ${isHovered ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-1'
                  }`}
              >
                <div className="font-semibold text-white">
                  {city.name} {city.countryCode ? `(${city.countryCode})` : ''}
                </div>
                <div className="flex items-center gap-2 mt-1">
                  <span
                    style={{ backgroundColor: bg, color: text }}
                    className="px-1.5 py-0.5 rounded text-[10px] font-bold leading-none"
                  >
                    {badgeVM.isSelected && (activeLayer !== 'aqi' || forecastItem)
                      ? `${layerReading.valueText} ${layerReading.unitText}`
                      : `AQI ${badgeVM.displayAqiText}`}
                  </span>
                  <span className="text-[10px] text-slate-300">
                    {badgeVM.isSelected && (activeLayer !== 'aqi' || forecastItem)
                      ? layerReading.categoryOrSubIndex
                      : badgeVM.category}
                  </span>
                </div>
                <div className="text-[9px] text-slate-400 mt-1">
                  {badgeVM.isSelected
                    ? (forecastItem
                      ? 'Forecast (modeled)'
                      : readingStatus === 'demo'
                        ? 'Sample demo'
                        : readingStatus === 'stale'
                          ? 'Stale (cached)'
                          : readingStatus === 'modeled'
                            ? 'Modeled estimate'
                            : readingStatus === 'unavailable'
                              ? 'Unavailable'
                              : 'Station reading')
                    : 'Preset reference (non-live)'}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* ─── HIERARCHICAL NAVIGATION BREADCRUMB STRIP (TOP-LEFT) ─── */}
      <div className="absolute top-3 left-3 z-30 flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#091026]/80 backdrop-blur-md border border-white/10 text-[11px] font-mono text-slate-300 shadow-lg">
        <button
          onClick={handleResetPlanet}
          aria-label="Reset planetary orbit and view"
          className="hover:text-sky-300 transition-colors flex items-center gap-1"
        >
          <Compass className="w-3.5 h-3.5 text-sky-400" />
          <span>Earth</span>
        </button>
        <span className="text-slate-500">/</span>
        <span className="text-slate-200 hidden sm:inline">{profile.location.country || 'Global'}</span>
        <span className="text-slate-500 hidden sm:inline">/</span>
        <span className="text-sky-300 font-semibold">{profile.location.city}</span>
        <span className="px-1.5 py-0.5 rounded bg-sky-500/15 text-sky-300 text-[9px] uppercase font-bold tracking-wider">
          {zoomLevel}
        </span>
      </div>

      {/* ─── CENTER MODE SWITCHER: 3D GLOBE | 2D AIR MAP ─── */}
      <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-30 flex items-center p-1 rounded-xl bg-[#091026]/85 backdrop-blur-md border border-white/10 shadow-xl text-[11px] font-bold tracking-wide">
        <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-600 text-white shadow-md shadow-blue-600/30">
          <Globe2 className="w-3.5 h-3.5" />
          <span>3D GLOBE</span>
        </span>
        <Link
          href="/explorer"
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-white/5 transition-colors"
        >
          <MapIcon className="w-3.5 h-3.5" />
          <span>2D AIR MAP</span>
        </Link>
      </div>

      {/* ─── ZOOM & PLANETARY CONTROL PALETTE (BOTTOM-RIGHT) ─── */}
      <div className="absolute bottom-3 right-3 z-30 flex items-center gap-1.5">
        <div className="hidden sm:flex items-center gap-1 p-1 rounded-full bg-[#091026]/80 backdrop-blur-md border border-white/10 shadow-lg text-slate-300">
          <button
            onClick={() => setShowBorders((prev) => !prev)}
            aria-label="Toggle orbital coordinate grid"
            aria-pressed={showBorders}
            title="Toggle Lat/Lon Orbital Grid"
            className={`p-2 rounded-full transition-colors ${showBorders ? 'bg-sky-500/20 text-sky-300' : 'hover:bg-white/10'}`}
          >
            <Layers className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={handleResetPlanet}
            aria-label="Reset planetary orbit and view"
            title="Reset globe rotation and orbit"
            className="p-2 rounded-full hover:bg-white/10 hover:text-white transition-colors"
          >
            <RotateCw className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#091026]/80 backdrop-blur-md border border-white/10 shadow-lg text-slate-300">
          <span className="text-[11px] text-slate-400 font-medium hidden md:inline pr-1">Zoom</span>
          <button
            onClick={() => handleZoom('in')}
            aria-label="Zoom in closer to planetary surface"
            title="Zoom in closer to planetary surface"
            className="w-7 h-7 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors"
          >
            <ZoomIn className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => handleZoom('out')}
            aria-label="Zoom out to whole planet view"
            title="Zoom out to whole planet view"
            className="w-7 h-7 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors"
          >
            <ZoomOut className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
