import * as THREE from 'three';
import type { PuppyTextureBundle } from './puppyTextures';

export interface PuppyWorldRefs {
  skyMaterial: THREE.ShaderMaterial;
  doorPivot: THREE.Group;
  doorKnobOut: THREE.Mesh;
  doorKnobIn: THREE.Mesh;
  trashBags: THREE.Group;
  kibbleMesh: THREE.Mesh;
  bathWaterMat: THREE.MeshPhysicalMaterial;
  soapBubbles: { mesh: THREE.Mesh; baseX: number; baseZ: number; phase: number; speed: number }[];
  rinseLines: THREE.LineSegments;
  rinsePositions: Float32Array;
  dryerLines: THREE.LineSegments;
  dryerPositions: Float32Array;
  rainLines: THREE.LineSegments;
  rainMat: THREE.LineBasicMaterial;
  rainPositions: Float32Array;
  rainSpeeds: Float32Array;
  lampLight: THREE.PointLight;
  lampBulbMat: THREE.MeshStandardMaterial;
  bathLight: THREE.PointLight;
  windowGlowMats: THREE.MeshStandardMaterial[];
  puddles: THREE.Mesh[];
  puddleMat: THREE.MeshPhysicalMaterial;
  dispose: () => void;
}

export const FLOOR_Y = 0.14;
export const BATH_CENTER = { x: 10.0, z: -3.9 };
export const DRY_POS = { x: 8.88, y: FLOOR_Y + 0.43, z: -3.78 };
export const BOWL_POS = { x: 6.35, z: -3.35 };
export const TRASH_POS = { x: -5.4, z: 2.45 };
export const YARD_CRY_POS = { x: 2.8, z: 0.55 };
export const DOOR_HINGE = { x: 3.95, z: -1.4 };
export const DOOR_PASS_X = 4.72; // Safe centered passage clearing both door jambs & inward-swung leaf!

const SKY_VERT = /* glsl */ `
  varying vec3 vWorldDir;
  void main() {
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldDir = normalize(position);
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

const SKY_FRAG = /* glsl */ `
  uniform float uTime;
  uniform vec3 uTopColor;
  uniform vec3 uHorizonColor;
  uniform vec3 uSunDir;
  uniform vec3 uSunColor;
  uniform vec3 uCloudColor;
  uniform vec3 uCloudShadow;
  uniform float uStorm;
  varying vec3 vWorldDir;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }
  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    float a = hash(i);
    float b = hash(i + vec2(1.0, 0.0));
    float c = hash(i + vec2(0.0, 1.0));
    float d = hash(i + vec2(1.0, 1.0));
    return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
  }
  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    for (int i = 0; i < 4; i++) {
      v += a * noise(p);
      p *= 2.03;
      a *= 0.5;
    }
    return v;
  }

  void main() {
    vec3 dir = normalize(vWorldDir);
    float h = clamp(dir.y, 0.0, 1.0);
    vec3 col = mix(uHorizonColor, uTopColor, pow(h, 0.62));

    float sunDot = max(dot(dir, normalize(uSunDir)), 0.0);
    float halo = pow(sunDot, 12.0) * 0.46 + pow(sunDot, 96.0) * 0.68;
    float disc = smoothstep(0.9985, 0.9996, sunDot) * 2.4;
    col += uSunColor * (halo + disc) * (1.0 - uStorm * 0.88);

    if (dir.y > 0.02) {
      vec2 uv = dir.xz / (dir.y + 0.19) * 1.45;
      float drift = uTime * 0.02;
      float n1 = fbm(uv + vec2(drift, drift * 0.35));
      float n2 = fbm(uv * 2.1 - vec2(drift * 0.7, -drift * 0.25));
      float density = n1 * 0.72 + n2 * 0.28;
      float threshLow = mix(0.49, 0.22, uStorm);
      float threshHigh = mix(0.76, 0.54, uStorm);
      float cloud = smoothstep(threshLow, threshHigh, density);
      cloud *= smoothstep(0.02, 0.19, dir.y);
      vec3 cTone = mix(uCloudShadow, uCloudColor, smoothstep(0.32, 0.78, n2) * (1.0 - uStorm * 0.45));
      cTone = mix(cTone, vec3(0.12, 0.15, 0.20), uStorm * 0.72);
      col = mix(col, cTone, cloud * mix(0.84, 0.95, uStorm));
    }

    gl_FragColor = vec4(col, 1.0);
  }
`;

export function buildPuppyWorld(scene: THREE.Scene, tex: PuppyTextureBundle): PuppyWorldRefs {
  const disposableGeos: THREE.BufferGeometry[] = [];
  const disposableMats: THREE.Material[] = [];

  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    disposableGeos.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    disposableMats.push(m);
    return m;
  };

  // --- Atmospheric Sky Dome ---
  const skyMaterial = trackMat(
    new THREE.ShaderMaterial({
      vertexShader: SKY_VERT,
      fragmentShader: SKY_FRAG,
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: {
        uTime: { value: 0 },
        uTopColor: { value: new THREE.Color(0x286cb8) },
        uHorizonColor: { value: new THREE.Color(0xb6daf6) },
        uSunDir: { value: new THREE.Vector3(0.55, 0.48, 0.68).normalize() },
        uSunColor: { value: new THREE.Color(0xfff1c9) },
        uCloudColor: { value: new THREE.Color(0xffffff) },
        uCloudShadow: { value: new THREE.Color(0x88a0bc) },
        uStorm: { value: 0 },
      },
    }),
  );
  const skyDome = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(240, 32, 20)), skyMaterial);
  scene.add(skyDome);

  // --- Vast Ground Lawn ---
  const groundMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: tex.grassMap,
      bumpMap: tex.grassBump,
      bumpScale: 0.085,
      roughness: 0.95,
    }),
  );
  const ground = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(260, 260)), groundMat);
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  scene.add(ground);

  // --- Distant Earth & Grass Hills ---
  const hillMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x355422,
      map: tex.grassMap,
      roughness: 0.96,
    }),
  );
  [
    [-48, -36, 36, 10, 26],
    [-12, -46, 42, 13, 28],
    [28, -42, 38, 12, 25],
    [62, -32, 34, 9, 24],
    [-68, 8, 28, 8, 30],
    [72, 12, 30, 9, 32],
    [0, 56, 52, 11, 24],
  ].forEach(([x, z, rx, ry, rz]) => {
    const h = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(1, 20, 14)), hillMat);
    h.scale.set(rx, ry, rz);
    h.position.set(x, -ry * 0.25, z);
    h.receiveShadow = true;
    scene.add(h);
  });

  // --- Street & Concrete Sidewalks ---
  const roadMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: tex.asphaltMap,
      bumpMap: tex.asphaltBump,
      bumpScale: 0.04,
      roughness: 0.88,
    }),
  );
  const road = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(240, 7.0)), roadMat);
  road.rotation.x = -Math.PI / 2;
  road.position.set(0, 0.02, 7.2);
  road.receiveShadow = true;
  scene.add(road);

  const stripeMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xe6d69a, roughness: 0.7 }));
  for (let x = -110; x <= 110; x += 6) {
    const dash = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(2.8, 0.16)), stripeMat);
    dash.rotation.x = -Math.PI / 2;
    dash.position.set(x, 0.028, 7.2);
    dash.receiveShadow = true;
    scene.add(dash);
  }

  const swMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: tex.sidewalkMap,
      bumpMap: tex.sidewalkBump,
      bumpScale: 0.03,
      roughness: 0.84,
    }),
  );
  const frontSW = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(240, 0.08, 1.7)), swMat);
  frontSW.position.set(0, 0.04, 2.85);
  frontSW.receiveShadow = true;
  frontSW.castShadow = true;
  scene.add(frontSW);

  const farSW = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(240, 0.08, 1.7)), swMat);
  farSW.position.set(0, 0.04, 11.55);
  farSW.receiveShadow = true;
  scene.add(farSW);

  // Rain puddles reflecting sky & storm
  const puddleMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0x304252,
      roughness: 0.04,
      metalness: 0.15,
      clearcoat: 1.0,
      transparent: true,
      opacity: 0.0,
    }),
  );
  const puddles: THREE.Mesh[] = [];
  [
    [-4.8, 4.4, 1.4, 0.9],
    [1.8, 2.8, 0.95, 0.6],
    [3.8, 4.8, 1.7, 1.0],
    [-1.4, 4.6, 1.2, 0.7],
    [7.2, 4.5, 1.5, 0.8],
  ].forEach(([px, pz, rx, rz]) => {
    const p = new THREE.Mesh(trackGeo(new THREE.CircleGeometry(1, 20)), puddleMat);
    p.rotation.x = -Math.PI / 2;
    p.scale.set(rx, rz, 1);
    p.position.set(px, px > -1 && pz < 3.4 ? 0.085 : 0.032, pz);
    scene.add(p);
    puddles.push(p);
  });

  // --- Shared Rich Materials ---
  const darkWoodMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: tex.tableWoodMap,
      bumpMap: tex.tableWoodBump,
      bumpScale: 0.025,
      roughness: 0.48,
    }),
  );
  const trimWhiteMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xeee8dc, roughness: 0.68 }));
  const oldWoodMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x52483e, roughness: 0.94 }));
  const roofMat = trackMat(
    new THREE.MeshStandardMaterial({ map: tex.roofTileMap, roughness: 0.84 }),
  );
  const windowGlowMats: THREE.MeshStandardMaterial[] = [];

  // =========================================================================
  // 1. OLD NEGLECTED HOUSE (left side)
  // =========================================================================
  const oldHouse = new THREE.Group();
  oldHouse.position.set(-11.8, 0, -3.4);
  const oldWallMat = trackMat(
    new THREE.MeshStandardMaterial({ map: tex.stuccoOldMap, roughness: 0.96 }),
  );
  const oldBody = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(7.2, 3.2, 5.4)), oldWallMat);
  oldBody.position.y = 1.6;
  oldBody.castShadow = true;
  oldBody.receiveShadow = true;
  oldHouse.add(oldBody);

  const oldRoof = new THREE.Mesh(
    trackGeo(new THREE.ConeGeometry(5.8, 2.0, 4)),
    trackMat(new THREE.MeshStandardMaterial({ color: 0x453b35, roughness: 0.95 })),
  );
  oldRoof.rotation.y = Math.PI / 4;
  oldRoof.scale.set(1.18, 1.0, 0.88);
  oldRoof.position.y = 4.2;
  oldRoof.castShadow = true;
  oldRoof.receiveShadow = true;
  oldHouse.add(oldRoof);

  const oldDoor = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.1, 2.1, 0.12)), oldWoodMat);
  oldDoor.position.set(1.2, 1.05, 2.72);
  oldDoor.castShadow = true;
  oldDoor.receiveShadow = true;
  oldHouse.add(oldDoor);
  const darkWinMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x15181c, roughness: 0.4 }));
  [-1.9, -0.3, 2.6].forEach((wx) => {
    const win = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.95, 1.0, 0.1)), darkWinMat);
    win.position.set(wx, 1.7, 2.72);
    win.receiveShadow = true;
    oldHouse.add(win);
  });

  for (let fx = -3.8; fx <= 4.0; fx += 0.55) {
    if (fx > 0.6 && fx < 2.2) continue;
    const h = 0.85 + Math.sin(fx * 3.1) * 0.1;
    const picket = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.11, h, 0.05)), oldWoodMat);
    picket.position.set(fx, h / 2, 4.9);
    picket.rotation.z = Math.sin(fx * 2.4) * 0.06;
    picket.castShadow = true;
    picket.receiveShadow = true;
    oldHouse.add(picket);
  }
  const rail = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(7.9, 0.08, 0.07)), oldWoodMat);
  rail.position.set(0.1, 0.48, 4.86);
  rail.castShadow = true;
  oldHouse.add(rail);
  scene.add(oldHouse);

  // =========================================================================
  // 2. TRASH SCAVENGING AREA
  // =========================================================================
  const trashArea = new THREE.Group();
  trashArea.position.set(TRASH_POS.x, 0.08, TRASH_POS.z);

  const metalMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x5c636a, metalness: 0.78, roughness: 0.3 }),
  );
  const can = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.32, 0.28, 0.72, 16, 1, true)),
    metalMat,
  );
  can.position.set(-0.55, 0.28, -0.2);
  can.rotation.set(0.25, 0.4, Math.PI * 0.48);
  can.castShadow = true;
  can.receiveShadow = true;
  trashArea.add(can);

  const lid = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.34, 0.34, 0.05, 16)), metalMat);
  lid.position.set(-0.98, 0.03, 0.25);
  lid.castShadow = true;
  lid.receiveShadow = true;
  trashArea.add(lid);

  const trashBags = new THREE.Group();
  const bagMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0x121519,
      roughness: 0.3,
      metalness: 0.08,
      clearcoat: 0.72,
    }),
  );
  [
    [0.05, 0.22, 0.1, 0.32, 0.24],
    [0.45, 0.25, -0.22, 0.36, 0.28],
    [-0.18, 0.16, 0.38, 0.24, 0.18],
  ].forEach(([bx, by, bz, r, sy]) => {
    const bag = new THREE.Mesh(trackGeo(new THREE.DodecahedronGeometry(r, 1)), bagMat);
    bag.scale.set(1.15, sy / r, 1.0);
    bag.position.set(bx, by, bz);
    bag.castShadow = true;
    bag.receiveShadow = true;
    trashBags.add(bag);
  });
  trashArea.add(trashBags);

  const boxMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x9b7a52, roughness: 0.92 }));
  const box = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.46, 0.28, 0.36)), boxMat);
  box.position.set(0.88, 0.14, 0.18);
  box.rotation.y = 0.42;
  box.castShadow = true;
  box.receiveShadow = true;
  trashArea.add(box);

  const scrapColors = [0xd4a45a, 0xe8d9be, 0xa8643a, 0x869e50];
  for (let i = 0; i < 10; i++) {
    const ang = (i / 10) * Math.PI * 2;
    const dist = 0.28 + (i % 3) * 0.16;
    const sc = new THREE.Mesh(
      trackGeo(new THREE.DodecahedronGeometry(0.04 + (i % 2) * 0.015, 0)),
      trackMat(new THREE.MeshStandardMaterial({ color: scrapColors[i % scrapColors.length], roughness: 0.85 })),
    );
    sc.position.set(Math.cos(ang) * dist + 0.15, 0.03, Math.sin(ang) * dist + 0.32);
    sc.castShadow = true;
    sc.receiveShadow = true;
    trashArea.add(sc);
  }
  scene.add(trashArea);

  // =========================================================================
  // 3. LOVING FAMILY HOUSE (textured walls, glossy bath tiles, solid doorway physics!)
  // =========================================================================
  const house = new THREE.Group();
  const warmWallMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: tex.stuccoWarmMap,
      bumpMap: tex.stuccoWarmBump,
      bumpScale: 0.028,
      roughness: 0.88,
    }),
  );
  const innerWallMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: tex.innerWallMap,
      bumpMap: tex.innerWallBump,
      bumpScale: 0.022,
      roughness: 0.88,
    }),
  );
  const woodFloorMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: tex.woodFloorMap,
      bumpMap: tex.woodFloorBump,
      bumpScale: 0.028,
      roughness: 0.44,
    }),
  );
  // Reflective glossy ceramic bathroom tile!
  const tileMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      map: tex.tileMap,
      bumpMap: tex.tileBump,
      bumpScale: 0.028,
      roughness: 0.16,
      metalness: 0.06,
      clearcoat: 0.92,
      clearcoatRoughness: 0.08,
    }),
  );

  const slab = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(9.4, FLOOR_Y, 5.8)), swMat);
  slab.position.set(7.8, FLOOR_Y / 2, -4.2);
  slab.receiveShadow = true;
  slab.castShadow = true;
  house.add(slab);

  const lrFloor = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(5.1, 5.6)), woodFloorMat);
  lrFloor.rotation.x = -Math.PI / 2;
  lrFloor.position.set(5.75, FLOOR_Y + 0.005, -4.2);
  lrFloor.receiveShadow = true;
  house.add(lrFloor);

  const bathFloor = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(4.1, 5.6)), tileMat);
  bathFloor.rotation.x = -Math.PI / 2;
  bathFloor.position.set(10.35, FLOOR_Y + 0.007, -4.2);
  bathFloor.receiveShadow = true;
  house.add(bathFloor);

  // Solid Exterior/Interior Walls with Plaster Texture & Baseboards
  const backWall = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(9.4, 3.15, 0.22)), innerWallMat);
  backWall.position.set(7.8, FLOOR_Y + 1.575, -7.0);
  backWall.castShadow = true;
  backWall.receiveShadow = true;
  house.add(backWall);

  // Reflective Ceramic Wall Dado inside Bathroom (back & right walls reflect light!)
  const bathDadoBack = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(4.1, 1.55, 0.06)), tileMat);
  bathDadoBack.position.set(10.35, FLOOR_Y + 0.775, -6.86);
  bathDadoBack.receiveShadow = true;
  house.add(bathDadoBack);
  const bathDadoRight = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.06, 1.55, 5.55)), tileMat);
  bathDadoRight.position.set(12.26, FLOOR_Y + 0.775, -4.2);
  bathDadoRight.receiveShadow = true;
  house.add(bathDadoRight);

  // Decorative baseboards along living room back wall
  const baseboard = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(5.1, 0.14, 0.05)), trimWhiteMat);
  baseboard.position.set(5.75, FLOOR_Y + 0.07, -6.86);
  baseboard.receiveShadow = true;
  house.add(baseboard);

  const leftWall = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.24, 3.15, 5.7)), warmWallMat);
  leftWall.position.set(3.2, FLOOR_Y + 1.575, -4.2);
  leftWall.castShadow = true;
  leftWall.receiveShadow = true;
  house.add(leftWall);

  const rightWall = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.24, 3.15, 5.7)), innerWallMat);
  rightWall.position.set(12.4, FLOOR_Y + 1.575, -4.2);
  rightWall.castShadow = true;
  rightWall.receiveShadow = true;
  house.add(rightWall);

  const divider = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.16, 2.75, 2.1)), innerWallMat);
  divider.position.set(8.3, FLOOR_Y + 1.375, -5.95);
  divider.castShadow = true;
  divider.receiveShadow = true;
  house.add(divider);

  // Solid Front Entrance Wall Framing (x = 3.2..3.94, doorway header, right doorway pillar 5.26..5.72)
  const frontLeftPillar = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.84, 3.15, 0.24)), warmWallMat);
  frontLeftPillar.position.set(3.52, FLOOR_Y + 1.575, -1.4);
  frontLeftPillar.castShadow = true;
  frontLeftPillar.receiveShadow = true;
  house.add(frontLeftPillar);

  const frontRightPillar = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.46, 3.15, 0.24)), warmWallMat);
  frontRightPillar.position.set(5.49, FLOOR_Y + 1.575, -1.4);
  frontRightPillar.castShadow = true;
  frontRightPillar.receiveShadow = true;
  house.add(frontRightPillar);

  const lintel = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.48, 0.9, 0.26)), warmWallMat);
  lintel.position.set(4.6, FLOOR_Y + 2.7, -1.4);
  lintel.castShadow = true;
  lintel.receiveShadow = true;
  house.add(lintel);

  const doorJambR = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.1, 2.25, 0.26)), trimWhiteMat);
  doorJambR.position.set(5.26, FLOOR_Y + 1.125, -1.4);
  doorJambR.castShadow = true;
  doorJambR.receiveShadow = true;
  house.add(doorJambR);
  const doorJambL = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.1, 2.25, 0.26)), trimWhiteMat);
  doorJambL.position.set(3.94, FLOOR_Y + 1.125, -1.4);
  doorJambL.castShadow = true;
  doorJambL.receiveShadow = true;
  house.add(doorJambL);

  // SOLID HINGED WOODEN FRONT DOOR (swings INWARD into house on positive rotation.y!)
  const doorPivot = new THREE.Group();
  doorPivot.position.set(DOOR_HINGE.x, FLOOR_Y, DOOR_HINGE.z);
  const doorLeaf = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.26, 2.19, 0.09)), darkWoodMat);
  doorLeaf.position.set(0.63, 1.095, 0);
  doorLeaf.castShadow = true;
  doorLeaf.receiveShadow = true;
  doorPivot.add(doorLeaf);
  // Subtle recessed wood panels on door leaf
  const panelMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x4b2f1c, roughness: 0.56 }));
  for (const py of [0.58, 1.52]) {
    const pOut = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.84, 0.68, 0.11)), panelMat);
    pOut.position.set(0.63, py, 0);
    pOut.castShadow = true;
    pOut.receiveShadow = true;
    doorPivot.add(pOut);
  }
  // Shiny Brass Doorknobs ("chapa") on both sides
  const brassMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xe3be5e, metalness: 0.9, roughness: 0.18 }),
  );
  const backplate = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.065, 0.065, 0.115, 16)), brassMat);
  backplate.rotation.x = Math.PI / 2;
  backplate.position.set(1.08, 1.0, 0);
  doorPivot.add(backplate);

  const doorKnobOut = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.048, 12, 10)), brassMat);
  doorKnobOut.position.set(1.08, 1.0, 0.088);
  doorKnobOut.castShadow = true;
  doorPivot.add(doorKnobOut);
  const doorKnobIn = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.048, 12, 10)), brassMat);
  doorKnobIn.position.set(1.08, 1.0, -0.088);
  doorKnobIn.castShadow = true;
  doorPivot.add(doorKnobIn);
  house.add(doorPivot);

  const threshold = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(6.72, 0.07, 0.18)), trimWhiteMat);
  threshold.position.set(9.08, FLOOR_Y + 0.035, -1.4);
  threshold.receiveShadow = true;
  house.add(threshold);

  // Backlit windows with frames
  const buildBackWindow = (wx: number, w: number, h: number) => {
    const winGlowMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xdff0ff,
        emissive: 0xffd596,
        emissiveIntensity: 0.25,
        roughness: 0.15,
      }),
    );
    windowGlowMats.push(winGlowMat);
    const pane = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(w, h)), winGlowMat);
    pane.position.set(wx, FLOOR_Y + 1.9, -6.84);
    house.add(pane);
    const frameTop = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(w + 0.18, 0.08, 0.1)), trimWhiteMat);
    frameTop.position.set(wx, FLOOR_Y + 1.9 + h / 2, -6.83);
    frameTop.castShadow = true;
    house.add(frameTop);
    const frameBot = frameTop.clone();
    frameBot.position.y = FLOOR_Y + 1.9 - h / 2;
    house.add(frameBot);
    const midBar = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.05, h, 0.08)), trimWhiteMat);
    midBar.position.set(wx, FLOOR_Y + 1.9, -6.83);
    house.add(midBar);
  };
  buildBackWindow(5.9, 1.8, 1.25);
  buildBackWindow(10.3, 1.35, 1.0);

  // Wall Mirror in Bathroom reflecting sheen
  const mirrorFrame = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.92, 0.72, 0.04)), darkWoodMat);
  mirrorFrame.position.set(12.22, FLOOR_Y + 1.85, -3.9);
  mirrorFrame.rotation.y = Math.PI / 2;
  house.add(mirrorFrame);
  const mirrorGlass = new THREE.Mesh(
    trackGeo(new THREE.PlaneGeometry(0.82, 0.62)),
    trackMat(
      new THREE.MeshPhysicalMaterial({
        color: 0xdcebf0,
        metalness: 0.92,
        roughness: 0.04,
      }),
    ),
  );
  mirrorGlass.position.set(12.19, FLOOR_Y + 1.85, -3.9);
  mirrorGlass.rotation.y = -Math.PI / 2;
  house.add(mirrorGlass);

  // Pitched Terracotta Roof
  const roofLeft = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(10.1, 0.22, 4.1)), roofMat);
  roofLeft.position.set(7.8, FLOOR_Y + 3.85, -5.65);
  roofLeft.rotation.x = -0.44;
  roofLeft.castShadow = true;
  roofLeft.receiveShadow = true;
  house.add(roofLeft);

  const roofFront = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(10.1, 0.2, 3.2)), roofMat);
  roofFront.position.set(7.8, FLOOR_Y + 3.9, -2.5);
  roofFront.rotation.x = 0.44;
  roofFront.castShadow = true;
  house.add(roofFront);

  // --- Cozy Living Room Furniture (REAL fabric rug, sofa weave, walnut table!) ---
  const rug = new THREE.Mesh(
    trackGeo(new THREE.PlaneGeometry(3.45, 2.35)),
    trackMat(
      new THREE.MeshStandardMaterial({
        map: tex.rugMap,
        bumpMap: tex.rugBump,
        bumpScale: 0.032,
        roughness: 0.97,
      }),
    ),
  );
  rug.rotation.x = -Math.PI / 2;
  rug.position.set(5.9, FLOOR_Y + 0.014, -4.5);
  rug.receiveShadow = true;
  house.add(rug);

  const sofaMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      map: tex.sofaFabricMap,
      bumpMap: tex.sofaFabricBump,
      bumpScale: 0.032,
      roughness: 0.94,
      sheen: 0.45,
      sheenColor: new THREE.Color(0xf0e6d6),
    }),
  );
  const sofaBase = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.35, 0.36, 0.9)), sofaMat);
  sofaBase.position.set(5.9, FLOOR_Y + 0.22, -6.1);
  sofaBase.castShadow = true;
  sofaBase.receiveShadow = true;
  house.add(sofaBase);
  // Plush individual seat cushions
  for (const sx of [-0.68, 0, 0.68]) {
    const sc = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.65, 0.14, 0.82)), sofaMat);
    sc.position.set(5.9 + sx, FLOOR_Y + 0.44, -6.06);
    sc.castShadow = true;
    sc.receiveShadow = true;
    house.add(sc);
  }
  const sofaBack = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.35, 0.76, 0.24)), sofaMat);
  sofaBack.position.set(5.9, FLOOR_Y + 0.56, -6.46);
  sofaBack.castShadow = true;
  sofaBack.receiveShadow = true;
  house.add(sofaBack);
  for (const s of [-1, 1]) {
    const arm = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.24, 0.6, 0.9)), sofaMat);
    arm.position.set(5.9 + s * 1.18, FLOOR_Y + 0.32, -6.1);
    arm.castShadow = true;
    arm.receiveShadow = true;
    house.add(arm);
  }
  const cushionAccent = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.38, 0.36, 0.16)),
    trackMat(
      new THREE.MeshPhysicalMaterial({
        map: tex.sofaFabricMap,
        color: 0x356880,
        roughness: 0.92,
        sheen: 0.4,
      }),
    ),
  );
  cushionAccent.position.set(5.12, FLOOR_Y + 0.62, -6.18);
  cushionAccent.rotation.z = 0.16;
  cushionAccent.castShadow = true;
  house.add(cushionAccent);

  // Rich Varnished Walnut Coffee Table
  const tableMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      map: tex.tableWoodMap,
      bumpMap: tex.tableWoodBump,
      bumpScale: 0.025,
      roughness: 0.32,
      clearcoat: 0.65,
    }),
  );
  const tableTop = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.18, 0.065, 0.66)), tableMat);
  tableTop.position.set(5.9, FLOOR_Y + 0.42, -4.95);
  tableTop.castShadow = true;
  tableTop.receiveShadow = true;
  house.add(tableTop);
  for (const lx of [-0.48, 0.48]) {
    for (const lz of [-0.24, 0.24]) {
      const leg = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.032, 0.024, 0.42, 10)), tableMat);
      leg.position.set(5.9 + lx, FLOOR_Y + 0.21, -4.95 + lz);
      leg.castShadow = true;
      leg.receiveShadow = true;
      house.add(leg);
    }
  }

  // Floor Lamp with crisp shadow casting!
  const lampPole = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.025, 0.035, 1.55, 8)),
    trackMat(new THREE.MeshStandardMaterial({ color: 0x26221e, metalness: 0.65, roughness: 0.32 })),
  );
  lampPole.position.set(4.15, FLOOR_Y + 0.775, -6.15);
  lampPole.castShadow = true;
  house.add(lampPole);
  const lampBulbMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xfff0cc,
      emissive: 0xffc66e,
      emissiveIntensity: 1.5,
      roughness: 0.6,
    }),
  );
  const lampShade = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.18, 0.26, 0.32, 16, 1, true)),
    lampBulbMat,
  );
  lampShade.position.set(4.15, FLOOR_Y + 1.55, -6.15);
  house.add(lampShade);

  const lampLight = new THREE.PointLight(0xffca7a, 4.8, 10.5, 1.65);
  lampLight.position.set(5.6, FLOOR_Y + 2.25, -4.3);
  house.add(lampLight);

  const bathLight = new THREE.PointLight(0xe4f5ff, 4.5, 9.2, 1.6);
  bathLight.position.set(10.0, FLOOR_Y + 2.35, -3.9);
  house.add(bathLight);

  // Ceramic Food Bowl & Kibble Mound
  const bowlMat = trackMat(
    new THREE.MeshPhysicalMaterial({ color: 0x3b729c, roughness: 0.14, clearcoat: 0.9 }),
  );
  const foodBowl = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.2, 0.23, 0.11, 20, 1, true)),
    bowlMat,
  );
  foodBowl.position.set(BOWL_POS.x, FLOOR_Y + 0.055, BOWL_POS.z);
  foodBowl.castShadow = true;
  foodBowl.receiveShadow = true;
  house.add(foodBowl);

  const kibbleMesh = new THREE.Mesh(
    trackGeo(new THREE.SphereGeometry(0.18, 12, 10)),
    trackMat(new THREE.MeshStandardMaterial({ color: 0x6b4123, roughness: 0.9 })),
  );
  kibbleMesh.scale.set(1, 0.42, 1);
  kibbleMesh.position.set(BOWL_POS.x, FLOOR_Y + 0.085, BOWL_POS.z);
  kibbleMesh.castShadow = true;
  house.add(kibbleMesh);

  const waterBowl = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.17, 0.2, 0.09, 20, 1, true)),
    metalMat,
  );
  waterBowl.position.set(BOWL_POS.x + 0.48, FLOOR_Y + 0.045, BOWL_POS.z);
  waterBowl.castShadow = true;
  house.add(waterBowl);
  const wDisk = new THREE.Mesh(
    trackGeo(new THREE.CircleGeometry(0.16, 16)),
    trackMat(new THREE.MeshPhysicalMaterial({ color: 0x76c2e6, roughness: 0.04, clearcoat: 1 })),
  );
  wDisk.rotation.x = -Math.PI / 2;
  wDisk.position.set(BOWL_POS.x + 0.48, FLOOR_Y + 0.075, BOWL_POS.z);
  house.add(wDisk);

  // --- Cozy Glossy Porcelain Bathtub + Drying Towel Stool ---
  const tubGroup = new THREE.Group();
  tubGroup.position.set(BATH_CENTER.x, FLOOR_Y + 0.01, BATH_CENTER.z);
  const porcelainMat = trackMat(
    new THREE.MeshPhysicalMaterial({ color: 0xf6f8fa, roughness: 0.1, clearcoat: 1.0 }),
  );
  const tubBottom = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.72, 0.1, 0.96)), porcelainMat);
  tubBottom.position.y = 0.08;
  tubBottom.castShadow = true;
  tubBottom.receiveShadow = true;
  tubGroup.add(tubBottom);
  const tubBack = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.72, 0.56, 0.1)), porcelainMat);
  tubBack.position.set(0, 0.34, -0.44);
  tubBack.castShadow = true;
  tubBack.receiveShadow = true;
  tubGroup.add(tubBack);
  const tubFront = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.72, 0.44, 0.1)), porcelainMat);
  tubFront.position.set(0, 0.28, 0.44);
  tubFront.castShadow = true;
  tubFront.receiveShadow = true;
  tubGroup.add(tubFront);
  for (const s of [-1, 1]) {
    const side = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.12, 0.52, 0.98)), porcelainMat);
    side.position.set(s * 0.82, 0.32, 0);
    side.castShadow = true;
    side.receiveShadow = true;
    tubGroup.add(side);
  }
  const faucet = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.03, 0.03, 0.42, 10)), metalMat);
  faucet.position.set(0.76, 0.68, 0);
  faucet.castShadow = true;
  tubGroup.add(faucet);
  const spout = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.24, 0.04, 0.05)), metalMat);
  spout.position.set(0.64, 0.82, 0);
  tubGroup.add(spout);

  const bathWaterMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xa5e2f5,
      roughness: 0.06,
      transparent: true,
      opacity: 0.85,
      clearcoat: 1.0,
    }),
  );
  const bathWater = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(1.52, 0.78)), bathWaterMat);
  bathWater.rotation.x = -Math.PI / 2;
  bathWater.position.set(0, 0.43, 0);
  tubGroup.add(bathWater);

  // Drying Towel & Wooden Stool at DRY_POS (8.88, -3.78)
  const stool = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.56, 0.34, 0.48)), darkWoodMat);
  stool.position.set(-1.12, 0.17, 0.12);
  stool.castShadow = true;
  stool.receiveShadow = true;
  tubGroup.add(stool);
  const towel = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.54, 0.08, 0.46)),
    trackMat(new THREE.MeshStandardMaterial({ color: 0x4b8eb8, roughness: 0.96 })),
  );
  towel.position.set(-1.12, 0.38, 0.12);
  towel.castShadow = true;
  towel.receiveShadow = true;
  tubGroup.add(towel);

  // Soap Bubbles rising in tub
  const bubbleMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xe6f8ff,
      roughness: 0.03,
      iridescence: 1.0,
      transparent: true,
      opacity: 0.76,
      clearcoat: 1.0,
    }),
  );
  const soapBubbles: PuppyWorldRefs['soapBubbles'] = [];
  for (let i = 0; i < 32; i++) {
    const r = 0.038 + (i % 5) * 0.017;
    const mesh = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(r, 12, 10)), bubbleMat);
    const bx = Math.sin(i * 4.3) * 0.62;
    const bz = Math.cos(i * 3.1) * 0.28;
    mesh.position.set(bx, 0.44 + (i % 4) * 0.16, bz);
    mesh.visible = false;
    tubGroup.add(mesh);
    soapBubbles.push({
      mesh,
      baseX: bx,
      baseZ: bz,
      phase: i * 0.72,
      speed: 0.45 + (i % 4) * 0.16,
    });
  }
  house.add(tubGroup);
  scene.add(house);

  // --- Shower Rinse Spray Stream Lines (above tub when Mom rinses!) ---
  const RINSE_COUNT = 54;
  const rinsePositions = new Float32Array(RINSE_COUNT * 2 * 3);
  const rinseGeo = trackGeo(new THREE.BufferGeometry());
  rinseGeo.setAttribute('position', new THREE.BufferAttribute(rinsePositions, 3));
  const rinseLines = new THREE.LineSegments(
    rinseGeo,
    trackMat(new THREE.LineBasicMaterial({ color: 0xccf0ff, transparent: true, opacity: 0.78 })),
  );
  rinseLines.visible = false;
  rinseLines.frustumCulled = false;
  scene.add(rinseLines);

  // --- Hairdryer Warm Air Flow Lines (when Mom blow-dries puppy on towel!) ---
  const DRYER_COUNT = 26;
  const dryerPositions = new Float32Array(DRYER_COUNT * 2 * 3);
  const dryerGeo = trackGeo(new THREE.BufferGeometry());
  dryerGeo.setAttribute('position', new THREE.BufferAttribute(dryerPositions, 3));
  const dryerLines = new THREE.LineSegments(
    dryerGeo,
    trackMat(new THREE.LineBasicMaterial({ color: 0xffeed2, transparent: true, opacity: 0.55 })),
  );
  dryerLines.visible = false;
  dryerLines.frustumCulled = false;
  scene.add(dryerLines);

  // =========================================================================
  // 4. FRONT YARD FENCE, OPEN GATE, STONE PATH & TREES
  // =========================================================================
  const brickMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x8a4832, roughness: 0.9 }));
  const ironMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x161a1f, metalness: 0.78, roughness: 0.3 }),
  );

  const buildFenceSegment = (x0: number, x1: number, z: number) => {
    const w = x1 - x0;
    const cx = (x0 + x1) / 2;
    const base = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(w, 0.46, 0.22)), brickMat);
    base.position.set(cx, 0.23, z);
    base.castShadow = true;
    base.receiveShadow = true;
    scene.add(base);
    const topBar = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(w, 0.04, 0.04)), ironMat);
    topBar.position.set(cx, 1.02, z);
    topBar.castShadow = true;
    scene.add(topBar);
    for (let px = x0 + 0.14; px <= x1 - 0.1; px += 0.26) {
      const bar = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.015, 0.015, 0.62, 6)), ironMat);
      bar.position.set(px, 0.76, z);
      bar.castShadow = true;
      scene.add(bar);
    }
  };
  buildFenceSegment(0.2, 1.65, 2.0);
  buildFenceSegment(3.35, 11.4, 2.0);

  const sideWall = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.22, 0.46, 3.6)), brickMat);
  sideWall.position.set(0.2, 0.23, 0.2);
  sideWall.castShadow = true;
  sideWall.receiveShadow = true;
  scene.add(sideWall);

  for (let i = 0; i < 6; i++) {
    const t = i / 5;
    const st = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.32, 0.36, 0.05, 8)), swMat);
    st.position.set(THREE.MathUtils.lerp(2.5, DOOR_PASS_X, t), 0.03, THREE.MathUtils.lerp(1.6, -1.0, t));
    st.scale.set(1.2, 1, 0.85);
    st.receiveShadow = true;
    scene.add(st);
  }

  // Lush Shadow-Casting Trees
  const barkMat = trackMat(new THREE.MeshStandardMaterial({ map: tex.barkMap, roughness: 0.94 }));
  const leafMatA = trackMat(new THREE.MeshStandardMaterial({ color: 0x264e18, roughness: 0.88 }));
  const leafMatB = trackMat(new THREE.MeshStandardMaterial({ color: 0x366922, roughness: 0.86 }));

  const addTree = (tx: number, tz: number, sc = 1.0) => {
    const t = new THREE.Group();
    t.position.set(tx, 0, tz);
    t.scale.setScalar(sc);
    const trunk = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.24, 0.36, 3.4, 10)), barkMat);
    trunk.position.y = 1.7;
    trunk.castShadow = true;
    trunk.receiveShadow = true;
    t.add(trunk);
    [
      [0, 3.9, 0, 1.85],
      [-1.0, 3.3, 0.5, 1.25],
      [1.05, 3.4, -0.45, 1.3],
      [0.2, 4.9, 0.25, 1.25],
      [-0.4, 3.6, -0.95, 1.15],
    ].forEach(([bx, by, bz, r], idx) => {
      const foliage = new THREE.Mesh(
        trackGeo(new THREE.DodecahedronGeometry(r, 1)),
        idx % 2 === 0 ? leafMatA : leafMatB,
      );
      foliage.position.set(bx, by, bz);
      foliage.castShadow = true;
      foliage.receiveShadow = true;
      t.add(foliage);
    });
    scene.add(t);
  };
  addTree(-0.9, -3.2, 1.12);
  addTree(14.5, -2.5, 1.22);
  addTree(-18.0, -5.0, 1.35);
  addTree(-7.2, -9.2, 1.45);
  addTree(16.0, 13.8, 1.18);
  addTree(-8.4, 14.2, 1.1);

  const flowerColors = [0xd94c6b, 0xf2b749, 0xe8d9ec];
  [
    [1.1, 1.45],
    [4.2, 1.4],
    [6.4, 1.4],
    [8.6, 1.4],
    [1.0, -0.4],
  ].forEach(([bx, bz], i) => {
    const bush = new THREE.Mesh(trackGeo(new THREE.DodecahedronGeometry(0.42, 1)), leafMatA);
    bush.position.set(bx, 0.34, bz);
    bush.scale.set(1.15, 0.85, 1.0);
    bush.castShadow = true;
    bush.receiveShadow = true;
    scene.add(bush);
    for (let f = 0; f < 4; f++) {
      const fl = new THREE.Mesh(
        trackGeo(new THREE.SphereGeometry(0.055, 6, 6)),
        trackMat(new THREE.MeshStandardMaterial({ color: flowerColors[(i + f) % 3], roughness: 0.7 })),
      );
      fl.position.set(bx + Math.cos(f * 1.6) * 0.28, 0.56, bz + Math.sin(f * 1.6) * 0.22);
      fl.castShadow = true;
      scene.add(fl);
    }
  });

  // =========================================================================
  // 5. 3D FALLING RAIN STREAKS
  // =========================================================================
  const RAIN_COUNT = 480;
  const rainPositions = new Float32Array(RAIN_COUNT * 2 * 3);
  const rainSpeeds = new Float32Array(RAIN_COUNT);
  for (let i = 0; i < RAIN_COUNT; i++) {
    const rx = (Math.random() - 0.5) * 34 + 1.0;
    const ry = Math.random() * 14;
    const rz = (Math.random() - 0.5) * 24 + 1.0;
    rainSpeeds[i] = 15 + Math.random() * 7;
    const idx = i * 6;
    rainPositions[idx] = rx;
    rainPositions[idx + 1] = ry;
    rainPositions[idx + 2] = rz;
    rainPositions[idx + 3] = rx - 0.14;
    rainPositions[idx + 4] = ry - 0.75;
    rainPositions[idx + 5] = rz + 0.08;
  }
  const rainGeo = trackGeo(new THREE.BufferGeometry());
  rainGeo.setAttribute('position', new THREE.BufferAttribute(rainPositions, 3));
  const rainMat = trackMat(
    new THREE.LineBasicMaterial({
      color: 0xcfe8ff,
      transparent: true,
      opacity: 0,
      depthWrite: false,
    }),
  );
  const rainLines = new THREE.LineSegments(rainGeo, rainMat);
  rainLines.frustumCulled = false;
  scene.add(rainLines);

  return {
    skyMaterial,
    doorPivot,
    doorKnobOut,
    doorKnobIn,
    trashBags,
    kibbleMesh,
    bathWaterMat,
    soapBubbles,
    rinseLines,
    rinsePositions,
    dryerLines,
    dryerPositions,
    rainLines,
    rainMat,
    rainPositions,
    rainSpeeds,
    lampLight,
    lampBulbMat,
    bathLight,
    windowGlowMats,
    puddles,
    puddleMat,
    dispose: () => {
      disposableGeos.forEach((g) => g.dispose());
      disposableMats.forEach((m) => m.dispose());
    },
  };
}
