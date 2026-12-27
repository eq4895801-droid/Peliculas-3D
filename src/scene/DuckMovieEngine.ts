import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { AudioEngine } from './audioEngine';
import { createCarModel, createDuckModel, type CarRig, type DuckRig } from './models';
import {
  MOVIE_DURATION,
  SFX_CUES,
  evaluateStoryAt,
  getActiveChapter,
  getActiveSubtitle,
  getZoneForTime,
} from './storyTimeline';
import { createProceduralTextures, type TextureBundle } from './textures';
import type { CarConfig, PlaybackSnapshot } from './types';
import {
  LAGOON_CENTER,
  LAGOON_RX,
  LAGOON_RZ,
  ROAD1_Z,
  ROAD2_Z,
  ROAD_WIDTH,
  WATER_Y,
  buildWorld,
  type WorldRefs,
} from './world';

const _camPosTarget = new THREE.Vector3();
const _camLookTarget = new THREE.Vector3();
const _camLookCurrent = new THREE.Vector3();
const _sunDir = new THREE.Vector3();
const _cMorningTop = new THREE.Color(0x3f8bd4);
const _cSunsetTop = new THREE.Color(0x364f8a);
const _cMorningHori = new THREE.Color(0xbce2fa);
const _cSunsetHori = new THREE.Color(0xf2ae72);
const _cMorningSun = new THREE.Color(0xfff4d6);
const _cSunsetSun = new THREE.Color(0xff9b4a);
const _cMorningCloud = new THREE.Color(0xffffff);
const _cSunsetCloud = new THREE.Color(0xffdfc2);
const _cMorningCloudShad = new THREE.Color(0x9fb8cf);
const _cSunsetCloudShad = new THREE.Color(0x8c7a88);
const _cTempA = new THREE.Color();
const _cTempB = new THREE.Color();
const _cTempC = new THREE.Color();
const _cTempD = new THREE.Color();

interface CarState {
  rig: CarRig;
  x: number;
  speed: number;
  braking: boolean;
  pitch: number;
}

interface SplashDrop {
  mesh: THREE.Mesh;
  vx: number;
  vy: number;
  vz: number;
  life: number;
  active: boolean;
}

const CAR_CONFIGS: CarConfig[] = [
  // Road 1 (with traffic light) — lane +1 (moving +X), spread across [-182, +172]
  { id: 'r1_p0', road: 1, lane: 1, baseX: -178, speed: 12.6, color: 0x3b424d, style: 'suv' },
  { id: 'r1_p1', road: 1, lane: 1, baseX: -140, speed: 12.6, color: 0x2c6e49, style: 'sedan' },
  { id: 'r1_p2', road: 1, lane: 1, baseX: -100, speed: 12.6, color: 0xe6e4de, style: 'hatch' },
  { id: 'r1_p3', road: 1, lane: 1, baseX: -62, speed: 12.6, color: 0xb92b27, style: 'sedan' },
  { id: 'r1_p4', road: 1, lane: 1, baseX: -34, speed: 12.6, color: 0xd9e1e8, style: 'suv' },
  { id: 'r1_p5', road: 1, lane: 1, baseX: -10, speed: 12.6, color: 0x245582, style: 'hatch' },
  { id: 'r1_p6', road: 1, lane: 1, baseX: 22, speed: 12.6, color: 0x2c6e49, style: 'sedan' },
  { id: 'r1_p7', road: 1, lane: 1, baseX: 56, speed: 12.6, color: 0xc99326, style: 'hatch' },
  { id: 'r1_p8', road: 1, lane: 1, baseX: 102, speed: 12.6, color: 0x5c677d, style: 'suv' },
  { id: 'r1_p9', road: 1, lane: 1, baseX: 152, speed: 12.6, color: 0x9b2226, style: 'sedan' },
  // Road 1 — lane -1 (moving -X)
  { id: 'r1_m0', road: 1, lane: -1, baseX: 176, speed: 12.4, color: 0x1d4e89, style: 'sedan' },
  { id: 'r1_m1', road: 1, lane: -1, baseX: 136, speed: 12.4, color: 0xd4a373, style: 'suv' },
  { id: 'r1_m2', road: 1, lane: -1, baseX: 98, speed: 12.4, color: 0x2a9d8f, style: 'hatch' },
  { id: 'r1_m3', road: 1, lane: -1, baseX: 60, speed: 12.4, color: 0x3b424d, style: 'suv' },
  { id: 'r1_m4', road: 1, lane: -1, baseX: 30, speed: 12.4, color: 0xe6e4de, style: 'sedan' },
  { id: 'r1_m5', road: 1, lane: -1, baseX: 6, speed: 12.4, color: 0x8f2d56, style: 'hatch' },
  { id: 'r1_m6', road: 1, lane: -1, baseX: -24, speed: 12.4, color: 0x1d4e89, style: 'suv' },
  { id: 'r1_m7', road: 1, lane: -1, baseX: -56, speed: 12.4, color: 0x6c757d, style: 'sedan' },
  { id: 'r1_m8', road: 1, lane: -1, baseX: -104, speed: 12.4, color: 0x457b9d, style: 'hatch' },
  { id: 'r1_m9', road: 1, lane: -1, baseX: -156, speed: 12.4, color: 0xb92b27, style: 'suv' },

  // Road 2 (NO traffic light) — lane +1
  { id: 'r2_p0', road: 2, lane: 1, baseX: -180, speed: 11.8, color: 0x3d405b, style: 'sedan' },
  { id: 'r2_p1', road: 2, lane: 1, baseX: -140, speed: 11.8, color: 0x2a9d8f, style: 'suv' },
  { id: 'r2_p2', road: 2, lane: 1, baseX: -102, speed: 11.8, color: 0xc2c5aa, style: 'hatch' },
  { id: 'r2_p3', road: 2, lane: 1, baseX: -66, speed: 11.8, color: 0x264653, style: 'suv' },
  { id: 'r2_p4', road: 2, lane: 1, baseX: -38, speed: 11.8, color: 0xe76f51, style: 'hatch' },
  { id: 'r2_p5', road: 2, lane: 1, baseX: -12, speed: 11.8, color: 0xf0ede6, style: 'sedan' },
  { id: 'r2_p6', road: 2, lane: 1, baseX: 22, speed: 11.8, color: 0x457b9d, style: 'sedan' },
  { id: 'r2_p7', road: 2, lane: 1, baseX: 56, speed: 11.8, color: 0x4a5759, style: 'suv' },
  { id: 'r2_p8', road: 2, lane: 1, baseX: 102, speed: 11.8, color: 0x8f2d56, style: 'hatch' },
  { id: 'r2_p9', road: 2, lane: 1, baseX: 152, speed: 11.8, color: 0x6c757d, style: 'sedan' },
  // Road 2 — lane -1
  { id: 'r2_m0', road: 2, lane: -1, baseX: 178, speed: 11.7, color: 0xc99326, style: 'hatch' },
  { id: 'r2_m1', road: 2, lane: -1, baseX: 138, speed: 11.7, color: 0x264653, style: 'suv' },
  { id: 'r2_m2', road: 2, lane: -1, baseX: 100, speed: 11.7, color: 0xe76f51, style: 'sedan' },
  { id: 'r2_m3', road: 2, lane: -1, baseX: 64, speed: 11.7, color: 0x9b2226, style: 'sedan' },
  { id: 'r2_m4', road: 2, lane: -1, baseX: 36, speed: 11.7, color: 0x2a9d8f, style: 'hatch' },
  { id: 'r2_m5', road: 2, lane: -1, baseX: 8, speed: 11.7, color: 0xc2c5aa, style: 'suv' },
  { id: 'r2_m6', road: 2, lane: -1, baseX: -24, speed: 11.7, color: 0x3d405b, style: 'sedan' },
  { id: 'r2_m7', road: 2, lane: -1, baseX: -56, speed: 11.7, color: 0xd4a373, style: 'hatch' },
  { id: 'r2_m8', road: 2, lane: -1, baseX: -102, speed: 11.7, color: 0x2c6e49, style: 'suv' },
  { id: 'r2_m9', road: 2, lane: -1, baseX: -152, speed: 11.7, color: 0xd9e1e8, style: 'sedan' },
];

export class DuckMovieEngine {
  private container: HTMLElement;
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private sunLight: THREE.DirectionalLight;
  private hemiLight: THREE.HemisphereLight;
  private fog: THREE.FogExp2;
  private textures: TextureBundle;
  private world: WorldRefs;
  private mom: DuckRig;
  private ducklings: DuckRig[] = [];
  private cars: CarState[] = [];
  private splashDrops: SplashDrop[] = [];
  private prevDuckInWater: boolean[] = new Array(9).fill(false);
  private prevDuckStepHalf: number[] = new Array(9).fill(-1);
  private splashCursor = 0;
  private audio: AudioEngine;
  private isSoftwareGl: boolean;
  private frameId = 0;
  private lastTimestamp = 0;
  private movieTime = 0;
  private isPlaying = false;
  private isEnded = false;
  private lastShot = '';
  private lastSubId = '';
  private firedSfx = new Set<string>();
  private lastUiNotify = 0;
  private onUpdate: (snapshot: PlaybackSnapshot) => void;
  private onContextLost: () => void;
  private disposed = false;

  constructor(
    container: HTMLElement,
    onUpdate: (snapshot: PlaybackSnapshot) => void,
    onContextLost: () => void,
  ) {
    this.container = container;
    this.onUpdate = onUpdate;
    this.onContextLost = onContextLost;
    this.audio = new AudioEngine();

    // Software WebGL probe
    this.isSoftwareGl = (() => {
      const probe = document.createElement('canvas').getContext('webgl2');
      if (!probe) return true;
      const ext = probe.getExtension('WEBGL_debug_renderer_info');
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : probe.RENDERER;
      const gpu = String(probe.getParameter(param));
      probe.getExtension('WEBGL_lose_context')?.loseContext();
      return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    })();

    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.isSoftwareGl,
      powerPreference: 'high-performance',
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;
    this.renderer.setPixelRatio(this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = !this.isSoftwareGl;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.setSize(container.clientWidth, container.clientHeight);
    container.appendChild(this.renderer.domElement);

    // WebGL context listeners
    this.renderer.domElement.addEventListener('webglcontextlost', this.handleContextLost);

    this.scene = new THREE.Scene();
    const skyColor = new THREE.Color(0x9bd2f6);
    this.scene.background = skyColor;
    this.fog = new THREE.FogExp2(0xc4e2f6, 0.0052);
    this.scene.fog = this.fog;

    this.camera = new THREE.PerspectiveCamera(
      46,
      Math.max(1, container.clientWidth) / Math.max(1, container.clientHeight),
      0.15,
      560,
    );

    // Procedural RoomEnvironment (further restrained so cast shadows & unlit zones stay richly dark!)
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    this.scene.environmentIntensity = 0.26;
    pmrem.dispose();

    // High-contrast sunlit key vs dark ambient fill for crisp, deeper shadows
    this.hemiLight = new THREE.HemisphereLight(0xbbe0ff, 0x1a2410, 0.17);
    this.scene.add(this.hemiLight);

    this.sunLight = new THREE.DirectionalLight(0xfff2d2, 3.65);
    this.sunLight.position.set(18, 28, -14);
    this.sunLight.castShadow = true;
    this.sunLight.shadow.mapSize.width = 2048;
    this.sunLight.shadow.mapSize.height = 2048;
    this.sunLight.shadow.camera.near = 2;
    this.sunLight.shadow.camera.far = 96;
    const d = 24;
    this.sunLight.shadow.camera.left = -d;
    this.sunLight.shadow.camera.right = d;
    this.sunLight.shadow.camera.top = d;
    this.sunLight.shadow.camera.bottom = -d;
    this.sunLight.shadow.bias = -0.0004;
    this.sunLight.shadow.normalBias = 0.022;
    this.sunLight.shadow.radius = 2.0;
    this.scene.add(this.sunLight);
    this.scene.add(this.sunLight.target);

    // Subtle cool rim separating edges without lighting up dark shadows
    const rim = new THREE.DirectionalLight(0x9ac8f8, 0.09);
    rim.position.set(-16, 9, 24);
    this.scene.add(rim);

    // Procedural PBR Textures & World
    const maxAniso = this.renderer.capabilities.getMaxAnisotropy();
    this.textures = createProceduralTextures(maxAniso);
    this.world = buildWorld(this.textures);
    this.scene.add(this.world.group);

    // Mother Duck with realistic textured plumage & picnic bag on her back
    this.mom = createDuckModel(this.textures, { isMom: true, scale: 1.08 });
    this.scene.add(this.mom.root);

    // 8 Fluffy Ducklings with subtle individual color variations
    const ducklingTints = [
      0xffe066,
      0xf5c842,
      0xffeb85,
      0xf2be38,
      0xffe570,
      0xf7cf52,
      0xffdc5e,
      0xfff0a8, // Patito 8 (slightly paler shy duckling so viewer tracks him easily!)
    ];
    for (let i = 0; i < 8; i++) {
      const dl = createDuckModel(this.textures, {
        isMom: false,
        tintColor: ducklingTints[i],
        scale: i === 7 ? 0.94 : 0.98 + (i % 3) * 0.04,
      });
      this.scene.add(dl.root);
      this.ducklings.push(dl);
    }

    // Traffic Cars for Road 1 and Road 2
    for (const cfg of CAR_CONFIGS) {
      const rig = createCarModel(cfg);
      const zCenter = cfg.road === 1 ? ROAD1_Z : ROAD2_Z;
      rig.root.position.set(cfg.baseX, 0.03, zCenter + cfg.lane * 2.65);
      rig.root.rotation.y = cfg.lane === 1 ? 0 : Math.PI;
      this.scene.add(rig.root);
      this.cars.push({ rig, x: cfg.baseX, speed: cfg.speed, braking: false, pitch: 0 });
    }

    // Real-time splash droplet particle pool (fine spray mist + larger sunlit droplets)
    const dropGeo = new THREE.SphereGeometry(0.055, 6, 6);
    const dropMat = new THREE.MeshPhysicalMaterial({
      color: 0xebfaff,
      roughness: 0.05,
      metalness: 0.0,
      transparent: true,
      opacity: 0.88,
      clearcoat: 0.8,
    });
    for (let i = 0; i < 130; i++) {
      const mesh = new THREE.Mesh(dropGeo, dropMat);
      const baseScale = 0.45 + Math.random() * 0.95;
      mesh.scale.setScalar(baseScale);
      mesh.visible = false;
      this.scene.add(mesh);
      this.splashDrops.push({ mesh, vx: 0, vy: 0, vz: 0, life: 0, active: false });
    }

    // Initialize frame at t = 0
    this.applyFrame(0, 0.016, true);
    if (!this.isSoftwareGl) {
      this.renderer.compile(this.scene, this.camera);
    }

    window.addEventListener('resize', this.handleResize);
    this.lastTimestamp = performance.now();
    this.emitUiSnapshot(true);
    this.scheduleNextFrame();
  }

  private handleContextLost = (e: Event) => {
    e.preventDefault();
    this.onContextLost();
  };

  private handleResize = () => {
    if (this.disposed) return;
    const w = Math.max(1, this.container.clientWidth);
    const h = Math.max(1, this.container.clientHeight);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
  };

  private afterDraw(cb: () => void) {
    const gl = this.renderer.getContext() as WebGL2RenderingContext;
    const sync = gl.fenceSync?.(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    if (!sync) {
      this.frameId = window.setTimeout(cb, 80);
      return;
    }
    gl.flush();
    const poll = () => {
      if (this.disposed) {
        gl.deleteSync(sync);
        return;
      }
      const state = gl.getSyncParameter(sync, gl.SYNC_STATUS);
      if (state === gl.UNSIGNALED) {
        this.frameId = window.setTimeout(poll, 5);
      } else {
        gl.deleteSync(sync);
        this.frameId = window.setTimeout(cb, 80);
      }
    };
    this.frameId = window.setTimeout(poll, 5);
  }

  private scheduleNextFrame() {
    if (this.disposed) return;
    if (this.isSoftwareGl) {
      this.afterDraw(this.tick);
    } else {
      this.frameId = requestAnimationFrame(this.tick);
    }
  }

  private tick = () => {
    if (this.disposed) return;
    const now = performance.now();
    const dt = Math.min(0.08, Math.max(0.001, (now - this.lastTimestamp) / 1000));
    this.lastTimestamp = now;

    if (this.isPlaying) {
      this.movieTime += dt;
      if (this.movieTime >= MOVIE_DURATION) {
        this.movieTime = MOVIE_DURATION;
        this.isPlaying = false;
        this.isEnded = true;
        this.audio.setPlaying(false, getZoneForTime(this.movieTime));
        this.emitUiSnapshot(true);
      } else {
        this.processAudioCues();
      }
    }

    this.applyFrame(this.movieTime, dt, false);
    this.renderer.render(this.scene, this.camera);

    if (this.isPlaying && now - this.lastUiNotify > 140) {
      this.emitUiSnapshot(false);
    }

    this.scheduleNextFrame();
  };

  private processAudioCues() {
    const t = this.movieTime;
    const zone = getZoneForTime(t);
    this.audio.setPlaying(this.isPlaying, zone);

    // Speech subtitles
    const sub = getActiveSubtitle(t);
    if (sub && sub.id !== this.lastSubId) {
      this.lastSubId = sub.id;
      this.audio.speakCue(sub);
    } else if (!sub) {
      this.lastSubId = '';
    }

    // SFX triggers
    for (const cue of SFX_CUES) {
      if (t >= cue.time && t <= cue.time + 0.6 && !this.firedSfx.has(cue.id)) {
        this.firedSfx.add(cue.id);
        this.audio.playSfx(cue.type);
      }
    }
  }

  private applyFrame(t: number, dt: number, snapCam: boolean) {
    const state = evaluateStoryAt(t);

    // Update water shader time & splash ripple
    this.world.waterMaterial.uniforms.uTime.value = t + (this.isPlaying ? 0 : performance.now() * 0.001);
    this.world.rippleUniform.value.set(state.splashPos.x, state.splashPos.z, state.splashIntensity, t);

    // Drift sky clouds lazily
    this.world.clouds.forEach((cg, idx) => {
      cg.position.x = -75 + ((idx * 18 + t * 0.35) % 160);
    });

    // Update Mom & 8 Ducklings + real-time surface-aware footsteps!
    this.mom.update(state.mom, t);
    for (let i = 0; i < 8; i++) {
      this.ducklings[i].update(state.ducklings[i], t);
    }

    if (this.isPlaying && !snapCam) {
      const poses = [state.mom, ...state.ducklings];
      for (let i = 0; i < poses.length; i++) {
        const p = poses[i];
        const walking = p.legSpeed > 0.25 && !p.inWater && p.sitBlend < 0.7;
        if (!walking) {
          this.prevDuckStepHalf[i] = -1;
          continue;
        }
        const half = Math.floor((t * p.legSpeed + p.bobOffset) / Math.PI);
        if (this.prevDuckStepHalf[i] !== -1 && half !== this.prevDuckStepHalf[i]) {
          const surface = this.getGroundSurface(p.x, p.z);
          this.audio.triggerFootstep(surface, i === 0);
        }
        this.prevDuckStepHalf[i] = half;
      }
    }

    // Update picnic set unfolding
    this.world.picnicSet.setProgress(state.picnicBlanketOpen, state.picnicItemsReveal);

    // Update traffic light emissives
    this.world.trafficLight.setState(state.trafficLight);

    // Animate dogs with realistic staggered bark bursts, chest heave, lunges, pawing & tail wag
    const dogAnimTime = this.isPlaying ? t : performance.now() * 0.001;
    this.world.dogs.forEach((dog, di) => {
      const act = state.dogsActive;
      const rate = 5.4 + (di % 3) * 0.95;
      const cycle = (dogAnimTime * 1.15 + dog.phase) % 2.1;
      // Realistic double/triple bark burst per dog with short panting recovery
      const inBurst = cycle < 1.25;
      const rawBark = inBurst ? Math.max(0, Math.sin(dogAnimTime * rate * 1.45 + dog.phase)) : 0;
      const barkSnap = Math.pow(rawBark, 0.72) * act;
      const dirX = dog.baseX < 0 ? 1 : -1;

      // Energetic lunge forward toward the iron fence & quick recoil back
      const lungeTarget = inBurst
        ? 0.28 + rawBark * 0.22
        : 0.1 + Math.sin(dogAnimTime * 2.8 + dog.phase) * 0.08;
      const hop = inBurst ? Math.pow(rawBark, 1.3) * 0.19 * act : Math.abs(Math.sin(dogAnimTime * 4 + dog.phase)) * 0.03 * act;

      dog.root.position.x = dog.baseX + dirX * lungeTarget * act;
      dog.root.position.y = hop;

      // Forward body brace lean & ribcage heave as each dog barks
      dog.body.rotation.x = -0.14 * barkSnap;
      dog.body.scale.set(
        1 + barkSnap * 0.05,
        1 + barkSnap * 0.08,
        1 + barkSnap * 0.04,
      );

      // Sharp upward head snap synchronized with wide jaw opening & slight shake
      dog.jaw.rotation.x = barkSnap * 0.68;
      dog.head.rotation.x = -0.06 - barkSnap * 0.24;
      dog.head.rotation.z = Math.sin(dogAnimTime * 13 + dog.phase) * 0.08 * barkSnap;

      // Fast tense tail wag & alert twitch
      dog.tail.rotation.z = Math.sin(dogAnimTime * (12 + di * 1.8) + dog.phase) * 0.42;
      dog.tail.rotation.x = 0.22 + barkSnap * 0.28;

      // Articulated 2-segment legs: hip swing + natural knee/hock bend on pawing & bracing!
      dog.legs.forEach((lg, li) => {
        const isFront = li < 2;
        const speed = inBurst ? 11.5 : 5.2;
        const amp = isFront ? 0.46 : 0.28;
        const swing = Math.sin(dogAnimTime * speed + dog.phase + li * Math.PI * 0.9);
        lg.rotation.x = swing * amp * act;
        const knee = dog.lowerLegs[li];
        if (knee) {
          // Knees bend backward (front) and forward/flexed (back) realistically during bounce & pawing
          const flex = isFront
            ? Math.max(0, -swing) * 0.62 * act + barkSnap * 0.12
            : -Math.max(0, swing) * 0.55 * act - barkSnap * 0.18;
          knee.rotation.x = flex;
        }
      });
    });

    // Update realistic road cars with smooth braking, spacing & brake light glow
    this.updateCars(state.road1CarsStopped, state.road2CarsStopped, dt, t);

    // Update real-time splash droplets for water entries, drowning struggle & happy swim wakes
    this.updateSplashes(state, t, dt, snapCam);

    // Slowly progress Sun arc across the sky from crisp morning -> golden late afternoon / sunset!
    const dayProgress = Math.max(0, Math.min(1, t / MOVIE_DURATION));
    const sunElev = THREE.MathUtils.lerp(1.02, 0.28, dayProgress); // ~58° down to ~16° above horizon
    const sunAzim = THREE.MathUtils.lerp(-0.55, 0.92, dayProgress);
    _sunDir.set(
      Math.cos(sunElev) * Math.sin(sunAzim),
      Math.sin(sunElev),
      -Math.cos(sunElev) * Math.cos(sunAzim),
    ).normalize();

    const focusZ = state.mom.z;
    this.sunLight.position.set(
      _sunDir.x * 38,
      _sunDir.y * 38,
      focusZ + _sunDir.z * 38,
    );
    this.sunLight.target.position.set(0, 0, focusZ + 2);
    this.sunLight.target.updateMatrixWorld();

    // Warm up Sun, Sky dome, drifting volumetric clouds, Horizon fog & Lagoon reflections over time
    _cTempA.copy(_cMorningSun).lerp(_cSunsetSun, Math.pow(dayProgress, 1.35));
    this.sunLight.color.copy(_cTempA);
    this.sunLight.intensity = THREE.MathUtils.lerp(3.65, 3.25, dayProgress);

    _cTempB.copy(_cMorningHori).lerp(_cSunsetHori, Math.pow(dayProgress, 1.25));
    _cTempC.copy(_cMorningCloud).lerp(_cSunsetCloud, Math.pow(dayProgress, 1.2));
    _cTempD.copy(_cMorningCloudShad).lerp(_cSunsetCloudShad, Math.pow(dayProgress, 1.25));
    this.fog.color.copy(_cTempB);
    this.world.skyMaterial.uniforms.uTime.value = t + (this.isPlaying ? 0 : performance.now() * 0.001);
    this.world.skyMaterial.uniforms.uTopColor.value.copy(_cMorningTop).lerp(_cSunsetTop, dayProgress);
    this.world.skyMaterial.uniforms.uHorizonColor.value.copy(_cTempB);
    this.world.skyMaterial.uniforms.uSunDir.value.copy(_sunDir);
    this.world.skyMaterial.uniforms.uSunColor.value.copy(_cTempA);
    this.world.skyMaterial.uniforms.uCloudColor.value.copy(_cTempC);
    this.world.skyMaterial.uniforms.uCloudShadow.value.copy(_cTempD);

    this.world.waterMaterial.uniforms.uSunDir.value.copy(_sunDir);
    this.world.waterMaterial.uniforms.uSkyColor.value.copy(_cTempB);
    this.hemiLight.intensity = THREE.MathUtils.lerp(0.18, 0.12, dayProgress);

    // Multi-angle automatic cinematic camera director
    _camPosTarget.set(state.camPos[0], state.camPos[1], state.camPos[2]);
    _camLookTarget.set(state.camTarget[0], state.camTarget[1], state.camTarget[2]);

    const isCut = state.camCut !== this.lastShot;
    if (snapCam || isCut) {
      this.camera.position.copy(_camPosTarget);
      _camLookCurrent.copy(_camLookTarget);
      this.lastShot = state.camCut;
    } else {
      const k = 1 - Math.exp(-3.8 * dt);
      this.camera.position.lerp(_camPosTarget, k);
      _camLookCurrent.lerp(_camLookTarget, k);
    }
    this.camera.lookAt(_camLookCurrent);
  }

  private getGroundSurface(x: number, z: number): 'stone' | 'asphalt' | 'grass' | 'earth' {
    if (
      Math.abs(z - ROAD1_Z) < ROAD_WIDTH * 0.5 ||
      Math.abs(z - ROAD2_Z) < ROAD_WIDTH * 0.5
    ) {
      return 'asphalt';
    }
    if ((Math.abs(x) < 2.25 && z < 86) || Math.hypot(x, z - 27) < 7.3) {
      return 'stone';
    }
    const nd =
      ((x - LAGOON_CENTER.x) / (LAGOON_RX + 1.5)) ** 2 +
      ((z - LAGOON_CENTER.z) / (LAGOON_RZ + 1.5)) ** 2;
    if (nd < 1.25 || Math.hypot(x + 3.4, z - 92.8) < 2.2) {
      return 'earth';
    }
    return 'grass';
  }

  private updateCars(road1Stop: boolean, road2Stop: boolean, dt: number, movieT: number) {
    const loopHalf = 195;
    const stopGap = 7.8;

    const lanes: { road: 1 | 2; lane: 1 | -1; stop: boolean }[] = [
      { road: 1, lane: 1, stop: road1Stop },
      { road: 1, lane: -1, stop: road1Stop },
      { road: 2, lane: 1, stop: road2Stop },
      { road: 2, lane: -1, stop: road2Stop },
    ];

    const simDt = this.isPlaying ? dt : 0;

    for (const laneInfo of lanes) {
      const laneCars = this.cars.filter(
        (c) => c.rig.config.road === laneInfo.road && c.rig.config.lane === laneInfo.lane,
      );
      laneCars.sort((a, b) => (laneInfo.lane === 1 ? b.x - a.x : a.x - b.x));

      const stopLineX = laneInfo.lane === 1 ? -4.9 : 4.9;

      for (let i = 0; i < laneCars.length; i++) {
        const car = laneCars[i];
        const cfg = car.rig.config;
        let targetSpeed = cfg.speed;

        // Open natural visual gap on Road 2 right before Mom looks both ways (t: 65.5..69.8)
        const openGapRoad2 = laneInfo.road === 2 && movieT >= 65.5 && movieT < 69.8;

        // Begin easing down smoothly far ahead (~28m) so cars NEVER slam to an abrupt halt!
        if (laneInfo.stop || openGapRoad2) {
          const distToLine = (stopLineX - car.x) * laneInfo.lane;
          if (distToLine > -0.5 && distToLine < 28) {
            const ease = Math.max(0, (distToLine - 1.2) / 26.8);
            // Smooth square-root deceleration curve mimics real gentle driver braking
            targetSpeed = Math.min(targetSpeed, Math.sqrt(ease) * cfg.speed);
            if (distToLine < 1.2) targetSpeed = 0;
          }
        }

        // Prevent rear-ending the car directly ahead with progressive following distance
        if (i > 0) {
          const ahead = laneCars[i - 1];
          const gap = (ahead.x - car.x) * laneInfo.lane;
          if (gap > 0 && gap < stopGap + 8.5) {
            const followFactor = Math.max(0, (gap - 6.2) / (stopGap + 2.3));
            targetSpeed = Math.min(targetSpeed, ahead.speed + followFactor * cfg.speed * 0.45);
            if (gap < 6.1) targetSpeed = 0;
          } else if (gap <= 0 && Math.abs(gap) < 6.2) {
            targetSpeed = 0;
          }
        }

        let accelActual = 0;
        if (simDt > 0) {
          // Physical linear acceleration/deceleration limits (m/s^2):
          // gentle braking (5.2 m/s^2) and smooth gradual takeoff (~4s to reach cruise: 2.9 m/s^2)!
          const diff = targetSpeed - car.speed;
          const maxRate = diff < 0 ? 5.2 : 2.9;
          const maxDelta = maxRate * simDt;
          const appliedDelta = Math.max(-maxDelta, Math.min(maxDelta, diff));
          car.speed = Math.max(0, car.speed + appliedDelta);
          if (car.speed < 0.06 && targetSpeed === 0) car.speed = 0;
          accelActual = appliedDelta / Math.max(0.0001, simDt);

          const prevX = car.x;
          car.x += laneInfo.lane * car.speed * simDt;

          const onActiveRoad =
            (laneInfo.road === 1 && movieT >= 35 && movieT < 58) ||
            (laneInfo.road === 2 && movieT >= 58 && movieT < 80);
          if (onActiveRoad && car.speed > 4.0 && prevX * car.x <= 0) {
            this.audio.triggerCarPass(car.speed);
          }

          if (laneInfo.lane === 1 && car.x > loopHalf) car.x = -loopHalf;
          if (laneInfo.lane === -1 && car.x < -loopHalf) car.x = loopHalf;
        }

        // Subtle suspension nose-dive when braking and gentle squat on smooth takeoff!
        const targetPitch = Math.max(-0.028, Math.min(0.022, accelActual * 0.0045));
        car.pitch = THREE.MathUtils.lerp(car.pitch, targetPitch, Math.min(1, dt * 8));
        car.rig.chassisGroup.rotation.z = car.pitch;

        car.braking = accelActual < -0.35 || (car.speed < 0.8 && targetSpeed < 0.5);
        car.rig.root.position.x = car.x;

        if (simDt > 0) {
          const spin = (car.speed * simDt) / 0.34;
          car.rig.wheels.forEach((wg) => {
            wg.rotation.z -= spin;
          });
        }

        car.rig.brakeLights.forEach((bl) => {
          const mat = bl.material as THREE.MeshStandardMaterial;
          mat.emissiveIntensity = car.braking ? 3.2 : 0.32;
        });
      }
    }
  }

  private spawnSplash(x: number, z: number, count: number, power: number) {
    for (let i = 0; i < count; i++) {
      const drop = this.splashDrops[this.splashCursor];
      this.splashCursor = (this.splashCursor + 1) % this.splashDrops.length;
      const ang = Math.random() * Math.PI * 2;
      const rad = 0.08 + Math.random() * (0.28 * power);
      const spd = (0.55 + Math.random() * 1.95) * power;
      drop.mesh.position.set(x + Math.cos(ang) * rad, WATER_Y + 0.04, z + Math.sin(ang) * rad);
      drop.vx = Math.cos(ang) * spd;
      drop.vy = (1.1 + Math.random() * 2.55) * power;
      drop.vz = Math.sin(ang) * spd;
      drop.life = 0.35 + Math.random() * (0.38 + 0.25 * power);
      drop.active = true;
      drop.mesh.visible = true;
    }
  }

  private updateSplashes(
    state: ReturnType<typeof evaluateStoryAt>,
    t: number,
    dt: number,
    snapCam: boolean,
  ) {
    // 1. Advance active droplet ballistics
    for (const drop of this.splashDrops) {
      if (!drop.active) continue;
      drop.vy -= 9.8 * dt;
      drop.mesh.position.x += drop.vx * dt;
      drop.mesh.position.y += drop.vy * dt;
      drop.mesh.position.z += drop.vz * dt;
      drop.life -= dt;
      if (drop.life <= 0 || drop.mesh.position.y < WATER_Y - 0.1) {
        drop.active = false;
        drop.mesh.visible = false;
      }
    }

    const poses = [state.mom, ...state.ducklings];
    if (snapCam) {
      for (let i = 0; i < poses.length; i++) {
        this.prevDuckInWater[i] = poses[i].inWater;
      }
      return;
    }

    if (!this.isPlaying) return;

    // 2. Real-time entry splash (visual + layered stereo water-plop Foley!) the exact frame any duck enters
    for (let i = 0; i < poses.length; i++) {
      const p = poses[i];
      const wasIn = this.prevDuckInWater[i];
      if (p.inWater && !wasIn) {
        const pan = Math.max(-0.8, Math.min(0.8, p.x * 0.18));
        if (i === 8 && t >= 116 && t < 130) {
          // Patito 8 tumbling dramatically into deep water
          this.spawnSplash(p.x, p.z, 28, 1.18);
          this.audio.triggerWaterSplash(1.05, pan);
        } else if (i === 0) {
          // Mom entering lagoon smoothly
          this.spawnSplash(p.x, p.z, 12, 0.72);
          this.audio.triggerWaterSplash(0.72, pan);
        } else {
          // Sibling entering naturally (moderate splash + realistic plop)
          this.spawnSplash(p.x, p.z, 9, 0.6);
          this.audio.triggerWaterSplash(0.45 + Math.random() * 0.16, pan);
        }
      }
      this.prevDuckInWater[i] = p.inWater;
    }

    // 3. Intense violent splashing while Patito 8 flails & flips upside-down
    if (state.splashIntensity > 0.1) {
      const burst = Math.random() < state.splashIntensity * 0.88 ? (Math.random() < 0.45 ? 4 : 3) : 1;
      this.spawnSplash(state.splashPos.x, state.splashPos.z, burst, 0.92 + Math.random() * 0.48);
      if (Math.random() < 0.14) {
        this.audio.triggerWaterSplash(0.55 + Math.random() * 0.35, Math.max(-0.6, Math.min(0.6, state.splashPos.x * 0.18)));
      }
    }

    // 4. Urgent rescue rush splashes when 7 siblings charge through the water
    if (t >= 126.7 && t <= 131.6) {
      const idx = Math.floor(Math.random() * 7);
      const dl = state.ducklings[idx];
      if (dl.inWater && Math.random() < 0.65) {
        this.spawnSplash(dl.x, dl.z, 2, 0.56);
        if (Math.random() < 0.12) {
          this.audio.triggerWaterSplash(0.32 + Math.random() * 0.18, Math.max(-0.7, Math.min(0.7, dl.x * 0.18)));
        }
      }
    }

    // 5. Natural moderate bobbing splashes when siblings first play in Act 6
    if (t >= 100.2 && t <= 116.5 && Math.random() < 0.3) {
      const idx = Math.floor(Math.random() * 7);
      const dl = state.ducklings[idx];
      if (dl.inWater) this.spawnSplash(dl.x, dl.z, 1, 0.42);
    }

    // 6. Gentle sunlit wake splashes & occasional soft paddle ripple while swimming together at the finale
    if (t >= 146.5 && Math.random() < 0.58) {
      const idx = Math.floor(Math.random() * poses.length);
      const p = poses[idx];
      if (p.inWater) {
        const backX = p.x - Math.sin(p.yaw) * 0.24;
        const backZ = p.z - Math.cos(p.yaw) * 0.24;
        this.spawnSplash(backX, backZ, 1, 0.34);
        if (Math.random() < 0.055) {
          this.audio.triggerWaterSplash(0.14 + Math.random() * 0.1, Math.max(-0.75, Math.min(0.75, p.x * 0.18)));
        }
      }
    }
  }

  private emitUiSnapshot(force: boolean) {
    if (force) this.lastUiNotify = performance.now();
    else this.lastUiNotify = performance.now();
    this.onUpdate({
      time: this.movieTime,
      duration: MOVIE_DURATION,
      isPlaying: this.isPlaying,
      isEnded: this.isEnded,
      chapter: getActiveChapter(this.movieTime),
      subtitle: getActiveSubtitle(this.movieTime),
    });
  }

  public play() {
    this.audio.unlock();
    if (this.isEnded) {
      this.seek(0);
    }
    this.isPlaying = true;
    this.isEnded = false;
    this.lastTimestamp = performance.now();
    this.audio.setPlaying(true, getZoneForTime(this.movieTime));
    this.emitUiSnapshot(true);
  }

  public pause() {
    this.isPlaying = false;
    this.audio.setPlaying(false, getZoneForTime(this.movieTime));
    this.emitUiSnapshot(true);
  }

  public togglePlay() {
    if (this.isPlaying) this.pause();
    else this.play();
  }

  public restart() {
    this.audio.unlock();
    this.seek(0);
    this.play();
  }

  public seek(targetTime: number) {
    const clamped = Math.max(0, Math.min(MOVIE_DURATION, targetTime));
    this.movieTime = clamped;
    this.isEnded = clamped >= MOVIE_DURATION;
    this.audio.cancelSpeech();
    this.lastSubId = '';
    // Mark past SFX as already fired so seeking doesn't blast old barks/splashes
    this.firedSfx.clear();
    for (const cue of SFX_CUES) {
      if (cue.time < clamped - 0.1) this.firedSfx.add(cue.id);
    }
    // Reset car positions deterministically along their base lanes
    this.cars.forEach((c) => {
      c.x = c.rig.config.baseX;
      c.speed = c.rig.config.speed;
      c.pitch = 0;
      c.rig.root.position.x = c.x;
      c.rig.chassisGroup.rotation.z = 0;
    });
    this.prevDuckStepHalf.fill(-1);
    // Clear stray splash droplets when scrubbing timeline
    for (const drop of this.splashDrops) {
      drop.active = false;
      drop.mesh.visible = false;
    }
    this.applyFrame(clamped, 0.016, true);
    this.renderer.render(this.scene, this.camera);
    this.emitUiSnapshot(true);
  }

  public setMuted(muted: boolean) {
    this.audio.setMuted(muted);
  }

  public dispose() {
    this.disposed = true;
    cancelAnimationFrame(this.frameId);
    window.clearTimeout(this.frameId);
    window.removeEventListener('resize', this.handleResize);
    this.renderer.domElement.removeEventListener('webglcontextlost', this.handleContextLost);
    this.audio.dispose();
    this.world.dispose();
    this.textures.dispose();
    this.renderer.dispose();
    if (this.renderer.domElement.parentElement === this.container) {
      this.container.removeChild(this.renderer.domElement);
    }
  }
}
