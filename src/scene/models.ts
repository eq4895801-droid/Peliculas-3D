import * as THREE from 'three';
import type { TextureBundle } from './textures';
import type { CarConfig, DuckPose } from './types';

export interface DuckRig {
  root: THREE.Group;
  bodyGroup: THREE.Group;
  neckGroup: THREE.Group;
  headGroup: THREE.Group;
  lowerBeak: THREE.Mesh;
  leftWing: THREE.Group;
  rightWing: THREE.Group;
  leftLeg: THREE.Group;
  rightLeg: THREE.Group;
  leftBrow: THREE.Mesh;
  rightBrow: THREE.Mesh;
  leftLid: THREE.Mesh;
  rightLid: THREE.Mesh;
  tears: THREE.Mesh[];
  bagGroup: THREE.Group | null;
  isMom: boolean;
  update: (pose: DuckPose, t: number) => void;
}

export interface DogRig {
  root: THREE.Group;
  body: THREE.Group;
  head: THREE.Group;
  jaw: THREE.Group;
  tail: THREE.Group;
  legs: THREE.Group[];
  lowerLegs: THREE.Group[];
  baseX: number;
  baseZ: number;
  baseYaw: number;
  phase: number;
}

export interface CarRig {
  root: THREE.Group;
  chassisGroup: THREE.Group;
  wheels: THREE.Group[];
  brakeLights: THREE.Mesh[];
  config: CarConfig;
}

export interface TrafficLightRig {
  root: THREE.Group;
  redLens: THREE.Mesh;
  yellowLens: THREE.Mesh;
  greenLens: THREE.Mesh;
  redMat: THREE.MeshStandardMaterial;
  yellowMat: THREE.MeshStandardMaterial;
  greenMat: THREE.MeshStandardMaterial;
  pedRedMat: THREE.MeshStandardMaterial;
  pedGreenMat: THREE.MeshStandardMaterial;
  setState: (state: 'red' | 'yellow' | 'green') => void;
}

export interface PicnicSetRig {
  root: THREE.Group;
  blanket: THREE.Mesh;
  itemsGroup: THREE.Group;
  bagProp: THREE.Group;
  setProgress: (blanketOpen: number, itemsReveal: number) => void;
}

function makeLatheBody(radiusX: number, lengthZ: number, heightY: number, segs = 28): THREE.BufferGeometry {
  // Organic anatomical duck torso oriented along +Z: plump breast, rounded belly, tapered tailbase
  const pts: THREE.Vector2[] = [
    new THREE.Vector2(0.001, -0.58),
    new THREE.Vector2(0.14, -0.52),
    new THREE.Vector2(0.28, -0.41),
    new THREE.Vector2(0.41, -0.26),
    new THREE.Vector2(0.49, -0.06),
    new THREE.Vector2(0.50, 0.14),
    new THREE.Vector2(0.44, 0.31),
    new THREE.Vector2(0.32, 0.44),
    new THREE.Vector2(0.17, 0.53),
    new THREE.Vector2(0.001, 0.58),
  ];
  const geo = new THREE.LatheGeometry(pts, segs);
  geo.rotateX(Math.PI / 2);
  geo.scale(radiusX / 0.5, heightY / 0.5, lengthZ / 1.16);
  // Subtle ventral flattening & chest fullness
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i);
    const z = pos.getZ(i);
    if (y > 0) {
      // Gently arched back toward tail
      pos.setY(i, y * (z < 0 ? 0.86 : 0.96));
    } else {
      // Plump smooth breast/belly curve
      pos.setY(i, y * (z > 0 ? 1.12 : 1.04));
    }
  }
  geo.computeVertexNormals();
  return geo;
}

export function createPicnicBag(textures: TextureBundle): THREE.Group {
  const bag = new THREE.Group();

  const clothMat = new THREE.MeshStandardMaterial({
    map: textures.bagCanvasMap,
    color: 0xd9a76a,
    roughness: 0.88,
    metalness: 0.0,
  });
  const leatherMat = new THREE.MeshStandardMaterial({
    color: 0x5c361e,
    roughness: 0.58,
    metalness: 0.05,
  });
  const brassMat = new THREE.MeshStandardMaterial({
    color: 0xcfa44e,
    roughness: 0.28,
    metalness: 0.85,
  });

  // Main satchel body
  const pouch = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.22, 0.24), clothMat);
  pouch.position.set(0, 0.11, 0);
  pouch.castShadow = true;
  pouch.receiveShadow = true;
  bag.add(pouch);

  // Rounded flap cover
  const flap = new THREE.Mesh(
    new THREE.CylinderGeometry(0.13, 0.13, 0.33, 12, 1, false, 0, Math.PI),
    clothMat,
  );
  flap.rotation.z = Math.PI / 2;
  flap.rotation.y = Math.PI / 2;
  flap.position.set(0, 0.2, 0);
  flap.scale.set(0.95, 0.52, 1);
  flap.castShadow = true;
  bag.add(flap);

  // Leather straps
  for (const sx of [-0.09, 0.09]) {
    const strap = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.18, 0.26), leatherMat);
    strap.position.set(sx, 0.18, 0);
    bag.add(strap);

    const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.035, 0.025), brassMat);
    buckle.position.set(sx, 0.11, 0.125);
    bag.add(buckle);
  }

  // Carrying loop handle on top
  const handle = new THREE.Mesh(
    new THREE.TorusGeometry(0.06, 0.012, 8, 16, Math.PI),
    leatherMat,
  );
  handle.position.set(0, 0.26, 0);
  bag.add(handle);

  // Rolled red-white picnic blanket tucked under flap
  const rollMat = new THREE.MeshStandardMaterial({
    map: textures.picnicClothMap,
    roughness: 0.9,
  });
  const roll = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.34, 14), rollMat);
  roll.rotation.z = Math.PI / 2;
  roll.position.set(0, 0.24, -0.09);
  roll.castShadow = true;
  bag.add(roll);

  return bag;
}

export function createDuckModel(
  textures: TextureBundle,
  options: { isMom: boolean; tintColor?: number; scale?: number },
): DuckRig {
  const { isMom, tintColor = 0xffffff, scale = 1 } = options;
  const root = new THREE.Group();
  root.scale.setScalar(scale);

  // Materials
  const bodyMat = isMom
    ? new THREE.MeshPhysicalMaterial({
        map: textures.momFeatherMap,
        bumpMap: textures.momFeatherBump,
        bumpScale: 0.048,
        roughness: 0.78,
        metalness: 0.02,
        sheen: 0.35,
        sheenRoughness: 0.72,
        sheenColor: new THREE.Color(0xd9c29e),
      })
    : new THREE.MeshPhysicalMaterial({
        map: textures.ducklingDownMap,
        bumpMap: textures.ducklingDownBump,
        bumpScale: 0.032,
        color: tintColor,
        roughness: 0.88,
        metalness: 0.0,
        sheen: 0.55,
        sheenRoughness: 0.78,
        sheenColor: new THREE.Color(0xfff0a8),
      });

  const headMat = isMom
    ? new THREE.MeshPhysicalMaterial({
        map: textures.momHeadMap,
        bumpMap: textures.momFeatherBump,
        bumpScale: 0.022,
        roughness: 0.76,
        metalness: 0.02,
        sheen: 0.28,
        sheenColor: new THREE.Color(0xd8c09c),
      })
    : bodyMat;

  const beakMat = new THREE.MeshStandardMaterial({
    color: isMom ? 0xcf731e : 0xe48926,
    roughness: 0.28,
    metalness: 0.05,
  });

  const beakDarkTip = new THREE.MeshStandardMaterial({
    color: isMom ? 0x2e2118 : 0x7a481a,
    roughness: 0.38,
  });

  const legMat = new THREE.MeshStandardMaterial({
    map: textures.webbedFootMap,
    bumpMap: textures.webbedFootBump,
    bumpScale: 0.028,
    color: isMom ? 0xffffff : 0xffaa48,
    roughness: 0.42,
    metalness: 0.03,
  });

  const eyeMat = new THREE.MeshPhysicalMaterial({
    color: 0x09090b,
    roughness: 0.04,
    metalness: 0.0,
    clearcoat: 1.0,
    clearcoatRoughness: 0.03,
  });

  const eyeHighlightMat = new THREE.MeshBasicMaterial({ color: 0xffffff });

  const browMat = new THREE.MeshStandardMaterial({
    color: isMom ? 0x2a1b10 : 0x4a3110,
    roughness: 0.85,
  });

  // Body pivot elevated above legs so bottom of feet sit at y=0
  const hipHeight = isMom ? 0.35 : 0.165;
  const bodyGroup = new THREE.Group();
  bodyGroup.position.set(0, hipHeight, 0);
  root.add(bodyGroup);

  // 1. Primary sculpted organic torso with feathered shoulder & rounded belly transitions
  const bodyGeo = isMom
    ? makeLatheBody(0.248, 0.81, 0.218, 30)
    : makeLatheBody(0.146, 0.37, 0.138, 24);
  const bodyMesh = new THREE.Mesh(bodyGeo, bodyMat);
  bodyMesh.position.set(0, isMom ? 0.145 : 0.085, 0);
  bodyMesh.castShadow = true;
  bodyMesh.receiveShadow = true;
  bodyGroup.add(bodyMesh);

  // Rounded feathered chest fullness & subtle rump contour
  if (isMom) {
    const chestMat = new THREE.MeshPhysicalMaterial({
      map: textures.momHeadMap,
      bumpMap: textures.momFeatherBump,
      bumpScale: 0.028,
      color: 0xd9c29c,
      roughness: 0.84,
      sheen: 0.32,
      sheenColor: new THREE.Color(0xebd8ba),
    });
    const chest = new THREE.Mesh(new THREE.SphereGeometry(0.198, 22, 18), chestMat);
    chest.scale.set(0.96, 0.92, 0.9);
    chest.position.set(0, 0.14, 0.25);
    chest.castShadow = true;
    bodyGroup.add(chest);

    const rump = new THREE.Mesh(new THREE.SphereGeometry(0.17, 16, 14), bodyMat);
    rump.scale.set(1.08, 0.72, 1.0);
    rump.position.set(0, 0.145, -0.24);
    rump.castShadow = true;
    bodyGroup.add(rump);
  } else {
    // Cute downy rump puff on ducklings
    const fluff = new THREE.Mesh(new THREE.SphereGeometry(0.092, 14, 12), bodyMat);
    fluff.scale.set(1.06, 0.82, 0.95);
    fluff.position.set(0, 0.088, -0.11);
    fluff.castShadow = true;
    bodyGroup.add(fluff);
  }

  // 2. Sculpted feathered tail tuft with curled tip
  const tailGroup = new THREE.Group();
  tailGroup.position.set(0, isMom ? 0.20 : 0.115, isMom ? -0.36 : -0.165);
  const tailGeo = new THREE.ConeGeometry(isMom ? 0.105 : 0.058, isMom ? 0.26 : 0.12, 12);
  tailGeo.rotateX(-Math.PI * 0.38);
  tailGeo.scale(1.22, 0.42, 1.0);
  const tailMesh = new THREE.Mesh(tailGeo, bodyMat);
  tailMesh.castShadow = true;
  tailGroup.add(tailMesh);
  if (isMom) {
    const underTail = new THREE.Mesh(
      new THREE.ConeGeometry(0.075, 0.18, 10),
      new THREE.MeshStandardMaterial({ color: 0xe6dac4, roughness: 0.86 }),
    );
    underTail.rotation.x = -Math.PI * 0.46;
    underTail.position.set(0, -0.025, 0.02);
    tailGroup.add(underTail);
  }
  bodyGroup.add(tailGroup);

  // 3. Layered overlapping folded wings
  const buildWing = (side: 1 | -1) => {
    const wg = new THREE.Group();
    wg.position.set(side * (isMom ? 0.185 : 0.11), isMom ? 0.215 : 0.11, isMom ? 0.02 : -0.01);

    const upperCovert = new THREE.Mesh(
      new THREE.SphereGeometry(isMom ? 0.165 : 0.082, 18, 14),
      bodyMat,
    );
    upperCovert.scale.set(0.38, 0.72, 1.65);
    upperCovert.position.set(side * (isMom ? 0.045 : 0.022), -0.02, -0.05);
    upperCovert.rotation.x = -0.08;
    upperCovert.castShadow = true;
    wg.add(upperCovert);

    // Tapered flight feather primaries extending toward tail
    const primaries = new THREE.Mesh(
      new THREE.ConeGeometry(isMom ? 0.11 : 0.052, isMom ? 0.36 : 0.16, 12),
      bodyMat,
    );
    primaries.rotation.x = -Math.PI / 2 - 0.12;
    primaries.scale.set(0.45, 1.0, 0.78);
    primaries.position.set(side * (isMom ? 0.06 : 0.028), -0.03, -0.26);
    primaries.castShadow = true;
    wg.add(primaries);

    if (isMom) {
      // Realistic mallard iridescent blue wing speculum with white borders
      const specMat = new THREE.MeshPhysicalMaterial({
        color: 0x224b94,
        roughness: 0.28,
        metalness: 0.35,
        iridescence: 0.72,
      });
      const spec = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.078, 0.18), specMat);
      spec.position.set(side * 0.095, -0.045, -0.11);
      spec.rotation.z = side * -0.16;
      wg.add(spec);

      for (const wy of [-0.088, -0.002]) {
        const edge = new THREE.Mesh(
          new THREE.BoxGeometry(0.028, 0.018, 0.19),
          new THREE.MeshStandardMaterial({ color: 0xf0e9dc, roughness: 0.85 }),
        );
        edge.position.set(side * 0.095, wy, -0.11);
        edge.rotation.z = side * -0.16;
        wg.add(edge);
      }
    }

    return wg;
  };
  const leftWing = buildWing(-1);
  const rightWing = buildWing(1);
  bodyGroup.add(leftWing, rightWing);

  // 4. Curved organic S-neck (TubeGeometry) & refined sculpted head
  const neckGroup = new THREE.Group();
  neckGroup.position.set(0, isMom ? 0.23 : 0.125, isMom ? 0.24 : 0.09);
  bodyGroup.add(neckGroup);

  const neckCurve = isMom
    ? new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, -0.04, -0.02),
        new THREE.Vector3(0, 0.08, 0.06),
        new THREE.Vector3(0, 0.2, 0.025),
        new THREE.Vector3(0, 0.3, 0.045),
      ])
    : new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, -0.02, -0.01),
        new THREE.Vector3(0, 0.045, 0.02),
        new THREE.Vector3(0, 0.105, 0.015),
      ]);
  const neckGeo = new THREE.TubeGeometry(neckCurve, 14, isMom ? 0.095 : 0.062, 12, false);
  const neckMesh = new THREE.Mesh(neckGeo, headMat);
  neckMesh.scale.set(0.95, 1, 1.05);
  neckMesh.castShadow = true;
  neckGroup.add(neckMesh);

  const headGroup = new THREE.Group();
  headGroup.position.set(0, isMom ? 0.30 : 0.11, isMom ? 0.055 : 0.02);
  neckGroup.add(headGroup);

  const headR = isMom ? 0.118 : 0.104;
  const headMesh = new THREE.Mesh(new THREE.SphereGeometry(headR, 22, 18), headMat);
  headMesh.scale.set(0.92, 0.9, 1.18);
  headMesh.castShadow = true;
  headGroup.add(headMesh);

  // Darker crown cap & characteristic realistic mallard eye-stripe on Mom
  if (isMom) {
    const crownMat = new THREE.MeshStandardMaterial({ color: 0x42301f, roughness: 0.86 });
    const crown = new THREE.Mesh(
      new THREE.SphereGeometry(0.102, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.45),
      crownMat,
    );
    crown.scale.set(0.86, 0.78, 1.2);
    crown.position.set(0, 0.044, -0.01);
    headGroup.add(crown);

    for (const s of [-1, 1]) {
      const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.022, 0.15), crownMat);
      stripe.position.set(s * 0.096, 0.022, 0.01);
      stripe.rotation.y = s * -0.18;
      headGroup.add(stripe);
    }
  }

  // 5. Realistic curved spatulate Duck Bill with nostrils & dark tip nail
  const billShape = new THREE.Shape();
  const bw = isMom ? 0.058 : 0.04;
  const bl = isMom ? 0.18 : 0.105;
  billShape.moveTo(-bw * 0.85, 0);
  billShape.lineTo(bw * 0.85, 0);
  billShape.quadraticCurveTo(bw * 1.12, bl * 0.65, bw * 0.72, bl * 0.95);
  billShape.quadraticCurveTo(0, bl * 1.12, -bw * 0.72, bl * 0.95);
  billShape.quadraticCurveTo(-bw * 1.12, bl * 0.65, -bw * 0.85, 0);

  const upperBillGeo = new THREE.ExtrudeGeometry(billShape, {
    depth: isMom ? 0.03 : 0.022,
    bevelEnabled: true,
    bevelThickness: 0.008,
    bevelSize: 0.006,
    bevelSegments: 2,
  });
  upperBillGeo.rotateX(Math.PI / 2);
  const billZ = isMom ? 0.105 : 0.088;
  const upperBeak = new THREE.Mesh(upperBillGeo, beakMat);
  upperBeak.position.set(0, isMom ? 0.006 : 0.004, billZ);
  upperBeak.rotation.x = 0.08;
  upperBeak.castShadow = true;
  headGroup.add(upperBeak);

  // Dark bill saddle & tip nail + subtle nostrils
  const nail = new THREE.Mesh(new THREE.SphereGeometry(isMom ? 0.022 : 0.014, 10, 8), beakDarkTip);
  nail.scale.set(1.1, 0.48, 1.0);
  nail.position.set(0, isMom ? -0.008 : -0.006, billZ + bl * 0.92);
  headGroup.add(nail);

  for (const s of [-1, 1]) {
    const nostril = new THREE.Mesh(new THREE.SphereGeometry(isMom ? 0.008 : 0.005, 6, 6), beakDarkTip);
    nostril.scale.set(0.65, 0.5, 1.6);
    nostril.position.set(s * (isMom ? 0.016 : 0.011), isMom ? 0.01 : 0.006, billZ + bl * 0.34);
    headGroup.add(nostril);
  }

  const lowerBillGeo = new THREE.ExtrudeGeometry(billShape, {
    depth: isMom ? 0.018 : 0.014,
    bevelEnabled: true,
    bevelThickness: 0.004,
    bevelSize: 0.004,
    bevelSegments: 1,
  });
  lowerBillGeo.rotateX(Math.PI / 2);
  lowerBillGeo.scale(0.86, 1, 0.9);
  const lowerBeak = new THREE.Mesh(lowerBillGeo, beakMat);
  lowerBeak.position.set(0, isMom ? -0.02 : -0.016, billZ);
  headGroup.add(lowerBeak);

  // 6. Glossy Eyes + Eyelids + Angry Eyebrows + Tear drops
  const eyeX = isMom ? 0.092 : 0.072;
  const eyeY = isMom ? 0.028 : 0.022;
  const eyeZ = isMom ? 0.068 : 0.065;
  const eyeR = isMom ? 0.024 : 0.022;

  const makeEye = (side: 1 | -1) => {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(eyeR, 12, 10), eyeMat);
    eye.position.set(side * eyeX, eyeY, eyeZ);
    headGroup.add(eye);

    const glint = new THREE.Mesh(new THREE.SphereGeometry(eyeR * 0.34, 8, 6), eyeHighlightMat);
    glint.position.set(side * (eyeX + eyeR * 0.5), eyeY + eyeR * 0.42, eyeZ + eyeR * 0.65);
    headGroup.add(glint);

    const lid = new THREE.Mesh(
      new THREE.SphereGeometry(eyeR * 1.15, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.55),
      headMat,
    );
    lid.position.set(side * eyeX, eyeY + 0.004, eyeZ);
    lid.scale.set(1, 0.05, 1);
    headGroup.add(lid);

    const brow = new THREE.Mesh(
      new THREE.BoxGeometry(isMom ? 0.068 : 0.052, isMom ? 0.017 : 0.013, isMom ? 0.024 : 0.018),
      browMat,
    );
    brow.position.set(side * (eyeX + 0.006), eyeY + (isMom ? 0.042 : 0.036), eyeZ + 0.012);
    brow.rotation.y = side * -0.4;
    brow.visible = false;
    headGroup.add(brow);

    return { lid, brow };
  };
  const leftEye = makeEye(-1);
  const rightEye = makeEye(1);

  // Tear drop meshes for crying duckling
  const tearMat = new THREE.MeshPhysicalMaterial({
    color: 0x9be2ff,
    roughness: 0.05,
    metalness: 0.0,
    transparent: true,
    opacity: 0.88,
    clearcoat: 1.0,
  });
  const tears: THREE.Mesh[] = [];
  for (let i = 0; i < 4; i++) {
    const side = i % 2 === 0 ? -1 : 1;
    const tear = new THREE.Mesh(new THREE.SphereGeometry(isMom ? 0.018 : 0.017, 8, 8), tearMat);
    tear.scale.set(0.75, 1.35, 0.75);
    tear.position.set(side * (eyeX + 0.016), eyeY - 0.02, eyeZ + 0.02);
    tear.visible = false;
    headGroup.add(tear);
    tears.push(tear);
  }

  // 7. Two-Segment Articulated Legs (hip -> feathered thigh + tarsus -> flexing ankle webbed foot!)
  const buildLeg = (side: 1 | -1) => {
    const lg = new THREE.Group();
    lg.position.set(side * (isMom ? 0.095 : 0.052), hipHeight, 0);

    // Subtle feathered upper thigh cuff blending naturally into torso belly
    const thigh = new THREE.Mesh(
      new THREE.SphereGeometry(isMom ? 0.056 : 0.032, 10, 8),
      bodyMat,
    );
    thigh.scale.set(0.82, 1.25, 0.92);
    thigh.position.set(0, isMom ? -0.02 : -0.01, 0);
    thigh.castShadow = true;
    lg.add(thigh);

    const shinH = isMom ? 0.25 : 0.14;
    const shin = new THREE.Mesh(
      new THREE.CylinderGeometry(isMom ? 0.023 : 0.014, isMom ? 0.018 : 0.011, shinH, 8),
      legMat,
    );
    shin.position.set(0, -shinH * 0.5, 0);
    shin.castShadow = true;
    lg.add(shin);

    // Ankle pivot so webbed foot bends & flattens realistically on every step!
    const ankle = new THREE.Group();
    ankle.position.set(0, -shinH + 0.012, 0);
    lg.add(ankle);

    // Webbed foot with scaled skin & 3 sculpted radiating toe ridges
    const footShape = new THREE.Shape();
    const fw = isMom ? 0.088 : 0.052;
    const fl = isMom ? 0.15 : 0.084;
    footShape.moveTo(0, -0.02);
    footShape.lineTo(-fw, fl * 0.96);
    footShape.quadraticCurveTo(-fw * 0.4, fl * 1.15, 0, fl * 1.18);
    footShape.quadraticCurveTo(fw * 0.4, fl * 1.15, fw, fl * 0.96);
    footShape.closePath();

    const footGeo = new THREE.ExtrudeGeometry(footShape, {
      depth: isMom ? 0.014 : 0.01,
      bevelEnabled: true,
      bevelThickness: 0.003,
      bevelSize: 0.002,
      bevelSegments: 1,
    });
    footGeo.rotateX(Math.PI / 2);
    const foot = new THREE.Mesh(footGeo, legMat);
    foot.castShadow = true;
    foot.receiveShadow = true;
    ankle.add(foot);

    // 3 raised toe bones + tiny dark claws
    const toeAngles = [-0.42, 0, 0.42];
    toeAngles.forEach((ta) => {
      const toeLen = ta === 0 ? fl * 1.05 : fl * 0.92;
      const toe = new THREE.Mesh(
        new THREE.CapsuleGeometry(isMom ? 0.011 : 0.007, toeLen, 4, 6),
        legMat,
      );
      toe.rotation.x = Math.PI / 2;
      toe.rotation.z = -ta;
      toe.position.set(Math.sin(ta) * toeLen * 0.5, 0.003, Math.cos(ta) * toeLen * 0.5);
      toe.castShadow = true;
      ankle.add(toe);

      const claw = new THREE.Mesh(
        new THREE.ConeGeometry(isMom ? 0.007 : 0.0045, isMom ? 0.022 : 0.014, 5),
        beakDarkTip,
      );
      claw.rotation.x = Math.PI / 2;
      claw.position.set(Math.sin(ta) * (toeLen + 0.008), 0.0, Math.cos(ta) * (toeLen + 0.008));
      ankle.add(claw);
    });

    return { lg, ankle };
  };
  const leftLegData = buildLeg(-1);
  const rightLegData = buildLeg(1);
  const leftLeg = leftLegData.lg;
  const rightLeg = rightLegData.lg;
  root.add(leftLeg, rightLeg);

  // 8. Optional detachable woven picnic bag on Mom's back
  let bagGroup: THREE.Group | null = null;
  if (isMom) {
    bagGroup = createPicnicBag(textures);
    bagGroup.position.set(0, 0.29, -0.06);
    bagGroup.rotation.x = -0.14;
    bodyGroup.add(bagGroup);

    // Shoulder harness straps wrapping subtly around her chest
    const strapMat = new THREE.MeshStandardMaterial({ color: 0x5c361e, roughness: 0.65 });
    for (const sx of [-0.13, 0.13]) {
      const strap = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.022, 0.34), strapMat);
      strap.position.set(sx, 0.02, 0.12);
      strap.rotation.y = sx < 0 ? 0.22 : -0.22;
      strap.rotation.x = 0.26;
      bagGroup.add(strap);
    }
  }

  const update = (pose: DuckPose, t: number) => {
    root.position.set(pose.x, pose.y, pose.z);
    root.rotation.set(pose.pitch, pose.yaw, pose.roll);

    const waddlePhase = t * pose.legSpeed + pose.bobOffset;
    const isMoving = pose.legSpeed > 0.1 && pose.sitBlend < 0.8;

    // Realistic avian waddle: lateral weight transfer, hip bob & subtle counter-yaw sway
    const sitDrop = pose.sitBlend * (isMom ? 0.24 : 0.12);
    const waddleRoll = isMoving && !pose.inWater ? Math.sin(waddlePhase) * (isMom ? 0.095 : 0.11) : 0;
    const waddleYaw = isMoving && !pose.inWater ? Math.sin(waddlePhase) * 0.055 : 0;
    const waddleBob = isMoving && !pose.inWater ? Math.abs(Math.cos(waddlePhase)) * (isMom ? 0.032 : 0.018) : 0;
    const waterBob = pose.inWater ? Math.sin(t * 2.8 + pose.bobOffset) * 0.025 : 0;

    bodyGroup.position.y = hipHeight - sitDrop + waddleBob + waterBob;
    bodyGroup.rotation.z = waddleRoll;
    bodyGroup.rotation.y = waddleYaw;
    bodyGroup.rotation.x = pose.sitBlend * -0.05 + (isMoving && !pose.inWater ? Math.sin(waddlePhase * 2) * 0.022 : 0);

    // Subtle tail balance wag during walking
    tailGroup.rotation.y = isMoving ? -Math.sin(waddlePhase) * 0.18 : Math.sin(t * 2.2 + pose.bobOffset) * 0.04;

    // Articulated Legs + Ankle Webbed-Foot Flex
    if (pose.legKickFast) {
      const kick = Math.sin(t * 22 + pose.bobOffset) * 0.75;
      leftLeg.rotation.x = kick;
      rightLeg.rotation.x = -kick;
      leftLegData.ankle.rotation.x = 0.25 + Math.cos(t * 22 + pose.bobOffset) * 0.45;
      rightLegData.ankle.rotation.x = 0.25 - Math.cos(t * 22 + pose.bobOffset) * 0.45;
    } else if (pose.inWater) {
      const paddle = Math.sin(t * 6.5 + pose.bobOffset) * 0.48;
      leftLeg.rotation.x = 0.25 + paddle;
      rightLeg.rotation.x = 0.25 - paddle;
      leftLegData.ankle.rotation.x = Math.max(-0.2, Math.cos(t * 6.5 + pose.bobOffset) * 0.55);
      rightLegData.ankle.rotation.x = Math.max(-0.2, -Math.cos(t * 6.5 + pose.bobOffset) * 0.55);
    } else if (isMoving) {
      const lSwing = Math.sin(waddlePhase);
      const rSwing = -lSwing;
      leftLeg.rotation.x = lSwing * 0.56;
      rightLeg.rotation.x = rSwing * 0.56;
      // Foot curls back on lift-off and flattens cleanly on landing!
      leftLegData.ankle.rotation.x = Math.max(0, -lSwing) * 0.48 - lSwing * 0.12;
      rightLegData.ankle.rotation.x = Math.max(0, -rSwing) * 0.48 - rSwing * 0.12;
    } else {
      leftLeg.rotation.x = THREE.MathUtils.lerp(leftLeg.rotation.x, pose.sitBlend * -1.2, 0.2);
      rightLeg.rotation.x = THREE.MathUtils.lerp(rightLeg.rotation.x, pose.sitBlend * -1.2, 0.2);
      leftLegData.ankle.rotation.x = 0;
      rightLegData.ankle.rotation.x = 0;
    }
    leftLeg.visible = pose.sitBlend < 0.85;
    rightLeg.visible = pose.sitBlend < 0.85;

    // Head & neck articulation (realistic forward avian head-bob stabilizing gaze while stepping)
    const walkHeadBob = isMoving && !pose.inWater ? Math.sin(waddlePhase * 2) * 0.068 : 0;
    neckGroup.rotation.x = pose.mood === 'angry' ? 0.24 : pose.mood === 'sad' ? 0.38 : walkHeadBob;
    neckGroup.rotation.z = isMoving && !pose.inWater ? -waddleRoll * 0.65 : 0;
    headGroup.rotation.y = pose.headYaw;
    headGroup.rotation.x = pose.headPitch - walkHeadBob * 0.45;
    lowerBeak.rotation.x = pose.beakOpen * 0.55;

    // Wings
    const flap = pose.wingFlap > 0 ? Math.sin(t * 18 + pose.bobOffset) * pose.wingFlap : 0;
    leftWing.rotation.z = -(pose.wingFlare * 0.55 + Math.abs(flap) * 0.75);
    rightWing.rotation.z = pose.wingFlare * 0.55 + Math.abs(flap) * 0.75;
    leftWing.rotation.x = pose.wingFlare * 0.2;
    rightWing.rotation.x = pose.wingFlare * 0.2;

    // Blinking naturally
    const blinkCycle = (t * 0.45 + pose.bobOffset * 0.37) % 1;
    const isBlinking = blinkCycle > 0.96 && pose.mood !== 'angry' && !pose.crying;
    const lidScale = isBlinking ? 1.15 : pose.mood === 'angry' ? 0.52 : pose.mood === 'sad' ? 0.42 : 0.05;
    leftEye.lid.scale.y = lidScale;
    rightEye.lid.scale.y = lidScale;

    // Expressive angry eyebrows
    if (pose.mood === 'angry') {
      leftEye.brow.visible = true;
      rightEye.brow.visible = true;
      leftEye.brow.rotation.z = -0.45;
      rightEye.brow.rotation.z = 0.45;
      leftEye.brow.position.y = eyeY + (isMom ? 0.032 : 0.026);
      rightEye.brow.position.y = eyeY + (isMom ? 0.032 : 0.026);
    } else if (pose.mood === 'sad' || pose.crying) {
      leftEye.brow.visible = true;
      rightEye.brow.visible = true;
      leftEye.brow.rotation.z = 0.35;
      rightEye.brow.rotation.z = -0.35;
      leftEye.brow.position.y = eyeY + (isMom ? 0.044 : 0.038);
      rightEye.brow.position.y = eyeY + (isMom ? 0.044 : 0.038);
    } else {
      leftEye.brow.visible = false;
      rightEye.brow.visible = false;
    }

    // Animated falling tears
    tears.forEach((tear, idx) => {
      if (!pose.crying) {
        tear.visible = false;
        return;
      }
      tear.visible = true;
      const drop = ((t * 1.9 + idx * 0.27) % 1);
      tear.position.y = eyeY - 0.015 - drop * 0.14;
      tear.scale.setScalar(1 - drop * 0.4);
    });

    // Picnic bag visibility
    if (bagGroup) {
      bagGroup.visible = pose.bagOnBack;
    }
  };

  return {
    root,
    bodyGroup,
    neckGroup,
    headGroup,
    lowerBeak,
    leftWing,
    rightWing,
    leftLeg,
    rightLeg,
    leftBrow: leftEye.brow,
    rightBrow: rightEye.brow,
    leftLid: leftEye.lid,
    rightLid: rightEye.lid,
    tears,
    bagGroup,
    isMom,
    update,
  };
}

export function createDogModel(
  textures: TextureBundle,
  coatType: 'brown' | 'dark' | 'tan',
  baseX: number,
  baseZ: number,
  baseYaw: number,
  phase: number,
  breed: 'shepherd' | 'rottweiler' | 'retriever' | 'husky' = 'shepherd',
): DogRig {
  const root = new THREE.Group();
  root.position.set(baseX, 0, baseZ);
  root.rotation.y = baseYaw;

  // Distinct physical proportions per breed so every dog behind the fence looks unique & realistic!
  const spec = {
    shepherd: { scale: 1.08, bodyR: 0.21, bodyL: 0.58, legH: 0.5, snoutL: 0.24, ear: 'pointy' as const, tail: 'straight' as const },
    rottweiler: { scale: 1.02, bodyR: 0.26, bodyL: 0.48, legH: 0.44, snoutL: 0.16, ear: 'floppy' as const, tail: 'short' as const },
    retriever: { scale: 0.96, bodyR: 0.215, bodyL: 0.54, legH: 0.46, snoutL: 0.2, ear: 'floppy' as const, tail: 'feathered' as const },
    husky: { scale: 0.94, bodyR: 0.195, bodyL: 0.5, legH: 0.47, snoutL: 0.22, ear: 'pointy' as const, tail: 'curled' as const },
  }[breed];
  root.scale.setScalar(spec.scale);

  const coatMat = new THREE.MeshPhysicalMaterial({
    map: coatType === 'dark' ? textures.dogFurDarkMap : textures.dogFurBrownMap,
    color: coatType === 'tan' ? 0xe0b278 : breed === 'husky' ? 0xdde1e6 : 0xffffff,
    roughness: 0.88,
    sheen: 0.35,
    sheenRoughness: 0.8,
  });
  const bellyMat = new THREE.MeshStandardMaterial({
    color: breed === 'husky' ? 0xe6e8eb : coatType === 'dark' ? 0x6e4a2b : 0xcdb491,
    roughness: 0.9,
  });
  const snoutMat = new THREE.MeshStandardMaterial({
    color: coatType === 'dark' ? 0x1a1614 : breed === 'husky' ? 0x3b4048 : 0x362216,
    roughness: 0.68,
  });
  const collarMat = new THREE.MeshStandardMaterial({
    color: breed === 'rottweiler' ? 0x22262b : breed === 'retriever' ? 0x1e5c82 : 0xa62626,
    roughness: 0.45,
  });
  const tongueMat = new THREE.MeshStandardMaterial({ color: 0xd15b65, roughness: 0.5 });

  const body = new THREE.Group();
  body.position.set(0, spec.legH + 0.08, 0);
  root.add(body);

  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(spec.bodyR, spec.bodyL, 10, 16), coatMat);
  torso.rotation.x = Math.PI / 2;
  torso.castShadow = true;
  torso.receiveShadow = true;
  body.add(torso);

  const chest = new THREE.Mesh(new THREE.SphereGeometry(spec.bodyR * 1.18, 14, 12), bellyMat);
  chest.position.set(0, 0.03, spec.bodyL * 0.45);
  chest.scale.set(0.95, 1.05, 0.92);
  chest.castShadow = true;
  body.add(chest);

  // Muscular neck bridging torso to head
  const neck = new THREE.Mesh(
    new THREE.CylinderGeometry(spec.bodyR * 0.65, spec.bodyR * 0.85, 0.24, 10),
    coatMat,
  );
  neck.rotation.x = 0.55;
  neck.position.set(0, 0.14, spec.bodyL * 0.62);
  neck.castShadow = true;
  body.add(neck);

  const collar = new THREE.Mesh(new THREE.TorusGeometry(spec.bodyR * 0.78, 0.032, 8, 16), collarMat);
  collar.rotation.x = Math.PI * 0.35;
  collar.position.set(0, 0.15, spec.bodyL * 0.66);
  body.add(collar);

  const head = new THREE.Group();
  head.position.set(0, 0.27, spec.bodyL * 0.78);
  body.add(head);

  const skull = new THREE.Mesh(new THREE.SphereGeometry(breed === 'rottweiler' ? 0.2 : 0.175, 14, 12), coatMat);
  skull.scale.set(breed === 'rottweiler' ? 1.08 : 0.92, 0.9, 1.08);
  skull.castShadow = true;
  head.add(skull);

  const upperSnout = new THREE.Mesh(
    new THREE.BoxGeometry(breed === 'rottweiler' ? 0.145 : 0.12, 0.095, spec.snoutL),
    coatType === 'tan' || breed === 'retriever' ? coatMat : snoutMat,
  );
  upperSnout.position.set(0, -0.02, 0.12 + spec.snoutL * 0.36);
  upperSnout.castShadow = true;
  head.add(upperSnout);

  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.038, 10, 8), snoutMat);
  nose.scale.set(1.22, 0.85, 0.9);
  nose.position.set(0, 0.005, 0.12 + spec.snoutL * 0.86);
  head.add(nose);

  const jaw = new THREE.Group();
  jaw.position.set(0, -0.06, 0.09);
  head.add(jaw);
  const lowerJaw = new THREE.Mesh(new THREE.BoxGeometry(0.105, 0.044, spec.snoutL * 0.82), snoutMat);
  lowerJaw.position.set(0, -0.01, spec.snoutL * 0.38);
  jaw.add(lowerJaw);
  const tongue = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.014, spec.snoutL * 0.56), tongueMat);
  tongue.position.set(0, 0.02, spec.snoutL * 0.45);
  jaw.add(tongue);

  // Breed-specific ears
  for (const s of [-1, 1]) {
    if (spec.ear === 'pointy') {
      const ear = new THREE.Mesh(new THREE.ConeGeometry(0.058, 0.17, 8), coatMat);
      ear.position.set(s * 0.11, 0.16, -0.02);
      ear.rotation.z = s * -0.22;
      ear.rotation.x = 0.22;
      ear.castShadow = true;
      head.add(ear);
    } else {
      const ear = new THREE.Mesh(new THREE.BoxGeometry(0.048, 0.16, 0.11), coatMat);
      ear.position.set(s * 0.165, 0.03, 0.0);
      ear.rotation.z = s * 0.28;
      ear.rotation.x = 0.15;
      ear.castShadow = true;
      head.add(ear);
    }

    const eye = new THREE.Mesh(
      new THREE.SphereGeometry(0.024, 8, 8),
      new THREE.MeshPhysicalMaterial({
        color: breed === 'husky' ? 0x5ab2e6 : 0x111111,
        roughness: 0.08,
        clearcoat: 1,
      }),
    );
    eye.position.set(s * 0.092, 0.048, 0.13);
    head.add(eye);
  }

  // Breed-specific tail
  const tail = new THREE.Group();
  tail.position.set(0, 0.1, -spec.bodyL * 0.68);
  if (spec.tail === 'curled') {
    const curl = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.04, 8, 14, Math.PI * 1.25), coatMat);
    curl.rotation.y = Math.PI / 2;
    curl.position.set(0, 0.12, -0.04);
    curl.castShadow = true;
    tail.add(curl);
  } else if (spec.tail === 'short') {
    const stub = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.045, 0.14, 8), coatMat);
    stub.position.set(0, 0.05, -0.05);
    stub.rotation.x = -0.8;
    stub.castShadow = true;
    tail.add(stub);
  } else {
    const len = spec.tail === 'feathered' ? 0.42 : 0.36;
    const tailMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.048, len, 8), coatMat);
    tailMesh.position.set(0, len * 0.42, -0.1);
    tailMesh.rotation.x = -0.62;
    tailMesh.castShadow = true;
    tail.add(tailMesh);
  }
  body.add(tail);

  // 4 Articulated 2-Segment Legs (upper thigh/shoulder -> knee/elbow pivot -> lower leg -> paw!)
  const legs: THREE.Group[] = [];
  const lowerLegs: THREE.Group[] = [];
  const legZ = spec.bodyL * 0.46;
  const legX = spec.bodyR * 0.65;
  const upperH = spec.legH * 0.54;
  const lowerH = spec.legH * 0.52;
  const legPositions: [number, number][] = [
    [-legX, legZ],
    [legX, legZ],
    [-legX, -legZ],
    [legX, -legZ],
  ];
  for (const [lx, lz] of legPositions) {
    const hip = new THREE.Group();
    hip.position.set(lx, spec.legH + 0.02, lz);

    const upper = new THREE.Mesh(
      new THREE.CapsuleGeometry(breed === 'rottweiler' ? 0.068 : 0.056, upperH * 0.55, 6, 8),
      coatMat,
    );
    upper.position.y = -upperH * 0.46;
    upper.castShadow = true;
    hip.add(upper);

    const knee = new THREE.Group();
    knee.position.set(0, -upperH * 0.92, 0);
    hip.add(knee);

    const lower = new THREE.Mesh(
      new THREE.CylinderGeometry(breed === 'rottweiler' ? 0.048 : 0.038, 0.034, lowerH, 8),
      bellyMat,
    );
    lower.position.y = -lowerH * 0.48;
    lower.castShadow = true;
    knee.add(lower);

    const paw = new THREE.Mesh(new THREE.SphereGeometry(0.054, 8, 6), snoutMat);
    paw.scale.set(1.02, 0.62, 1.35);
    paw.position.set(0, -lowerH + 0.02, 0.032);
    paw.castShadow = true;
    knee.add(paw);

    root.add(hip);
    legs.push(hip);
    lowerLegs.push(knee);
  }

  return { root, body, head, jaw, tail, legs, lowerLegs, baseX, baseZ, baseYaw, phase };
}

export function createCarModel(config: CarConfig): CarRig {
  const root = new THREE.Group();

  const paintMat = new THREE.MeshPhysicalMaterial({
    color: config.color,
    metalness: 0.62,
    roughness: 0.22,
    clearcoat: 1.0,
    clearcoatRoughness: 0.08,
    reflectivity: 1.0,
  });

  const trimMat = new THREE.MeshStandardMaterial({
    color: 0x1e2022,
    roughness: 0.62,
    metalness: 0.2,
  });

  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0x1a2836,
    metalness: 0.25,
    roughness: 0.06,
    clearcoat: 1.0,
    reflectivity: 0.95,
  });

  const chromeMat = new THREE.MeshStandardMaterial({
    color: 0xd8dee6,
    metalness: 0.92,
    roughness: 0.16,
  });

  const headlightMat = new THREE.MeshStandardMaterial({
    color: 0xfff4d6,
    emissive: 0xffe4a8,
    emissiveIntensity: 0.7,
    roughness: 0.15,
  });

  const tireMat = new THREE.MeshStandardMaterial({
    color: 0x191a1c,
    roughness: 0.88,
  });

  // Car length along +X (front = +X, rear = -X)
  const isSuv = config.style === 'suv';
  const isHatch = config.style === 'hatch';
  const length = isSuv ? 4.4 : isHatch ? 3.85 : 4.3;
  const width = isSuv ? 1.88 : 1.76;
  const bodyH = isSuv ? 0.76 : 0.62;
  const cabinH = isSuv ? 0.68 : 0.54;
  const wheelR = isSuv ? 0.37 : 0.33;

  // Sculpted side-profile extruded chassis
  const halfL = length * 0.5;
  const shape = new THREE.Shape();
  shape.moveTo(-halfL + 0.12, wheelR * 0.6);
  shape.lineTo(halfL - 0.15, wheelR * 0.6);
  shape.quadraticCurveTo(halfL, wheelR * 0.7, halfL, wheelR * 0.6 + bodyH * 0.65);
  shape.lineTo(halfL - 0.35, wheelR * 0.6 + bodyH);
  shape.lineTo(halfL - 1.15, wheelR * 0.6 + bodyH + 0.04);
  if (isSuv) {
    shape.lineTo(halfL - 1.7, wheelR * 0.6 + bodyH + cabinH);
    shape.lineTo(-halfL + 0.35, wheelR * 0.6 + bodyH + cabinH);
    shape.lineTo(-halfL + 0.06, wheelR * 0.6 + bodyH + 0.02);
  } else if (isHatch) {
    shape.lineTo(halfL - 1.65, wheelR * 0.6 + bodyH + cabinH);
    shape.lineTo(-halfL + 0.55, wheelR * 0.6 + bodyH + cabinH);
    shape.lineTo(-halfL + 0.12, wheelR * 0.6 + bodyH);
  } else {
    shape.lineTo(halfL - 1.7, wheelR * 0.6 + bodyH + cabinH);
    shape.lineTo(-halfL + 1.25, wheelR * 0.6 + bodyH + cabinH);
    shape.lineTo(-halfL + 0.7, wheelR * 0.6 + bodyH + 0.02);
    shape.lineTo(-halfL + 0.1, wheelR * 0.6 + bodyH - 0.04);
  }
  shape.quadraticCurveTo(-halfL, wheelR * 0.6 + bodyH * 0.4, -halfL + 0.12, wheelR * 0.6);

  const chassisGeo = new THREE.ExtrudeGeometry(shape, {
    depth: width - 0.16,
    bevelEnabled: true,
    bevelThickness: 0.08,
    bevelSize: 0.08,
    bevelSegments: 3,
  });
  chassisGeo.translate(0, 0, -(width - 0.16) * 0.5);
  const chassisGroup = new THREE.Group();
  root.add(chassisGroup);

  const chassis = new THREE.Mesh(chassisGeo, paintMat);
  chassis.castShadow = true;
  chassis.receiveShadow = true;
  chassisGroup.add(chassis);

  // Dark tinted greenhouse glass inset
  const winLen = isSuv ? 2.45 : isHatch ? 1.9 : 1.75;
  const winMesh = new THREE.Mesh(
    new THREE.BoxGeometry(winLen, cabinH * 0.76, width + 0.03),
    glassMat,
  );
  winMesh.position.set(isSuv ? -0.36 : -0.18, wheelR * 0.6 + bodyH + cabinH * 0.46, 0);
  chassisGroup.add(winMesh);

  // Windshield & rear glass
  const ws = new THREE.Mesh(new THREE.BoxGeometry(0.12, cabinH * 0.85, width * 0.82), glassMat);
  ws.position.set(halfL - 1.38, wheelR * 0.6 + bodyH + cabinH * 0.45, 0);
  ws.rotation.z = 0.62;
  chassisGroup.add(ws);

  // Bumpers
  const frontBumper = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.2, width * 0.96), trimMat);
  frontBumper.position.set(halfL + 0.02, wheelR * 0.82, 0);
  chassisGroup.add(frontBumper);
  const rearBumper = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.22, width * 0.96), trimMat);
  rearBumper.position.set(-halfL + 0.01, wheelR * 0.85, 0);
  chassisGroup.add(rearBumper);

  // Grille
  const grille = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.18, width * 0.44), chromeMat);
  grille.position.set(halfL + 0.04, wheelR * 0.6 + bodyH * 0.46, 0);
  chassisGroup.add(grille);

  // Headlights & Taillights
  const brakeLights: THREE.Mesh[] = [];
  for (const sz of [-1, 1]) {
    const hl = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.14, 0.34), headlightMat);
    hl.position.set(halfL + 0.03, wheelR * 0.6 + bodyH * 0.56, sz * (width * 0.34));
    chassisGroup.add(hl);

    const tlMat = new THREE.MeshStandardMaterial({
      color: 0xa11a1a,
      emissive: 0xff2222,
      emissiveIntensity: 0.35,
      roughness: 0.2,
    });
    const tl = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.14, 0.32), tlMat);
    tl.position.set(-halfL + 0.01, wheelR * 0.6 + bodyH * 0.62, sz * (width * 0.34));
    chassisGroup.add(tl);
    brakeLights.push(tl);
  }

  // Side mirrors
  for (const sz of [-1, 1]) {
    const mirror = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.1, 0.18), paintMat);
    mirror.position.set(halfL - 1.45, wheelR * 0.6 + bodyH + 0.06, sz * (width * 0.55));
    chassisGroup.add(mirror);
  }

  // 4 Spinning wheels
  const wheels: THREE.Group[] = [];
  const wheelOffsets: [number, number][] = [
    [halfL - 0.85, width * 0.47],
    [halfL - 0.85, -width * 0.47],
    [-halfL + 0.85, width * 0.47],
    [-halfL + 0.85, -width * 0.47],
  ];
  for (const [wx, wz] of wheelOffsets) {
    const wg = new THREE.Group();
    wg.position.set(wx, wheelR, wz);

    const tire = new THREE.Mesh(new THREE.CylinderGeometry(wheelR, wheelR, 0.24, 18), tireMat);
    tire.rotation.x = Math.PI / 2;
    tire.castShadow = true;
    wg.add(tire);

    const rim = new THREE.Mesh(new THREE.CylinderGeometry(wheelR * 0.6, wheelR * 0.6, 0.26, 12), chromeMat);
    rim.rotation.x = Math.PI / 2;
    wg.add(rim);

    // Spokes so spin is visibly readable
    const spoke = new THREE.Mesh(new THREE.BoxGeometry(wheelR * 1.1, 0.055, 0.27), trimMat);
    wg.add(spoke);
    const spoke2 = new THREE.Mesh(new THREE.BoxGeometry(0.055, wheelR * 1.1, 0.27), trimMat);
    wg.add(spoke2);

    root.add(wg);
    wheels.push(wg);
  }

  return { root, chassisGroup, wheels, brakeLights, config };
}

export function createTrafficLightModel(): TrafficLightRig {
  const root = new THREE.Group();

  const poleMat = new THREE.MeshStandardMaterial({
    color: 0x3b4045,
    metalness: 0.72,
    roughness: 0.34,
  });
  const housingMat = new THREE.MeshStandardMaterial({
    color: 0x1e2124,
    metalness: 0.35,
    roughness: 0.55,
  });

  // Base plinth
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 0.25, 12), poleMat);
  base.position.y = 0.125;
  base.castShadow = true;
  root.add(base);

  // Vertical pole
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 5.2, 12), poleMat);
  pole.position.y = 2.6;
  pole.castShadow = true;
  root.add(pole);

  // Overhead horizontal arm reaching toward the road
  const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.095, 3.8, 10), poleMat);
  arm.rotation.x = Math.PI / 2;
  arm.position.set(0, 5.05, 1.85);
  arm.castShadow = true;
  root.add(arm);

  // Main 3-light signal box facing oncoming traffic & clearly visible to camera
  const box = new THREE.Mesh(new THREE.BoxGeometry(0.58, 1.56, 0.44), housingMat);
  box.position.set(0, 4.3, 0.4);
  box.castShadow = true;
  root.add(box);

  // Second overhead signal box over the lane
  const box2 = new THREE.Mesh(new THREE.BoxGeometry(0.52, 1.4, 0.38), housingMat);
  box2.position.set(0, 4.9, 3.3);
  box2.rotation.y = Math.PI / 2;
  box2.castShadow = true;
  root.add(box2);

  const redMat = new THREE.MeshStandardMaterial({
    color: 0x451212,
    emissive: 0xff2626,
    emissiveIntensity: 3.0,
    roughness: 0.18,
  });
  const yellowMat = new THREE.MeshStandardMaterial({
    color: 0x4a3c0c,
    emissive: 0xffcc22,
    emissiveIntensity: 0.06,
    roughness: 0.18,
  });
  const greenMat = new THREE.MeshStandardMaterial({
    color: 0x0f3f22,
    emissive: 0x1ee668,
    emissiveIntensity: 0.06,
    roughness: 0.18,
  });

  const lensGeo = new THREE.SphereGeometry(0.18, 16, 14);
  const redLens = new THREE.Mesh(lensGeo, redMat);
  redLens.scale.set(1, 1, 0.45);
  redLens.position.set(0, 4.78, 0.61);
  root.add(redLens);

  const yellowLens = new THREE.Mesh(lensGeo, yellowMat);
  yellowLens.scale.set(1, 1, 0.45);
  yellowLens.position.set(0, 4.3, 0.61);
  root.add(yellowLens);

  const greenLens = new THREE.Mesh(lensGeo, greenMat);
  greenLens.scale.set(1, 1, 0.45);
  greenLens.position.set(0, 3.82, 0.61);
  root.add(greenLens);

  // Also mirror lenses on the -Z side so cameras from either direction see them clearly
  for (const [ly, mat] of [
    [4.78, redMat],
    [4.3, yellowMat],
    [3.82, greenMat],
  ] as [number, THREE.MeshStandardMaterial][]) {
    const mirror = new THREE.Mesh(lensGeo, mat);
    mirror.scale.set(1, 1, 0.45);
    mirror.position.set(0, ly, 0.19);
    root.add(mirror);

    // Visor hood
    const visor = new THREE.Mesh(
      new THREE.CylinderGeometry(0.2, 0.2, 0.22, 12, 1, true, 0, Math.PI),
      housingMat,
    );
    visor.rotation.z = Math.PI / 2;
    visor.rotation.y = Math.PI / 2;
    visor.position.set(0, ly + 0.02, 0.68);
    root.add(visor);
  }

  // Overhead mirrored lenses
  for (const [ly, mat] of [
    [5.32, redMat],
    [4.9, yellowMat],
    [4.48, greenMat],
  ] as [number, THREE.MeshStandardMaterial][]) {
    const sideA = new THREE.Mesh(lensGeo, mat);
    sideA.scale.set(0.45, 0.9, 0.9);
    sideA.position.set(0.2, ly, 3.3);
    root.add(sideA);

    const sideB = new THREE.Mesh(lensGeo, mat);
    sideB.scale.set(0.45, 0.9, 0.9);
    sideB.position.set(-0.2, ly, 3.3);
    root.add(sideB);
  }

  // Pedestrian / duck crossing signal mounted lower on pole facing sidewalk (-Z)
  const pedBox = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.64, 0.26), housingMat);
  pedBox.position.set(0, 2.3, -0.2);
  root.add(pedBox);

  const pedRedMat = new THREE.MeshStandardMaterial({
    color: 0x451212,
    emissive: 0xff3b30,
    emissiveIntensity: 2.2,
    roughness: 0.2,
  });
  const pedGreenMat = new THREE.MeshStandardMaterial({
    color: 0x0f3f22,
    emissive: 0x22eb6a,
    emissiveIntensity: 0.06,
    roughness: 0.2,
  });
  const pRed = new THREE.Mesh(new THREE.CircleGeometry(0.11, 14), pedRedMat);
  pRed.rotation.y = Math.PI;
  pRed.position.set(0, 2.44, -0.335);
  root.add(pRed);
  const pGreen = new THREE.Mesh(new THREE.CircleGeometry(0.11, 14), pedGreenMat);
  pGreen.rotation.y = Math.PI;
  pGreen.position.set(0, 2.16, -0.335);
  root.add(pGreen);

  const setState = (state: 'red' | 'yellow' | 'green') => {
    redMat.emissiveIntensity = state === 'red' ? 3.2 : 0.06;
    yellowMat.emissiveIntensity = state === 'yellow' ? 3.2 : 0.06;
    greenMat.emissiveIntensity = state === 'green' ? 3.2 : 0.06;

    // When traffic light is red for cars (or safe to cross), ped signal turns green!
    // Wait: user prompt specifies:
    // "un semáforo y está en rojo, osea tiene 3 luces verde y rojo, y en ese momento la luz roja está escendida, y la verde aún no, y por la calle está pasando muchos autos... y la mamá y los patitos se paran allí esperando a que cambie el semáforo y cuando cambia ellos se ponen a cruzar"
    // So visually for the ducks/viewer: RED = stop (cars driving), GREEN = go (cars stop, ducks cross)!
    pedRedMat.emissiveIntensity = state === 'green' ? 0.06 : 2.4;
    pedGreenMat.emissiveIntensity = state === 'green' ? 2.8 : 0.06;
  };

  setState('red');

  return {
    root,
    redLens,
    yellowLens,
    greenLens,
    redMat,
    yellowMat,
    greenMat,
    pedRedMat,
    pedGreenMat,
    setState,
  };
}

export function createTreeModel(
  textures: TextureBundle,
  options: { scale?: number; grandOak?: boolean; seed?: number } = {},
): THREE.Group {
  const { scale = 1, grandOak = false, seed = 1 } = options;
  const g = new THREE.Group();
  g.scale.setScalar(scale);

  const barkMat = new THREE.MeshStandardMaterial({
    map: textures.barkMap,
    bumpMap: textures.barkBump,
    bumpScale: 0.04,
    roughness: 0.92,
  });

  const trunkH = grandOak ? 4.4 : 3.2;
  const trunkRBot = grandOak ? 0.56 : 0.28;
  const trunkRTop = grandOak ? 0.34 : 0.16;

  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(trunkRTop, trunkRBot, trunkH, 12),
    barkMat,
  );
  trunk.position.y = trunkH * 0.5;
  trunk.castShadow = true;
  trunk.receiveShadow = true;
  g.add(trunk);

  // Subtle root flare
  const rootFlare = new THREE.Mesh(
    new THREE.CylinderGeometry(trunkRBot * 0.9, trunkRBot * 1.45, 0.55, 10),
    barkMat,
  );
  rootFlare.position.y = 0.275;
  rootFlare.castShadow = true;
  g.add(rootFlare);

  const leafColors = [0x2a5420, 0x356426, 0x46792e, 0x264b1c, 0x588a35, 0x67993c];
  const clusters = grandOak
    ? [
        [0, 5.7, 0, 2.7],
        [-2.5, 4.9, 1.1, 2.1],
        [2.4, 5.0, 0.9, 2.2],
        [-1.8, 5.3, -2.0, 2.1],
        [2.1, 5.1, -1.8, 2.15],
        [0.1, 7.0, 0.4, 2.15],
        [-1.0, 4.5, 2.3, 1.75],
        [1.2, 4.6, -2.4, 1.7],
        [-2.8, 5.9, -0.6, 1.6],
        [2.9, 6.0, 0.3, 1.65],
        [0.0, 4.7, 0.0, 2.2],
        [-1.4, 6.6, 1.3, 1.4],
      ]
    : [
        [0, 4.2, 0, 1.65],
        [-1.1, 3.6, 0.55, 1.25],
        [1.05, 3.7, 0.48, 1.26],
        [-0.7, 3.8, -0.95, 1.2],
        [0.7, 3.6, -0.9, 1.22],
        [0, 5.1, 0.1, 1.28],
        [-0.8, 4.5, 0.65, 1.05],
        [0.85, 4.45, -0.55, 1.02],
        [0.15, 3.4, 0.95, 1.05],
      ];

  clusters.forEach(([x, y, z, r], i) => {
    // Deeper darker green for lower/interior clusters, brighter sunlit green on upper outer crown
    const isOuter = y > (grandOak ? 5.8 : 4.3);
    const color = leafColors[(i + seed + (isOuter ? 3 : 0)) % leafColors.length];
    const leafMat = new THREE.MeshStandardMaterial({
      color,
      roughness: 0.88,
      metalness: 0.0,
    });
    const puff = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 1), leafMat);
    puff.position.set(x, y, z);
    puff.scale.set(1.12, 0.78, 1.06);
    puff.rotation.set(i * 0.7, seed * 1.1 + i, i * 0.4);
    puff.castShadow = true;
    puff.receiveShadow = true;
    g.add(puff);
  });

  // Secondary visible branches on ALL trees (not just the grand oak)
  const branchCount = grandOak ? 5 : 3;
  for (let i = 0; i < branchCount; i++) {
    const ang = (i / branchCount) * Math.PI * 2 + seed * 0.4;
    const br = new THREE.Mesh(
      new THREE.CylinderGeometry(grandOak ? 0.1 : 0.055, grandOak ? 0.2 : 0.11, grandOak ? 2.6 : 1.5, 8),
      barkMat,
    );
    const brDist = grandOak ? 1.05 : 0.58;
    br.position.set(Math.cos(ang) * brDist, grandOak ? 4.05 : 3.05, Math.sin(ang) * brDist);
    br.rotation.z = Math.cos(ang) * -0.78;
    br.rotation.x = Math.sin(ang) * 0.78;
    br.castShadow = true;
    g.add(br);
  }

  return g;
}

export function createPicnicSet(textures: TextureBundle): PicnicSetRig {
  const root = new THREE.Group();

  // Checkered blanket slightly raised above grass to avoid Z-fighting
  const blanketMat = new THREE.MeshStandardMaterial({
    map: textures.picnicClothMap,
    roughness: 0.92,
    side: THREE.DoubleSide,
  });
  const blanket = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.025, 2.6), blanketMat);
  blanket.position.y = 0.02;
  blanket.receiveShadow = true;
  blanket.castShadow = true;
  blanket.scale.set(0.001, 1, 0.001);
  blanket.visible = false;
  root.add(blanket);

  const itemsGroup = new THREE.Group();
  itemsGroup.visible = false;
  root.add(itemsGroup);

  // Detached picnic bag resting beside the blanket
  const bagProp = createPicnicBag(textures);
  bagProp.position.set(-1.15, 0.03, -0.75);
  bagProp.rotation.y = 0.45;
  bagProp.scale.setScalar(1.18);
  itemsGroup.add(bagProp);

  // Woven wicker basket
  const basketMat = new THREE.MeshStandardMaterial({
    map: textures.bagCanvasMap,
    color: 0xb88446,
    roughness: 0.88,
  });
  const basket = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.34, 0.44), basketMat);
  basket.position.set(0.7, 0.2, -0.58);
  basket.rotation.y = -0.22;
  basket.castShadow = true;
  basket.receiveShadow = true;
  itemsGroup.add(basket);

  // Golden baguette bread
  const breadMat = new THREE.MeshStandardMaterial({ color: 0xc98838, roughness: 0.78 });
  const bread = new THREE.Mesh(new THREE.CapsuleGeometry(0.09, 0.48, 8, 12), breadMat);
  bread.rotation.z = Math.PI / 2;
  bread.rotation.y = 0.35;
  bread.position.set(-0.22, 0.11, 0.12);
  bread.castShadow = true;
  itemsGroup.add(bread);

  // Bread crumbs / slices
  for (let i = 0; i < 4; i++) {
    const slice = new THREE.Mesh(
      new THREE.CylinderGeometry(0.075, 0.075, 0.03, 10),
      new THREE.MeshStandardMaterial({ color: 0xe6ca91, roughness: 0.88 }),
    );
    slice.position.set(0.16 + i * 0.09, 0.05 + (i === 2 ? 0.02 : 0), 0.25 + (i % 2) * 0.09);
    slice.rotation.x = 0.15 * i;
    slice.castShadow = true;
    itemsGroup.add(slice);
  }

  // Ceramic bowl with berries
  const bowl = new THREE.Mesh(
    new THREE.CylinderGeometry(0.22, 0.14, 0.12, 16),
    new THREE.MeshStandardMaterial({ color: 0xf0ece1, roughness: 0.24, metalness: 0.05 }),
  );
  bowl.position.set(-0.55, 0.09, 0.45);
  bowl.castShadow = true;
  itemsGroup.add(bowl);

  const berryColors = [0xa82038, 0x3b1f5e, 0xc22b44, 0x2f184a];
  for (let i = 0; i < 10; i++) {
    const ang = (i / 10) * Math.PI * 2;
    const rad = i < 3 ? 0.04 : 0.11;
    const berry = new THREE.Mesh(
      new THREE.SphereGeometry(0.045, 8, 8),
      new THREE.MeshStandardMaterial({ color: berryColors[i % berryColors.length], roughness: 0.3 }),
    );
    berry.position.set(-0.55 + Math.cos(ang) * rad, 0.16, 0.45 + Math.sin(ang) * rad);
    itemsGroup.add(berry);
  }

  // Corn cobs (duck favorites!)
  const cornMat = new THREE.MeshStandardMaterial({ color: 0xebbf36, roughness: 0.65 });
  for (const [cx, cz, ry] of [
    [0.58, 0.42, 0.7],
    [0.72, 0.24, -0.4],
  ]) {
    const cob = new THREE.Mesh(new THREE.CapsuleGeometry(0.055, 0.26, 8, 10), cornMat);
    cob.rotation.z = Math.PI / 2;
    cob.rotation.y = ry;
    cob.position.set(cx, 0.085, cz);
    cob.castShadow = true;
    itemsGroup.add(cob);
  }

  // Thermos flask
  const thermos = new THREE.Mesh(
    new THREE.CylinderGeometry(0.08, 0.08, 0.36, 12),
    new THREE.MeshStandardMaterial({ color: 0x2f6350, roughness: 0.32, metalness: 0.35 }),
  );
  thermos.position.set(0.24, 0.21, -0.32);
  thermos.castShadow = true;
  itemsGroup.add(thermos);

  const setProgress = (blanketOpen: number, itemsReveal: number) => {
    if (blanketOpen <= 0.005) {
      blanket.visible = false;
    } else {
      blanket.visible = true;
      const e = THREE.MathUtils.clamp(blanketOpen, 0.01, 1);
      blanket.scale.set(e, 1, e);
    }

    if (itemsReveal <= 0.005) {
      itemsGroup.visible = false;
    } else {
      itemsGroup.visible = true;
      const e = THREE.MathUtils.clamp(itemsReveal, 0.01, 1);
      itemsGroup.scale.setScalar(e);
    }
  };

  return { root, blanket, itemsGroup, bagProp, setProgress };
}
