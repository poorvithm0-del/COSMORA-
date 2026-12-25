import * as THREE from 'three';
import type { CosmicObject } from '../../types/cosmora';
import { createSunGlowTexture } from '../../lib/proceduralTextures';

function makeGlowSprite(hexColor: string, size: number, opacity: number): THREE.Sprite {
  const tex = createSunGlowTexture();
  const mat = new THREE.SpriteMaterial({
    map: tex,
    color: new THREE.Color(hexColor),
    transparent: true,
    opacity,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const sprite = new THREE.Sprite(mat);
  sprite.scale.set(size, size, 1);
  return sprite;
}

function makeExoplanetTexture(primaryHex: string, secondaryHex: string, seed: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0, secondaryHex);
  grad.addColorStop(0.35, primaryHex);
  grad.addColorStop(0.65, secondaryHex);
  grad.addColorStop(1, primaryHex);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 256);

  let s = seed || 42;
  const rand = () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
  for (let i = 0; i < 160; i++) {
    ctx.fillStyle = rand() > 0.5 ? primaryHex : secondaryHex;
    ctx.globalAlpha = 0.22 + rand() * 0.28;
    ctx.beginPath();
    ctx.ellipse(rand() * 512, rand() * 256, 8 + rand() * 44, 4 + rand() * 14, rand() * 0.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 0.16;
  ctx.fillStyle = '#ffffff';
  for (let i = 0; i < 45; i++) {
    ctx.fillRect(rand() * 512, rand() * 256, 20 + rand() * 75, 2 + rand() * 4);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Builds a rich procedural 3D hero showcase model for ANY CosmicObject
 * (exoplanet, star, black-hole, quasar, nebula, galaxy, pulsar, cluster, comet).
 */
export function buildCosmicShowcase(obj: CosmicObject): THREE.Group {
  const root = new THREE.Group();
  root.name = `cosmic-showcase-${obj.id}`;
  const c1 = obj.color || '#38bdf8';
  const c2 = obj.secondaryColor || '#8b5cf6';

  if (obj.morphology === 'black-hole' || obj.morphology === 'quasar') {
    // Event horizon void core
    const horizon = new THREE.Mesh(
      new THREE.SphereGeometry(2.3, 40, 32),
      new THREE.MeshBasicMaterial({ color: 0x000000 }),
    );
    root.add(horizon);

    // Photon ring halo
    const photonRing = new THREE.Mesh(
      new THREE.TorusGeometry(2.65, 0.09, 16, 80),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(c1) }),
    );
    root.add(photonRing);

    // Multi-layered accretion disk
    const diskGeo = new THREE.RingGeometry(2.85, 7.6, 84);
    const diskMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(c1),
      transparent: true,
      opacity: 0.72,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const disk = new THREE.Mesh(diskGeo, diskMat);
    disk.rotation.x = Math.PI / 2.35;
    disk.name = 'spin-disk';
    root.add(disk);

    const innerDisk = new THREE.Mesh(
      new THREE.RingGeometry(2.55, 4.9, 80),
      new THREE.MeshBasicMaterial({
        color: new THREE.Color(c2),
        transparent: true,
        opacity: 0.6,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    );
    innerDisk.rotation.x = Math.PI / 2.35;
    root.add(innerDisk);

    // Gravitational lensing upper arc
    const lensedDisk = new THREE.Mesh(
      new THREE.TorusGeometry(3.45, 0.22, 16, 72, Math.PI),
      new THREE.MeshBasicMaterial({
        color: new THREE.Color(c1),
        transparent: true,
        opacity: 0.52,
        blending: THREE.AdditiveBlending,
      }),
    );
    root.add(lensedDisk);

    // Polar relativistic jets for quasars
    if (obj.morphology === 'quasar') {
      const jetMat = new THREE.MeshBasicMaterial({
        color: 0x38bdf8,
        transparent: true,
        opacity: 0.55,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const jetTop = new THREE.Mesh(new THREE.ConeGeometry(0.9, 14, 24, 1, true), jetMat);
      jetTop.position.y = 8.4;
      jetTop.rotation.z = Math.PI;
      root.add(jetTop);

      const jetBot = new THREE.Mesh(new THREE.ConeGeometry(0.9, 14, 24, 1, true), jetMat);
      jetBot.position.y = -8.4;
      root.add(jetBot);
    }

    root.add(makeGlowSprite(c1, 16, 0.36));
    return root;
  }

  if (obj.morphology === 'galaxy') {
    const count = 4800;
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);
    const colA = new THREE.Color(c1);
    const colB = new THREE.Color(c2);
    const colCore = new THREE.Color('#fef3c7');
    const tmp = new THREE.Color();
    const arms = 4;

    for (let i = 0; i < count; i++) {
      const r = Math.pow(Math.random(), 1.45) * 9.5;
      const arm = i % arms;
      const spin = r * 0.68;
      const spread = (Math.random() - 0.5) * (0.45 + r * 0.14);
      const angle = (arm / arms) * Math.PI * 2 + spin + spread;
      const thickness = (1 - r / 11) * 1.4;
      pos[i * 3] = Math.cos(angle) * r;
      pos[i * 3 + 1] = (Math.random() - 0.5) * thickness;
      pos[i * 3 + 2] = Math.sin(angle) * r;

      const t = r / 9.5;
      if (t < 0.22) tmp.copy(colCore).lerp(colA, t / 0.22);
      else tmp.copy(colA).lerp(colB, (t - 0.22) / 0.78);
      col[i * 3] = tmp.r;
      col[i * 3 + 1] = tmp.g;
      col[i * 3 + 2] = tmp.b;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
    const mat = new THREE.PointsMaterial({
      size: 0.19,
      vertexColors: true,
      transparent: true,
      opacity: 0.92,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const cloud = new THREE.Points(geo, mat);
    cloud.rotation.x = 0.42;
    cloud.name = 'spin-galaxy';
    root.add(cloud);
    root.add(makeGlowSprite('#fef3c7', 8.5, 0.72));
    root.add(makeGlowSprite(c1, 14, 0.28));
    return root;
  }

  if (obj.morphology === 'nebula') {
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      const rad = 1.6 + Math.random() * 3.4;
      const s = makeGlowSprite(i % 2 === 0 ? c1 : c2, 5.5 + Math.random() * 5.2, 0.34);
      s.position.set(Math.cos(a) * rad, (Math.random() - 0.5) * 3.2, Math.sin(a) * rad);
      root.add(s);
    }
    // Embedded newborn cluster stars
    const sCount = 320;
    const p = new Float32Array(sCount * 3);
    for (let i = 0; i < sCount; i++) {
      p[i * 3] = (Math.random() - 0.5) * 9.5;
      p[i * 3 + 1] = (Math.random() - 0.5) * 6.5;
      p[i * 3 + 2] = (Math.random() - 0.5) * 9.5;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(p, 3));
    root.add(new THREE.Points(g, new THREE.PointsMaterial({ color: 0xe0f2fe, size: 0.16, transparent: true, opacity: 0.9 })));
    return root;
  }

  if (obj.morphology === 'pulsar') {
    const core = new THREE.Mesh(
      new THREE.SphereGeometry(1.15, 28, 22),
      new THREE.MeshBasicMaterial({ color: 0xe0f2fe }),
    );
    root.add(core);
    root.add(makeGlowSprite(c1, 9, 0.65));

    const beamGroup = new THREE.Group();
    beamGroup.name = 'spin-pulsar';
    beamGroup.rotation.z = 0.48;
    const bMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(c1),
      transparent: true,
      opacity: 0.55,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const b1 = new THREE.Mesh(new THREE.ConeGeometry(1.2, 11, 18, 1, true), bMat);
    b1.position.y = 6.2;
    b1.rotation.z = Math.PI;
    beamGroup.add(b1);
    const b2 = new THREE.Mesh(new THREE.ConeGeometry(1.2, 11, 18, 1, true), bMat);
    b2.position.y = -6.2;
    beamGroup.add(b2);
    root.add(beamGroup);

    // Supernova remnant wisps
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const w = makeGlowSprite(c2, 5.2, 0.28);
      w.position.set(Math.cos(a) * 3.8, (Math.random() - 0.5) * 2.2, Math.sin(a) * 3.8);
      root.add(w);
    }
    return root;
  }

  if (obj.morphology === 'cluster') {
    const count = 1400;
    const p = new Float32Array(count * 3);
    const c = new Float32Array(count * 3);
    const ca = new THREE.Color(c1);
    const cb = new THREE.Color(c2);
    const tmp = new THREE.Color();
    for (let i = 0; i < count; i++) {
      const r = Math.pow(Math.random(), 0.7) * 7.2;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      p[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      p[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta) * 0.72;
      p[i * 3 + 2] = r * Math.cos(phi);
      tmp.copy(ca).lerp(cb, Math.random());
      c[i * 3] = tmp.r;
      c[i * 3 + 1] = tmp.g;
      c[i * 3 + 2] = tmp.b;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(p, 3));
    g.setAttribute('color', new THREE.BufferAttribute(c, 3));
    const pts = new THREE.Points(g, new THREE.PointsMaterial({ size: 0.22, vertexColors: true, blending: THREE.AdditiveBlending, transparent: true }));
    pts.name = 'spin-galaxy';
    root.add(pts);
    root.add(makeGlowSprite(c1, 11, 0.35));
    return root;
  }

  if (obj.morphology === 'star') {
    const starMesh = new THREE.Mesh(
      new THREE.SphereGeometry(3.2, 36, 28),
      new THREE.MeshBasicMaterial({ map: makeExoplanetTexture(c1, c2, obj.name.length * 17) }),
    );
    starMesh.name = 'spin-planet';
    root.add(starMesh);
    root.add(makeGlowSprite(c1, 15.5, 0.68));
    root.add(makeGlowSprite(c2, 20, 0.22));
    return root;
  }

  if (obj.morphology === 'comet') {
    const nuc = new THREE.Mesh(
      new THREE.DodecahedronGeometry(1.15, 2),
      new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.9, metalness: 0.08 }),
    );
    root.add(nuc);
    root.add(makeGlowSprite(c1, 6.2, 0.52));
    const tail = new THREE.Mesh(
      new THREE.ConeGeometry(1.7, 13.5, 24, 1, true),
      new THREE.MeshBasicMaterial({
        color: new THREE.Color(c1),
        transparent: true,
        opacity: 0.34,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    );
    tail.rotation.z = -Math.PI / 2;
    tail.position.x = 7.1;
    root.add(tail);
    return root;
  }

  // Default: Exoplanet / Moon / Planet showcase with atmospheric halo & optional ring
  const seed = obj.name.split('').reduce((a, ch) => a + ch.charCodeAt(0) * 11, 19);
  const planet = new THREE.Mesh(
    new THREE.SphereGeometry(3.0, 40, 32),
    new THREE.MeshStandardMaterial({
      map: makeExoplanetTexture(c1, c2, seed),
      roughness: obj.morphology === 'moon' ? 0.92 : 0.72,
      metalness: 0.08,
    }),
  );
  planet.name = 'spin-planet';
  root.add(planet);

  // Thin atmospheric rim halo
  const halo = makeGlowSprite(c1, 8.6, 0.3);
  root.add(halo);

  if (obj.hasRings) {
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(4.0, 6.3, 64),
      new THREE.MeshBasicMaterial({
        color: new THREE.Color(c2),
        transparent: true,
        opacity: 0.52,
        side: THREE.DoubleSide,
        depthWrite: false,
      }),
    );
    ring.rotation.x = Math.PI / 2.25;
    root.add(ring);
  }
  return root;
}
