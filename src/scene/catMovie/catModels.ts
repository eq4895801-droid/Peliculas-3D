import * as THREE from 'three';
import type { CatTextureBundle } from './catTextures';
import type { CatPose } from './catTypes';

export interface SpottedCatRig {
  root: THREE.Group;
  bodyGroup: THREE.Group;
  headGroup: THREE.Group;
  jaw: THREE.Group;
  tailGroup: THREE.Group;
  legs: THREE.Group[];
  lowerLegs: THREE.Group[];
  woundMesh: THREE.Mesh;
  bandageGroup: THREE.Group;
  maticoPoultice: THREE.Group;
  collarMesh: THREE.Mesh;
  collarRingWorld: THREE.Object3D;
  update: (pose: CatPose, t: number) => void;
}

/**
 * Detailed realistic white cat with black spots/patches & medium-green eyes:
 * - Sculpted anatomical feline torso, haunches, slim neck, wedge head
 * - Crisp organic black patches on coat, left ear, back & tail tip
 * - Medium-green glossy eyes with vertical slit pupils & specular catchlights
 * - Articulated legs with hind-right leg wound, white gauze bandage & matico leaf wrap
 * - Grounded bottom-center pivot (paws touch y=0 cleanly)
 */
export function createSpottedCatModel(textures: CatTextureBundle): SpottedCatRig {
  const root = new THREE.Group();

  const whiteFurMat = new THREE.MeshPhysicalMaterial({
    map: textures.spottedCatFurMap,
    bumpMap: textures.spottedCatFurBump,
    bumpScale: 0.018,
    color: 0xffffff,
    roughness: 0.78,
    sheen: 0.65,
    sheenRoughness: 0.68,
    sheenColor: new THREE.Color(0xffffff),
  });

  const blackSpotMat = new THREE.MeshPhysicalMaterial({
    color: 0x16171b,
    bumpMap: textures.spottedCatFurBump,
    bumpScale: 0.016,
    roughness: 0.72,
    sheen: 0.4,
    sheenColor: new THREE.Color(0x5a606c),
  });

  const noseMat = new THREE.MeshPhysicalMaterial({
    color: 0xd9878b,
    roughness: 0.25,
    clearcoat: 0.7,
  });

  // Medium-green cat eyes ("ojos medios verdes")
  const greenIrisMat = new THREE.MeshPhysicalMaterial({
    color: 0x52a660,
    emissive: new THREE.Color(0x163b1e),
    emissiveIntensity: 0.3,
    roughness: 0.04,
    clearcoat: 1.0,
  });
  const slitPupilMat = new THREE.MeshBasicMaterial({ color: 0x070a07 });
  const glintMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const innerEarMat = new THREE.MeshStandardMaterial({ color: 0xe2a8aa, roughness: 0.78 });
  const whiskerMat = new THREE.MeshBasicMaterial({ color: 0xeeeeee });

  const hipH = 0.25;
  const bodyGroup = new THREE.Group();
  bodyGroup.position.set(0, hipH + 0.06, 0);
  root.add(bodyGroup);

  // Sleek anatomical feline torso (ribcage -> narrow waist -> rounded haunches)
  const chest = new THREE.Mesh(new THREE.SphereGeometry(0.105, 16, 14), whiteFurMat);
  chest.scale.set(0.86, 0.96, 1.25);
  chest.position.set(0, 0.01, 0.12);
  chest.castShadow = true;
  chest.receiveShadow = true;
  bodyGroup.add(chest);

  const spine = new THREE.Mesh(new THREE.CylinderGeometry(0.088, 0.095, 0.26, 14), whiteFurMat);
  spine.rotation.x = Math.PI / 2;
  spine.scale.set(0.95, 1.0, 0.92);
  spine.position.set(0, 0.02, 0.0);
  spine.castShadow = true;
  spine.receiveShadow = true;
  bodyGroup.add(spine);

  const rump = new THREE.Mesh(new THREE.SphereGeometry(0.104, 16, 14), whiteFurMat);
  rump.scale.set(0.9, 0.96, 1.15);
  rump.position.set(0, 0.018, -0.14);
  rump.castShadow = true;
  rump.receiveShadow = true;
  bodyGroup.add(rump);

  // Distinct crisp black fur spots/patches across flanks, back & rump
  const patchData: [number, number, number, number, number, number][] = [
    [-0.072, 0.055, 0.06, 0.052, 0.042, 0.072],
    [0.068, 0.062, -0.05, 0.054, 0.046, 0.082],
    [-0.058, 0.066, -0.16, 0.055, 0.042, 0.068],
    [0.028, 0.086, 0.11, 0.052, 0.032, 0.06],
  ];
  patchData.forEach(([px, py, pz, sx, sy, sz]) => {
    const patch = new THREE.Mesh(new THREE.SphereGeometry(1, 10, 8), blackSpotMat);
    patch.scale.set(sx, sy, sz);
    patch.position.set(px, py, pz);
    patch.castShadow = true;
    bodyGroup.add(patch);
  });

  // Neck + Expressive Feline Head
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.068, 0.11, 12), whiteFurMat);
  neck.position.set(0, 0.09, 0.215);
  neck.rotation.x = 0.35;
  neck.castShadow = true;
  bodyGroup.add(neck);

  // Collar + leash attachment ring (hidden until healed/vet/walk scenes)
  const collarMesh = new THREE.Mesh(
    new THREE.TorusGeometry(0.066, 0.012, 8, 18),
    new THREE.MeshStandardMaterial({ color: 0xb83834, roughness: 0.45 }),
  );
  collarMesh.rotation.x = Math.PI / 2 - 0.35;
  collarMesh.position.set(0, 0.095, 0.212);
  collarMesh.visible = false;
  bodyGroup.add(collarMesh);

  const collarRingWorld = new THREE.Object3D();
  collarRingWorld.position.set(0, 0.12, 0.18);
  bodyGroup.add(collarRingWorld);

  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.145, 0.265);
  bodyGroup.add(headGroup);

  const skull = new THREE.Mesh(new THREE.SphereGeometry(0.092, 18, 14), whiteFurMat);
  skull.scale.set(1.06, 0.92, 1.0);
  skull.castShadow = true;
  skull.receiveShadow = true;
  headGroup.add(skull);

  // Black spot over left brow/ear (classic tuxedo-spotted look!)
  const headSpot = new THREE.Mesh(new THREE.SphereGeometry(0.054, 12, 10), blackSpotMat);
  headSpot.scale.set(0.9, 0.72, 0.85);
  headSpot.position.set(-0.044, 0.046, 0.024);
  headGroup.add(headSpot);

  // Pointed triangular feline ears (left ear black-patched, right white!)
  const ears: THREE.Group[] = [];
  for (const s of [-1, 1]) {
    const earG = new THREE.Group();
    earG.position.set(s * 0.062, 0.072, -0.005);
    earG.rotation.z = s * -0.26;
    const outer = new THREE.Mesh(
      new THREE.ConeGeometry(0.036, 0.078, 8),
      s === -1 ? blackSpotMat : whiteFurMat,
    );
    outer.scale.set(1.0, 1.0, 0.55);
    outer.position.y = 0.028;
    outer.castShadow = true;
    earG.add(outer);

    const inner = new THREE.Mesh(new THREE.ConeGeometry(0.022, 0.054, 6), innerEarMat);
    inner.scale.set(1.0, 1.0, 0.35);
    inner.position.set(0, 0.026, 0.012);
    earG.add(inner);

    headGroup.add(earG);
    ears.push(earG);
  }

  // Medium-green glossy eyes + crisp vertical feline slit pupil + glint!
  for (const s of [-1, 1]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.02, 12, 10), greenIrisMat);
    eye.scale.set(1.05, 0.92, 0.65);
    eye.position.set(s * 0.038, 0.018, 0.078);
    headGroup.add(eye);

    const slit = new THREE.Mesh(new THREE.BoxGeometry(0.0052, 0.024, 0.006), slitPupilMat);
    slit.position.set(s * 0.038, 0.018, 0.089);
    headGroup.add(slit);

    const glint = new THREE.Mesh(new THREE.SphereGeometry(0.0042, 6, 6), glintMat);
    glint.position.set(s * 0.044, 0.025, 0.09);
    headGroup.add(glint);

    // Delicate whiskers
    for (let w = -1; w <= 1; w++) {
      const wh = new THREE.Mesh(new THREE.CylinderGeometry(0.0012, 0.0008, 0.09, 4), whiskerMat);
      wh.rotation.z = Math.PI / 2 + s * w * 0.14;
      wh.position.set(s * 0.058, -0.016 + w * 0.008, 0.092);
      headGroup.add(wh);
    }

    // Cheek whisker pads
    const pad = new THREE.Mesh(new THREE.SphereGeometry(0.028, 10, 8), whiteFurMat);
    pad.position.set(s * 0.024, -0.02, 0.085);
    headGroup.add(pad);
  }

  // Snout + pink nose + hinged jaw for complaining talking meow!
  const muzzle = new THREE.Mesh(new THREE.SphereGeometry(0.036, 10, 8), whiteFurMat);
  muzzle.scale.set(1.1, 0.78, 1.0);
  muzzle.position.set(0, -0.015, 0.08);
  headGroup.add(muzzle);

  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.014, 8, 8), noseMat);
  nose.scale.set(1.2, 0.85, 0.9);
  nose.position.set(0, -0.006, 0.112);
  headGroup.add(nose);

  const jaw = new THREE.Group();
  jaw.position.set(0, -0.035, 0.072);
  headGroup.add(jaw);
  const chin = new THREE.Mesh(new THREE.SphereGeometry(0.024, 8, 8), whiteFurMat);
  chin.scale.set(1.1, 0.55, 1.15);
  chin.position.set(0, -0.006, 0.018);
  jaw.add(chin);
  const mouthIn = new THREE.Mesh(
    new THREE.BoxGeometry(0.028, 0.008, 0.032),
    new THREE.MeshBasicMaterial({ color: 0x6b2024 }),
  );
  mouthIn.position.set(0, 0.003, 0.024);
  jaw.add(mouthIn);

  // Graceful S-curved COMPLETELY BLACK tail (only the tail is all black!)
  const tailGroup = new THREE.Group();
  tailGroup.position.set(0, 0.055, -0.22);
  const tailCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(0, 0.07, -0.14),
    new THREE.Vector3(0, 0.2, -0.22),
    new THREE.Vector3(0, 0.31, -0.19),
  ]);
  const tailBase = new THREE.Mesh(new THREE.SphereGeometry(0.03, 10, 8), blackSpotMat);
  tailBase.castShadow = true;
  tailGroup.add(tailBase);
  const tailMesh = new THREE.Mesh(new THREE.TubeGeometry(tailCurve, 16, 0.026, 10, false), blackSpotMat);
  tailMesh.castShadow = true;
  tailMesh.receiveShadow = true;
  tailGroup.add(tailMesh);
  const tailTip = new THREE.Mesh(new THREE.SphereGeometry(0.028, 10, 8), blackSpotMat);
  tailTip.position.set(0, 0.315, -0.19);
  tailTip.castShadow = true;
  tailGroup.add(tailTip);
  bodyGroup.add(tailGroup);

  // 4 Articulated feline legs (right hind leg li === 3 carries wound / bandage / matico!)
  const legs: THREE.Group[] = [];
  const lowerLegs: THREE.Group[] = [];
  const upperGeo = new THREE.LatheGeometry(
    [
      new THREE.Vector2(0, 0),
      new THREE.Vector2(0.026, 0.02),
      new THREE.Vector2(0.03, 0.09),
      new THREE.Vector2(0.038, 0.145),
      new THREE.Vector2(0, 0.155),
    ],
    10,
  );
  const lowerGeo = new THREE.LatheGeometry(
    [
      new THREE.Vector2(0, 0),
      new THREE.Vector2(0.022, 0.015),
      new THREE.Vector2(0.02, 0.085),
      new THREE.Vector2(0.026, 0.13),
      new THREE.Vector2(0, 0.135),
    ],
    10,
  );

  let woundMesh!: THREE.Mesh;
  let bandageGroup!: THREE.Group;
  let maticoPoultice!: THREE.Group;

  const legSpots: [number, number][] = [
    [-0.068, 0.145],
    [0.068, 0.145],
    [-0.072, -0.15],
    [0.072, -0.15],
  ];

  legSpots.forEach(([lx, lz], idx) => {
    const hip = new THREE.Group();
    hip.position.set(lx, hipH + 0.02, lz);

    const upper = new THREE.Mesh(upperGeo, idx === 2 ? blackSpotMat : whiteFurMat);
    upper.position.y = -0.145;
    upper.castShadow = true;
    upper.receiveShadow = true;
    if (lz < 0) upper.scale.set(1.06, 1.0, 1.25);
    hip.add(upper);

    const knee = new THREE.Group();
    knee.position.set(0, -0.135, lz < 0 ? -0.008 : 0);
    hip.add(knee);

    const lower = new THREE.Mesh(lowerGeo, whiteFurMat);
    lower.position.y = -0.125;
    lower.castShadow = true;
    lower.receiveShadow = true;
    knee.add(lower);

    const paw = new THREE.Mesh(new THREE.SphereGeometry(0.027, 8, 8), whiteFurMat);
    paw.scale.set(1.05, 0.62, 1.28);
    paw.position.set(0, -0.12, 0.018);
    paw.castShadow = true;
    knee.add(paw);

    // Right hind leg (idx === 3) injury wound + white gauze bandage + green matico leaf wrap!
    if (idx === 3) {
      woundMesh = new THREE.Mesh(
        new THREE.SphereGeometry(0.018, 8, 8),
        new THREE.MeshStandardMaterial({ color: 0x8d1b1b, roughness: 0.45 }),
      );
      woundMesh.scale.set(1.15, 1.35, 0.72);
      woundMesh.position.set(0.018, -0.045, 0.014);
      woundMesh.visible = false;
      knee.add(woundMesh);

      bandageGroup = new THREE.Group();
      const wrapMat = new THREE.MeshStandardMaterial({
        map: textures.bandageMap,
        color: 0xf4f2ec,
        roughness: 0.85,
      });
      const wrap = new THREE.Mesh(new THREE.CylinderGeometry(0.029, 0.028, 0.075, 12), wrapMat);
      wrap.position.set(0, -0.052, 0);
      wrap.castShadow = true;
      bandageGroup.add(wrap);
      const wrapBand = new THREE.Mesh(
        new THREE.TorusGeometry(0.029, 0.005, 6, 14),
        new THREE.MeshStandardMaterial({ color: 0xded9cf, roughness: 0.9 }),
      );
      wrapBand.rotation.x = Math.PI / 2;
      wrapBand.position.set(0, -0.052, 0);
      bandageGroup.add(wrapBand);
      bandageGroup.visible = false;
      knee.add(bandageGroup);

      maticoPoultice = new THREE.Group();
      const leafMat = new THREE.MeshStandardMaterial({
        map: textures.maticoLeafMap,
        bumpMap: textures.maticoLeafBump,
        bumpScale: 0.012,
        roughness: 0.65,
        side: THREE.DoubleSide,
      });
      for (let lf = 0; lf < 3; lf++) {
        const leaf = new THREE.Mesh(new THREE.PlaneGeometry(0.052, 0.078), leafMat);
        const ang = (lf - 1) * 0.7;
        leaf.position.set(Math.sin(ang) * 0.029, -0.052, Math.cos(ang) * 0.029);
        leaf.rotation.y = ang;
        maticoPoultice.add(leaf);
      }
      maticoPoultice.visible = false;
      knee.add(maticoPoultice);
    }

    root.add(hip);
    legs.push(hip);
    lowerLegs.push(knee);
  });

  const update = (pose: CatPose, t: number) => {
    root.visible = pose.visible;
    if (!pose.visible) return;

    root.position.set(pose.x, pose.y, pose.z);
    root.rotation.set(pose.pitch, pose.yaw, 0);

    woundMesh.visible = pose.woundVisible;
    bandageGroup.visible = pose.bandageVisible;
    maticoPoultice.visible = pose.maticoVisible;
    collarMesh.visible = pose.collarVisible;

    const phase = pose.stridePhase !== undefined ? pose.stridePhase : t * pose.walkSpeed;
    const amp = pose.strideAmp !== undefined ? pose.strideAmp : 1.0;
    const moving = (pose.walkSpeed > 0.25 || amp > 0.08) && pose.sitBlend < 0.7 && pose.sleepBlend < 0.7;
    // Four-beat feline walk sequence (FL -> BR -> FR -> BL), shifting toward diagonal trot when brisk
    const brisk = THREE.MathUtils.clamp((pose.walkSpeed - 6.0) / 4.5, 0, 1);
    const legOffsets = [
      0,
      Math.PI,
      Math.PI * THREE.MathUtils.lerp(1.48, 1.0, brisk),
      Math.PI * THREE.MathUtils.lerp(0.48, 0.0, brisk),
    ];

    const limpDip = moving && pose.limpAmount > 0.1
      ? Math.max(0, Math.sin(phase + legOffsets[2])) * 0.028 * pose.limpAmount * amp
      : 0;
    const sitDrop = pose.sitBlend * 0.078;
    const sleepDrop = pose.sleepBlend * 0.17;
    const bob = moving
      ? Math.abs(Math.cos(phase)) * 0.011 * amp - limpDip
      : Math.sin(t * 2.1) * 0.004;

    bodyGroup.position.y = hipH + 0.06 - sitDrop - sleepDrop + bob;
    bodyGroup.rotation.x = pose.sitBlend * -0.28 + (pose.eating ? 0.34 : 0) + (moving ? limpDip * 0.45 : 0);
    bodyGroup.rotation.z = pose.sleepBlend * 0.22 + (moving ? Math.sin(phase) * 0.022 * amp : 0);

    const talkMove = pose.talking ? Math.abs(Math.sin(t * 7.5)) * 0.38 : 0;
    headGroup.rotation.x =
      pose.headPitch + (pose.eating ? Math.sin(t * 9) * 0.12 + 0.34 : 0) + pose.sleepBlend * 0.24;
    headGroup.rotation.y = pose.headYaw + pose.sleepBlend * 0.55;
    jaw.rotation.x = pose.mouthOpen * 0.45 + talkMove;

    ears.forEach((e, i) => {
      const s = i === 0 ? -1 : 1;
      e.rotation.z = s * (-0.26 + (pose.talking ? -0.14 : 0) + Math.sin(t * 3 + i) * 0.03);
    });

    tailGroup.rotation.z =
      Math.sin(t * (pose.sleepBlend > 0.5 ? 1.1 : pose.tailWag)) * (pose.sleepBlend > 0.5 ? 0.08 : 0.32);
    tailGroup.rotation.x = pose.sleepBlend * -0.45 + (pose.talking ? -0.18 : 0.08);

    legs.forEach((lg, li) => {
      const kn = lowerLegs[li];
      const isFront = li < 2;
      if (pose.sleepBlend > 0.2) {
        lg.rotation.x = THREE.MathUtils.lerp(lg.rotation.x, isFront ? -1.15 : -1.25, 0.25);
        kn.rotation.x = THREE.MathUtils.lerp(kn.rotation.x, isFront ? 1.25 : 1.35, 0.25);
      } else if (pose.sitBlend > 0.15) {
        lg.rotation.x = isFront ? -0.08 * pose.sitBlend : -1.05 * pose.sitBlend;
        kn.rotation.x = isFront ? 0.05 * pose.sitBlend : 1.15 * pose.sitBlend;
      } else if (moving) {
        const lp = phase + legOffsets[li];
        const swing = Math.sin(lp); // + = backward (stance push), - = forward (reach)
        const lift = Math.max(0, Math.cos(lp)); // peaks at mid-swing moving forward
        if (li === 3 && pose.limpAmount > 0.1) {
          // Injured right hind leg stays gently guarded/tucked, bobbing subtly with weight transfer
          const guardX = -0.34 + Math.sin(lp) * 0.12 * amp;
          const guardK = 0.56 + lift * 0.16 * amp;
          lg.rotation.x = THREE.MathUtils.lerp(swing * 0.44 * amp, guardX, pose.limpAmount);
          kn.rotation.x = THREE.MathUtils.lerp(lift * 0.44 * amp, guardK, pose.limpAmount);
        } else {
          const stride = (isFront ? 0.46 : 0.44) * amp;
          lg.rotation.x = swing * stride;
          // Both front & hind lower joints fold gently upward during forward paw lift to clear the ground cleanly
          kn.rotation.x = (isFront ? 0.48 : 0.36) * lift * amp;
        }
      } else if (li === 3 && pose.limpAmount > 0.1) {
        lg.rotation.x = THREE.MathUtils.lerp(lg.rotation.x, -0.32 * pose.limpAmount, 0.2);
        kn.rotation.x = THREE.MathUtils.lerp(kn.rotation.x, 0.58 * pose.limpAmount, 0.2);
      } else {
        lg.rotation.x = THREE.MathUtils.lerp(lg.rotation.x, 0, 0.2);
        kn.rotation.x = THREE.MathUtils.lerp(kn.rotation.x, 0, 0.2);
      }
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
    woundMesh,
    bandageGroup,
    maticoPoultice,
    collarMesh,
    collarRingWorld,
    update,
  };
}
