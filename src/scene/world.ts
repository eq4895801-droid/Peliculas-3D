import * as THREE from 'three';
import {
  createDogModel,
  createPicnicSet,
  createTrafficLightModel,
  createTreeModel,
  type DogRig,
  type PicnicSetRig,
  type TrafficLightRig,
} from './models';
import type { TextureBundle } from './textures';

export const ROAD1_Z = 45;
export const ROAD2_Z = 75;
export const ROAD_WIDTH = 11.2;
export const PICNIC_POS = new THREE.Vector3(0, 0, 94);
export const LAGOON_CENTER = new THREE.Vector3(0, 0, 114);
export const LAGOON_RX = 11.8;
export const LAGOON_RZ = 8.4;
export const WATER_Y = -0.02;

export interface WorldRefs {
  group: THREE.Group;
  dogs: DogRig[];
  trafficLight: TrafficLightRig;
  picnicSet: PicnicSetRig;
  waterMaterial: THREE.ShaderMaterial;
  skyMaterial: THREE.ShaderMaterial;
  rippleUniform: { value: THREE.Vector4 }; // x, z, strength, phase
  pollenPoints: THREE.Points;
  clouds: THREE.Group[];
  dispose: () => void;
}

export function buildWorld(textures: TextureBundle): WorldRefs {
  const group = new THREE.Group();

  // Base vast green earth ground plane with crisp sunlight warmth & deep shadow reception
  const groundMat = new THREE.MeshPhysicalMaterial({
    map: textures.grassMap,
    bumpMap: textures.grassBump,
    bumpScale: 0.065,
    roughness: 0.88,
    metalness: 0.0,
    sheen: 0.22,
    sheenRoughness: 0.82,
    sheenColor: new THREE.Color(0x9bbd5c),
  });

  // Main ground surrounding lagoon (vast 720x720m so distant roads & horizon fade seamlessly)
  const outerSize = 360;
  const groundShape = new THREE.Shape();
  groundShape.moveTo(-outerSize, -outerSize);
  groundShape.lineTo(outerSize, -outerSize);
  groundShape.lineTo(outerSize, outerSize);
  groundShape.lineTo(-outerSize, outerSize);
  groundShape.closePath();

  // Because rotateX(-Math.PI/2) maps shape (x, y) -> world (x, 0, -y), lagoon z=114 maps to y=-114
  const lagoonHole = new THREE.Path();
  lagoonHole.absellipse(0, -LAGOON_CENTER.z, LAGOON_RX, LAGOON_RZ, 0, Math.PI * 2, true, 0);
  groundShape.holes.push(lagoonHole);

  const groundGeo = new THREE.ShapeGeometry(groundShape, 48);
  groundGeo.rotateX(-Math.PI / 2);
  const posAttr = groundGeo.attributes.position;
  const uvArr = new Float32Array(posAttr.count * 2);
  for (let i = 0; i < posAttr.count; i++) {
    uvArr[i * 2] = posAttr.getX(i) * 0.055;
    uvArr[i * 2 + 1] = posAttr.getZ(i) * 0.055;
  }
  groundGeo.setAttribute('uv', new THREE.BufferAttribute(uvArr, 2));
  const groundMesh = new THREE.Mesh(groundGeo, groundMat);
  groundMesh.receiveShadow = true;
  group.add(groundMesh);

  // Procedural Atmospheric Sky Dome with realistic drifting FBM cumulus clouds & moving Sun disc!
  const skyMaterial = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: {
      uTime: { value: 0 },
      uTopColor: { value: new THREE.Color(0x3a82cc) },
      uHorizonColor: { value: new THREE.Color(0xbce2fa) },
      uSunDir: { value: new THREE.Vector3(0.45, 0.78, -0.42).normalize() },
      uSunColor: { value: new THREE.Color(0xfff4cf) },
      uCloudColor: { value: new THREE.Color(0xffffff) },
      uCloudShadow: { value: new THREE.Color(0x9fb8cf) },
    },
    vertexShader: `
      varying vec3 vWorldDir;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldDir = normalize(position);
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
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
        vec2 u = f * f * (3.0 - 2.0 * f);
        return mix(
          mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
          mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
          u.y
        );
      }

      float fbm(vec2 p) {
        float v = 0.0;
        float a = 0.5;
        for (int i = 0; i < 5; i++) {
          v += a * noise(p);
          p *= 2.05;
          a *= 0.5;
        }
        return v;
      }

      void main() {
        vec3 dir = normalize(vWorldDir);
        float h = clamp(dir.y, 0.0, 1.0);
        vec3 sky = mix(uHorizonColor, uTopColor, pow(h, 0.58));

        vec3 sunDir = normalize(uSunDir);
        float sunAmt = max(dot(dir, sunDir), 0.0);
        // Atmospheric Mie scatter glow around the Sun
        sky += uSunColor * pow(sunAmt, 12.0) * 0.48;
        sky += vec3(1.0, 0.98, 0.92) * smoothstep(0.9972, 0.9993, sunAmt) * 1.65;

        // Realistic slowly drifting layered cumulus clouds (calm pace, visibly moving when watched)
        if (dir.y > 0.03) {
          vec2 cloudUv = dir.xz / (dir.y + 0.16) * 1.35;
          cloudUv += vec2(uTime * 0.024, uTime * 0.009);
          float c1 = fbm(cloudUv);
          float c2 = fbm(cloudUv * 2.15 - vec2(uTime * 0.011, 0.003 * uTime));
          float density = smoothstep(0.48, 0.78, c1 * 0.76 + c2 * 0.30);
          float horizonFade = smoothstep(0.03, 0.2, dir.y);
          // Directional self-shadowing across cloud bellies & sunlit silver linings
          float lit = smoothstep(0.30, 0.76, c1 + (0.16 * sunAmt));
          vec3 cCol = mix(uCloudShadow, uCloudColor, lit);
          cCol += uSunColor * pow(sunAmt, 5.5) * 0.38 * (1.0 - density * 0.3);
          sky = mix(sky, cCol, density * horizonFade * 0.88);
        }

        gl_FragColor = vec4(sky, 1.0);
      }
    `,
  });
  const skyDome = new THREE.Mesh(new THREE.SphereGeometry(310, 36, 22), skyMaterial);
  group.add(skyDome);

  // Subtle recessed pebbled pond bed & sloped sandy rim inside lagoon hole
  const bedMat = new THREE.MeshStandardMaterial({
    map: textures.pondBedMap,
    bumpMap: textures.pondBedBump,
    bumpScale: 0.06,
    color: 0xa6ccc0,
    roughness: 0.9,
  });
  const bedGeo = new THREE.CylinderGeometry(1, 0.72, 0.95, 42, 1, true);
  bedGeo.scale(LAGOON_RX * 1.03, 1, LAGOON_RZ * 1.03);
  const bedWall = new THREE.Mesh(bedGeo, new THREE.MeshStandardMaterial({
    map: textures.earthMap,
    bumpMap: textures.earthBump,
    bumpScale: 0.05,
    color: 0x9c8868,
    roughness: 0.95,
    side: THREE.BackSide,
  }));
  bedWall.position.set(LAGOON_CENTER.x, -0.47, LAGOON_CENTER.z);
  bedWall.receiveShadow = true;
  group.add(bedWall);

  const bedFloor = new THREE.Mesh(
    new THREE.CircleGeometry(1, 40),
    bedMat,
  );
  bedFloor.rotation.x = -Math.PI / 2;
  bedFloor.scale.set(LAGOON_RX * 1.02, LAGOON_RZ * 1.02, 1);
  bedFloor.position.set(LAGOON_CENTER.x, -0.92, LAGOON_CENTER.z);
  bedFloor.receiveShadow = true;
  group.add(bedFloor);

  // Crystal-clear animated water shader with caustics, Fresnel reflections, sun sparkles & splash ripples
  const rippleUniform = { value: new THREE.Vector4(0, LAGOON_CENTER.z - 2.5, 0, 0) };
  const waterMaterial = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uSunDir: { value: new THREE.Vector3(0.45, 0.78, -0.42).normalize() },
      uShallowColor: { value: new THREE.Color(0x45d1cc) },
      uDeepColor: { value: new THREE.Color(0x166d91) },
      uSkyColor: { value: new THREE.Color(0xbce4ff) },
      uRipple: rippleUniform,
    },
    transparent: true,
    depthWrite: false,
    vertexShader: `
      uniform float uTime;
      uniform vec4 uRipple;
      varying vec3 vWorldPos;
      varying vec2 vUv;
      varying float vWave;

      void main() {
        vUv = uv;
        vec4 worldPos = modelMatrix * vec4(position, 1.0);
        float w1 = sin(worldPos.x * 1.3 + uTime * 1.8) * cos(worldPos.z * 1.1 + uTime * 1.4) * 0.028;
        float w2 = sin(worldPos.x * 2.6 - uTime * 2.1 + worldPos.z * 2.0) * 0.014;
        float distR = length(worldPos.xz - uRipple.xy);
        float splashRing = sin(distR * 6.5 - uTime * 14.0) * exp(-distR * 0.65) * uRipple.z * 0.095;
        worldPos.y += w1 + w2 + splashRing;
        vWave = w1 + w2 + splashRing;
        vWorldPos = worldPos.xyz;
        gl_Position = projectionMatrix * viewMatrix * worldPos;
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform vec3 uSunDir;
      uniform vec3 uShallowColor;
      uniform vec3 uDeepColor;
      uniform vec3 uSkyColor;
      uniform vec4 uRipple;
      varying vec3 vWorldPos;
      varying vec2 vUv;
      varying float vWave;

      float hash(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
      }

      float noise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        vec2 u = f * f * (3.0 - 2.0 * f);
        return mix(
          mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
          mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
          u.y
        );
      }

      void main() {
        vec2 centered = (vUv - 0.5) * 2.0;
        float edgeDist = length(centered);

        // Multi-octave caustic shimmer projected onto shallow pebbled lagoon bed
        float n1 = noise(vWorldPos.xz * 1.25 + vec2(uTime * 0.28, -uTime * 0.14));
        float n2 = noise(vWorldPos.xz * 2.65 - vec2(uTime * 0.38, uTime * 0.22));
        float n3 = noise(vWorldPos.xz * 5.2 + vec2(uTime * 0.52, uTime * 0.31));
        float caustic = pow(clamp(n1 * n2 * 1.95, 0.0, 1.0), 2.1) + pow(n3, 4.0) * 0.14;

        // Crisp rolling micro-wave normals for realistic sky/sun reflections
        float nx = cos(vWorldPos.x * 2.8 + uTime * 2.1) * 0.13 + cos(vWorldPos.z * 3.8 - uTime * 2.0) * 0.07 + (n1 - 0.5) * 0.22 + (n3 - 0.5) * 0.08;
        float nz = sin(vWorldPos.z * 2.6 + uTime * 1.95) * 0.13 + sin(vWorldPos.x * 3.4 - uTime * 1.75) * 0.07 + (n2 - 0.5) * 0.22 + (n3 - 0.5) * 0.08;
        vec3 N = normalize(vec3(nx, 1.0, nz));
        vec3 V = normalize(cameraPosition - vWorldPos);
        float fresnel = pow(1.0 - max(dot(N, V), 0.0), 2.6);

        vec3 H = normalize(uSunDir + V);
        float specSharp = pow(max(dot(N, H), 0.0), 220.0) * 2.6;
        float specSparkle = pow(max(dot(N, H), 0.0), 48.0) * 0.58;
        float specBroad = pow(max(dot(N, H), 0.0), 16.0) * 0.22;

        // Concentric splash foam ring during duckling struggle
        float distR = length(vWorldPos.xz - uRipple.xy);
        float ring = smoothstep(0.60, 1.0, sin(distR * 6.8 - uTime * 14.5)) * exp(-distR * 0.48) * uRipple.z;

        // Natural depth absorption: crystal turquoise shallows -> deep emerald-sapphire center
        float depth = smoothstep(0.08, 0.88, 1.0 - edgeDist);
        vec3 waterCol = mix(vec3(0.28, 0.72, 0.68), uShallowColor, smoothstep(0.0, 0.35, depth));
        waterCol = mix(waterCol, uDeepColor, smoothstep(0.28, 0.92, depth));
        waterCol += vec3(0.48, 0.88, 0.85) * caustic * (1.0 - depth * 0.35) * 0.44;
        waterCol = mix(waterCol, uSkyColor, clamp(fresnel * 0.76, 0.0, 0.82));
        waterCol += vec3(1.0, 0.95, 0.82) * (specSharp + specSparkle + specBroad);
        waterCol += vec3(0.95, 0.98, 1.0) * ring * 0.85;

        // Soft organic shoreline lapping foam edge
        float shoreFoam = smoothstep(0.84, 0.985, edgeDist) * (0.42 + 0.58 * n1);
        waterCol = mix(waterCol, vec3(0.93, 0.97, 0.98), shoreFoam * 0.58);

        float alpha = mix(0.58, 0.86, smoothstep(0.0, 0.88, 1.0 - edgeDist));
        alpha = max(alpha, specSharp * 0.9 + ring * 0.55);
        gl_FragColor = vec4(waterCol, alpha);
      }
    `,
  });

  const waterGeo = new THREE.CircleGeometry(1, 56);
  waterGeo.rotateX(-Math.PI / 2);
  waterGeo.scale(LAGOON_RX * 1.02, 1, LAGOON_RZ * 1.02);
  const waterMesh = new THREE.Mesh(waterGeo, waterMaterial);
  waterMesh.position.set(LAGOON_CENTER.x, WATER_Y, LAGOON_CENTER.z);
  waterMesh.renderOrder = 2;
  group.add(waterMesh);

  // Shoreline rocks, lily pads, lotus flowers & cattails/reeds
  const stoneMat = new THREE.MeshStandardMaterial({
    map: textures.stoneMap,
    bumpMap: textures.stoneBump,
    bumpScale: 0.06,
    roughness: 0.88,
  });
  const lilyMat = new THREE.MeshStandardMaterial({ color: 0x3b7a36, roughness: 0.65 });
  const lotusMat = new THREE.MeshStandardMaterial({ color: 0xf4a2b8, roughness: 0.5 });
  const reedMat = new THREE.MeshStandardMaterial({ color: 0x527532, roughness: 0.85 });
  const cattailMat = new THREE.MeshStandardMaterial({ color: 0x543620, roughness: 0.9 });

  for (let i = 0; i < 34; i++) {
    const ang = (i / 34) * Math.PI * 2;
    // Leave entry shoreline clean right where ducks walk into the water (around -Z / angle = -PI/2)
    const zPos = LAGOON_CENTER.z + Math.sin(ang) * (LAGOON_RZ + 0.15);
    const xPos = LAGOON_CENTER.x + Math.cos(ang) * (LAGOON_RX + 0.15);
    if (zPos < LAGOON_CENTER.z - LAGOON_RZ + 1.8 && Math.abs(xPos) < 4.2) continue;

    if (i % 2 === 0) {
      const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(0.42 + (i % 3) * 0.22, 1), stoneMat);
      rock.position.set(xPos, 0.08, zPos);
      rock.scale.set(1.25, 0.58, 1.0);
      rock.rotation.y = i * 0.8;
      rock.castShadow = true;
      rock.receiveShadow = true;
      group.add(rock);
    }

    if (i % 3 !== 0 && zPos > LAGOON_CENTER.z - 5) {
      for (let r = 0; r < 3; r++) {
        const stalk = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.035, 1.1 + r * 0.28, 6), reedMat);
        const rx = xPos + (r - 1) * 0.26;
        const rz = zPos + ((r * 7) % 3 - 1) * 0.2;
        stalk.position.set(rx, 0.5 + r * 0.12, rz);
        stalk.rotation.z = (r - 1) * 0.08;
        stalk.castShadow = true;
        group.add(stalk);

        if (r === 1) {
          const tip = new THREE.Mesh(new THREE.CapsuleGeometry(0.052, 0.22, 6, 8), cattailMat);
          tip.position.set(rx, 1.15, rz);
          group.add(tip);
        }
      }
    }
  }

  // Lily pads floating gracefully around outer water ring
  const lilySpots: [number, number, number, boolean][] = [
    [-7.5, 111.2, 0.72, true],
    [-8.4, 112.4, 0.55, false],
    [-6.6, 117.2, 0.68, true],
    [7.2, 116.5, 0.78, true],
    [8.2, 115.2, 0.52, false],
    [6.5, 110.5, 0.62, false],
    [0.8, 119.5, 0.66, true],
    [-1.4, 119.0, 0.58, false],
  ];
  for (const [lx, lz, lr, hasFlower] of lilySpots) {
    const pad = new THREE.Mesh(
      new THREE.CylinderGeometry(lr, lr, 0.03, 16, 1, false, 0.25, Math.PI * 1.85),
      lilyMat,
    );
    pad.position.set(lx, WATER_Y + 0.03, lz);
    pad.rotation.y = lx * 1.3;
    pad.castShadow = true;
    pad.receiveShadow = true;
    group.add(pad);

    if (hasFlower) {
      for (let p = 0; p < 6; p++) {
        const petal = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.26, 6), lotusMat);
        const pa = (p / 6) * Math.PI * 2;
        petal.position.set(lx + Math.cos(pa) * 0.11, WATER_Y + 0.12, lz + Math.sin(pa) * 0.11);
        petal.rotation.z = Math.cos(pa) * -0.9;
        petal.rotation.x = Math.sin(pa) * 0.9;
        petal.castShadow = true;
        group.add(petal);
      }
    }
  }

  // ===== STONE SIDEWALK PATH (Zone 1 → Zone 2 → Road 1 → Zone 4 → Road 2 → Meadow edge) =====
  const sidewalkMat = new THREE.MeshPhysicalMaterial({
    map: textures.sidewalkMap,
    bumpMap: textures.sidewalkBump,
    bumpScale: 0.055,
    roughness: 0.72,
    metalness: 0.04,
    clearcoat: 0.14,
    clearcoatRoughness: 0.62,
  });

  const makePathSegment = (zStart: number, zEnd: number, width = 3.8) => {
    const len = zEnd - zStart;
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(width, 0.08, len), sidewalkMat);
    mesh.position.set(0, 0.02, zStart + len * 0.5);
    mesh.receiveShadow = true;
    group.add(mesh);

  // Subtle stone curb edges with real weathered stone texture
    const curbMat = new THREE.MeshStandardMaterial({
      map: textures.stoneMap,
      bumpMap: textures.stoneBump,
      bumpScale: 0.03,
      color: 0xbcb5a6,
      roughness: 0.9,
    });
    for (const sx of [-1, 1]) {
      const curb = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.1, len), curbMat);
      curb.position.set(sx * (width * 0.5 + 0.08), 0.03, zStart + len * 0.5);
      curb.receiveShadow = true;
      group.add(curb);
    }
  };

  makePathSegment(-12, ROAD1_Z - ROAD_WIDTH * 0.5 - 0.1, 3.8);
  makePathSegment(ROAD1_Z + ROAD_WIDTH * 0.5 + 0.1, ROAD2_Z - ROAD_WIDTH * 0.5 - 0.1, 3.8);
  makePathSegment(ROAD2_Z + ROAD_WIDTH * 0.5 + 0.1, 86, 3.6);

  // ===== ZONE 1: DANGEROUS ALLEY WITH FENCES & BARKING DOGS (Z: -8 → 16) =====
  const brickMat = new THREE.MeshStandardMaterial({ map: textures.brickMap, roughness: 0.92 });
  const woodMat = new THREE.MeshStandardMaterial({ map: textures.woodFenceMap, roughness: 0.88 });
  const ironMat = new THREE.MeshPhysicalMaterial({
    map: textures.ironMetalMap,
    bumpMap: textures.ironMetalBump,
    bumpScale: 0.025,
    color: 0x383f47,
    metalness: 0.88,
    roughness: 0.24,
    clearcoat: 0.45,
    clearcoatRoughness: 0.2,
    reflectivity: 1.0,
  });

  const addIronFenceSection = (x: number, zStart: number, zEnd: number) => {
    const len = zEnd - zStart;
    const zMid = zStart + len * 0.5;

    // Low brick base wall
    const baseWall = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.52, len), brickMat);
    baseWall.position.set(x, 0.26, zMid);
    baseWall.castShadow = true;
    baseWall.receiveShadow = true;
    group.add(baseWall);

    // Top & bottom iron rails
    for (const ry of [0.68, 1.85]) {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.06, len), ironMat);
      rail.position.set(x, ry, zMid);
      rail.castShadow = true;
      group.add(rail);
    }

    // Iron vertical bars (dogs clearly visible barking behind them!)
    const count = Math.floor(len / 0.36);
    for (let i = 0; i <= count; i++) {
      const bz = zStart + (i / count) * len;
      const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 1.55, 6), ironMat);
      bar.position.set(x, 1.28, bz);
      bar.castShadow = true;
      group.add(bar);
      // Spearhead finial
      const tip = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.14, 4), ironMat);
      tip.position.set(x, 2.08, bz);
      group.add(tip);
    }

    // End brick pillars
    for (const pz of [zStart, zEnd]) {
      const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.56, 2.25, 0.56), brickMat);
      pillar.position.set(x, 1.125, pz);
      pillar.castShadow = true;
      pillar.receiveShadow = true;
      group.add(pillar);
      const cap = new THREE.Mesh(
        new THREE.BoxGeometry(0.68, 0.14, 0.68),
        new THREE.MeshStandardMaterial({ color: 0xbfb8aa, roughness: 0.85 }),
      );
      cap.position.set(x, 2.28, pz);
      group.add(cap);
    }
  };

  addIronFenceSection(-2.5, -6, 15);
  addIronFenceSection(2.5, -6, 15);

  // Wooden backyard privacy fences & house facades behind the yards
  for (const sx of [-1, 1]) {
    const backFence = new THREE.Mesh(new THREE.BoxGeometry(0.24, 2.4, 22), woodMat);
    backFence.position.set(sx * 9.5, 1.2, 4.5);
    backFence.castShadow = true;
    backFence.receiveShadow = true;
    group.add(backFence);

    // Subtle residential houses framing the alley
    const houseColors = [0xd8ccb8, 0xc4b09b, 0xbfd0d6];
    for (let h = 0; h < 2; h++) {
      const house = new THREE.Mesh(
        new THREE.BoxGeometry(6.5, 5.2, 8.2),
        new THREE.MeshStandardMaterial({ color: houseColors[(h + (sx > 0 ? 1 : 0)) % 3], roughness: 0.86 }),
      );
      house.position.set(sx * 13.8, 2.6, h * 11 - 0.5);
      house.castShadow = true;
      house.receiveShadow = true;
      group.add(house);

      const roof = new THREE.Mesh(
        new THREE.ConeGeometry(6.2, 2.6, 4),
        new THREE.MeshStandardMaterial({ color: h % 2 === 0 ? 0x6b3a2c : 0x454c54, roughness: 0.82 }),
      );
      roof.position.set(sx * 13.8, 6.5, h * 11 - 0.5);
      roof.rotation.y = Math.PI / 4;
      roof.castShadow = true;
      group.add(roof);
    }
  }

  // 4 Distinct Barking Dogs behind the iron fences! (different breeds, shapes, ears & tails)
  const dogs: DogRig[] = [
    createDogModel(textures, 'brown', -3.9, 1.5, Math.PI / 2, 0.2, 'shepherd'),
    createDogModel(textures, 'dark', 3.9, 4.5, -Math.PI / 2, 1.6, 'rottweiler'),
    createDogModel(textures, 'tan', -3.9, 8.5, Math.PI / 2, 2.9, 'retriever'),
    createDogModel(textures, 'brown', 3.9, 11.8, -Math.PI / 2, 4.1, 'husky'),
  ];
  dogs.forEach((d) => group.add(d.root));

  // ===== ZONE 2: GREEN PLAZA (Z: 16 → 38) =====
  // Circular paved plaza apron in center with crisp sunlit stone pavers
  const plazaPad = new THREE.Mesh(
    new THREE.CylinderGeometry(7.2, 7.2, 0.06, 36),
    new THREE.MeshPhysicalMaterial({
      map: textures.sidewalkMap,
      bumpMap: textures.sidewalkBump,
      bumpScale: 0.058,
      color: 0xdad1c2,
      roughness: 0.7,
      metalness: 0.04,
      clearcoat: 0.16,
      clearcoatRoughness: 0.58,
      polygonOffset: true,
      polygonOffsetFactor: -1,
    }),
  );
  plazaPad.position.set(0, 0.025, 27);
  plazaPad.receiveShadow = true;
  group.add(plazaPad);

  // Park benches facing the walking path
  const addBench = (x: number, z: number, ry: number) => {
    const b = new THREE.Group();
    b.position.set(x, 0, z);
    b.rotation.y = ry;
    const seat = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.09, 0.55), woodMat);
    seat.position.y = 0.46;
    seat.castShadow = true;
    seat.receiveShadow = true;
    b.add(seat);
    const back = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.45, 0.08), woodMat);
    back.position.set(0, 0.78, -0.24);
    back.rotation.x = -0.16;
    back.castShadow = true;
    b.add(back);
    for (const lx of [-0.78, 0.78]) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.46, 0.48), ironMat);
      leg.position.set(lx, 0.23, 0);
      leg.castShadow = true;
      b.add(leg);
    }
    group.add(b);
  };
  addBench(-4.8, 22.5, Math.PI / 2);
  addBench(4.8, 22.5, -Math.PI / 2);
  addBench(-4.8, 31.5, Math.PI / 2);
  addBench(4.8, 31.5, -Math.PI / 2);

  // Flower beds flanking the plaza
  const flowerColors = [0xe85a71, 0xf2c94c, 0xf7f1e3, 0xa56cc1, 0xf2994a];
  for (const [fx, fz] of [
    [-6.5, 27],
    [6.5, 27],
    [-8.5, 19.5],
    [8.5, 34.5],
  ]) {
    const bed = new THREE.Mesh(
      new THREE.CylinderGeometry(1.8, 1.9, 0.14, 18),
      new THREE.MeshStandardMaterial({
        map: textures.earthMap,
        bumpMap: textures.earthBump,
        bumpScale: 0.055,
        roughness: 0.96,
      }),
    );
    bed.position.set(fx, 0.07, fz);
    bed.receiveShadow = true;
    group.add(bed);
    for (let i = 0; i < 16; i++) {
      const ang = (i / 16) * Math.PI * 2 + i * 0.4;
      const rad = 0.4 + (i % 3) * 0.42;
      const fl = new THREE.Mesh(
        new THREE.DodecahedronGeometry(0.18, 0),
        new THREE.MeshStandardMaterial({ color: flowerColors[i % flowerColors.length], roughness: 0.7 }),
      );
      fl.position.set(fx + Math.cos(ang) * rad, 0.24, fz + Math.sin(ang) * rad);
      fl.castShadow = true;
      group.add(fl);
    }
  }

  // Park lampposts
  const addLamppost = (x: number, z: number) => {
    const lp = new THREE.Group();
    lp.position.set(x, 0, z);
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.11, 3.8, 10), ironMat);
    pole.position.y = 1.9;
    pole.castShadow = true;
    lp.add(pole);
    const globe = new THREE.Mesh(
      new THREE.SphereGeometry(0.24, 12, 10),
      new THREE.MeshStandardMaterial({ color: 0xfff6dc, roughness: 0.25, metalness: 0.1 }),
    );
    globe.position.y = 3.95;
    lp.add(globe);
    group.add(lp);
  };
  addLamppost(-3.6, 18.5);
  addLamppost(3.6, 35.5);
  addLamppost(-3.6, 61.5);

  // Shade trees in the plaza & avenue
  const plazaTreeSpots: [number, number, number, number][] = [
    [-8.2, 22, 1.05, 1],
    [8.2, 22, 1.12, 2],
    [-9.2, 32, 1.18, 3],
    [9.4, 32, 0.96, 4],
    [-6.5, 58, 1.05, 5],
    [6.5, 58, 1.12, 6],
    [-7.5, 65, 1.0, 7],
    [7.2, 64, 1.08, 8],
    [-12, 12, 0.95, 9],
    [12, 12, 1.0, 10],
  ];
  plazaTreeSpots.forEach(([x, z, sc, sd]) => {
    const t = createTreeModel(textures, { scale: sc, seed: sd });
    t.position.set(x, 0, z);
    group.add(t);
  });

  // Low garden hedges flanking Zone 4 (between Road 1 & Road 2)
  const hedgeMat = new THREE.MeshStandardMaterial({ color: 0x3b6e2d, roughness: 0.9 });
  for (const sx of [-1, 1]) {
    const hedge = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.95, 14), hedgeMat);
    hedge.position.set(sx * 3.1, 0.475, 60);
    hedge.castShadow = true;
    hedge.receiveShadow = true;
    group.add(hedge);
  }

  // ===== STREETS (Road 1 WITH traffic light & Road 2 WITHOUT traffic light) =====
  const asphaltMat = new THREE.MeshStandardMaterial({
    map: textures.asphaltMap,
    bumpMap: textures.asphaltBump,
    bumpScale: 0.025,
    roughness: 0.84,
    metalness: 0.04,
  });
  const whitePaintMat = new THREE.MeshStandardMaterial({
    color: 0xf0eee8,
    roughness: 0.72,
    polygonOffset: true,
    polygonOffsetFactor: -2,
  });
  const yellowPaintMat = new THREE.MeshStandardMaterial({
    color: 0xe6b832,
    roughness: 0.72,
    polygonOffset: true,
    polygonOffsetFactor: -2,
  });

  const addRoad = (centerZ: number, hasZebra: boolean) => {
    // Extend roads far into the horizon (440m) so cars emerge smoothly from afar & never vanish abruptly!
    const roadLen = 440;
    const road = new THREE.Mesh(new THREE.BoxGeometry(roadLen, 0.08, ROAD_WIDTH), asphaltMat);
    road.position.set(0, -0.01, centerZ);
    road.receiveShadow = true;
    group.add(road);

    // Sidewalks perpendicular along road edges
    for (const sz of [-1, 1]) {
      const sw = new THREE.Mesh(
        new THREE.BoxGeometry(roadLen, 0.14, 1.8),
        sidewalkMat,
      );
      sw.position.set(0, 0.01, centerZ + sz * (ROAD_WIDTH * 0.5 + 0.9));
      sw.receiveShadow = true;
      group.add(sw);
    }

    // Center dashed yellow lines all the way to horizon
    for (let x = -210; x <= 210; x += 6) {
      if (Math.abs(x) < 2.8 && hasZebra) continue;
      const dash = new THREE.Mesh(new THREE.BoxGeometry(3.0, 0.02, 0.18), yellowPaintMat);
      dash.position.set(x, 0.04, centerZ);
      dash.receiveShadow = true;
      group.add(dash);
    }

    if (hasZebra) {
      // Crisp white zebra crosswalk stripes
      for (let i = -5; i <= 5; i++) {
        const stripe = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.022, 0.52), whitePaintMat);
        stripe.position.set(0, 0.042, centerZ + i * 0.92);
        stripe.receiveShadow = true;
        group.add(stripe);
      }

      // Stop lines for cars
      const stopA = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.022, ROAD_WIDTH * 0.45), whitePaintMat);
      stopA.position.set(-4.2, 0.042, centerZ + ROAD_WIDTH * 0.25);
      group.add(stopA);
      const stopB = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.022, ROAD_WIDTH * 0.45), whitePaintMat);
      stopB.position.set(4.2, 0.042, centerZ - ROAD_WIDTH * 0.25);
      group.add(stopB);
    }
  };

  addRoad(ROAD1_Z, true);
  addRoad(ROAD2_Z, false);

  // 3-Light Traffic Signal at Road 1!
  const trafficLight = createTrafficLightModel();
  trafficLight.root.position.set(2.8, 0, ROAD1_Z - ROAD_WIDTH * 0.5 - 0.65);
  group.add(trafficLight.root);

  // ===== ZONE 6: MEADOW, GRAND PICNIC TREE, WILDFLOWERS & LAGOON =====
  // Natural dark soil patch beneath the grand oak trunk for realism
  const oakSoil = new THREE.Mesh(
    new THREE.CircleGeometry(2.1, 20),
    new THREE.MeshStandardMaterial({
      map: textures.earthMap,
      bumpMap: textures.earthBump,
      bumpScale: 0.04,
      roughness: 0.97,
      polygonOffset: true,
      polygonOffsetFactor: -1,
    }),
  );
  oakSoil.rotation.x = -Math.PI / 2;
  oakSoil.position.set(-3.4, 0.015, 92.8);
  oakSoil.receiveShadow = true;
  group.add(oakSoil);

  const grandOak = createTreeModel(textures, { scale: 1.28, grandOak: true, seed: 21 });
  grandOak.position.set(-3.4, 0, 92.8);
  group.add(grandOak);

  const picnicSet = createPicnicSet(textures);
  picnicSet.root.position.copy(PICNIC_POS);
  group.add(picnicSet.root);

  // Meadow perimeter trees framing the lagoon & sunset sky without blocking cameras
  const meadowTreeSpots: [number, number, number, number][] = [
    [-14.5, 92, 1.2, 11],
    [13.5, 94, 1.15, 12],
    [-17.5, 108, 1.25, 13],
    [18.0, 107, 1.18, 14],
    [-16.5, 124, 1.35, 15],
    [16.0, 125, 1.32, 16],
    [-8.5, 131, 1.2, 17],
    [8.2, 132, 1.24, 18],
    [0, 135, 1.4, 19],
    [-25, 115, 1.3, 20],
    [25, 115, 1.3, 22],
  ];
  meadowTreeSpots.forEach(([x, z, sc, sd]) => {
    const t = createTreeModel(textures, { scale: sc, seed: sd });
    t.position.set(x, 0, z);
    group.add(t);
  });

  // Instanced wildflowers scattered across the meadow
  const flowerGeo = new THREE.DodecahedronGeometry(0.11, 0);
  const flowerMat = new THREE.MeshStandardMaterial({ roughness: 0.72 });
  const flowerCount = 180;
  const flowerInstances = new THREE.InstancedMesh(flowerGeo, flowerMat, flowerCount);
  const dummy = new THREE.Object3D();
  const color = new THREE.Color();
  const meadowColors = [0xf7dc6f, 0xf5b7b1, 0xffffff, 0xc39bd3, 0xf8c471];
  let placed = 0;
  let seedVal = 4242;
  const rand = () => {
    seedVal = (seedVal * 1664525 + 1013904223) >>> 0;
    return seedVal / 4294967296;
  };
  for (let i = 0; i < flowerCount * 3 && placed < flowerCount; i++) {
    const fx = (rand() - 0.5) * 44;
    const fz = 83 + rand() * 44;
    // Skip picnic blanket area & lagoon water
    if (Math.hypot(fx - PICNIC_POS.x, fz - PICNIC_POS.z) < 2.8) continue;
    const nd =
      ((fx - LAGOON_CENTER.x) / (LAGOON_RX + 1.2)) ** 2 +
      ((fz - LAGOON_CENTER.z) / (LAGOON_RZ + 1.2)) ** 2;
    if (nd < 1.0) continue;

    dummy.position.set(fx, 0.08 + rand() * 0.06, fz);
    dummy.scale.setScalar(0.75 + rand() * 0.7);
    dummy.rotation.set(rand() * 2, rand() * 3, 0);
    dummy.updateMatrix();
    flowerInstances.setMatrixAt(placed, dummy.matrix);
    color.setHex(meadowColors[placed % meadowColors.length]);
    flowerInstances.setColorAt(placed, color);
    placed++;
  }
  flowerInstances.count = placed;
  flowerInstances.instanceMatrix.needsUpdate = true;
  if (flowerInstances.instanceColor) flowerInstances.instanceColor.needsUpdate = true;
  flowerInstances.computeBoundingSphere();
  group.add(flowerInstances);

  // Real 3D shadow-casting grass tufts scattered across meadow, plaza edges & lagoon banks!
  const tuftGeo = new THREE.ConeGeometry(0.11, 0.42, 4);
  tuftGeo.translate(0, 0.21, 0);
  const tuftMat = new THREE.MeshStandardMaterial({ roughness: 0.92 });
  const tuftCount = 520;
  const tuftInstances = new THREE.InstancedMesh(tuftGeo, tuftMat, tuftCount);
  tuftInstances.castShadow = true;
  tuftInstances.receiveShadow = true;
  const tuftColors = [0x3d6b26, 0x4b7d2e, 0x5d8d36, 0x335c20, 0x6e9238];
  let tPlaced = 0;
  for (let i = 0; i < tuftCount * 3 && tPlaced < tuftCount; i++) {
    const gx = (rand() - 0.5) * 48;
    const gz = 14 + rand() * 116;
    // Keep clear of sidewalk, roads, picnic blanket, and lagoon interior
    if (Math.abs(gx) < 2.3 && gz < 86) continue;
    if (Math.abs(gz - ROAD1_Z) < ROAD_WIDTH * 0.5 + 2.2) continue;
    if (Math.abs(gz - ROAD2_Z) < ROAD_WIDTH * 0.5 + 2.2) continue;
    if (Math.hypot(gx - PICNIC_POS.x, gz - PICNIC_POS.z) < 2.5) continue;
    const nd =
      ((gx - LAGOON_CENTER.x) / (LAGOON_RX + 0.8)) ** 2 +
      ((gz - LAGOON_CENTER.z) / (LAGOON_RZ + 0.8)) ** 2;
    if (nd < 1.0) continue;

    dummy.position.set(gx, 0.0, gz);
    dummy.scale.set(0.75 + rand() * 0.9, 0.6 + rand() * 1.15, 0.75 + rand() * 0.9);
    dummy.rotation.set((rand() - 0.5) * 0.3, rand() * Math.PI * 2, (rand() - 0.5) * 0.3);
    dummy.updateMatrix();
    tuftInstances.setMatrixAt(tPlaced, dummy.matrix);
    color.setHex(tuftColors[tPlaced % tuftColors.length]);
    tuftInstances.setColorAt(tPlaced, color);
    tPlaced++;
  }
  tuftInstances.count = tPlaced;
  tuftInstances.instanceMatrix.needsUpdate = true;
  if (tuftInstances.instanceColor) tuftInstances.instanceColor.needsUpdate = true;
  tuftInstances.computeBoundingSphere();
  group.add(tuftInstances);

  // Rolling distant mountains/hills with realistic earth & grass strata texture!
  // Kept clear of X-axis street corridors so cars have a completely unobstructed horizon vanishing point!
  const hillMat = new THREE.MeshStandardMaterial({
    map: textures.hillTerrainMap,
    bumpMap: textures.hillTerrainBump,
    bumpScale: 0.14,
    roughness: 0.96,
  });
  const hillSpots: [number, number, number, number][] = [
    [-54, 178, 42, 18],
    [18, 192, 50, 24],
    [72, 174, 44, 19],
    [-110, 148, 38, 16],
    [115, 144, 40, 17],
    [-58, -62, 42, 14],
    [52, -60, 40, 14],
  ];
  hillSpots.forEach(([x, z, r, h]) => {
    const hill = new THREE.Mesh(new THREE.SphereGeometry(r, 24, 16), hillMat);
    hill.scale.set(1.35, h / r, 1.0);
    hill.position.set(x, -h * 0.22, z);
    hill.castShadow = true;
    hill.receiveShadow = true;
    group.add(hill);
  });

  // Earthy shoreline bank strip peeking naturally around the lagoon rim
  const earthBankMat = new THREE.MeshStandardMaterial({
    map: textures.earthMap,
    bumpMap: textures.earthBump,
    bumpScale: 0.05,
    roughness: 0.96,
    polygonOffset: true,
    polygonOffsetFactor: -1,
  });
  const bankRing = new THREE.Mesh(new THREE.RingGeometry(0.97, 1.13, 44), earthBankMat);
  bankRing.rotation.x = -Math.PI / 2;
  bankRing.scale.set(LAGOON_RX * 1.02, LAGOON_RZ * 1.02, 1);
  bankRing.position.set(LAGOON_CENTER.x, 0.012, LAGOON_CENTER.z);
  bankRing.receiveShadow = true;
  group.add(bankRing);

  // Kept empty since realistic volumetric clouds now render directly inside the skyDome shader!
  const clouds: THREE.Group[] = [];

  // Sunlit golden pollen / atmosphere motes floating gently
  const moteCount = 140;
  const motePos = new Float32Array(moteCount * 3);
  for (let i = 0; i < moteCount; i++) {
    motePos[i * 3] = (rand() - 0.5) * 28;
    motePos[i * 3 + 1] = 0.6 + rand() * 5.2;
    motePos[i * 3 + 2] = rand() * 130;
  }
  const moteGeo = new THREE.BufferGeometry();
  moteGeo.setAttribute('position', new THREE.BufferAttribute(motePos, 3));
  const moteMat = new THREE.PointsMaterial({
    color: 0xfff5c0,
    size: 0.12,
    transparent: true,
    opacity: 0.62,
    depthWrite: false,
  });
  const pollenPoints = new THREE.Points(moteGeo, moteMat);
  pollenPoints.frustumCulled = false;
  group.add(pollenPoints);

  const dispose = () => {
    group.traverse((obj) => {
      if (obj instanceof THREE.Mesh) {
        obj.geometry.dispose();
        if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
        else obj.material.dispose();
      }
    });
    moteGeo.dispose();
    moteMat.dispose();
  };

  return {
    group,
    dogs,
    trafficLight,
    picnicSet,
    waterMaterial,
    skyMaterial,
    rippleUniform,
    pollenPoints,
    clouds,
    dispose,
  };
}
