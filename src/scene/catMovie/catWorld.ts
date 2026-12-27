import * as THREE from 'three';
import type { PuppyTextureBundle } from '../puppyMovie/puppyTextures';
import type { CatTextureBundle } from './catTextures';

export const FLOOR_Y = 0.08;
export const FRONT_DOOR_X = 4.2;
export const BACK_DOOR_X = 4.2;
export const REAR_WINDOW_X = 6.2;
export const HOUSE_FRONT_Z = 0.6;
export const HOUSE_BACK_Z = -4.6;
export const CAT_BED_POS = { x: 5.85, z: -6.15 };
export const CAT_BOWL_POS = { x: 4.55, z: -6.25 };
export const MATICO_POS = { x: 1.95, z: -8.35 };
export const ROOF_SPOT = { x: -3.2, y: 2.95, z: -7.1 };
export const DOBI_BED_POS = { x: 2.25, z: -1.1 };
export const VET_TABLE_POS = { x: 22.0, y: 0.9, z: -2.2 };

export interface CatWorldRefs {
  skyMaterial: THREE.ShaderMaterial;
  frontDoorPivot: THREE.Group;
  backDoorPivot: THREE.Group;
  fadeWalls: THREE.Mesh[];
  roofFadeMeshes: THREE.Mesh[];
  maticoLooseLeaves: THREE.Mesh[];
  catFoodMesh: THREE.Mesh;
  catWaterMesh: THREE.Mesh;
  tableVitaminBottle: THREE.Group;
  sunLight: THREE.DirectionalLight;
  hemiLight: THREE.HemisphereLight;
  interiorLamp: THREE.PointLight;
  vetLamp: THREE.PointLight;
  vetSpotLight: THREE.SpotLight;
  vetWindowLight: THREE.SpotLight;
  updateAtmosphere: (dayProgress: number, interiorBlend: number, isVet: boolean, elapsedTime: number) => void;
}

const CAT_SKY_VERT = /* glsl */ `
  varying vec3 vWorldDir;
  void main() {
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldDir = normalize(position);
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

const CAT_SKY_FRAG = /* glsl */ `
  uniform float uTime;
  uniform vec3 uTopColor;
  uniform vec3 uHorizonColor;
  uniform vec3 uSunDir;
  uniform vec3 uSunColor;
  uniform vec3 uCloudColor;
  uniform vec3 uCloudShadow;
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
    col += uSunColor * (halo + disc);

    if (dir.y > 0.02) {
      vec2 uv = dir.xz / (dir.y + 0.19) * 1.45;
      float drift = uTime * 0.02;
      float n1 = fbm(uv + vec2(drift, drift * 0.35));
      float n2 = fbm(uv * 2.1 - vec2(drift * 0.7, -drift * 0.25));
      float density = n1 * 0.72 + n2 * 0.28;
      float cloud = smoothstep(0.49, 0.76, density) * smoothstep(0.02, 0.19, dir.y);
      vec3 cTone = mix(uCloudShadow, uCloudColor, smoothstep(0.32, 0.78, n2));
      col = mix(col, cTone, cloud * 0.84);
    }

    gl_FragColor = vec4(col, 1.0);
  }
`;

export function buildCatWorld(
  scene: THREE.Scene,
  pTex: PuppyTextureBundle,
  cTex: CatTextureBundle,
  isSoftwareGl: boolean,
): CatWorldRefs {
  const world = new THREE.Group();
  scene.add(world);

  // Atmospheric procedural Sky Dome with glowing sun & drifting volumetric clouds (matches Movie 1 & 2!)
  const skyMaterial = new THREE.ShaderMaterial({
    vertexShader: CAT_SKY_VERT,
    fragmentShader: CAT_SKY_FRAG,
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: {
      uTime: { value: 0 },
      uTopColor: { value: new THREE.Color(0x286cb8) },
      uHorizonColor: { value: new THREE.Color(0xb6daf6) },
      uSunDir: { value: new THREE.Vector3(0.55, 0.5, 0.65).normalize() },
      uSunColor: { value: new THREE.Color(0xfff1c9) },
      uCloudColor: { value: new THREE.Color(0xffffff) },
      uCloudShadow: { value: new THREE.Color(0x88a0bc) },
    },
  });
  const skyDome = new THREE.Mesh(new THREE.SphereGeometry(240, 32, 20), skyMaterial);
  scene.add(skyDome);

  scene.background = new THREE.Color(0x9bd2f6);
  scene.fog = new THREE.FogExp2(0xbeddf4, 0.0058);

  // High-contrast realistic lighting rig matching Movie 2: DEEP dark shadows + bright sunlit warmth!
  const hemiLight = new THREE.HemisphereLight(0xaad0fa, 0x0e120b, 0.09);
  scene.add(hemiLight);

  const sunLight = new THREE.DirectionalLight(0xfff2d2, 4.4);
  sunLight.position.set(16, 22, 18);
  sunLight.castShadow = !isSoftwareGl;
  sunLight.shadow.mapSize.set(2048, 2048);
  sunLight.shadow.camera.near = 2;
  sunLight.shadow.camera.far = 92;
  sunLight.shadow.camera.left = -26;
  sunLight.shadow.camera.right = 30;
  sunLight.shadow.camera.top = 24;
  sunLight.shadow.camera.bottom = -24;
  sunLight.shadow.bias = -0.00028;
  sunLight.shadow.normalBias = 0.018;
  sunLight.shadow.radius = 2.0;
  sunLight.target.position.set(4, 0, -4);
  scene.add(sunLight);
  scene.add(sunLight.target);

  const rimLight = new THREE.DirectionalLight(0x90bcf0, 0.07);
  rimLight.position.set(-18, 8, -16);
  scene.add(rimLight);

  const interiorLamp = new THREE.PointLight(0xffdca8, 4.6, 13, 1.4);
  interiorLamp.position.set(4.5, 2.75, -2.0);
  scene.add(interiorLamp);

  // Vet clinic surgical/exam shadow-casting overhead spotlight + subtle lamp bounce + cool side window shaft
  const vetLamp = new THREE.PointLight(0xeef8ff, 0.0, 6.5, 1.8);
  vetLamp.position.set(VET_TABLE_POS.x, 2.25, VET_TABLE_POS.z + 0.15);
  scene.add(vetLamp);

  const vetSpotLight = new THREE.SpotLight(0xf6fcff, 0.0, 14, 0.72, 0.52, 1.45);
  vetSpotLight.position.set(VET_TABLE_POS.x + 0.18, 2.92, VET_TABLE_POS.z + 0.55);
  vetSpotLight.target.position.set(VET_TABLE_POS.x, 0.7, VET_TABLE_POS.z - 0.15);
  vetSpotLight.castShadow = !isSoftwareGl;
  vetSpotLight.shadow.mapSize.set(1024, 1024);
  vetSpotLight.shadow.camera.near = 0.6;
  vetSpotLight.shadow.camera.far = 10.5;
  vetSpotLight.shadow.bias = -0.0005;
  vetSpotLight.shadow.normalBias = 0.022;
  vetSpotLight.shadow.radius = 2.4;
  scene.add(vetSpotLight);
  scene.add(vetSpotLight.target);

  const vetWindowLight = new THREE.SpotLight(0xaad2f6, 0.0, 12, 0.65, 0.72, 1.6);
  vetWindowLight.position.set(18.65, 2.05, -2.0);
  vetWindowLight.target.position.set(22.4, 0.45, -2.5);
  vetWindowLight.castShadow = !isSoftwareGl;
  vetWindowLight.shadow.mapSize.set(512, 512);
  vetWindowLight.shadow.bias = -0.0008;
  scene.add(vetWindowLight);
  scene.add(vetWindowLight.target);

  // Vast detailed sunlit lawn terrain extending far to horizon
  const grassMat = new THREE.MeshStandardMaterial({
    map: pTex.grassMap,
    bumpMap: pTex.grassBump,
    bumpScale: 0.085,
    roughness: 0.95,
  });
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(260, 260), grassMat);
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  world.add(ground);

  // Distant earth & grass rolling hills framing the horizon cleanly
  const hillMat = new THREE.MeshStandardMaterial({
    color: 0x355422,
    map: pTex.grassMap,
    roughness: 0.96,
  });
  [
    [-46, -38, 36, 10, 26],
    [-10, -48, 42, 13, 28],
    [28, -44, 38, 12, 25],
    [64, -34, 34, 9, 24],
    [-68, 8, 28, 8, 30],
    [72, 12, 30, 9, 32],
    [0, 56, 52, 11, 24],
  ].forEach(([x, z, rx, ry, rz]) => {
    const h = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14), hillMat);
    h.scale.set(rx, ry, rz);
    h.position.set(x, -ry * 0.25, z);
    h.receiveShadow = true;
    world.add(h);
  });

  // Front walkway, concrete sidewalks, far sidewalk & dashed asphalt street
  const sidewalkMat = new THREE.MeshStandardMaterial({
    map: pTex.sidewalkMap,
    bumpMap: pTex.sidewalkBump,
    bumpScale: 0.03,
    roughness: 0.84,
  });
  const walkway = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.04, 4.0), sidewalkMat);
  walkway.position.set(FRONT_DOOR_X, 0.02, 2.4);
  walkway.receiveShadow = true;
  world.add(walkway);

  const sidewalk = new THREE.Mesh(new THREE.BoxGeometry(240, 0.08, 2.0), sidewalkMat);
  sidewalk.position.set(4, 0.04, 5.2);
  sidewalk.castShadow = true;
  sidewalk.receiveShadow = true;
  world.add(sidewalk);

  const farSidewalk = new THREE.Mesh(new THREE.BoxGeometry(240, 0.08, 1.8), sidewalkMat);
  farSidewalk.position.set(4, 0.04, 12.6);
  farSidewalk.receiveShadow = true;
  world.add(farSidewalk);

  const asphalt = new THREE.Mesh(
    new THREE.PlaneGeometry(240, 5.6),
    new THREE.MeshStandardMaterial({
      map: pTex.asphaltMap,
      bumpMap: pTex.asphaltBump,
      bumpScale: 0.04,
      roughness: 0.88,
    }),
  );
  asphalt.rotation.x = -Math.PI / 2;
  asphalt.position.set(4, 0.02, 8.9);
  asphalt.receiveShadow = true;
  world.add(asphalt);

  const stripeMat = new THREE.MeshStandardMaterial({ color: 0xe6d69a, roughness: 0.7 });
  for (let x = -110; x <= 110; x += 6) {
    const dash = new THREE.Mesh(new THREE.PlaneGeometry(2.8, 0.16), stripeMat);
    dash.rotation.x = -Math.PI / 2;
    dash.position.set(x, 0.028, 8.9);
    dash.receiveShadow = true;
    world.add(dash);
  }

  // Backyard stone patio floor
  const patio = new THREE.Mesh(
    new THREE.BoxGeometry(8.6, 0.07, 6.2),
    new THREE.MeshStandardMaterial({
      map: cTex.patioStoneMap,
      bumpMap: cTex.patioStoneBump,
      bumpScale: 0.035,
      roughness: 0.82,
    }),
  );
  patio.position.set(4.2, 0.035, -7.7);
  patio.receiveShadow = true;
  world.add(patio);

  // =========================================================================
  // MAIN FAMILY HOUSE (shared home of Jaime, his mother & Dobi!)
  // =========================================================================
  const wallOuterMat = new THREE.MeshStandardMaterial({
    map: pTex.stuccoWarmMap,
    bumpMap: pTex.stuccoWarmBump,
    bumpScale: 0.025,
    roughness: 0.88,
  });
  const wallInnerMat = new THREE.MeshStandardMaterial({
    map: pTex.innerWallMap,
    bumpMap: pTex.innerWallBump,
    bumpScale: 0.018,
    roughness: 0.84,
  });
  const wallFadeMat = wallOuterMat.clone();
  wallFadeMat.transparent = true;
  const fadeWalls: THREE.Mesh[] = [];
  const roofFadeMeshes: THREE.Mesh[] = [];

  const woodFloor = new THREE.Mesh(
    new THREE.BoxGeometry(8.4, FLOOR_Y, 5.2),
    new THREE.MeshStandardMaterial({
      map: pTex.woodFloorMap,
      bumpMap: pTex.woodFloorBump,
      bumpScale: 0.02,
      roughness: 0.52,
    }),
  );
  woodFloor.position.set(4.2, FLOOR_Y * 0.5, -2.0);
  woodFloor.receiveShadow = true;
  world.add(woodFloor);

  const wallH = 3.1;
  const addSolidWall = (x: number, y: number, z: number, w: number, h: number, d: number, fade = false, mat?: THREE.Material) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat || (fade ? wallFadeMat : wallOuterMat));
    m.position.set(x, y, z);
    m.castShadow = true;
    m.receiveShadow = true;
    world.add(m);
    if (fade) fadeWalls.push(m);
    return m;
  };

  // Left & right solid house walls
  addSolidWall(0.1, wallH * 0.5, -2.0, 0.2, wallH, 5.2, false, wallInnerMat);
  addSolidWall(8.3, wallH * 0.5, -2.0, 0.2, wallH, 5.2, false, wallInnerMat);

  // Front wall with open doorway at FRONT_DOOR_X = 4.2 (width 1.1) — fades gently on interior view
  addSolidWall(1.85, wallH * 0.5, HOUSE_FRONT_Z, 3.6, wallH, 0.2, true);
  addSolidWall(6.55, wallH * 0.5, HOUSE_FRONT_Z, 3.6, wallH, 0.2, true);
  addSolidWall(FRONT_DOOR_X, 2.66, HOUSE_FRONT_Z, 1.1, 0.88, 0.2, true);

  // Back wall with BACK DOOR (x=4.2) & REAR WINDOW (x=6.2, mom looks out at Jaime!)
  addSolidWall(1.82, wallH * 0.5, HOUSE_BACK_Z, 3.64, wallH, 0.2, false);
  addSolidWall(5.15, wallH * 0.5, HOUSE_BACK_Z, 0.82, wallH, 0.2, false); // pillar between door & window
  addSolidWall(BACK_DOOR_X, 2.66, HOUSE_BACK_Z, 1.1, 0.88, 0.2, false);
  // Below & above & right of rear window (x=5.56..6.84, y=1.15..2.22)
  addSolidWall(REAR_WINDOW_X, 0.58, HOUSE_BACK_Z, 1.28, 1.16, 0.2, false);
  addSolidWall(REAR_WINDOW_X, 2.66, HOUSE_BACK_Z, 1.28, 0.88, 0.2, false);
  addSolidWall(7.57, wallH * 0.5, HOUSE_BACK_Z, 1.46, wallH, 0.2, false);

  // Rear window wood frame + translucent glass
  const frameMat = new THREE.MeshStandardMaterial({ color: 0x5c3e26, roughness: 0.65 });
  const winGlass = new THREE.Mesh(
    new THREE.PlaneGeometry(1.24, 1.04),
    new THREE.MeshPhysicalMaterial({
      color: 0xdff2ff,
      transparent: true,
      opacity: 0.26,
      roughness: 0.06,
      clearcoat: 1.0,
    }),
  );
  winGlass.position.set(REAR_WINDOW_X, 1.68, HOUSE_BACK_Z - 0.02);
  world.add(winGlass);
  const winSill = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.08, 0.3), frameMat);
  winSill.position.set(REAR_WINDOW_X, 1.14, HOUSE_BACK_Z - 0.04);
  winSill.castShadow = true;
  world.add(winSill);

  // Solid hinged FRONT & BACK doors with brass doorknobs ("chapa")
  const buildDoor = (hingeX: number, hingeZ: number, inwardSign: 1 | -1) => {
    const pivot = new THREE.Group();
    pivot.position.set(hingeX, FLOOR_Y, hingeZ);
    const leaf = new THREE.Mesh(
      new THREE.BoxGeometry(1.06, 2.18, 0.075),
      new THREE.MeshStandardMaterial({
        map: pTex.tableWoodMap,
        color: 0x7c4e2e,
        roughness: 0.55,
      }),
    );
    leaf.position.set(0.53, 1.09, 0);
    leaf.castShadow = true;
    leaf.receiveShadow = true;
    pivot.add(leaf);

    const knobMat = new THREE.MeshStandardMaterial({ color: 0xd4ad52, metalness: 0.88, roughness: 0.2 });
    for (const s of [-1, 1]) {
      const knob = new THREE.Mesh(new THREE.SphereGeometry(0.042, 12, 10), knobMat);
      knob.position.set(0.92, 1.02, s * 0.065);
      pivot.add(knob);
    }
    pivot.userData.inwardSign = inwardSign;
    world.add(pivot);
    return pivot;
  };
  const frontDoorPivot = buildDoor(FRONT_DOOR_X - 0.53, HOUSE_FRONT_Z, -1);
  const backDoorPivot = buildDoor(BACK_DOOR_X - 0.53, HOUSE_BACK_Z, 1);

  // House terracotta roof (fades out during interior shots so camera never clips!)
  const roofMat = new THREE.MeshStandardMaterial({
    map: pTex.roofTileMap,
    roughness: 0.78,
    transparent: true,
  });
  const houseRoof = new THREE.Mesh(new THREE.BoxGeometry(9.0, 0.22, 5.8), roofMat);
  houseRoof.position.set(4.2, wallH + 0.12, -2.0);
  houseRoof.castShadow = true;
  houseRoof.receiveShadow = true;
  world.add(houseRoof);
  roofFadeMeshes.push(houseRoof);

  // Living room interior furnishings: Rug, Sofa, Table, Dobi's cozy dog bed!
  const rug = new THREE.Mesh(
    new THREE.BoxGeometry(3.8, 0.025, 2.5),
    new THREE.MeshStandardMaterial({
      map: pTex.rugMap,
      bumpMap: pTex.rugBump,
      bumpScale: 0.02,
      roughness: 0.92,
    }),
  );
  rug.position.set(3.8, FLOOR_Y + 0.015, -2.2);
  rug.receiveShadow = true;
  world.add(rug);

  // Tactile sofa
  const sofaMat = new THREE.MeshStandardMaterial({
    map: pTex.sofaFabricMap,
    bumpMap: pTex.sofaFabricBump,
    bumpScale: 0.02,
    color: 0x9c8e7a,
    roughness: 0.9,
  });
  const sofaBase = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.42, 0.88), sofaMat);
  sofaBase.position.set(1.5, FLOOR_Y + 0.24, -2.7);
  sofaBase.castShadow = true;
  sofaBase.receiveShadow = true;
  world.add(sofaBase);
  const sofaBack = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.52, 0.2), sofaMat);
  sofaBack.position.set(1.5, FLOOR_Y + 0.62, -3.05);
  sofaBack.castShadow = true;
  world.add(sofaBack);

  // Cozy round dog bed for Dobi inside the house!
  const dogBedRim = new THREE.Mesh(
    new THREE.TorusGeometry(0.46, 0.1, 12, 24),
    new THREE.MeshStandardMaterial({ map: pTex.rugMap, color: 0x8a5e47, roughness: 0.92 }),
  );
  dogBedRim.rotation.x = Math.PI / 2;
  dogBedRim.position.set(DOBI_BED_POS.x, FLOOR_Y + 0.1, DOBI_BED_POS.z);
  dogBedRim.castShadow = true;
  dogBedRim.receiveShadow = true;
  world.add(dogBedRim);
  const dogBedPad = new THREE.Mesh(
    new THREE.CylinderGeometry(0.42, 0.42, 0.08, 20),
    new THREE.MeshStandardMaterial({ color: 0xd9cbb6, roughness: 0.95 }),
  );
  dogBedPad.position.set(DOBI_BED_POS.x, FLOOR_Y + 0.05, DOBI_BED_POS.z);
  dogBedPad.receiveShadow = true;
  world.add(dogBedPad);

  // Low wooden coffee table inside (used when wrapping cat's leg & applying matico!)
  const tableTop = new THREE.Mesh(
    new THREE.BoxGeometry(1.15, 0.06, 0.72),
    new THREE.MeshStandardMaterial({
      map: pTex.tableWoodMap,
      bumpMap: pTex.tableWoodBump,
      bumpScale: 0.015,
      roughness: 0.42,
    }),
  );
  tableTop.position.set(4.5, FLOOR_Y + 0.56, -2.55);
  tableTop.castShadow = true;
  tableTop.receiveShadow = true;
  world.add(tableTop);
  for (const [lx, lz] of [
    [-0.48, -0.28],
    [0.48, -0.28],
    [-0.48, 0.28],
    [0.48, 0.28],
  ]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.026, 0.55, 8), frameMat);
    leg.position.set(4.5 + lx, FLOOR_Y + 0.275, -2.55 + lz);
    leg.castShadow = true;
    world.add(leg);
  }

  // =========================================================================
  // BACKYARD PATIO COVER / TEJADO + CAT BED + FOOD/WATER + MATICO PLANT!
  // =========================================================================
  const patioRoof = new THREE.Mesh(
    new THREE.BoxGeometry(8.2, 0.14, 3.25),
    new THREE.MeshStandardMaterial({ map: pTex.roofTileMap, roughness: 0.8 }),
  );
  patioRoof.position.set(4.2, 2.55, -6.15);
  patioRoof.rotation.x = -0.14;
  patioRoof.castShadow = true;
  patioRoof.receiveShadow = true;
  world.add(patioRoof);
  for (const px of [0.5, 4.2, 7.9]) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.42, 0.14), frameMat);
    post.position.set(px, 1.21, -7.55);
    post.castShadow = true;
    world.add(post);
  }

  // Cozy sheltered cat bed under the tejado
  const catBedRim = new THREE.Mesh(
    new THREE.TorusGeometry(0.32, 0.075, 10, 22),
    new THREE.MeshStandardMaterial({ map: cTex.catBedFabricMap, roughness: 0.92 }),
  );
  catBedRim.rotation.x = Math.PI / 2;
  catBedRim.position.set(CAT_BED_POS.x, 0.13, CAT_BED_POS.z);
  catBedRim.castShadow = true;
  catBedRim.receiveShadow = true;
  world.add(catBedRim);
  const catBedCushion = new THREE.Mesh(
    new THREE.CylinderGeometry(0.28, 0.28, 0.06, 18),
    new THREE.MeshStandardMaterial({ color: 0xe6e0d4, roughness: 0.94 }),
  );
  catBedCushion.position.set(CAT_BED_POS.x, 0.09, CAT_BED_POS.z);
  catBedCushion.receiveShadow = true;
  world.add(catBedCushion);

  // Food & water bowls under the tejado
  const bowlMat = new THREE.MeshStandardMaterial({ color: 0xc8ccd0, metalness: 0.78, roughness: 0.26 });
  const foodBowl = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.11, 0.08, 16), bowlMat);
  foodBowl.position.set(CAT_BOWL_POS.x - 0.18, 0.11, CAT_BOWL_POS.z);
  foodBowl.castShadow = true;
  world.add(foodBowl);
  const catFoodMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(0.11, 0.1, 0.03, 14),
    new THREE.MeshStandardMaterial({ color: 0x5c3d24, roughness: 0.9 }),
  );
  catFoodMesh.position.set(CAT_BOWL_POS.x - 0.18, 0.145, CAT_BOWL_POS.z);
  world.add(catFoodMesh);

  const waterBowl = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.11, 0.08, 16), bowlMat);
  waterBowl.position.set(CAT_BOWL_POS.x + 0.18, 0.11, CAT_BOWL_POS.z);
  waterBowl.castShadow = true;
  world.add(waterBowl);
  const catWaterMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(0.115, 0.115, 0.02, 14),
    new THREE.MeshPhysicalMaterial({ color: 0x80c5e8, roughness: 0.05, clearcoat: 1.0, transparent: true, opacity: 0.85 }),
  );
  catWaterMesh.position.set(CAT_BOWL_POS.x + 0.18, 0.145, CAT_BOWL_POS.z);
  world.add(catWaterMesh);

  // Medicinal MATICO PLANT shrub (Buddleja globosa style: textured dark green leaves + golden ball blossoms!)
  const maticoGroup = new THREE.Group();
  maticoGroup.position.set(MATICO_POS.x, 0, MATICO_POS.z);
  const maticoLeafMat = new THREE.MeshStandardMaterial({
    map: cTex.maticoLeafMap,
    bumpMap: cTex.maticoLeafBump,
    bumpScale: 0.015,
    roughness: 0.68,
    side: THREE.DoubleSide,
  });
  const stemMat = new THREE.MeshStandardMaterial({ map: pTex.barkMap, roughness: 0.9 });
  const maticoFlowerMat = new THREE.MeshStandardMaterial({ color: 0xe69422, roughness: 0.72 });
  const maticoLooseLeaves: THREE.Mesh[] = [];

  for (let s = 0; s < 5; s++) {
    const ang = (s / 5) * Math.PI * 2;
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.032, 0.95 + (s % 2) * 0.25, 6), stemMat);
    stem.position.set(Math.cos(ang) * 0.14, 0.48, Math.sin(ang) * 0.14);
    stem.rotation.z = -Math.cos(ang) * 0.34;
    stem.rotation.x = Math.sin(ang) * 0.34;
    stem.castShadow = true;
    maticoGroup.add(stem);

    // Golden globe flower cluster on top
    const blossom = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 8), maticoFlowerMat);
    blossom.position.set(Math.cos(ang) * 0.32, 0.95 + (s % 2) * 0.18, Math.sin(ang) * 0.32);
    maticoGroup.add(blossom);
  }

  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2 * 3;
    const r = 0.16 + (i % 4) * 0.11;
    const h = 0.36 + (i / 24) * 0.62;
    const leaf = new THREE.Mesh(new THREE.PlaneGeometry(0.18, 0.32), maticoLeafMat);
    leaf.position.set(Math.cos(a) * r, h, Math.sin(a) * r);
    leaf.rotation.set(-0.55 + (i % 3) * 0.22, -a + Math.PI / 2, 0.15);
    leaf.castShadow = true;
    maticoGroup.add(leaf);
    if (i >= 20) maticoLooseLeaves.push(leaf);
  }
  world.add(maticoGroup);

  // Neighbor's terracotta rooftop structure where the cat loves to climb and return!
  const shed = new THREE.Mesh(new THREE.BoxGeometry(5.6, 2.75, 4.4), new THREE.MeshStandardMaterial({ map: pTex.stuccoOldMap, roughness: 0.9 }));
  shed.position.set(ROOF_SPOT.x - 0.6, 1.375, ROOF_SPOT.z);
  shed.castShadow = true;
  shed.receiveShadow = true;
  world.add(shed);
  const shedRoof = new THREE.Mesh(
    new THREE.BoxGeometry(6.2, 0.18, 5.0),
    new THREE.MeshStandardMaterial({ map: pTex.roofTileMap, roughness: 0.8 }),
  );
  shedRoof.position.set(ROOF_SPOT.x - 0.6, ROOF_SPOT.y - 0.08, ROOF_SPOT.z);
  shedRoof.rotation.x = 0.12;
  shedRoof.castShadow = true;
  shedRoof.receiveShadow = true;
  world.add(shedRoof);

  // Backyard wooden garden fence & lush trees
  const fenceMat = new THREE.MeshStandardMaterial({ map: pTex.barkMap, color: 0x7c5c3e, roughness: 0.9 });
  const backFence = new THREE.Mesh(new THREE.BoxGeometry(18, 1.5, 0.12), fenceMat);
  backFence.position.set(4.0, 0.75, -10.8);
  backFence.castShadow = true;
  backFence.receiveShadow = true;
  world.add(backFence);

  const treeSpots: [number, number, number][] = [
    [-8.5, -2.5, 1.05],
    [-9.5, -9.0, 1.15],
    [11.0, -7.8, 1.0],
    [12.2, 1.6, 1.1],
    [-4.5, 2.2, 0.92],
    [15.2, -10.5, 1.12],
    [-14.5, 10.5, 1.18],
    [12.0, 15.2, 1.08],
  ];
  const foliageA = new THREE.MeshStandardMaterial({ color: 0x2d5820, roughness: 0.9 });
  const foliageB = new THREE.MeshStandardMaterial({ color: 0x3e6f2b, roughness: 0.88 });
  const foliageC = new THREE.MeshStandardMaterial({ color: 0x24471a, roughness: 0.92 });
  const leafPalette = [foliageA, foliageB, foliageC];
  treeSpots.forEach(([tx, tz, sc], idx) => {
    const tGroup = new THREE.Group();
    tGroup.position.set(tx, 0, tz);
    tGroup.scale.setScalar(sc);
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.28, 2.6, 10), stemMat);
    trunk.position.y = 1.3;
    trunk.castShadow = true;
    trunk.receiveShadow = true;
    tGroup.add(trunk);
    // Layered organic multi-cluster foliage crown casting realistic dappled shadows!
    const clusters: [number, number, number, number][] = [
      [0, 3.35, 0, 1.12],
      [-0.78, 2.85, 0.42, 0.84],
      [0.82, 2.9, -0.35, 0.88],
      [0.2, 2.75, 0.78, 0.76],
      [-0.35, 3.85, -0.25, 0.82],
      [0.45, 3.65, 0.35, 0.72],
    ];
    clusters.forEach(([cx, cy, cz, cr], ci) => {
      const leaf = new THREE.Mesh(
        new THREE.SphereGeometry(cr, 11, 9),
        leafPalette[(idx + ci) % leafPalette.length],
      );
      leaf.scale.set(1.12, 0.86, 1.05);
      leaf.position.set(cx, cy, cz);
      leaf.castShadow = true;
      leaf.receiveShadow = true;
      tGroup.add(leaf);
    });
    world.add(tGroup);
  });

  // =========================================================================
  // VETERINARY CLINIC ROOM (enclosed room w/ real shadows, dark corners & texture reflections!)
  // =========================================================================
  const vetFloor = new THREE.Mesh(
    new THREE.BoxGeometry(7.2, 0.08, 6.4),
    new THREE.MeshPhysicalMaterial({
      map: cTex.vetFloorMap,
      bumpMap: cTex.vetFloorBump,
      bumpScale: 0.022,
      roughnessMap: cTex.vetFloorRoughness,
      roughness: 1.0, // modulated by roughnessMap: glossy tiles ~0.16 vs matte grout ~0.92!
      clearcoat: 0.42,
      clearcoatRoughness: 0.16,
      envMapIntensity: 1.25,
    }),
  );
  vetFloor.position.set(22.0, 0.04, -2.1);
  vetFloor.receiveShadow = true;
  world.add(vetFloor);

  const vetWallMat = new THREE.MeshStandardMaterial({
    map: cTex.vetWallMap,
    bumpMap: cTex.vetWallBump,
    bumpScale: 0.02,
    roughnessMap: cTex.vetWallRoughness,
    roughness: 1.0, // matte upper plaster (~0.90) vs glossy ceramic lower dado tiles (~0.22)!
    envMapIntensity: 0.85,
  });
  const vetBack = new THREE.Mesh(new THREE.BoxGeometry(7.2, 3.25, 0.22), vetWallMat);
  vetBack.position.set(22.0, 1.625, -5.2);
  vetBack.castShadow = true;
  vetBack.receiveShadow = true;
  world.add(vetBack);

  const vetLeft = new THREE.Mesh(new THREE.BoxGeometry(0.22, 3.25, 6.4), vetWallMat);
  vetLeft.position.set(18.4, 1.625, -2.1);
  vetLeft.castShadow = true;
  vetLeft.receiveShadow = true;
  world.add(vetLeft);

  const vetRight = new THREE.Mesh(new THREE.BoxGeometry(0.22, 3.25, 6.4), vetWallMat);
  vetRight.position.set(25.6, 1.625, -2.1);
  vetRight.castShadow = true;
  vetRight.receiveShadow = true;
  world.add(vetRight);

  // Enclosed dark acoustic ceiling so corners fall into authentic shadow (no outdoor bleed!)
  const vetCeiling = new THREE.Mesh(
    new THREE.BoxGeometry(7.5, 0.2, 6.7),
    new THREE.MeshStandardMaterial({ color: 0xc2cecc, roughness: 0.94, envMapIntensity: 0.25 }),
  );
  vetCeiling.position.set(22.0, 3.26, -2.1);
  vetCeiling.castShadow = true;
  vetCeiling.receiveShadow = true;
  world.add(vetCeiling);

  // Recessed dark ceiling trim + soft clinical panel strip (subtle emissive reflection source!)
  const trimDarkMat = new THREE.MeshStandardMaterial({ color: 0x2a3536, roughness: 0.55, metalness: 0.2 });
  const baseboardBack = new THREE.Mesh(new THREE.BoxGeometry(7.0, 0.14, 0.04), trimDarkMat);
  baseboardBack.position.set(22.0, 0.14, -5.08);
  baseboardBack.receiveShadow = true;
  world.add(baseboardBack);
  for (const sx of [18.52, 25.48]) {
    const bbSide = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.14, 6.2), trimDarkMat);
    bbSide.position.set(sx, 0.14, -2.1);
    world.add(bbSide);
  }

  // Frosted daylight window mounted on left wall casting soft blue daylight shaft across floor
  const winFrame = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.28, 1.85), trimDarkMat);
  winFrame.position.set(18.52, 2.02, -2.0);
  world.add(winFrame);
  const frostedGlass = new THREE.Mesh(
    new THREE.PlaneGeometry(1.7, 1.12),
    new THREE.MeshStandardMaterial({
      color: 0xdff2ff,
      emissive: new THREE.Color(0x8ec4ea),
      emissiveIntensity: 1.15,
      roughness: 0.12,
    }),
  );
  frostedGlass.rotation.y = Math.PI / 2;
  frostedGlass.position.set(18.57, 2.02, -2.0);
  world.add(frostedGlass);

  // Vet green medical cross sign (satin enamel)
  const crossMat = new THREE.MeshPhysicalMaterial({
    color: 0x228f5e,
    roughness: 0.22,
    clearcoat: 0.7,
  });
  const cBar1 = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.19, 0.05), crossMat);
  cBar1.position.set(21.1, 2.4, -5.06);
  cBar1.castShadow = true;
  world.add(cBar1);
  const cBar2 = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.62, 0.05), crossMat);
  cBar2.position.set(21.1, 2.4, -5.06);
  cBar2.castShadow = true;
  world.add(cBar2);

  // Illuminated X-ray lightbox on back wall (subtle blue glow against dark shadow wall!)
  const xrayFrame = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.88, 0.07), trimDarkMat);
  xrayFrame.position.set(22.45, 2.08, -5.07);
  xrayFrame.castShadow = true;
  world.add(xrayFrame);
  const xrayScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(1.06, 0.76),
    new THREE.MeshStandardMaterial({
      map: cTex.vetChartMap,
      emissiveMap: cTex.vetChartMap,
      emissive: new THREE.Color(0x8ec8ea),
      emissiveIntensity: 0.65,
      roughness: 0.12,
    }),
  );
  xrayScreen.position.set(22.45, 2.08, -5.03);
  world.add(xrayScreen);

  // Brushed stainless steel veterinary exam table (crisp metallic specular reflections!)
  const steelMat = new THREE.MeshStandardMaterial({
    color: 0xd8dfe4,
    metalness: 0.92,
    roughness: 0.18,
    bumpMap: cTex.steelBrushBump,
    bumpScale: 0.008,
    envMapIntensity: 1.55,
  });
  const rubberMat = new THREE.MeshStandardMaterial({ color: 0x1e2224, roughness: 0.92 });
  const examTop = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.065, 0.92), steelMat);
  examTop.position.set(VET_TABLE_POS.x, VET_TABLE_POS.y, VET_TABLE_POS.z);
  examTop.castShadow = true;
  examTop.receiveShadow = true;
  world.add(examTop);
  // Subtle raised stainless drip lip around edge
  for (const lz of [-0.45, 0.45]) {
    const lip = new THREE.Mesh(new THREE.BoxGeometry(1.54, 0.032, 0.03), steelMat);
    lip.position.set(VET_TABLE_POS.x, VET_TABLE_POS.y + 0.035, VET_TABLE_POS.z + lz);
    world.add(lip);
  }
  for (const [lx, lz] of [
    [-0.64, -0.36],
    [0.64, -0.36],
    [-0.64, 0.36],
    [0.64, 0.36],
  ]) {
    const tLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.032, VET_TABLE_POS.y - 0.05, 12), steelMat);
    tLeg.position.set(VET_TABLE_POS.x + lx, VET_TABLE_POS.y * 0.5 + 0.025, VET_TABLE_POS.z + lz);
    tLeg.castShadow = true;
    tLeg.receiveShadow = true;
    world.add(tLeg);
    const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.048, 0.05, 10), rubberMat);
    foot.position.set(VET_TABLE_POS.x + lx, 0.095, VET_TABLE_POS.z + lz);
    world.add(foot);
  }
  // Brushed steel crossbar under table for crisp shadow detail
  const crossBar = new THREE.Mesh(new THREE.BoxGeometry(1.26, 0.036, 0.036), steelMat);
  crossBar.position.set(VET_TABLE_POS.x, 0.28, VET_TABLE_POS.z);
  crossBar.castShadow = true;
  world.add(crossBar);

  // Articulated overhead surgical/exam boom lamp hanging above table
  const boomMount = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.55, 10), trimDarkMat);
  boomMount.position.set(VET_TABLE_POS.x + 0.15, 2.95, VET_TABLE_POS.z - 0.05);
  world.add(boomMount);
  const lampDome = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18, 0.32, 0.14, 18),
    new THREE.MeshStandardMaterial({ color: 0xe6eef0, metalness: 0.55, roughness: 0.24, envMapIntensity: 1.2 }),
  );
  lampDome.position.set(VET_TABLE_POS.x + 0.15, 2.66, VET_TABLE_POS.z - 0.05);
  lampDome.castShadow = true;
  world.add(lampDome);
  const lampLens = new THREE.Mesh(
    new THREE.CircleGeometry(0.28, 18),
    new THREE.MeshBasicMaterial({ color: 0xf4fcff }),
  );
  lampLens.rotation.x = Math.PI / 2;
  lampLens.position.set(VET_TABLE_POS.x + 0.15, 2.585, VET_TABLE_POS.z - 0.05);
  world.add(lampLens);

  // Glass-front medicine cabinet behind exam table with interior shelves & glossy vials
  const cabBody = new THREE.Mesh(
    new THREE.BoxGeometry(1.48, 1.56, 0.42),
    new THREE.MeshStandardMaterial({ color: 0xe9eeec, roughness: 0.42, envMapIntensity: 0.7 }),
  );
  cabBody.position.set(24.1, 0.9, -4.88);
  cabBody.castShadow = true;
  cabBody.receiveShadow = true;
  world.add(cabBody);
  const cabRecess = new THREE.Mesh(
    new THREE.BoxGeometry(1.28, 1.22, 0.06),
    new THREE.MeshStandardMaterial({ color: 0x202b2a, roughness: 0.85 }),
  );
  cabRecess.position.set(24.1, 1.0, -4.67);
  world.add(cabRecess);
  const cabKick = new THREE.Mesh(new THREE.BoxGeometry(1.44, 0.12, 0.36), trimDarkMat);
  cabKick.position.set(24.1, 0.12, -4.88);
  world.add(cabKick);
  // Medicine shelves & glossy glass bottles catching highlights
  const vialColors = [0x9c4e12, 0x1e6e9c, 0x268c58, 0xc8ccd0, 0x8f2e2e];
  for (let sh = 0; sh < 2; sh++) {
    const sy = 0.78 + sh * 0.42;
    const shelf = new THREE.Mesh(new THREE.BoxGeometry(1.26, 0.03, 0.24), steelMat);
    shelf.position.set(24.1, sy, -4.62);
    world.add(shelf);
    for (let bi = 0; bi < 4; bi++) {
      const vial = new THREE.Mesh(
        new THREE.CylinderGeometry(0.034, 0.034, 0.13 + (bi % 2) * 0.04, 10),
        new THREE.MeshPhysicalMaterial({
          color: vialColors[(sh * 3 + bi) % vialColors.length],
          roughness: 0.1,
          clearcoat: 1.0,
          transparent: true,
          opacity: 0.88,
        }),
      );
      vial.position.set(23.66 + bi * 0.28, sy + 0.085, -4.62);
      world.add(vial);
    }
  }
  const cabGlass = new THREE.Mesh(
    new THREE.PlaneGeometry(1.3, 1.24),
    new THREE.MeshPhysicalMaterial({
      color: 0xdff5ff,
      roughness: 0.05,
      clearcoat: 1.0,
      transparent: true,
      opacity: 0.24,
      envMapIntensity: 1.6,
    }),
  );
  cabGlass.position.set(24.1, 1.0, -4.52);
  world.add(cabGlass);

  // Rolling stainless instrument tray beside table (catches sharp rim reflections!)
  const trayPole = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.024, 0.92, 10), steelMat);
  trayPole.position.set(VET_TABLE_POS.x - 1.05, 0.54, VET_TABLE_POS.z - 0.85);
  trayPole.castShadow = true;
  world.add(trayPole);
  const trayBase = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.24, 0.04, 12), rubberMat);
  trayBase.position.set(VET_TABLE_POS.x - 1.05, 0.1, VET_TABLE_POS.z - 0.85);
  trayBase.castShadow = true;
  world.add(trayBase);
  const trayTop = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.032, 0.34), steelMat);
  trayTop.position.set(VET_TABLE_POS.x - 1.05, 1.0, VET_TABLE_POS.z - 0.85);
  trayTop.castShadow = true;
  trayTop.receiveShadow = true;
  world.add(trayTop);

  // Matte woven-fabric waiting chair in the shadowed left-rear corner (contrasts matte vs steel vs tile!)
  const chairFabric = new THREE.MeshStandardMaterial({
    map: pTex.sofaFabricMap,
    bumpMap: pTex.sofaFabricBump,
    bumpScale: 0.018,
    color: 0x3b4d52,
    roughness: 0.95,
    envMapIntensity: 0.25,
  });
  const chairSeat = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.08, 0.52), chairFabric);
  chairSeat.position.set(19.65, 0.5, -4.35);
  chairSeat.castShadow = true;
  chairSeat.receiveShadow = true;
  world.add(chairSeat);
  const chairBack = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.48, 0.08), chairFabric);
  chairBack.position.set(19.65, 0.78, -4.58);
  chairBack.castShadow = true;
  world.add(chairBack);
  for (const [cx, cz] of [
    [-0.22, -0.2],
    [0.22, -0.2],
    [-0.22, 0.2],
    [0.22, 0.2],
  ]) {
    const cLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.016, 0.42, 8), trimDarkMat);
    cLeg.position.set(19.65 + cx, 0.29, -4.35 + cz);
    cLeg.castShadow = true;
    world.add(cLeg);
  }

  // Vitamin bottle resting on exam table (handed to owners!)
  const tableVitaminBottle = new THREE.Group();
  const bottleBody = new THREE.Mesh(
    new THREE.CylinderGeometry(0.045, 0.045, 0.14, 14),
    new THREE.MeshPhysicalMaterial({ map: cTex.vitaminLabelMap, roughness: 0.22, clearcoat: 0.85 }),
  );
  bottleBody.position.y = 0.07;
  bottleBody.castShadow = true;
  tableVitaminBottle.add(bottleBody);
  const cap = new THREE.Mesh(
    new THREE.CylinderGeometry(0.038, 0.038, 0.03, 12),
    new THREE.MeshStandardMaterial({ color: 0x269966, roughness: 0.35 }),
  );
  cap.position.y = 0.155;
  cap.castShadow = true;
  tableVitaminBottle.add(cap);
  tableVitaminBottle.position.set(VET_TABLE_POS.x + 0.52, VET_TABLE_POS.y + 0.035, VET_TABLE_POS.z + 0.22);
  world.add(tableVitaminBottle);

  const _cDayTop = new THREE.Color(0x286cb8);
  const _cGoldTop = new THREE.Color(0x3a528c);
  const _cDayHori = new THREE.Color(0xb6daf6);
  const _cGoldHori = new THREE.Color(0xf0b278);
  const _cSunBright = new THREE.Color(0xfff3d4);
  const _cSunGold = new THREE.Color(0xffb468);
  const _cTmpA = new THREE.Color();
  const _cTmpB = new THREE.Color();
  const _sunDir = new THREE.Vector3();

  const updateAtmosphere = (
    dayProgress: number,
    interiorBlend: number,
    isVet: boolean,
    elapsedTime: number,
  ) => {
    const k = THREE.MathUtils.clamp(dayProgress, 0, 1);
    const topCol = _cTmpA.copy(_cDayTop).lerp(_cGoldTop, k);
    const horiCol = _cTmpB.copy(_cDayHori).lerp(_cGoldHori, k);

    const sunElev = 0.64 - k * 0.34;
    const sunAz = 0.62 - k * 1.15;
    _sunDir.set(Math.sin(sunAz), sunElev, Math.cos(sunAz)).normalize();

    skyMaterial.uniforms.uTime.value = elapsedTime;
    skyMaterial.uniforms.uTopColor.value.copy(topCol);
    skyMaterial.uniforms.uHorizonColor.value.copy(horiCol);
    skyMaterial.uniforms.uSunDir.value.copy(_sunDir);
    skyMaterial.uniforms.uSunColor.value.copy(_cSunBright).lerp(_cSunGold, k);

    if (isVet) {
      // High-contrast enclosed clinical lighting: dark corners & deep underside shadows + sharp specular reflections!
      scene.background = new THREE.Color(0x162022);
      (scene.fog as THREE.FogExp2).color.setHex(0x162022);
      (scene.fog as THREE.FogExp2).density = 0.012;
      sunLight.intensity = 0.0;
      hemiLight.color.setHex(0xa8cfd0);
      hemiLight.groundColor.setHex(0x111a18);
      hemiLight.intensity = 0.12;
      vetSpotLight.intensity = 34.0;
      vetWindowLight.intensity = 13.5;
      vetLamp.intensity = 1.65;
      interiorLamp.intensity = 0.0;
    } else {
      scene.background = horiCol;
      (scene.fog as THREE.FogExp2).color.copy(horiCol);
      (scene.fog as THREE.FogExp2).density = 0.0058;
      sunLight.position.copy(_sunDir).multiplyScalar(32);
      sunLight.color.copy(_cSunBright).lerp(_cSunGold, k * 0.85);
      sunLight.intensity = 4.4;
      hemiLight.color.setHex(0xaad0fa);
      hemiLight.groundColor.setHex(0x0e120b);
      hemiLight.intensity = 0.09;
      interiorLamp.intensity = interiorBlend > 0.25 ? 4.8 : 1.8;
      vetSpotLight.intensity = 0.0;
      vetWindowLight.intensity = 0.0;
      vetLamp.intensity = 0.0;
    }

    const wallOpacity = THREE.MathUtils.lerp(1, 0.14, interiorBlend);
    fadeWalls.forEach((w) => {
      (w.material as THREE.MeshStandardMaterial).opacity = wallOpacity;
    });
    roofFadeMeshes.forEach((r) => {
      (r.material as THREE.MeshStandardMaterial).opacity = THREE.MathUtils.lerp(1, 0.0, interiorBlend);
      r.visible = interiorBlend < 0.85;
    });
  };

  return {
    skyMaterial,
    frontDoorPivot,
    backDoorPivot,
    fadeWalls,
    roofFadeMeshes,
    maticoLooseLeaves,
    catFoodMesh,
    catWaterMesh,
    tableVitaminBottle,
    sunLight,
    hemiLight,
    interiorLamp,
    vetLamp,
    vetSpotLight,
    vetWindowLight,
    updateAtmosphere,
  };
}
