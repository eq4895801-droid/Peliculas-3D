import * as THREE from 'three';
import type { PuppyTextureBundle } from './puppyTextures';
import type { FluffyDogPose, HumanPose } from './puppyTypes';

export interface FluffyPuppyRig {
  root: THREE.Group;
  bodyGroup: THREE.Group;
  headGroup: THREE.Group;
  jaw: THREE.Group;
  tailGroup: THREE.Group;
  legs: THREE.Group[];
  lowerLegs: THREE.Group[];
  furMat: THREE.MeshPhysicalMaterial;
  tears: THREE.Mesh[];
  update: (pose: FluffyDogPose, t: number, textures: PuppyTextureBundle) => void;
}

export interface HumanRig {
  root: THREE.Group;
  bodyGroup: THREE.Group;
  headGroup: THREE.Group;
  jawMesh: THREE.Mesh;
  leftArm: THREE.Group;
  rightArm: THREE.Group;
  leftForearm: THREE.Group;
  rightForearm: THREE.Group;
  leftLeg: THREE.Group;
  rightLeg: THREE.Group;
  leftKnee: THREE.Group;
  rightKnee: THREE.Group;
  leftBrow: THREE.Mesh;
  rightBrow: THREE.Mesh;
  leftLid: THREE.Mesh;
  rightLid: THREE.Mesh;
  spongeMesh: THREE.Mesh;
  showerHeadMesh: THREE.Group;
  hairDryerMesh: THREE.Group;
  update: (pose: HumanPose, t: number) => void;
}

/**
 * Highly detailed curly white fluffy puppy (bichon / miniature poodle-mix anatomy):
 * - Tapered anatomical chest/waist torso layered with 19 varied organic fleece puffs
 * - Expressive muzzle with whisker pads, wet nostrils, hinged jaw & glistening catchlights
 * - Articulated double-layered floppy curly ears & plush tail plume
 * - 3-part sculpted legs (shoulder/thigh muscle, slim wrist/hock, padded paws)
 */
export function createFluffyPuppyModel(textures: PuppyTextureBundle): FluffyPuppyRig {
  const root = new THREE.Group();

  const furMat = new THREE.MeshPhysicalMaterial({
    map: textures.dirtyWhiteFurMap,
    bumpMap: textures.curlyWhiteFurBump,
    bumpScale: 0.056,
    color: new THREE.Color(0xe6dfd2),
    roughness: 0.9,
    metalness: 0.0,
    sheen: 0.85,
    sheenRoughness: 0.72,
    sheenColor: new THREE.Color(0xffffff),
  });

  const noseMat = new THREE.MeshPhysicalMaterial({
    color: 0x110f0f,
    roughness: 0.12,
    clearcoat: 1.0,
  });

  const eyeMat = new THREE.MeshPhysicalMaterial({
    color: 0x070606,
    roughness: 0.03,
    clearcoat: 1.0,
  });

  const glintMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const tongueMat = new THREE.MeshStandardMaterial({ color: 0xd96b78, roughness: 0.42 });
  const padMat = new THREE.MeshStandardMaterial({ color: 0x352926, roughness: 0.78 });

  const hipH = 0.22;
  const bodyGroup = new THREE.Group();
  bodyGroup.position.set(0, hipH + 0.055, 0);
  root.add(bodyGroup);

  // Sculpted anatomical torso (ribcage deeper in front, tapered flank behind)
  const chest = new THREE.Mesh(new THREE.SphereGeometry(0.125, 16, 14), furMat);
  chest.scale.set(0.95, 1.05, 1.15);
  chest.position.set(0, 0.015, 0.09);
  chest.castShadow = true;
  chest.receiveShadow = true;
  bodyGroup.add(chest);

  const lumbar = new THREE.Mesh(new THREE.SphereGeometry(0.108, 16, 14), furMat);
  lumbar.scale.set(0.92, 0.92, 1.25);
  lumbar.position.set(0, 0.018, -0.075);
  lumbar.castShadow = true;
  lumbar.receiveShadow = true;
  bodyGroup.add(lumbar);

  // Dense overlapping curly fleece silhouette puffs so fur looks unmistakably natural & plush
  const puffSpots: [number, number, number, number][] = [
    [0, 0.075, 0.12, 0.095],
    [0, 0.068, 0.0, 0.102],
    [0, 0.068, -0.11, 0.092],
    [0, 0.055, -0.19, 0.082],
    [-0.082, 0.035, 0.095, 0.082],
    [0.082, 0.035, 0.095, 0.082],
    [-0.085, 0.025, -0.02, 0.08],
    [0.085, 0.025, -0.02, 0.08],
    [-0.078, 0.025, -0.13, 0.078],
    [0.078, 0.025, -0.13, 0.078],
    [0, -0.048, 0.07, 0.086],
    [0, -0.032, -0.07, 0.076],
    // Fluffy Bichon chest ruff framing neck
    [0, 0.04, 0.18, 0.096],
    [-0.065, 0.05, 0.165, 0.076],
    [0.065, 0.05, 0.165, 0.076],
    [0, 0.098, 0.175, 0.074],
    // Hip curls
    [-0.072, 0.042, -0.19, 0.07],
    [0.072, 0.042, -0.19, 0.07],
  ];
  puffSpots.forEach(([px, py, pz, r]) => {
    const p = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 10), furMat);
    p.position.set(px, py, pz);
    p.castShadow = true;
    p.receiveShadow = true;
    bodyGroup.add(p);
  });

  // Neck + Expressive Rounded Curly Head
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.088, 0.11, 12), furMat);
  neck.position.set(0, 0.115, 0.195);
  neck.rotation.x = 0.25;
  neck.castShadow = true;
  bodyGroup.add(neck);

  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.165, 0.245);
  bodyGroup.add(headGroup);

  const skull = new THREE.Mesh(new THREE.SphereGeometry(0.112, 18, 16), furMat);
  skull.scale.set(1.04, 0.96, 1.02);
  skull.castShadow = true;
  skull.receiveShadow = true;
  headGroup.add(skull);

  // Soft curly crown crest & cheek beard tufts
  const crown = new THREE.Mesh(new THREE.SphereGeometry(0.082, 12, 10), furMat);
  crown.scale.set(1.25, 0.72, 1.08);
  crown.position.set(0, 0.082, 0.0);
  crown.castShadow = true;
  headGroup.add(crown);

  const ears: THREE.Group[] = [];
  for (const s of [-1, 1]) {
    const cheek = new THREE.Mesh(new THREE.SphereGeometry(0.07, 12, 10), furMat);
    cheek.position.set(s * 0.074, -0.018, 0.044);
    cheek.castShadow = true;
    headGroup.add(cheek);

    // Subtle fluffy eyebrow crest giving warm soulful puppy gaze
    const browPuff = new THREE.Mesh(new THREE.SphereGeometry(0.036, 8, 8), furMat);
    browPuff.scale.set(1.3, 0.65, 0.9);
    browPuff.position.set(s * 0.048, 0.056, 0.088);
    headGroup.add(browPuff);

    // Articulated floppy curly ears
    const earGroup = new THREE.Group();
    earGroup.position.set(s * 0.105, 0.038, -0.012);
    const earUpper = new THREE.Mesh(new THREE.SphereGeometry(0.058, 12, 10), furMat);
    earUpper.scale.set(0.58, 1.25, 0.95);
    earUpper.position.set(0, -0.038, 0);
    earUpper.castShadow = true;
    earGroup.add(earUpper);
    const earLower = new THREE.Mesh(new THREE.SphereGeometry(0.054, 10, 8), furMat);
    earLower.scale.set(0.65, 1.1, 0.95);
    earLower.position.set(s * 0.008, -0.102, 0.012);
    earLower.castShadow = true;
    earGroup.add(earLower);
    earGroup.rotation.z = s * 0.18;
    headGroup.add(earGroup);
    ears.push(earGroup);

    // Glossy expressive dark eyes + twin catchlights
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.022, 14, 12), eyeMat);
    eye.position.set(s * 0.048, 0.024, 0.095);
    headGroup.add(eye);
    const glint = new THREE.Mesh(new THREE.SphereGeometry(0.007, 6, 6), glintMat);
    glint.position.set(s * 0.054, 0.032, 0.114);
    headGroup.add(glint);
    const glint2 = new THREE.Mesh(new THREE.SphereGeometry(0.0038, 6, 6), glintMat);
    glint2.position.set(s * 0.043, 0.017, 0.114);
    headGroup.add(glint2);

    // Whisker pads flanking muzzle
    const wPad = new THREE.Mesh(new THREE.SphereGeometry(0.036, 10, 8), furMat);
    wPad.position.set(s * 0.028, -0.028, 0.125);
    wPad.castShadow = true;
    headGroup.add(wPad);
  }

  // Sculpted fluffy snout + glossy wet dark nose with nostrils
  const bridge = new THREE.Mesh(new THREE.SphereGeometry(0.05, 12, 10), furMat);
  bridge.scale.set(1.0, 0.85, 1.25);
  bridge.position.set(0, -0.018, 0.108);
  bridge.castShadow = true;
  headGroup.add(bridge);

  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.024, 12, 10), noseMat);
  nose.scale.set(1.26, 0.82, 0.92);
  nose.position.set(0, -0.008, 0.162);
  headGroup.add(nose);

  // Hinged jaw & curled pink tongue
  const jaw = new THREE.Group();
  jaw.position.set(0, -0.05, 0.088);
  headGroup.add(jaw);
  const chin = new THREE.Mesh(new THREE.SphereGeometry(0.036, 10, 8), furMat);
  chin.scale.set(1.05, 0.56, 1.15);
  chin.position.set(0, -0.008, 0.025);
  jaw.add(chin);
  const tongue = new THREE.Mesh(new THREE.BoxGeometry(0.034, 0.009, 0.058), tongueMat);
  tongue.position.set(0, 0.008, 0.045);
  tongue.rotation.x = 0.25;
  jaw.add(tongue);

  // Falling glistening tears when crying outside
  const tearMat = new THREE.MeshPhysicalMaterial({
    color: 0xa8e4ff,
    roughness: 0.04,
    transparent: true,
    opacity: 0.92,
    clearcoat: 1.0,
  });
  const tears: THREE.Mesh[] = [];
  for (let i = 0; i < 4; i++) {
    const s = i % 2 === 0 ? -1 : 1;
    const tear = new THREE.Mesh(new THREE.SphereGeometry(0.011, 8, 8), tearMat);
    tear.scale.set(0.72, 1.4, 0.72);
    tear.position.set(s * 0.052, 0.005, 0.114);
    tear.visible = false;
    headGroup.add(tear);
    tears.push(tear);
  }

  // Lush curled plush tail plume
  const tailGroup = new THREE.Group();
  tailGroup.position.set(0, 0.082, -0.215);
  const tailP1 = new THREE.Mesh(new THREE.SphereGeometry(0.056, 10, 8), furMat);
  tailP1.position.set(0, 0.05, -0.035);
  tailP1.castShadow = true;
  tailGroup.add(tailP1);
  const tailP2 = new THREE.Mesh(new THREE.SphereGeometry(0.068, 10, 8), furMat);
  tailP2.position.set(0, 0.115, -0.025);
  tailP2.castShadow = true;
  tailGroup.add(tailP2);
  const tailP3 = new THREE.Mesh(new THREE.SphereGeometry(0.054, 10, 8), furMat);
  tailP3.position.set(0, 0.16, 0.015);
  tailP3.castShadow = true;
  tailGroup.add(tailP3);
  bodyGroup.add(tailGroup);

  // 4 Anatomical Sculpted Legs (shoulder/thigh taper -> wrist/hock -> sculpted paw w/ pads)
  const legs: THREE.Group[] = [];
  const lowerLegs: THREE.Group[] = [];
  const legProfileFront = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.038, 0.02),
    new THREE.Vector2(0.035, 0.075),
    new THREE.Vector2(0.044, 0.12),
    new THREE.Vector2(0.05, 0.14),
    new THREE.Vector2(0.0, 0.14),
  ];
  const upperLegGeo = new THREE.LatheGeometry(legProfileFront, 12);
  const legProfileLow = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.034, 0.015),
    new THREE.Vector2(0.031, 0.065),
    new THREE.Vector2(0.037, 0.11),
    new THREE.Vector2(0.0, 0.11),
  ];
  const lowerLegGeo = new THREE.LatheGeometry(legProfileLow, 12);

  const spots: [number, number][] = [
    [-0.082, 0.132],
    [0.082, 0.132],
    [-0.084, -0.135],
    [0.084, -0.135],
  ];
  for (const [lx, lz] of spots) {
    const hip = new THREE.Group();
    hip.position.set(lx, hipH + 0.025, lz);

    const upper = new THREE.Mesh(upperLegGeo, furMat);
    upper.position.y = -0.125;
    upper.castShadow = true;
    upper.receiveShadow = true;
    if (lz < 0) upper.scale.set(1.06, 1.0, 1.24); // Muscular haunch on hind legs!
    hip.add(upper);

    const knee = new THREE.Group();
    knee.position.set(0, -0.118, lz < 0 ? -0.012 : 0);
    hip.add(knee);

    const lower = new THREE.Mesh(lowerLegGeo, furMat);
    lower.position.y = -0.105;
    lower.castShadow = true;
    lower.receiveShadow = true;
    knee.add(lower);

    // Rounded fluffy paw with subtle dark toe pad base
    const paw = new THREE.Mesh(new THREE.SphereGeometry(0.038, 10, 8), furMat);
    paw.scale.set(1.08, 0.62, 1.32);
    paw.position.set(0, -0.098, 0.022);
    paw.castShadow = true;
    knee.add(paw);

    const pad = new THREE.Mesh(new THREE.BoxGeometry(0.056, 0.012, 0.068), padMat);
    pad.position.set(0, -0.118, 0.02);
    knee.add(pad);

    root.add(hip);
    legs.push(hip);
    lowerLegs.push(knee);
  }

  let wasCleanMap = false;
  const dirtyTint = new THREE.Color(0xd1c5b2);
  const cleanTint = new THREE.Color(0xffffff);

  const update = (pose: FluffyDogPose, t: number, texBundle: PuppyTextureBundle) => {
    root.visible = pose.visible;
    if (!pose.visible) return;

    root.position.set(pose.x, pose.y, pose.z);
    root.rotation.set(pose.pitch, pose.yaw, 0);
    root.scale.setScalar(pose.scale);

    const useClean = pose.cleanliness >= 0.45;
    if (useClean !== wasCleanMap) {
      furMat.map = useClean ? texBundle.curlyWhiteFurMap : texBundle.dirtyWhiteFurMap;
      furMat.needsUpdate = true;
      wasCleanMap = useClean;
    }
    furMat.color.copy(dirtyTint).lerp(cleanTint, pose.cleanliness);
    furMat.roughness = THREE.MathUtils.lerp(0.92, 0.36, pose.wetSheen);
    furMat.clearcoat = pose.wetSheen * 0.55;

    const phase = pose.stridePhase !== undefined ? pose.stridePhase : t * pose.walkSpeed;
    const amp = pose.strideAmp !== undefined ? pose.strideAmp : 1.0;
    const isMoving = (pose.walkSpeed > 0.2 || amp > 0.08) && pose.sitBlend < 0.7;
    const sitDrop = pose.sitBlend * 0.075;
    const bob = isMoving ? Math.abs(Math.cos(phase)) * 0.02 * amp : Math.sin(t * 2.1) * 0.004;

    bodyGroup.position.y = hipH + 0.055 - sitDrop + bob;
    bodyGroup.rotation.x = pose.sitBlend * -0.34 + (pose.eating ? 0.3 : 0);

    const cryShake = pose.crying ? Math.sin(t * 24) * 0.04 : 0;
    const eatBob = pose.eating ? Math.sin(t * 11) * 0.14 + 0.34 : 0;
    headGroup.rotation.x = pose.headPitch + eatBob + pose.sitBlend * 0.2;
    headGroup.rotation.y = pose.headYaw + cryShake;
    jaw.rotation.x = pose.mouthOpen * 0.5 + (pose.crying ? 0.16 + Math.abs(Math.sin(t * 8)) * 0.12 : 0);

    // Subtle floppy ear bounce when trotting or shaking
    ears.forEach((ear, i) => {
      const s = i === 0 ? -1 : 1;
      ear.rotation.z = s * (0.18 + (isMoving ? Math.sin(phase) * 0.08 * amp : 0));
      ear.rotation.x = isMoving ? Math.abs(Math.sin(phase)) * 0.09 * amp : 0;
    });

    tailGroup.rotation.z = Math.sin(t * pose.wagSpeed) * (pose.crying ? 0.06 : 0.48);
    tailGroup.rotation.x = pose.crying ? -0.45 : 0.24;

    legs.forEach((lg, li) => {
      const knee = lowerLegs[li];
      const isFront = li < 2;
      if (pose.sitBlend > 0.1) {
        if (isFront) {
          lg.rotation.x = -0.1 * pose.sitBlend;
          knee.rotation.x = 0.06 * pose.sitBlend;
        } else {
          lg.rotation.x = -1.1 * pose.sitBlend;
          knee.rotation.x = 1.2 * pose.sitBlend;
        }
      } else if (isMoving) {
        const lp = phase + (li === 0 || li === 3 ? 0 : Math.PI);
        const swing = Math.sin(lp);
        const lift = Math.max(0, Math.cos(lp));
        lg.rotation.x = swing * 0.5 * amp;
        knee.rotation.x = (isFront ? 0.56 : 0.42) * lift * amp;
      } else {
        lg.rotation.x = THREE.MathUtils.lerp(lg.rotation.x, 0, 0.22);
        knee.rotation.x = THREE.MathUtils.lerp(knee.rotation.x, 0, 0.22);
      }
    });

    tears.forEach((tear, idx) => {
      if (!pose.crying) {
        tear.visible = false;
        return;
      }
      tear.visible = true;
      const d = (t * 1.7 + idx * 0.28) % 1;
      tear.position.y = 0.008 - d * 0.095;
      tear.scale.setScalar(1 - d * 0.4);
    });
  };

  return {
    root,
    bodyGroup,
    headGroup,
    jaw,
    tailGroup,
    legs,
    lowerLegs,
    furMat,
    tears,
    update,
  };
}

/**
 * Realistic sculpted human model with:
 * - Anatomical LatheGeometry thighs, knees, sculpted calf muscles, tapered ankles & detailed shoes
 * - Refined arms, wrists, palm & thumb (grasps doorknob, sponge, showerhead, hairdryer!)
 * - Mother option: short wavy blonde hair ("pelo rubio corto y ondulado") & warm early-40s contour
 * - Son option: realistic eyeglasses ("lentes") with rims, bridge, temples & reflective glass
 */
export function createRealisticHumanModel(
  textures: PuppyTextureBundle,
  options: {
    gender: 'male' | 'female';
    shirtColor: number;
    pantsColor: number;
    skinColor: number;
    hairColor: number;
    hairStyle?: 'short_male' | 'blonde_wavy_short' | 'daughter_wavy_golden';
    hasGlasses?: boolean;
    matureGrace?: boolean;
    scale?: number;
  },
): HumanRig {
  const {
    gender,
    shirtColor,
    pantsColor,
    skinColor,
    hairColor,
    hairStyle = gender === 'female' ? 'blonde_wavy_short' : 'short_male',
    hasGlasses = false,
    matureGrace = false,
    scale = 1,
  } = options;

  const root = new THREE.Group();
  root.scale.setScalar(scale);

  const skinMat = new THREE.MeshPhysicalMaterial({
    color: skinColor,
    roughness: 0.58,
    metalness: 0.0,
    sheen: 0.2,
    sheenColor: new THREE.Color(0xffd2b8),
  });
  const shirtMat = new THREE.MeshStandardMaterial({
    map: textures.fabricMap,
    color: shirtColor,
    roughness: 0.85,
  });
  const pantsMat = new THREE.MeshStandardMaterial({
    map: textures.fabricMap,
    color: pantsColor,
    roughness: 0.87,
  });
  const shoeMat = new THREE.MeshStandardMaterial({
    color: gender === 'female' ? 0x3b261c : 0x22252b,
    roughness: 0.48,
  });
  const soleMat = new THREE.MeshStandardMaterial({ color: 0x161616, roughness: 0.9 });
  const hairMat = new THREE.MeshPhysicalMaterial({
    color: hairColor,
    roughness: hairStyle === 'short_male' ? 0.76 : 0.56,
    sheen: hairStyle === 'short_male' ? 0.15 : 0.58,
    sheenColor: new THREE.Color(hairStyle === 'daughter_wavy_golden' ? 0xf5dc90 : 0xfff0b8),
  });
  const eyeWhiteMat = new THREE.MeshStandardMaterial({ color: 0xf6f6f6, roughness: 0.18 });
  const irisMat = new THREE.MeshPhysicalMaterial({
    color: hairStyle === 'blonde_wavy_short' ? 0x456b58 : hairStyle === 'daughter_wavy_golden' ? 0x154d29 : 0x2a1c12,
    emissive: hairStyle === 'daughter_wavy_golden' ? new THREE.Color(0x082a14) : new THREE.Color(0x000000),
    emissiveIntensity: hairStyle === 'daughter_wavy_golden' ? 0.35 : 0,
    roughness: 0.05,
    clearcoat: 1.0,
  });
  const pupilMat = new THREE.MeshBasicMaterial({ color: 0x070a08 });
  const glintMat = new THREE.MeshBasicMaterial({ color: 0xffffff });

  const hipY = gender === 'male' ? 0.9 : 0.85;
  const bodyGroup = new THREE.Group();
  bodyGroup.position.set(0, hipY, 0);
  root.add(bodyGroup);

  // Sculpted pelvis
  const pelvis = new THREE.Mesh(
    new THREE.SphereGeometry(gender === 'male' ? 0.18 : 0.185, 16, 12),
    pantsMat,
  );
  pelvis.scale.set(1.06, 0.62, 0.74);
  pelvis.castShadow = true;
  pelvis.receiveShadow = true;
  bodyGroup.add(pelvis);

  // Sculpted anatomical torso with LatheGeometry (subtle waist taper & broad shoulders!)
  const torsoH = gender === 'male' ? 0.54 : 0.48;
  const torsoProfile =
    gender === 'male'
      ? [
          new THREE.Vector2(0.0, 0.0),
          new THREE.Vector2(0.155, 0.02),
          new THREE.Vector2(0.15, 0.16),
          new THREE.Vector2(0.195, 0.36),
          new THREE.Vector2(0.215, 0.47),
          new THREE.Vector2(0.11, 0.54),
          new THREE.Vector2(0.0, 0.54),
        ]
      : [
          new THREE.Vector2(0.0, 0.0),
          new THREE.Vector2(0.152, 0.02),
          new THREE.Vector2(0.132, 0.16),
          new THREE.Vector2(0.165, 0.31),
          new THREE.Vector2(0.182, 0.42),
          new THREE.Vector2(0.095, 0.48),
          new THREE.Vector2(0.0, 0.48),
        ];
  const torso = new THREE.Mesh(new THREE.LatheGeometry(torsoProfile, 18), shirtMat);
  torso.scale.set(1.08, 1.0, 0.68);
  torso.position.set(0, 0.04, 0);
  torso.castShadow = true;
  torso.receiveShadow = true;
  bodyGroup.add(torso);

  // Refined collar / neckline accent
  const collar = new THREE.Mesh(
    new THREE.TorusGeometry(0.088, 0.022, 8, 18),
    new THREE.MeshStandardMaterial({ color: matureGrace ? 0xece3d2 : 0xf2f0eb, roughness: 0.78 }),
  );
  collar.rotation.x = Math.PI / 2;
  collar.position.set(0, 0.04 + torsoH - 0.01, 0);
  collar.castShadow = true;
  bodyGroup.add(collar);

  // Warm belt buckle detail
  const belt = new THREE.Mesh(
    new THREE.CylinderGeometry(gender === 'male' ? 0.165 : 0.158, gender === 'male' ? 0.165 : 0.158, 0.042, 16),
    new THREE.MeshStandardMaterial({ color: 0x382419, roughness: 0.5 }),
  );
  belt.scale.set(1.08, 1, 0.7);
  belt.position.set(0, 0.06, 0);
  belt.castShadow = true;
  bodyGroup.add(belt);

  // Neck + Sculpted Head
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.062, 0.125, 14), skinMat);
  neck.position.set(0, 0.04 + torsoH + 0.05, 0);
  neck.castShadow = true;
  bodyGroup.add(neck);

  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.04 + torsoH + 0.21, 0);
  bodyGroup.add(headGroup);

  // Subtle sculpted head contour (higher cheekbones for mother)
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.118, 24, 20), skinMat);
  head.scale.set(0.9, 1.08, 0.98);
  head.castShadow = true;
  head.receiveShadow = true;
  headGroup.add(head);

  const chin = new THREE.Mesh(new THREE.SphereGeometry(0.058, 12, 10), skinMat);
  chin.scale.set(1.05, 0.85, 0.9);
  chin.position.set(0, -0.095, 0.036);
  chin.castShadow = true;
  headGroup.add(chin);

  if (matureGrace) {
    // Subtle warm rose cheek contour for graceful early-40s mother
    const cheekMat = new THREE.MeshStandardMaterial({
      color: 0xd99282,
      roughness: 0.72,
      transparent: true,
      opacity: 0.24,
    });
    for (const s of [-1, 1]) {
      const ck = new THREE.Mesh(new THREE.SphereGeometry(0.032, 8, 8), cheekMat);
      ck.scale.set(1.1, 0.7, 0.5);
      ck.position.set(s * 0.058, -0.015, 0.09);
      headGroup.add(ck);
    }
  }

  // Sculpted Nose
  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.015, 0.048, 10), skinMat);
  nose.rotation.x = Math.PI * 0.42;
  nose.position.set(0, -0.006, 0.118);
  headGroup.add(nose);

  // Ears
  for (const s of [-1, 1]) {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.024, 10, 8), skinMat);
    ear.scale.set(0.42, 1.05, 0.72);
    ear.position.set(s * 0.106, 0.004, -0.006);
    headGroup.add(ear);
  }

  // HAIR — Tilted back above forehead so hair NEVER covers ANY character's eyes, brows, or glasses!
  const hairCap = new THREE.Mesh(
    new THREE.SphereGeometry(0.123, 20, 16, 0, Math.PI * 2, 0, Math.PI * 0.46),
    hairMat,
  );
  hairCap.scale.set(0.96, 1.08, 1.04);
  hairCap.position.set(0, 0.028, -0.016);
  hairCap.rotation.x = -0.34;
  hairCap.castShadow = true;
  hairCap.receiveShadow = true;
  headGroup.add(hairCap);

  if (hairStyle === 'blonde_wavy_short') {
    // Mother: distinctly SHORT & WAVY blonde bob built from layered S-curve wavy locks (never covers eyes/brows!)
    const makeWaveLock = (
      pts: [number, number, number][],
      radius: number,
      zScale = 0.85,
    ) => {
      const curve = new THREE.CatmullRomCurve3(pts.map(([x, y, z]) => new THREE.Vector3(x, y, z)));
      const geo = new THREE.TubeGeometry(curve, 14, radius, 8, false);
      geo.scale(1, 1, zScale);
      const mesh = new THREE.Mesh(geo, hairMat);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      headGroup.add(mesh);
    };

    // Left & right short jaw-length S-waves framing cheeks without hiding eyes
    for (const s of [-1, 1]) {
      // Front-side S-wave lock (short chin-level)
      makeWaveLock(
        [
          [s * 0.088, 0.082, 0.022],
          [s * 0.118, 0.036, 0.014],
          [s * 0.104, -0.014, 0.016],
          [s * 0.122, -0.062, 0.008],
          [s * 0.098, -0.102, -0.006],
        ],
        0.026,
      );
      // Mid-side thick rippling wave
      makeWaveLock(
        [
          [s * 0.092, 0.072, -0.024],
          [s * 0.124, 0.024, -0.032],
          [s * 0.108, -0.028, -0.026],
          [s * 0.124, -0.074, -0.034],
          [s * 0.096, -0.112, -0.044],
        ],
        0.028,
      );
      // Soft side-swept top wave lifted cleanly ABOVE eyebrows
      makeWaveLock(
        [
          [s * 0.015, 0.128, 0.05],
          [s * 0.052, 0.124, 0.054],
          [s * 0.084, 0.106, 0.038],
          [s * 0.108, 0.072, 0.012],
        ],
        0.024,
      );
    }

    // Back short wavy bob curtain ending neatly at the nape (short length!)
    for (let i = -3; i <= 3; i++) {
      const bx = i * 0.03;
      const zOff = -Math.sqrt(Math.max(0, 0.011 - bx * bx * 0.8)) - 0.012;
      const phase = i % 2 === 0 ? 1 : -1;
      makeWaveLock(
        [
          [bx * 0.9, 0.088, zOff + 0.022],
          [bx + phase * 0.012, 0.032, zOff - 0.008],
          [bx - phase * 0.01, -0.024, zOff + 0.006],
          [bx + phase * 0.012, -0.074, zOff - 0.01],
          [bx * 0.92, -0.112, zOff + 0.008],
        ],
        0.029,
        1.0,
      );
    }
    // Soft volume crown wave dome tucked cleanly behind forehead
    const crownWave = new THREE.Mesh(new THREE.SphereGeometry(0.088, 16, 12), hairMat);
    crownWave.scale.set(1.18, 0.52, 1.05);
    crownWave.position.set(0, 0.098, -0.008);
    crownWave.castShadow = true;
    headGroup.add(crownWave);
  } else if (hairStyle === 'daughter_wavy_golden') {
    // Daughter: slightly darker golden wavy hair, fuller shoulder-skimming waves, completely clear eyes & glasses!
    const waves: [number, number, number, number][] = [
      [-0.108, 0.015, -0.01, 0.052],
      [-0.116, -0.045, -0.012, 0.055],
      [-0.11, -0.11, -0.018, 0.054],
      [-0.102, -0.168, -0.025, 0.046],
      [0.108, 0.015, -0.01, 0.052],
      [0.116, -0.045, -0.012, 0.055],
      [0.11, -0.11, -0.018, 0.054],
      [0.102, -0.168, -0.025, 0.046],
      // Full wavy back curtain
      [-0.07, -0.05, -0.102, 0.058],
      [0.0, -0.06, -0.112, 0.062],
      [0.07, -0.05, -0.102, 0.058],
      [-0.06, -0.135, -0.1, 0.056],
      [0.0, -0.145, -0.108, 0.06],
      [0.06, -0.135, -0.1, 0.056],
      [-0.04, -0.2, -0.095, 0.048],
      [0.04, -0.2, -0.095, 0.048],
      // High parted golden crown waves (zero overlap with forehead/glasses!)
      [-0.045, 0.114, 0.054, 0.04],
      [0.02, 0.118, 0.056, 0.042],
      [0.07, 0.104, 0.046, 0.036],
    ];
    waves.forEach(([wx, wy, wz, r]) => {
      const wave = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 10), hairMat);
      wave.scale.set(1.06, 1.2, 0.92);
      wave.position.set(wx, wy, wz);
      wave.castShadow = true;
      wave.receiveShadow = true;
      headGroup.add(wave);
    });
  } else {
    // Neat textured short male hair swept cleanly above forehead & glasses
    const fringe = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.028, 0.052), hairMat);
    fringe.position.set(0, 0.112, 0.062);
    fringe.rotation.x = -0.15;
    fringe.castShadow = true;
    headGroup.add(fringe);
    const backHair = new THREE.Mesh(new THREE.SphereGeometry(0.108, 14, 10), hairMat);
    backHair.scale.set(0.95, 0.8, 0.72);
    backHair.position.set(0, -0.01, -0.05);
    backHair.castShadow = true;
    headGroup.add(backHair);
  }

  // Eyes + Eyelids + Expressive Eyebrows
  const makeEye = (s: 1 | -1) => {
    const white = new THREE.Mesh(new THREE.SphereGeometry(0.02, 10, 8), eyeWhiteMat);
    white.scale.set(1, 0.78, 0.6);
    white.position.set(s * 0.04, 0.024, 0.102);
    headGroup.add(white);

    const iris = new THREE.Mesh(new THREE.SphereGeometry(0.0124, 12, 10), irisMat);
    iris.scale.set(1, 1, 0.55);
    iris.position.set(s * 0.04, 0.024, 0.111);
    headGroup.add(iris);

    const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.0052, 8, 8), pupilMat);
    pupil.scale.set(1, 1, 0.45);
    pupil.position.set(s * 0.04, 0.024, 0.1165);
    headGroup.add(pupil);

    const glint = new THREE.Mesh(new THREE.SphereGeometry(0.0024, 6, 6), glintMat);
    glint.position.set(s * 0.04 + 0.0038, 0.0285, 0.1185);
    headGroup.add(glint);

    const lid = new THREE.Mesh(
      new THREE.SphereGeometry(0.022, 8, 6, 0, Math.PI * 2, 0, Math.PI * 0.52),
      skinMat,
    );
    lid.position.set(s * 0.04, 0.028, 0.103);
    lid.scale.set(1, 0.05, 0.7);
    headGroup.add(lid);

    const browMat = new THREE.MeshStandardMaterial({
      color: hairStyle === 'blonde_wavy_short' ? 0x9c7b42 : hairColor,
      roughness: 0.8,
    });
    const brow = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.0085, 0.016), browMat);
    brow.position.set(s * 0.04, 0.052, 0.108);
    headGroup.add(brow);
    return { lid, brow };
  };
  const leftEye = makeEye(-1);
  const rightEye = makeEye(1);

  // Expressive hinged mouth (daughter wears glossy crimson red lipstick!)
  const isDaughterStyle = hairStyle === 'daughter_wavy_golden';
  const lipMat = isDaughterStyle
    ? new THREE.MeshPhysicalMaterial({
        color: 0xc21222,
        emissive: new THREE.Color(0x3a050a),
        emissiveIntensity: 0.25,
        roughness: 0.2,
        clearcoat: 0.9,
        clearcoatRoughness: 0.14,
      })
    : new THREE.MeshStandardMaterial({
        color: gender === 'female' ? 0xb85256 : 0x8a4842,
        roughness: 0.5,
      });

  let daughterMouthGap: THREE.Mesh | null = null;
  if (isDaughterStyle) {
    // Sculpted upper red lip cupid's bow fixed cleanly above mouth opening
    const upperLeft = new THREE.Mesh(new THREE.SphereGeometry(0.015, 10, 8), lipMat);
    upperLeft.scale.set(1.25, 0.48, 0.65);
    upperLeft.position.set(-0.011, -0.044, 0.109);
    upperLeft.rotation.z = 0.16;
    headGroup.add(upperLeft);
    const upperRight = new THREE.Mesh(new THREE.SphereGeometry(0.015, 10, 8), lipMat);
    upperRight.scale.set(1.25, 0.48, 0.65);
    upperRight.position.set(0.011, -0.044, 0.109);
    upperRight.rotation.z = -0.16;
    headGroup.add(upperRight);

    // Subtle dark inner mouth cavity revealed gently when speaking
    daughterMouthGap = new THREE.Mesh(
      new THREE.SphereGeometry(0.019, 10, 8),
      new THREE.MeshBasicMaterial({ color: 0x2b0b0e }),
    );
    daughterMouthGap.scale.set(1.05, 0.01, 0.32);
    daughterMouthGap.position.set(0, -0.0495, 0.1072);
    daughterMouthGap.visible = false;
    headGroup.add(daughterMouthGap);
  }

  const jawMesh = new THREE.Mesh(
    isDaughterStyle
      ? new THREE.SphereGeometry(0.025, 12, 10)
      : new THREE.BoxGeometry(0.048, 0.012, 0.015),
    lipMat,
  );
  if (isDaughterStyle) {
    jawMesh.scale.set(1.12, 0.34, 0.52);
    jawMesh.position.set(0, -0.053, 0.109);
  } else {
    jawMesh.position.set(0, -0.05, 0.108);
  }
  headGroup.add(jawMesh);

  // STYLISH REALISTIC EYEGLASSES ("lentes") on the owner/son!
  if (hasGlasses) {
    const frameMat = new THREE.MeshStandardMaterial({
      color: 0x16181c,
      metalness: 0.55,
      roughness: 0.22,
    });
    const lensGlassMat = new THREE.MeshPhysicalMaterial({
      color: 0xdff2ff,
      roughness: 0.04,
      metalness: 0.0,
      transparent: true,
      opacity: 0.3,
      clearcoat: 1.0,
      reflectivity: 0.9,
    });

    for (const s of [-1, 1]) {
      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.031, 0.0046, 8, 20), frameMat);
      rim.scale.set(1.08, 0.86, 1.0);
      rim.position.set(s * 0.041, 0.025, 0.125);
      headGroup.add(rim);

      const lens = new THREE.Mesh(new THREE.CircleGeometry(0.028, 16), lensGlassMat);
      lens.scale.set(1.08, 0.86, 1.0);
      lens.position.set(s * 0.041, 0.025, 0.126);
      headGroup.add(lens);

      const arm = new THREE.Mesh(new THREE.BoxGeometry(0.005, 0.006, 0.135), frameMat);
      arm.position.set(s * 0.088, 0.028, 0.06);
      arm.rotation.y = s * -0.14;
      headGroup.add(arm);
    }

    const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.0055, 0.006), frameMat);
    bridge.position.set(0, 0.032, 0.127);
    headGroup.add(bridge);
  }

  // Sculpted Anatomical Arms (LatheGeometry upper arm, forearm, wrist & palm+thumb)
  const upperArmGeo = new THREE.LatheGeometry(
    [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.042, 0.02),
      new THREE.Vector2(0.048, 0.14),
      new THREE.Vector2(0.056, 0.25),
      new THREE.Vector2(0.0, 0.27),
    ],
    12,
  );
  const forearmGeo = new THREE.LatheGeometry(
    [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.028, 0.02),
      new THREE.Vector2(0.038, 0.13),
      new THREE.Vector2(0.043, 0.22),
      new THREE.Vector2(0.0, 0.24),
    ],
    12,
  );

  const buildArm = (s: 1 | -1) => {
    const shoulder = new THREE.Group();
    shoulder.position.set(s * (gender === 'male' ? 0.24 : 0.21), 0.04 + torsoH - 0.06, 0);

    const upper = new THREE.Mesh(upperArmGeo, shirtMat);
    upper.position.y = -0.26;
    upper.castShadow = true;
    upper.receiveShadow = true;
    shoulder.add(upper);

    const elbow = new THREE.Group();
    elbow.position.set(0, -0.255, 0);
    shoulder.add(elbow);

    const forearm = new THREE.Mesh(forearmGeo, skinMat);
    forearm.position.y = -0.23;
    forearm.castShadow = true;
    forearm.receiveShadow = true;
    elbow.add(forearm);

    // Sculpted palm + thumb
    const palm = new THREE.Mesh(new THREE.BoxGeometry(0.058, 0.088, 0.028), skinMat);
    palm.position.set(0, -0.265, 0.008);
    palm.castShadow = true;
    elbow.add(palm);
    const thumb = new THREE.Mesh(new THREE.CapsuleGeometry(0.011, 0.032, 4, 6), skinMat);
    thumb.position.set(s * -0.034, -0.252, 0.018);
    thumb.rotation.z = s * 0.5;
    elbow.add(thumb);

    bodyGroup.add(shoulder);
    return { shoulder, elbow };
  };
  const lArm = buildArm(-1);
  const rArm = buildArm(1);

  // Hand-held Bath Props attached to RIGHT hand (Mom uses Sponge, Shower Sprayer & Hairdryer!)
  const spongeMesh = new THREE.Mesh(
    new THREE.BoxGeometry(0.115, 0.068, 0.085),
    new THREE.MeshStandardMaterial({ map: textures.spongeMap, roughness: 0.94 }),
  );
  spongeMesh.position.set(0, -0.3, 0.035);
  spongeMesh.castShadow = true;
  spongeMesh.visible = false;
  rArm.elbow.add(spongeMesh);

  const showerHeadMesh = new THREE.Group();
  const shMat = new THREE.MeshStandardMaterial({ color: 0xcbd2d8, metalness: 0.85, roughness: 0.2 });
  const shHandle = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.022, 0.16, 10), shMat);
  shHandle.position.set(0, -0.29, 0.03);
  shHandle.rotation.x = 0.7;
  showerHeadMesh.add(shHandle);
  const shHead = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.022, 0.04, 14), shMat);
  shHead.position.set(0, -0.26, 0.11);
  shHead.rotation.x = 1.15;
  showerHeadMesh.add(shHead);
  showerHeadMesh.visible = false;
  rArm.elbow.add(showerHeadMesh);

  const hairDryerMesh = new THREE.Group();
  const hdBodyMat = new THREE.MeshPhysicalMaterial({ color: 0x262930, roughness: 0.28, clearcoat: 0.6 });
  const hdBarrel = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.052, 0.22, 14), hdBodyMat);
  hdBarrel.rotation.x = Math.PI / 2;
  hdBarrel.position.set(0, -0.25, 0.09);
  hairDryerMesh.add(hdBarrel);
  const hdNozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.042, 0.06, 12), shMat);
  hdNozzle.rotation.x = Math.PI / 2;
  hdNozzle.position.set(0, -0.25, 0.21);
  hairDryerMesh.add(hdNozzle);
  const hdGrip = new THREE.Mesh(new THREE.BoxGeometry(0.034, 0.13, 0.044), hdBodyMat);
  hdGrip.position.set(0, -0.31, 0.04);
  hdGrip.rotation.x = -0.25;
  hairDryerMesh.add(hdGrip);
  hairDryerMesh.visible = false;
  rArm.elbow.add(hairDryerMesh);

  // ANATOMICAL SCULPTED LEGS (LatheGeometry thigh -> rounded knee -> calf bulge -> slim ankle -> sculpted shoe!)
  const thighH = hipY * 0.5;
  const shinH = hipY * 0.45;
  const thighGeo = new THREE.LatheGeometry(
    [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(gender === 'male' ? 0.062 : 0.058, 0.04),
      new THREE.Vector2(gender === 'male' ? 0.072 : 0.068, thighH * 0.45),
      new THREE.Vector2(gender === 'male' ? 0.088 : 0.086, thighH * 0.9),
      new THREE.Vector2(0.0, thighH),
    ],
    16,
  );
  const shinGeo = new THREE.LatheGeometry(
    [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.036, 0.03), // slim ankle!
      new THREE.Vector2(0.042, shinH * 0.24),
      new THREE.Vector2(gender === 'male' ? 0.064 : 0.06, shinH * 0.65), // calf muscle contour!
      new THREE.Vector2(0.058, shinH * 0.94),
      new THREE.Vector2(0.0, shinH),
    ],
    16,
  );

  const buildLeg = (s: 1 | -1) => {
    const hip = new THREE.Group();
    hip.position.set(s * (gender === 'male' ? 0.1 : 0.095), hipY - 0.02, 0);

    const thigh = new THREE.Mesh(thighGeo, pantsMat);
    thigh.position.y = -thighH;
    thigh.scale.set(0.95, 1, 1.05);
    thigh.castShadow = true;
    thigh.receiveShadow = true;
    hip.add(thigh);

    const knee = new THREE.Group();
    knee.position.set(0, -thighH, 0);
    hip.add(knee);

    const kneeCap = new THREE.Mesh(new THREE.SphereGeometry(0.055, 12, 10), pantsMat);
    kneeCap.scale.set(0.96, 1.0, 1.08);
    kneeCap.castShadow = true;
    knee.add(kneeCap);

    const shin = new THREE.Mesh(shinGeo, pantsMat);
    shin.position.y = -shinH;
    shin.castShadow = true;
    shin.receiveShadow = true;
    knee.add(shin);

    // Sculpted Realistic Shoe (curved upper + rubber sole + heel!)
    const shoeGroup = new THREE.Group();
    shoeGroup.position.set(0, -shinH - 0.015, 0.038);
    const sole = new THREE.Mesh(new THREE.BoxGeometry(0.096, 0.022, 0.22), soleMat);
    sole.position.y = -0.008;
    sole.castShadow = true;
    sole.receiveShadow = true;
    shoeGroup.add(sole);
    const upperShoe = new THREE.Mesh(new THREE.CapsuleGeometry(0.044, 0.125, 8, 12), shoeMat);
    upperShoe.rotation.x = Math.PI / 2;
    upperShoe.scale.set(1.06, 0.92, 0.72);
    upperShoe.position.set(0, 0.022, 0.008);
    upperShoe.castShadow = true;
    upperShoe.receiveShadow = true;
    shoeGroup.add(upperShoe);
    const heel = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.046, 0.056, 12), shoeMat);
    heel.position.set(0, 0.026, -0.068);
    heel.castShadow = true;
    shoeGroup.add(heel);

    knee.add(shoeGroup);
    root.add(hip);
    return { hip, knee };
  };
  const lLeg = buildLeg(-1);
  const rLeg = buildLeg(1);

  const update = (pose: HumanPose, t: number) => {
    root.visible = pose.visible;
    if (!pose.visible) return;

    root.position.set(pose.x, pose.y, pose.z);
    root.rotation.set(0, pose.yaw, 0);

    // Toggle active handheld bath prop
    spongeMesh.visible = pose.bathProp === 'sponge';
    showerHeadMesh.visible = pose.bathProp === 'shower';
    hairDryerMesh.visible = pose.bathProp === 'hairdryer';

    const phase = pose.stridePhase !== undefined ? pose.stridePhase : t * pose.walkSpeed + pose.bobOffset;
    const amp = pose.strideAmp !== undefined ? pose.strideAmp : 1.0;
    const walking = pose.walkSpeed > 0.25 || amp > 0.08;
    const bob = walking ? Math.abs(Math.sin(phase)) * 0.026 * amp : Math.sin(t * 1.5 + pose.bobOffset) * 0.007;
    bodyGroup.position.y = hipY + bob;

    if (walking) {
      const s = Math.sin(phase);
      // Natural mid-swing knee bend (peaks as leg sweeps forward, straightens cleanly on heel strike)
      const lLift = Math.max(0, Math.cos(phase + 0.35));
      const rLift = Math.max(0, Math.cos(phase + Math.PI + 0.35));
      lLeg.hip.rotation.x = s * 0.48 * amp;
      rLeg.hip.rotation.x = -s * 0.48 * amp;
      lLeg.knee.rotation.x = lLift * 0.58 * amp;
      rLeg.knee.rotation.x = rLift * 0.58 * amp;
    } else {
      lLeg.hip.rotation.x = THREE.MathUtils.lerp(lLeg.hip.rotation.x, 0, 0.22);
      rLeg.hip.rotation.x = THREE.MathUtils.lerp(rLeg.hip.rotation.x, 0, 0.22);
      lLeg.knee.rotation.x = THREE.MathUtils.lerp(lLeg.knee.rotation.x, 0, 0.22);
      rLeg.knee.rotation.x = THREE.MathUtils.lerp(rLeg.knee.rotation.x, 0, 0.22);
    }

    // Arm choreography: carry puppy | grab doorknob | bath scrub/rinse/dry | natural swing
    if (pose.armCarry > 0.05) {
      lArm.shoulder.rotation.x = THREE.MathUtils.lerp(0, -0.78, pose.armCarry);
      rArm.shoulder.rotation.x = THREE.MathUtils.lerp(0, -0.78, pose.armCarry);
      lArm.shoulder.rotation.z = -0.22 * pose.armCarry;
      rArm.shoulder.rotation.z = 0.22 * pose.armCarry;
      lArm.elbow.rotation.x = -0.95 * pose.armCarry;
      rArm.elbow.rotation.x = -0.95 * pose.armCarry;
      lArm.elbow.rotation.z = 0.32 * pose.armCarry;
      rArm.elbow.rotation.z = -0.32 * pose.armCarry;
    } else if (pose.grabKnob > 0.05) {
      // Right hand extends straight forward to grab & twist the brass doorknob ("chapa")!
      rArm.shoulder.rotation.x = -1.18 * pose.grabKnob;
      rArm.shoulder.rotation.z = -0.06;
      rArm.elbow.rotation.x = -0.22 * pose.grabKnob;
      rArm.elbow.rotation.z = Math.sin(t * 9) * 0.12 * pose.grabKnob;
      lArm.shoulder.rotation.x = 0.1;
      lArm.shoulder.rotation.z = 0.06;
      lArm.elbow.rotation.x = -0.2;
      lArm.elbow.rotation.z = 0;
    } else if (pose.bathProp !== 'none') {
      // Active bathing motions: sponge scrub circles, steady rinse aim, warm blow-dry sweep!
      if (pose.bathProp === 'sponge') {
        rArm.shoulder.rotation.x = -0.92 + Math.sin(t * 8) * 0.16;
        rArm.shoulder.rotation.z = 0.1 + Math.cos(t * 8) * 0.18;
        rArm.elbow.rotation.x = -0.38;
        lArm.shoulder.rotation.x = -0.72;
        lArm.elbow.rotation.x = -0.45;
      } else if (pose.bathProp === 'shower') {
        rArm.shoulder.rotation.x = -1.05 + Math.sin(t * 3.2) * 0.08;
        rArm.shoulder.rotation.z = Math.sin(t * 2.5) * 0.14;
        rArm.elbow.rotation.x = -0.25;
        lArm.shoulder.rotation.x = -0.5;
        lArm.elbow.rotation.x = -0.4;
      } else {
        rArm.shoulder.rotation.x = -1.0 + Math.sin(t * 5.2) * 0.12;
        rArm.shoulder.rotation.z = Math.cos(t * 4.4) * 0.18;
        rArm.elbow.rotation.x = -0.32;
        lArm.shoulder.rotation.x = -0.62;
        lArm.elbow.rotation.x = -0.38;
      }
      lArm.elbow.rotation.z = 0;
      rArm.elbow.rotation.z = 0;
    } else if (pose.armReach > 0.05) {
      lArm.shoulder.rotation.x = -0.95 * pose.armReach;
      rArm.shoulder.rotation.x = -0.95 * pose.armReach;
      lArm.elbow.rotation.x = -0.22 * pose.armReach;
      rArm.elbow.rotation.x = -0.22 * pose.armReach;
      lArm.shoulder.rotation.z = 0;
      rArm.shoulder.rotation.z = 0;
      lArm.elbow.rotation.z = 0;
      rArm.elbow.rotation.z = 0;
    } else {
      const swing = walking ? Math.sin(phase) * 0.34 * amp : 0;
      lArm.shoulder.rotation.x = -swing;
      rArm.shoulder.rotation.x = swing;
      lArm.shoulder.rotation.z = 0.06;
      rArm.shoulder.rotation.z = -0.06;
      lArm.elbow.rotation.x = walking ? -0.14 - Math.max(0, -swing) * 0.32 : -0.15;
      rArm.elbow.rotation.x = walking ? -0.14 - Math.max(0, swing) * 0.32 : -0.15;
      lArm.elbow.rotation.z = 0;
      rArm.elbow.rotation.z = 0;
    }

    headGroup.rotation.x = pose.headPitch;
    headGroup.rotation.y = pose.headYaw;

    if (isDaughterStyle) {
      // Natural restrained lower-lip movement keeping normal lip proportions (never stretches vertically!)
      const open = Math.min(1, Math.max(0, pose.mouthOpen));
      jawMesh.scale.y = 0.34 + open * 0.1;
      jawMesh.position.y = -0.053 - open * 0.0085;
      if (daughterMouthGap) {
        daughterMouthGap.visible = open > 0.04;
        daughterMouthGap.scale.y = Math.max(0.01, open * 0.34);
      }
    } else {
      jawMesh.scale.y = 1 + pose.mouthOpen * 2.2;
    }

    const blink = (t * 0.38 + pose.bobOffset * 0.5) % 1 > 0.965;
    leftEye.lid.scale.y = blink ? 1.15 : pose.mood === 'angry' ? 0.36 : 0.05;
    rightEye.lid.scale.y = blink ? 1.15 : pose.mood === 'angry' ? 0.36 : 0.05;

    if (pose.mood === 'angry') {
      leftEye.brow.rotation.z = -0.38;
      rightEye.brow.rotation.z = 0.38;
      leftEye.brow.position.y = 0.044;
      rightEye.brow.position.y = 0.044;
    } else if (pose.mood === 'worried' || pose.mood === 'tender') {
      leftEye.brow.rotation.z = 0.25;
      rightEye.brow.rotation.z = -0.25;
      leftEye.brow.position.y = 0.058;
      rightEye.brow.position.y = 0.058;
    } else if (pose.mood === 'happy') {
      leftEye.brow.rotation.z = 0.08;
      rightEye.brow.rotation.z = -0.08;
      leftEye.brow.position.y = 0.058;
      rightEye.brow.position.y = 0.058;
    } else {
      leftEye.brow.rotation.z = 0;
      rightEye.brow.rotation.z = 0;
      leftEye.brow.position.y = 0.052;
      rightEye.brow.position.y = 0.052;
    }
  };

  return {
    root,
    bodyGroup,
    headGroup,
    jawMesh,
    leftArm: lArm.shoulder,
    rightArm: rArm.shoulder,
    leftForearm: lArm.elbow,
    rightForearm: rArm.elbow,
    leftLeg: lLeg.hip,
    rightLeg: rLeg.hip,
    leftKnee: lLeg.knee,
    rightKnee: rLeg.knee,
    leftBrow: leftEye.brow,
    rightBrow: rightEye.brow,
    leftLid: leftEye.lid,
    rightLid: rightEye.lid,
    spongeMesh,
    showerHeadMesh,
    hairDryerMesh,
    update,
  };
}
