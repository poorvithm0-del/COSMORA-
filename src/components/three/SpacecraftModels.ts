import * as THREE from 'three';

/**
 * Composite multi-part procedural Voyager-style interstellar probe.
 * Uses varied roughness/metalness so the Golden Record and parabolic dish catch light realistically.
 */
export function buildVoyagerProbe(): THREE.Group {
  const group = new THREE.Group();
  group.name = 'voyager-model';

  const whiteDishMat = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    roughness: 0.42,
    metalness: 0.12,
    side: THREE.DoubleSide,
  });

  const busMat = new THREE.MeshStandardMaterial({
    color: 0x334155,
    roughness: 0.55,
    metalness: 0.72,
  });

  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xf5b942,
    roughness: 0.18,
    metalness: 0.95,
  });

  const trussMat = new THREE.MeshStandardMaterial({
    color: 0x94a3b8,
    roughness: 0.45,
    metalness: 0.8,
  });

  // 1. Parabolic High-Gain Antenna Dish (LatheGeometry)
  const dishPoints = [];
  for (let i = 0; i <= 10; i++) {
    const r = (i / 10) * 1.15;
    const y = r * r * 0.28;
    dishPoints.push(new THREE.Vector2(r, y));
  }
  const dish = new THREE.Mesh(new THREE.LatheGeometry(dishPoints, 28), whiteDishMat);
  dish.rotation.x = Math.PI / 2;
  dish.position.z = 0.28;
  group.add(dish);

  // 2. Sub-reflector tripod & feed horn
  const horn = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.08, 0.22, 12), goldMat);
  horn.rotation.x = Math.PI / 2;
  horn.position.z = 0.78;
  group.add(horn);

  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2;
    const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.85, 6), trussMat);
    strut.position.set(Math.cos(a) * 0.36, Math.sin(a) * 0.36, 0.55);
    strut.lookAt(0, 0, 0.78);
    strut.rotateX(Math.PI / 2);
    group.add(strut);
  }

  // 3. Decagonal Electronics Bus
  const bus = new THREE.Mesh(new THREE.CylinderGeometry(0.54, 0.54, 0.44, 10), busMat);
  bus.rotation.x = Math.PI / 2;
  bus.position.z = -0.02;
  group.add(bus);

  // 4. Voyager Golden Record plaque
  const record = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.03, 24), goldMat);
  record.position.set(0.54, 0, -0.02);
  record.rotation.z = Math.PI / 2;
  group.add(record);

  // 5. RTG Power Boom
  const rtgBoom = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.55, 8), trussMat);
  rtgBoom.rotation.z = Math.PI / 2.2;
  rtgBoom.position.set(-0.95, -0.2, -0.05);
  group.add(rtgBoom);

  const rtgCanisters = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.68, 12), new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    roughness: 0.75,
    metalness: 0.4,
  }));
  rtgCanisters.rotation.z = Math.PI / 2.2;
  rtgCanisters.position.set(-1.35, -0.26, -0.05);
  group.add(rtgCanisters);

  // 6. Long Magnetometer Boom
  const magBoom = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.022, 3.0, 6), trussMat);
  magBoom.rotation.z = -Math.PI / 2.6;
  magBoom.position.set(1.5, 0.52, -0.1);
  group.add(magBoom);

  // 7. Science Scan Platform Boom
  const scanBoom = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.95, 0.12), trussMat);
  scanBoom.position.set(-0.18, 0.78, -0.05);
  group.add(scanBoom);

  const scanHead = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.24, 0.26), busMat);
  scanHead.position.set(-0.18, 1.25, -0.05);
  group.add(scanHead);

  // Subtle navigation beacon glow sphere (small physical accent)
  const beacon = new THREE.Mesh(
    new THREE.SphereGeometry(0.07, 10, 10),
    new THREE.MeshBasicMaterial({ color: 0x22d3ee }),
  );
  beacon.position.set(0, 0, 0.95);
  group.add(beacon);

  return group;
}

/**
 * Composite procedural James Webb Space Telescope (JWST) style observatory.
 */
export function buildJwstModel(): THREE.Group {
  const group = new THREE.Group();
  group.name = 'jwst-model';

  const shieldMat = new THREE.MeshStandardMaterial({
    color: 0xcbd5e1,
    roughness: 0.35,
    metalness: 0.78,
    side: THREE.DoubleSide,
  });

  const goldMirrorMat = new THREE.MeshStandardMaterial({
    color: 0xfbbf24,
    roughness: 0.12,
    metalness: 0.96,
  });

  const frameMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    roughness: 0.6,
    metalness: 0.5,
  });

  // Layered diamond sunshield
  const shape = new THREE.Shape();
  shape.moveTo(0, 1.35);
  shape.lineTo(0.85, 0);
  shape.lineTo(0, -1.25);
  shape.lineTo(-0.85, 0);
  shape.closePath();

  const layerGeo = new THREE.ShapeGeometry(shape);
  for (let i = 0; i < 3; i++) {
    const layer = new THREE.Mesh(layerGeo, shieldMat);
    layer.rotation.x = Math.PI / 2;
    layer.position.y = -0.18 - i * 0.08;
    layer.scale.setScalar(1 - i * 0.04);
    group.add(layer);
  }

  // Primary gold hexagonal mirror cluster
  const hexGeo = new THREE.CylinderGeometry(0.16, 0.16, 0.04, 6);
  const offsets: Array<[number, number]> = [
    [0, 0.28], [0, -0.28], [0.26, 0.14], [-0.26, 0.14],
    [0.26, -0.14], [-0.26, -0.14], [0, 0.56], [0, -0.56],
    [0.5, 0], [-0.5, 0], [0.26, 0.42], [-0.26, 0.42],
  ];
  offsets.forEach(([ox, oy]) => {
    const seg = new THREE.Mesh(hexGeo, goldMirrorMat);
    seg.rotation.x = Math.PI / 2;
    seg.position.set(ox, 0.52 + oy * 0.9, 0.04);
    group.add(seg);
  });

  // Backing frame & secondary mirror boom
  const mast = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.85, 0.12), frameMat);
  mast.position.set(0, 0.35, -0.1);
  group.add(mast);

  const secMirror = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.04, 16), goldMirrorMat);
  secMirror.rotation.x = Math.PI / 2;
  secMirror.position.set(0, 0.52, 0.72);
  group.add(secMirror);

  return group;
}
