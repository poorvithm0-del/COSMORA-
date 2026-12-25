import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { PLANETS } from '../../data/planets';
import { COSMIC_CATALOG } from '../../data/universeCatalog';
import { createPlanetTexture, createSaturnRingTexture, createSunGlowTexture } from '../../lib/proceduralTextures';
import type { CosmicObject, CosmicScale } from '../../types/cosmora';
import { buildJwstModel, buildVoyagerProbe } from './SpacecraftModels';
import { buildCosmicShowcase } from './CosmicObjectModels';

export interface UniverseHoverInfo {
  id: string;
  name: string;
  subtitle: string;
  x: number;
  y: number;
}

interface UniverseSceneProps {
  mode: 'login' | 'explore' | 'view360' | 'background';
  cosmicScale: CosmicScale;
  inspectedObject: CosmicObject | null;
  focusId: string | null;
  timeYear: number;
  paused: boolean;
  showOrbits: boolean;
  reducedEffects: boolean;
  panoramaImage?: string;
  onSelectObject?: (id: string, type: 'planet' | 'spacecraft' | 'cosmic') => void;
  onFocusCleared?: () => void;
}

// Pre-allocated math helpers (zero per-frame GC allocations)
const _tmpVec = new THREE.Vector3();
const _camGoal = new THREE.Vector3();
const _lookGoal = new THREE.Vector3();
const _pointer = new THREE.Vector2();
const _dummy = new THREE.Object3D();

const SPACECRAFT_ROUTES: Record<
  string,
  { name: string; label: string; color: number; startYear: number; endYear: number; radiusStart: number; radiusEnd: number; angleStart: number; angleEnd: number; inclination: number; model: 'voyager' | 'jwst' }
> = {
  'voyager-1': {
    name: 'Voyager 1',
    label: 'Interstellar Probe · 165+ AU',
    color: 0x22d3ee,
    startYear: 1977,
    endYear: 2040,
    radiusStart: 15.8,
    radiusEnd: 74,
    angleStart: 0.4,
    angleEnd: 1.55,
    inclination: 0.42,
    model: 'voyager',
  },
  'voyager-2': {
    name: 'Voyager 2',
    label: 'Grand Tour Probe · 138+ AU',
    color: 0x818cf8,
    startYear: 1977,
    endYear: 2040,
    radiusStart: 15.8,
    radiusEnd: 68,
    angleStart: 2.2,
    angleEnd: 3.45,
    inclination: -0.36,
    model: 'voyager',
  },
  jwst: {
    name: 'James Webb Space Telescope',
    label: 'Infrared Observatory · Sun–Earth L2',
    color: 0xfbbf24,
    startYear: 2021,
    endYear: 2040,
    radiusStart: 17.6,
    radiusEnd: 17.6,
    angleStart: 0,
    angleEnd: Math.PI * 2,
    inclination: 0.03,
    model: 'jwst',
  },
};

function disposeObjectTree(group: THREE.Object3D): void {
  group.traverse((child) => {
    const mesh = child as THREE.Mesh;
    if (mesh.geometry) mesh.geometry.dispose();
    const mat = mesh.material;
    if (Array.isArray(mat)) {
      mat.forEach((m) => {
        if ((m as THREE.MeshBasicMaterial).map) (m as THREE.MeshBasicMaterial).map?.dispose();
        m.dispose();
      });
    } else if (mat) {
      if ((mat as THREE.MeshBasicMaterial).map) (mat as THREE.MeshBasicMaterial).map?.dispose();
      mat.dispose();
    }
  });
}

export const UniverseScene: React.FC<UniverseSceneProps> = ({
  mode,
  cosmicScale,
  inspectedObject,
  focusId,
  timeYear,
  paused,
  showOrbits,
  reducedEffects,
  panoramaImage,
  onSelectObject,
  onFocusCleared,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [hoverInfo, setHoverInfo] = useState<UniverseHoverInfo | null>(null);
  const [webglError, setWebglError] = useState(false);

  const propsRef = useRef({
    mode,
    cosmicScale,
    inspectedObject,
    focusId,
    timeYear,
    paused,
    showOrbits,
    reducedEffects,
    panoramaImage,
    onSelectObject,
    onFocusCleared,
  });
  propsRef.current = {
    mode,
    cosmicScale,
    inspectedObject,
    focusId,
    timeYear,
    paused,
    showOrbits,
    reducedEffects,
    panoramaImage,
    onSelectObject,
    onFocusCleared,
  };

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = (() => {
      try {
        const probe = document.createElement('canvas').getContext('webgl2');
        if (!probe) return true;
        const ext = probe.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : probe.RENDERER;
        const gpu = String(probe.getParameter(param));
        probe.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return true;
      }
    })();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl && !propsRef.current.reducedEffects,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglError(true);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(container.clientWidth || window.innerWidth, container.clientHeight || window.innerHeight);
    renderer.shadowMap.enabled = false;
    container.appendChild(renderer.domElement);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setWebglError(true);
    };
    const onContextRestored = () => setWebglError(false);
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x030610);
    scene.fog = new THREE.FogExp2(0x030610, 0.0012);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    scene.environment = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(
      48,
      (container.clientWidth || window.innerWidth) / (container.clientHeight || window.innerHeight),
      0.1,
      900,
    );
    camera.position.set(0, 32, 72);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.minDistance = 2.6;
    controls.maxDistance = 175;
    controls.enablePan = false;

    let userControlling = false;
    let cameraTransitionActive = false;
    let lastFocusId: string | null = null;
    let lastMode: string = propsRef.current.mode;
    let lastScale: CosmicScale = propsRef.current.cosmicScale;
    let lastInspectedId: string | null = null;

    controls.addEventListener('start', () => {
      userControlling = true;
      cameraTransitionActive = false;
      propsRef.current.onFocusCleared?.();
    });
    controls.addEventListener('end', () => {
      userControlling = false;
    });

    const sunLight = new THREE.PointLight(0xfff1d6, 3.8, 320, 0.35);
    sunLight.position.set(0, 0, 0);
    scene.add(sunLight);

    // Extra directional light for clear exoplanet/moon showcase illumination
    const showcaseKey = new THREE.DirectionalLight(0xfff7ed, 2.2);
    showcaseKey.position.set(16, 12, 18);
    showcaseKey.visible = false;
    scene.add(showcaseKey);

    const hemiLight = new THREE.HemisphereLight(0x93c5fd, 0x0f172a, 0.62);
    scene.add(hemiLight);

    const rimLight = new THREE.DirectionalLight(0x38bdf8, 0.55);
    rimLight.position.set(-40, 28, -45);
    scene.add(rimLight);

    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    const glowTex = createSunGlowTexture();

    // ---- STAGE 1: SOLAR SYSTEM ----
    const solarGroup = new THREE.Group();
    scene.add(solarGroup);

    // ---- STAGE 2: INTERSTELLAR NEIGHBORHOOD (Nearby Stars & Exoplanets) ----
    const interstellarGroup = new THREE.Group();
    interstellarGroup.visible = false;
    scene.add(interstellarGroup);

    // ---- STAGE 3: MILKY WAY GALAXY (Galactic Scale) ----
    const galacticGroup = new THREE.Group();
    galacticGroup.visible = false;
    scene.add(galacticGroup);

    // ---- STAGE 4: EXTRAGALACTIC / OBSERVABLE UNIVERSE ----
    const extragalacticGroup = new THREE.Group();
    extragalacticGroup.visible = false;
    scene.add(extragalacticGroup);

    // ---- STAGE 5: DYNAMIC HERO SHOWCASE FOR ANY SEARCHED OBJECT ----
    const showcaseRoot = new THREE.Group();
    showcaseRoot.visible = false;
    scene.add(showcaseRoot);

    // ---- 360° PANORAMA SPHERE ----
    const panoGeo = new THREE.SphereGeometry(120, 36, 24);
    panoGeo.scale(-1, 1, 1);
    const panoMat = new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.FrontSide });
    const panoMesh = new THREE.Mesh(panoGeo, panoMat);
    panoMesh.visible = false;
    scene.add(panoMesh);
    const texLoader = new THREE.TextureLoader();
    let loadedPanoUrl = '';

    // Persistent deep starfield
    const starCount = 2600;
    const starPos = new Float32Array(starCount * 3);
    const starCol = new Float32Array(starCount * 3);
    const tmpCol = new THREE.Color();
    for (let i = 0; i < starCount; i++) {
      const r = 135 + Math.random() * 240;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      starPos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      starPos[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      starPos[i * 3 + 2] = r * Math.cos(phi);
      const hue = Math.random() > 0.72 ? 0.58 : Math.random() > 0.5 ? 0.1 : 0.65;
      tmpCol.setHSL(hue, 0.35, 0.75 + Math.random() * 0.25);
      starCol[i * 3] = tmpCol.r;
      starCol[i * 3 + 1] = tmpCol.g;
      starCol[i * 3 + 2] = tmpCol.b;
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
    starGeo.setAttribute('color', new THREE.BufferAttribute(starCol, 3));
    const starMat = new THREE.PointsMaterial({
      size: 0.78,
      vertexColors: true,
      transparent: true,
      opacity: 0.88,
      depthWrite: false,
    });
    const starField = new THREE.Points(starGeo, starMat);
    scene.add(starField);

    // Nebula tint sprites behind Solar System
    const nebA = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: glowTex,
        color: 0x3b82f6,
        transparent: true,
        opacity: 0.12,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    );
    nebA.scale.set(220, 120, 1);
    nebA.position.set(-85, 22, -160);
    solarGroup.add(nebA);

    const nebB = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: glowTex,
        color: 0x7c3aed,
        transparent: true,
        opacity: 0.1,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    );
    nebB.scale.set(200, 110, 1);
    nebB.position.set(105, -24, -145);
    solarGroup.add(nebB);

    const sunGlow = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: glowTex,
        color: 0xfbbf24,
        transparent: true,
        opacity: 0.82,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    );
    sunGlow.scale.set(17, 17, 1);
    solarGroup.add(sunGlow);

    // Build Solar System Planets & Orbits
    const planetMeshes = new Map<string, THREE.Mesh>();
    const planetGroups = new Map<string, THREE.Group>();
    const orbitLines: THREE.LineLoop[] = [];
    const solarPickables: THREE.Object3D[] = [];
    const interstellarPickables: THREE.Object3D[] = [];
    const galacticPickables: THREE.Object3D[] = [];
    const extragalacticPickables: THREE.Object3D[] = [];
    const texturesToDispose: THREE.Texture[] = [glowTex];

    PLANETS.forEach((p, idx) => {
      const tex = createPlanetTexture(p.id, maxAniso);
      texturesToDispose.push(tex);

      const group = new THREE.Group();
      group.userData = { id: p.id, type: 'planet', name: p.name, subtitle: `${p.classification} · ${p.distanceFromSunAu} AU` };

      const geo = new THREE.SphereGeometry(p.sceneRadius, p.id === 'sun' ? 32 : 28, 22);
      const mat =
        p.id === 'sun'
          ? new THREE.MeshBasicMaterial({ map: tex })
          : new THREE.MeshStandardMaterial({
              map: tex,
              roughness: p.id === 'earth' ? 0.62 : 0.84,
              metalness: p.id === 'mercury' ? 0.14 : 0.04,
            });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.rotation.z = THREE.MathUtils.degToRad(p.axialTiltDeg);
      mesh.userData = group.userData;
      group.add(mesh);
      solarPickables.push(mesh);

      if (p.id === 'earth') {
        const moonMesh = new THREE.Mesh(
          new THREE.SphereGeometry(0.24, 16, 12),
          new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.9, metalness: 0.02 }),
        );
        moonMesh.position.set(2.15, 0.25, 0);
        moonMesh.name = 'earth-moon';
        group.add(moonMesh);
      }

      if (p.hasRings) {
        const inner = p.id === 'saturn' ? p.sceneRadius * 1.38 : p.sceneRadius * 1.5;
        const outer = p.id === 'saturn' ? p.sceneRadius * 2.48 : p.sceneRadius * 1.85;
        const ringGeo = new THREE.RingGeometry(inner, outer, 64);
        const posAttr = ringGeo.attributes.position;
        const uvAttr = ringGeo.attributes.uv;
        for (let i = 0; i < posAttr.count; i++) {
          _tmpVec.fromBufferAttribute(posAttr, i);
          const dist = _tmpVec.length();
          uvAttr.setXY(i, (dist - inner) / (outer - inner), 0.5);
        }
        const ringTex = createSaturnRingTexture(maxAniso);
        texturesToDispose.push(ringTex);
        const ringMat = new THREE.MeshStandardMaterial({
          map: ringTex,
          color: p.id === 'saturn' ? 0xffffff : 0x7dd3fc,
          transparent: true,
          opacity: p.id === 'saturn' ? 0.92 : 0.35,
          roughness: 0.85,
          metalness: 0.05,
          side: THREE.DoubleSide,
          depthWrite: false,
        });
        const ringMesh = new THREE.Mesh(ringGeo, ringMat);
        ringMesh.rotation.x = Math.PI / 2;
        ringMesh.rotation.y = THREE.MathUtils.degToRad(p.id === 'saturn' ? p.axialTiltDeg : 75);
        group.add(ringMesh);
      }

      solarGroup.add(group);
      planetMeshes.set(p.id, mesh);
      planetGroups.set(p.id, group);

      if (p.sceneOrbitRadius > 0) {
        const segs = 128;
        const pts: THREE.Vector3[] = [];
        for (let i = 0; i < segs; i++) {
          const a = (i / segs) * Math.PI * 2;
          pts.push(new THREE.Vector3(Math.cos(a) * p.sceneOrbitRadius, 0, Math.sin(a) * p.sceneOrbitRadius));
        }
        const oGeo = new THREE.BufferGeometry().setFromPoints(pts);
        const oMat = new THREE.LineBasicMaterial({
          color: p.id === 'earth' ? 0x38bdf8 : 0x475569,
          transparent: true,
          opacity: p.id === 'earth' ? 0.45 : 0.25,
        });
        const line = new THREE.LineLoop(oGeo, oMat);
        solarGroup.add(line);
        orbitLines.push(line);
      }

      const angle = (idx * 1.17) % (Math.PI * 2);
      group.position.set(Math.cos(angle) * p.sceneOrbitRadius, 0, Math.sin(angle) * p.sceneOrbitRadius);
    });

    // Instanced asteroid belt
    const asteroidCount = 280;
    const asteroidGeo = new THREE.DodecahedronGeometry(0.11, 0);
    const asteroidMat = new THREE.MeshStandardMaterial({ color: 0x78716c, roughness: 0.9, metalness: 0.1 });
    const asteroids = new THREE.InstancedMesh(asteroidGeo, asteroidMat, asteroidCount);
    for (let i = 0; i < asteroidCount; i++) {
      const a = Math.random() * Math.PI * 2;
      const r = 23.0 + Math.random() * 3.4;
      _dummy.position.set(Math.cos(a) * r, (Math.random() - 0.5) * 1.3, Math.sin(a) * r);
      _dummy.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, 0);
      _dummy.scale.setScalar(0.55 + Math.random() * 1.15);
      _dummy.updateMatrix();
      asteroids.setMatrixAt(i, _dummy.matrix);
    }
    asteroids.computeBoundingSphere();
    solarGroup.add(asteroids);

    // Spacecraft models + trajectories
    const spacecraftGroups = new Map<string, THREE.Group>();
    const trajectoryLines: THREE.Line[] = [];

    Object.entries(SPACECRAFT_ROUTES).forEach(([id, route]) => {
      const model = route.model === 'jwst' ? buildJwstModel() : buildVoyagerProbe();
      model.scale.setScalar(route.model === 'jwst' ? 0.65 : 0.72);
      model.traverse((child) => {
        if ((child as THREE.Mesh).isMesh) {
          child.userData = { id, type: 'spacecraft', name: route.name, subtitle: route.label };
          solarPickables.push(child);
        }
      });
      const proxy = new THREE.Mesh(
        new THREE.SphereGeometry(2.1, 8, 8),
        new THREE.MeshBasicMaterial({ visible: false }),
      );
      proxy.userData = { id, type: 'spacecraft', name: route.name, subtitle: route.label };
      model.add(proxy);
      solarPickables.push(proxy);
      solarGroup.add(model);
      spacecraftGroups.set(id, model);

      if (id !== 'jwst') {
        const pts: THREE.Vector3[] = [];
        for (let i = 0; i <= 48; i++) {
          const t = i / 48;
          const r = THREE.MathUtils.lerp(route.radiusStart, route.radiusEnd, t);
          const a = THREE.MathUtils.lerp(route.angleStart, route.angleEnd, t);
          const y = Math.sin(t * Math.PI * 0.5) * route.inclination * r * 0.65;
          pts.push(new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r));
        }
        const tGeo = new THREE.BufferGeometry().setFromPoints(pts);
        const tMat = new THREE.LineBasicMaterial({ color: route.color, transparent: true, opacity: 0.55 });
        const tLine = new THREE.Line(tGeo, tMat);
        solarGroup.add(tLine);
        trajectoryLines.push(tLine);
      }
    });

    const loginVoyager = buildVoyagerProbe();
    loginVoyager.scale.setScalar(1.25);
    solarGroup.add(loginVoyager);

    // ---- POPULATE INTERSTELLAR, GALACTIC & EXTRAGALACTIC STAGES ----
    // Center marker for Sun inside Interstellar view
    const sunBeacon = new THREE.Mesh(
      new THREE.SphereGeometry(0.95, 20, 16),
      new THREE.MeshBasicMaterial({ color: 0xfde047 }),
    );
    sunBeacon.userData = { id: 'sun', type: 'planet', name: 'Solar System (Sun)', subtitle: 'Origin · 0 light-years' };
    interstellarGroup.add(sunBeacon);
    interstellarPickables.push(sunBeacon);
    const sunBeaconGlow = new THREE.Sprite(
      new THREE.SpriteMaterial({ map: glowTex, color: 0xfbbf24, transparent: true, opacity: 0.72, blending: THREE.AdditiveBlending, depthWrite: false }),
    );
    sunBeaconGlow.scale.set(6, 6, 1);
    interstellarGroup.add(sunBeaconGlow);

    // Swirling Milky Way spiral disk for Galactic view
    const mwCount = 7200;
    const mwPos = new Float32Array(mwCount * 3);
    const mwCol = new Float32Array(mwCount * 3);
    const cCore = new THREE.Color('#fef3c7');
    const cArmA = new THREE.Color('#38bdf8');
    const cArmB = new THREE.Color('#a855f7');
    const cTmp = new THREE.Color();
    for (let i = 0; i < mwCount; i++) {
      const r = Math.pow(Math.random(), 1.35) * 44;
      const arm = i % 4;
      const spin = r * 0.16;
      const spread = (Math.random() - 0.5) * (0.45 + r * 0.032);
      const angle = (arm / 4) * Math.PI * 2 + spin + spread;
      const thick = (1 - r / 48) * 3.8;
      mwPos[i * 3] = Math.cos(angle) * r;
      mwPos[i * 3 + 1] = (Math.random() - 0.5) * thick;
      mwPos[i * 3 + 2] = Math.sin(angle) * r;
      const t = r / 44;
      if (t < 0.25) cTmp.copy(cCore).lerp(cArmA, t / 0.25);
      else cTmp.copy(cArmA).lerp(cArmB, (t - 0.25) / 0.75);
      mwCol[i * 3] = cTmp.r;
      mwCol[i * 3 + 1] = cTmp.g;
      mwCol[i * 3 + 2] = cTmp.b;
    }
    const mwGeo = new THREE.BufferGeometry();
    mwGeo.setAttribute('position', new THREE.BufferAttribute(mwPos, 3));
    mwGeo.setAttribute('color', new THREE.BufferAttribute(mwCol, 3));
    const mwCloud = new THREE.Points(
      mwGeo,
      new THREE.PointsMaterial({ size: 0.42, vertexColors: true, transparent: true, opacity: 0.88, blending: THREE.AdditiveBlending, depthWrite: false }),
    );
    galacticGroup.add(mwCloud);

    // Subtle cosmic web filaments for Extragalactic view
    const webPts: number[] = [];
    const extraObjs = COSMIC_CATALOG.filter((o) => o.scale === 'extragalactic' && o.scenePos);
    for (let i = 0; i < extraObjs.length; i++) {
      for (let j = i + 1; j < extraObjs.length; j++) {
        if ((i + j) % 2 === 0) {
          webPts.push(...extraObjs[i].scenePos!, ...extraObjs[j].scenePos!);
        }
      }
    }
    const webGeo = new THREE.BufferGeometry();
    webGeo.setAttribute('position', new THREE.Float32BufferAttribute(webPts, 3));
    const webLines = new THREE.LineSegments(
      webGeo,
      new THREE.LineBasicMaterial({ color: 0x3b82f6, transparent: true, opacity: 0.16 }),
    );
    extragalacticGroup.add(webLines);

    // Add interactive catalog beacons across their corresponding scale stages
    const beaconLinePts: number[] = [];
    COSMIC_CATALOG.forEach((obj) => {
      if (!obj.scenePos) return;
      const [x, y, z] = obj.scenePos;
      const targetGroup =
        obj.scale === 'interstellar'
          ? interstellarGroup
          : obj.scale === 'galactic'
            ? galacticGroup
            : extragalacticGroup;
      const targetList =
        obj.scale === 'interstellar'
          ? interstellarPickables
          : obj.scale === 'galactic'
            ? galacticPickables
            : extragalacticPickables;

      const radius = obj.scale === 'extragalactic' ? 1.35 : obj.morphology === 'nebula' ? 1.6 : 0.88;
      const coreMesh = new THREE.Mesh(
        new THREE.SphereGeometry(radius, 18, 14),
        new THREE.MeshBasicMaterial({ color: obj.morphology === 'black-hole' ? 0x09090b : new THREE.Color(obj.color) }),
      );
      coreMesh.position.set(x, y, z);
      coreMesh.userData = {
        id: obj.id,
        type: 'cosmic',
        name: obj.name,
        subtitle: `${obj.classification} · ${obj.distanceLabel}`,
      };
      targetGroup.add(coreMesh);
      targetList.push(coreMesh);

      // Generous invisible click sphere
      const hitSphere = new THREE.Mesh(
        new THREE.SphereGeometry(radius * 2.4, 8, 8),
        new THREE.MeshBasicMaterial({ visible: false }),
      );
      hitSphere.position.set(x, y, z);
      hitSphere.userData = coreMesh.userData;
      targetGroup.add(hitSphere);
      targetList.push(hitSphere);

      const glow = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: glowTex,
          color: new THREE.Color(obj.color),
          transparent: true,
          opacity: obj.morphology === 'nebula' ? 0.58 : 0.78,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        }),
      );
      glow.position.set(x, y, z);
      glow.scale.setScalar(obj.scale === 'extragalactic' ? 8.8 : 5.4);
      targetGroup.add(glow);

      if (obj.scale === 'interstellar') {
        beaconLinePts.push(0, 0, 0, x, y, z);
      }
    });

    if (beaconLinePts.length > 0) {
      const bGeo = new THREE.BufferGeometry();
      bGeo.setAttribute('position', new THREE.Float32BufferAttribute(beaconLinePts, 3));
      interstellarGroup.add(
        new THREE.LineSegments(bGeo, new THREE.LineBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.14 })),
      );
    }

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    const raycaster = new THREE.Raycaster();
    let lastRayTime = 0;

    const getActivePickables = (): THREE.Object3D[] => {
      const cur = propsRef.current;
      if (cur.inspectedObject) return [];
      if (cur.cosmicScale === 'interstellar') return interstellarPickables;
      if (cur.cosmicScale === 'galactic') return galacticPickables;
      if (cur.cosmicScale === 'extragalactic') return extragalacticPickables;
      return solarPickables;
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (propsRef.current.mode !== 'explore') {
        setHoverInfo(null);
        return;
      }
      const list = getActivePickables();
      if (list.length === 0) {
        setHoverInfo(null);
        return;
      }
      const now = performance.now();
      if (now - lastRayTime < 45) return;
      lastRayTime = now;

      const rect = renderer.domElement.getBoundingClientRect();
      _pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      _pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(_pointer, camera);
      const hits = raycaster.intersectObjects(list, false);
      if (hits.length > 0) {
        const d = hits[0].object.userData as { id: string; name: string; subtitle: string };
        renderer.domElement.style.cursor = 'pointer';
        setHoverInfo({ id: d.id, name: d.name, subtitle: d.subtitle, x: e.clientX, y: e.clientY });
      } else {
        renderer.domElement.style.cursor = 'grab';
        setHoverInfo(null);
      }
    };

    const handleClick = (e: MouseEvent) => {
      if (propsRef.current.mode !== 'explore') return;
      const list = getActivePickables();
      if (list.length === 0) return;
      const rect = renderer.domElement.getBoundingClientRect();
      _pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      _pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(_pointer, camera);
      const hits = raycaster.intersectObjects(list, false);
      if (hits.length > 0) {
        const d = hits[0].object.userData as { id: string; type: 'planet' | 'spacecraft' | 'cosmic' };
        propsRef.current.onSelectObject?.(d.id, d.type);
      }
    };

    renderer.domElement.addEventListener('pointermove', handlePointerMove);
    renderer.domElement.addEventListener('click', handleClick);

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    let frameId = 0;
    let disposed = false;
    let simTime = 0;
    let lastTick = performance.now();

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync ? gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0) : null;
      if (sync) {
        gl.flush();
        const poll = () => {
          if (disposed) {
            gl.deleteSync(sync);
            return;
          }
          const state = gl.getSyncParameter(sync, gl.SYNC_STATUS);
          if (state === gl.UNSIGNALED) {
            frameId = window.setTimeout(poll, 6);
          } else {
            gl.deleteSync(sync);
            frameId = window.setTimeout(cb, 80);
          }
        };
        frameId = window.setTimeout(poll, 6);
      } else {
        frameId = window.setTimeout(cb, 85);
      }
    }

    const tick = () => {
      if (disposed) return;
      const now = performance.now();
      const dt = Math.min(0.05, (now - lastTick) / 1000);
      lastTick = now;

      const cur = propsRef.current;
      const is360 = cur.mode === 'view360';
      const isLogin = cur.mode === 'login';
      const hasShowcase = Boolean(cur.inspectedObject && cur.mode === 'explore');

      // Rebuild dynamic showcase mesh when inspected cosmic object changes
      const curInspectedId = cur.inspectedObject?.id || null;
      if (curInspectedId !== lastInspectedId) {
        lastInspectedId = curInspectedId;
        while (showcaseRoot.children.length > 0) {
          const ch = showcaseRoot.children[0];
          showcaseRoot.remove(ch);
          disposeObjectTree(ch);
        }
        if (cur.inspectedObject) {
          const built = buildCosmicShowcase(cur.inspectedObject);
          showcaseRoot.add(built);
          cameraTransitionActive = true;
        }
      }

      // Stage visibility switch
      solarGroup.visible = !is360 && !hasShowcase && (isLogin || cur.cosmicScale === 'solar-system' || cur.mode === 'background');
      interstellarGroup.visible = !is360 && !isLogin && !hasShowcase && cur.mode === 'explore' && cur.cosmicScale === 'interstellar';
      galacticGroup.visible = !is360 && !isLogin && !hasShowcase && cur.mode === 'explore' && cur.cosmicScale === 'galactic';
      extragalacticGroup.visible = !is360 && !isLogin && !hasShowcase && cur.mode === 'explore' && cur.cosmicScale === 'extragalactic';
      showcaseRoot.visible = hasShowcase && !is360;
      showcaseKey.visible = hasShowcase;
      panoMesh.visible = is360;
      starField.visible = !is360;

      if (is360 && cur.panoramaImage && cur.panoramaImage !== loadedPanoUrl) {
        loadedPanoUrl = cur.panoramaImage;
        texLoader.load(loadedPanoUrl, (tex) => {
          tex.colorSpace = THREE.SRGBColorSpace;
          panoMat.map = tex;
          panoMat.needsUpdate = true;
        });
      }

      if (cur.mode !== lastMode || cur.cosmicScale !== lastScale) {
        lastMode = cur.mode;
        lastScale = cur.cosmicScale;
        if (is360) {
          camera.position.set(0, 0, 0.2);
          controls.target.set(0, 0, -2);
          controls.minDistance = 0.1;
          controls.maxDistance = 10;
          controls.update();
        } else {
          controls.minDistance = 2.6;
          controls.maxDistance = 175;
          cameraTransitionActive = true;
        }
      }

      if (cur.focusId !== lastFocusId) {
        lastFocusId = cur.focusId;
        if (cur.focusId) cameraTransitionActive = true;
      }

      if (!cur.paused && !cur.reducedEffects) simTime += dt;
      else if (!cur.paused && cur.reducedEffects) simTime += dt * 0.4;

      // Animate active showcase object gently
      if (showcaseRoot.visible && !cur.paused) {
        const p = showcaseRoot.getObjectByName('spin-planet');
        if (p) p.rotation.y += dt * 0.2;
        const g = showcaseRoot.getObjectByName('spin-galaxy');
        if (g) g.rotation.y += dt * 0.12;
        const d = showcaseRoot.getObjectByName('spin-disk');
        if (d) d.rotation.z += dt * 0.35;
        const ps = showcaseRoot.getObjectByName('spin-pulsar');
        if (ps) ps.rotation.y += dt * 2.2;
      }

      if (galacticGroup.visible && !cur.paused) {
        galacticGroup.rotation.y += dt * 0.025;
      }
      if (extragalacticGroup.visible && !cur.paused) {
        extragalacticGroup.rotation.y += dt * 0.015;
      }

      orbitLines.forEach((l) => {
        l.visible = cur.showOrbits && !isLogin;
      });
      trajectoryLines.forEach((l) => {
        l.visible = cur.showOrbits && !isLogin;
      });

      // Update planets & spacecraft in Solar System
      const yearPhase = (cur.timeYear - 2024) * 0.72;
      PLANETS.forEach((p, idx) => {
        const grp = planetGroups.get(p.id);
        const mesh = planetMeshes.get(p.id);
        if (!grp || !mesh) return;
        if (p.sceneOrbitRadius > 0) {
          const angle = idx * 1.17 + yearPhase * p.sceneSpeed * 2.2 + simTime * p.sceneSpeed * 0.18;
          grp.position.set(Math.cos(angle) * p.sceneOrbitRadius, 0, Math.sin(angle) * p.sceneOrbitRadius);
        }
        mesh.rotation.y += dt * (p.id === 'sun' ? 0.04 : 0.18) * (cur.paused ? 0 : 1);
        if (p.id === 'earth') {
          const moon = grp.getObjectByName('earth-moon');
          if (moon) {
            const ma = simTime * 0.55 + yearPhase * 1.5;
            moon.position.set(Math.cos(ma) * 2.15, 0.25, Math.sin(ma) * 2.15);
          }
        }
      });

      if (!cur.paused) {
        asteroids.rotation.y += dt * 0.015;
        starField.rotation.y += dt * 0.004;
      }

      const earthGrp = planetGroups.get('earth');
      Object.entries(SPACECRAFT_ROUTES).forEach(([id, route]) => {
        const model = spacecraftGroups.get(id);
        if (!model) return;
        if (id === 'jwst' && earthGrp) {
          const dir = _tmpVec.copy(earthGrp.position).normalize();
          model.position.copy(earthGrp.position).addScaledVector(dir, 2.55);
          model.position.y = 0.55 + Math.sin(simTime * 0.8) * 0.12;
          model.rotation.y = simTime * 0.18;
          return;
        }
        const t = THREE.MathUtils.clamp((cur.timeYear - route.startYear) / (route.endYear - route.startYear), 0.02, 1);
        const r = THREE.MathUtils.lerp(route.radiusStart, route.radiusEnd, t);
        const a = THREE.MathUtils.lerp(route.angleStart, route.angleEnd, t);
        const y = Math.sin(t * Math.PI * 0.5) * route.inclination * r * 0.65;
        model.position.set(Math.cos(a) * r, y, Math.sin(a) * r);
        model.rotation.y += dt * 0.25 * (cur.paused ? 0 : 1);
      });

      loginVoyager.visible = isLogin;
      if (isLogin && earthGrp) {
        const ePos = earthGrp.position;
        loginVoyager.position.set(ePos.x + 2.8, ePos.y + 0.95 + Math.sin(simTime * 0.7) * 0.14, ePos.z + 2.2);
        loginVoyager.rotation.set(0.18, simTime * 0.12 + 0.6, -0.15);
        _camGoal.set(ePos.x + 6.4, ePos.y + 2.8, ePos.z + 7.2);
        _lookGoal.set(ePos.x - 1.2, ePos.y + 0.25, ePos.z);
        camera.position.x = THREE.MathUtils.damp(camera.position.x, _camGoal.x, 3.0, dt);
        camera.position.y = THREE.MathUtils.damp(camera.position.y, _camGoal.y, 3.0, dt);
        camera.position.z = THREE.MathUtils.damp(camera.position.z, _camGoal.z, 3.0, dt);
        controls.target.x = THREE.MathUtils.damp(controls.target.x, _lookGoal.x, 3.0, dt);
        controls.target.y = THREE.MathUtils.damp(controls.target.y, _lookGoal.y, 3.0, dt);
        controls.target.z = THREE.MathUtils.damp(controls.target.z, _lookGoal.z, 3.0, dt);
      } else if (cur.mode === 'explore' && !userControlling) {
        if (hasShowcase && cameraTransitionActive) {
          const dist = cur.inspectedObject?.morphology === 'quasar' || cur.inspectedObject?.morphology === 'galaxy' ? 21 : 14.5;
          _camGoal.set(dist * 0.35, dist * 0.28, dist);
          _lookGoal.set(0, 0, 0);
          camera.position.x = THREE.MathUtils.damp(camera.position.x, _camGoal.x, 3.8, dt);
          camera.position.y = THREE.MathUtils.damp(camera.position.y, _camGoal.y, 3.8, dt);
          camera.position.z = THREE.MathUtils.damp(camera.position.z, _camGoal.z, 3.8, dt);
          controls.target.x = THREE.MathUtils.damp(controls.target.x, 0, 4.0, dt);
          controls.target.y = THREE.MathUtils.damp(controls.target.y, 0, 4.0, dt);
          controls.target.z = THREE.MathUtils.damp(controls.target.z, 0, 4.0, dt);
          if (camera.position.distanceTo(_camGoal) < 0.4) cameraTransitionActive = false;
        } else if (!hasShowcase && cur.cosmicScale === 'solar-system' && cur.focusId) {
          const targetObj = planetGroups.get(cur.focusId) || spacecraftGroups.get(cur.focusId);
          if (targetObj) {
            const pInfo = PLANETS.find((pl) => pl.id === cur.focusId);
            const offset = pInfo ? Math.max(4.5, pInfo.sceneRadius * 4.4) : 6.2;
            _lookGoal.copy(targetObj.position);
            _camGoal.set(targetObj.position.x + offset, targetObj.position.y + offset * 0.45, targetObj.position.z + offset * 1.15);
            camera.position.x = THREE.MathUtils.damp(camera.position.x, _camGoal.x, 4.0, dt);
            camera.position.y = THREE.MathUtils.damp(camera.position.y, _camGoal.y, 4.0, dt);
            camera.position.z = THREE.MathUtils.damp(camera.position.z, _camGoal.z, 4.0, dt);
            controls.target.x = THREE.MathUtils.damp(controls.target.x, _lookGoal.x, 4.5, dt);
            controls.target.y = THREE.MathUtils.damp(controls.target.y, _lookGoal.y, 4.5, dt);
            controls.target.z = THREE.MathUtils.damp(controls.target.z, _lookGoal.z, 4.5, dt);
          }
        } else if (cameraTransitionActive) {
          if (cur.cosmicScale === 'interstellar') _camGoal.set(0, 22, 62);
          else if (cur.cosmicScale === 'galactic') _camGoal.set(0, 46, 62);
          else if (cur.cosmicScale === 'extragalactic') _camGoal.set(0, 28, 72);
          else _camGoal.set(0, 32, 72);
          _lookGoal.set(0, 0, 0);
          camera.position.x = THREE.MathUtils.damp(camera.position.x, _camGoal.x, 3.2, dt);
          camera.position.y = THREE.MathUtils.damp(camera.position.y, _camGoal.y, 3.2, dt);
          camera.position.z = THREE.MathUtils.damp(camera.position.z, _camGoal.z, 3.2, dt);
          controls.target.x = THREE.MathUtils.damp(controls.target.x, 0, 3.2, dt);
          controls.target.y = THREE.MathUtils.damp(controls.target.y, 0, 3.2, dt);
          controls.target.z = THREE.MathUtils.damp(controls.target.z, 0, 3.2, dt);
          if (camera.position.distanceTo(_camGoal) < 0.6) cameraTransitionActive = false;
        }
      } else if (cur.mode === 'background' && !userControlling) {
        const driftAngle = simTime * 0.03;
        camera.position.x = THREE.MathUtils.damp(camera.position.x, Math.sin(driftAngle) * 76, 1.4, dt);
        camera.position.y = THREE.MathUtils.damp(camera.position.y, 34, 1.4, dt);
        camera.position.z = THREE.MathUtils.damp(camera.position.z, Math.cos(driftAngle) * 76, 1.4, dt);
        controls.target.lerp(_lookGoal.set(0, 0, 0), dt * 2);
      }

      controls.enabled = cur.mode === 'explore' || cur.mode === 'view360';
      controls.update();
      renderer.render(scene, camera);

      if (isSoftwareGl) afterDraw(tick);
      else frameId = requestAnimationFrame(tick);
    };

    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('resize', handleResize);
      renderer.domElement.removeEventListener('pointermove', handlePointerMove);
      renderer.domElement.removeEventListener('click', handleClick);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);
      controls.dispose();
      texturesToDispose.forEach((t) => t.dispose());
      disposeObjectTree(showcaseRoot);
      panoMat.map?.dispose();
      panoMat.dispose();
      panoGeo.dispose();
      starGeo.dispose();
      starMat.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div className="fixed inset-0 z-0 overflow-hidden bg-[#030610]">
      <div ref={mountRef} className="w-full h-full" />

      {webglError && (
        <div
          className="absolute inset-0 flex flex-col items-center justify-center bg-[#04070f] text-slate-200 p-6 text-center"
          style={{ backgroundImage: 'radial-gradient(circle at 30% 25%, rgba(56,189,248,0.16), transparent 55%)' }}
        >
          <h2 className="font-display text-2xl font-semibold">3D WebGL View Unavailable</h2>
          <p className="mt-2 max-w-md text-sm text-slate-400">
            Your browser or device suspended WebGL acceleration. All COSMORA dashboards, mind maps, and AI tools remain fully interactive.
          </p>
        </div>
      )}

      {mode === 'background' && (
        <div className="pointer-events-none absolute inset-0 bg-[#04070f]/74 transition-opacity duration-300" />
      )}
      {mode === 'login' && (
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#04070f]/86 via-[#04070f]/45 to-transparent" />
      )}

      {mode === 'explore' && hoverInfo && (
        <div
          className="pointer-events-none fixed z-30 rounded-lg px-3 py-2 text-xs cosmos-panel-elevated"
          style={{
            left: Math.min(window.innerWidth - 240, hoverInfo.x + 14),
            top: Math.max(70, hoverInfo.y - 12),
          }}
        >
          <div className="font-display font-semibold text-white">{hoverInfo.name}</div>
          <div className="text-slate-300 mt-0.5">{hoverInfo.subtitle}</div>
          <div className="text-cyan-400 mt-1 text-[11px]">Click to inspect in 3D</div>
        </div>
      )}
    </div>
  );
};
