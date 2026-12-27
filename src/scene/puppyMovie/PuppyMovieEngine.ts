import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import type { PlaybackSnapshot } from '../types';
import { PuppyAudioEngine } from './puppyAudio';
import {
  createFluffyPuppyModel,
  createRealisticHumanModel,
  type FluffyPuppyRig,
  type HumanRig,
} from './puppyModels';
import { createPuppyTextures, type PuppyTextureBundle } from './puppyTextures';
import {
  PUPPY_DURATION,
  PUPPY_SFX_CUES,
  evaluatePuppyStoryAt,
  getActivePuppyChapter,
  getActivePuppySubtitle,
} from './puppyTimeline';
import { BATH_CENTER, DRY_POS, FLOOR_Y, buildPuppyWorld, type PuppyWorldRefs } from './puppyWorld';

const _camPosTarget = new THREE.Vector3();
const _camLookTarget = new THREE.Vector3();
const _camLookCurrent = new THREE.Vector3();
const _sunDir = new THREE.Vector3();

const _cDayTop = new THREE.Color(0x286cb8);
const _cGoldTop = new THREE.Color(0x3a528c);
const _cStormTop = new THREE.Color(0x141b26);
const _cDayHori = new THREE.Color(0xb6daf6);
const _cGoldHori = new THREE.Color(0xf0b278);
const _cStormHori = new THREE.Color(0x384354);
const _cSunBright = new THREE.Color(0xfff3d4);
const _cSunGold = new THREE.Color(0xffb468);
const _cTmpA = new THREE.Color();
const _cTmpB = new THREE.Color();

function getSurfaceAt(x: number, z: number): 'grass' | 'sidewalk' | 'wood' | 'tile' {
  if (z < -1.4 && x >= 3.2 && x <= 12.4) {
    return x >= 8.3 ? 'tile' : 'wood';
  }
  if (z >= 2.0 && z <= 3.7) {
    return 'sidewalk';
  }
  return 'grass';
}

export class PuppyMovieEngine {
  private container: HTMLElement;
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private sunLight: THREE.DirectionalLight;
  private hemiLight: THREE.HemisphereLight;
  private fog: THREE.FogExp2;
  private textures: PuppyTextureBundle;
  private world: PuppyWorldRefs;
  private audio: PuppyAudioEngine;

  private puppy: FluffyPuppyRig;
  private son: HumanRig;
  private mom: HumanRig;
  private daughter: HumanRig;
  private stranger: HumanRig;

  private isSoftwareGl: boolean;
  private frameId = 0;
  private isPlaying = false;
  private isEnded = false;
  private movieTime = 0;
  private lastTimestamp = 0;
  private lastUiNotify = 0;
  private lastCamCut = '';
  private lastSubId = '';
  private firedSfx = new Set<string>();
  private lastStepHalf = {
    son: -1,
    mom: -1,
    daughter: -1,
    stranger: -1,
    puppy: -1,
  };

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
    this.audio = new PuppyAudioEngine();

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
    this.renderer.toneMappingExposure = 1.04;
    this.renderer.setPixelRatio(this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = !this.isSoftwareGl;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.setSize(container.clientWidth, container.clientHeight);
    container.appendChild(this.renderer.domElement);

    this.renderer.domElement.addEventListener('webglcontextlost', this.handleContextLost);

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x9bd2f6);
    this.fog = new THREE.FogExp2(0xbeddf4, 0.0062);
    this.scene.fog = this.fog;

    this.camera = new THREE.PerspectiveCamera(
      45,
      Math.max(1, container.clientWidth) / Math.max(1, container.clientHeight),
      0.15,
      520,
    );

    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    this.scene.environmentIntensity = 0.14;
    pmrem.dispose();

    this.hemiLight = new THREE.HemisphereLight(0xaad0fa, 0x0e120b, 0.09);
    this.scene.add(this.hemiLight);

    this.sunLight = new THREE.DirectionalLight(0xfff2d2, 4.4);
    this.sunLight.position.set(16, 22, 18);
    this.sunLight.castShadow = true;
    this.sunLight.shadow.mapSize.width = 2048;
    this.sunLight.shadow.mapSize.height = 2048;
    this.sunLight.shadow.camera.near = 2;
    this.sunLight.shadow.camera.far = 88;
    const d = 20;
    this.sunLight.shadow.camera.left = -d;
    this.sunLight.shadow.camera.right = d;
    this.sunLight.shadow.camera.top = d;
    this.sunLight.shadow.camera.bottom = -d;
    this.sunLight.shadow.bias = -0.00028;
    this.sunLight.shadow.normalBias = 0.018;
    this.sunLight.shadow.radius = 2.0;
    this.sunLight.target.position.set(1, 0, -1);
    this.scene.add(this.sunLight);
    this.scene.add(this.sunLight.target);

    const rim = new THREE.DirectionalLight(0x90bcf0, 0.07);
    rim.position.set(-18, 8, -16);
    this.scene.add(rim);

    const maxAniso = this.renderer.capabilities.getMaxAnisotropy();
    this.textures = createPuppyTextures(maxAniso);
    this.world = buildPuppyWorld(this.scene, this.textures);

    // 1. Dobi — fluffy curly white puppy
    this.puppy = createFluffyPuppyModel(this.textures);
    this.scene.add(this.puppy.root);

    // 2. Son / Owner — realistic man wearing EYEGLASSES ("lentes")
    this.son = createRealisticHumanModel(this.textures, {
      gender: 'male',
      shirtColor: 0x35648a,
      pantsColor: 0x262c34,
      skinColor: 0xdfb292,
      hairColor: 0x241a14,
      hairStyle: 'short_male',
      hasGlasses: true,
      scale: 1.0,
    });
    this.scene.add(this.son.root);

    // 3. Mother — early-40s graceful woman with SHORT WAVY BLONDE hair
    this.mom = createRealisticHumanModel(this.textures, {
      gender: 'female',
      shirtColor: 0x8f4352,
      pantsColor: 0x323742,
      skinColor: 0xe3b699,
      hairColor: 0xd9b364,
      hairStyle: 'blonde_wavy_short',
      matureGrace: true,
      hasGlasses: false,
      scale: 0.96,
    });
    this.scene.add(this.mom.root);

    // 4. Daughter — fair/white skin, slightly DARKER GOLDEN wavy blonde hair & EYEGLASSES ("lentes")!
    this.daughter = createRealisticHumanModel(this.textures, {
      gender: 'female',
      shirtColor: 0x5c856b,
      pantsColor: 0x2c3442,
      skinColor: 0xf0cdb2,
      hairColor: 0xc29546,
      hairStyle: 'daughter_wavy_golden',
      hasGlasses: true,
      scale: 0.93,
    });
    this.scene.add(this.daughter.root);

    // 5. Caring Stranger
    this.stranger = createRealisticHumanModel(this.textures, {
      gender: 'male',
      shirtColor: 0x455942,
      pantsColor: 0x38312a,
      skinColor: 0xd4a483,
      hairColor: 0x2f231c,
      hairStyle: 'short_male',
      hasGlasses: false,
      scale: 1.02,
    });
    this.scene.add(this.stranger.root);

    window.addEventListener('resize', this.handleResize);

    this.applyFrame(0, 0.016, true);
    this.renderer.render(this.scene, this.camera);
    this.emitUiSnapshot(true);

    this.scheduleNextTick();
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

  private afterDraw(fn: () => void) {
    if (this.disposed) return;
    if (this.isSoftwareGl) {
      const gl = this.renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync?.(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      if (!sync) {
        this.frameId = window.setTimeout(fn, 80);
        return;
      }
      gl.flush();
      const poll = () => {
        if (this.disposed) {
          gl.deleteSync(sync);
          return;
        }
        if (gl.getSyncParameter(sync, gl.SYNC_STATUS) === gl.UNSIGNALED) {
          this.frameId = window.setTimeout(poll, 10);
        } else {
          gl.deleteSync(sync);
          this.frameId = window.setTimeout(fn, 80);
        }
      };
      this.frameId = window.setTimeout(poll, 10);
    } else {
      this.frameId = requestAnimationFrame(fn);
    }
  }

  private scheduleNextTick() {
    this.afterDraw(this.tick);
  }

  private tick = () => {
    if (this.disposed) return;
    const now = performance.now();
    const rawDt = this.lastTimestamp ? (now - this.lastTimestamp) / 1000 : 0.016;
    this.lastTimestamp = now;
    const dt = Math.min(0.05, Math.max(0.001, rawDt));

    if (this.isPlaying && !this.isEnded) {
      this.movieTime += dt;
      if (this.movieTime >= PUPPY_DURATION) {
        this.movieTime = PUPPY_DURATION;
        this.isPlaying = false;
        this.isEnded = true;
        this.audio.updateAmbience(0, 0, false);
        this.emitUiSnapshot(true);
      }
    }

    this.applyFrame(this.movieTime, dt, false);
    this.renderer.render(this.scene, this.camera);

    if (this.isPlaying && now - this.lastUiNotify > 140) {
      this.emitUiSnapshot(false);
    }

    this.scheduleNextTick();
  };

  private applyFrame(t: number, dt: number, snapCam: boolean) {
    const s = evaluatePuppyStoryAt(t);

    // REAL-TIME EXACT LIP SYNC: mouth ONLY moves while that exact character's voice is speaking!
    const speaker = this.isPlaying ? this.audio.getActiveSpeaker() : null;
    const mouthVal = speaker ? this.audio.getSpeechMouthOpen() : 0;
    s.son.mouthOpen = speaker === 'son' ? mouthVal : 0;
    s.mom.mouthOpen = speaker === 'mom' ? mouthVal : 0;
    s.daughter.mouthOpen = speaker === 'daughter' ? mouthVal : 0;

    this.puppy.update(s.puppy, t, this.textures);
    this.son.update(s.son, t);
    this.mom.update(s.mom, t);
    this.daughter.update(s.daughter, t);
    this.stranger.update(s.stranger, t);

    // Door swings INWARD cleanly
    this.world.doorPivot.rotation.y = s.doorOpen * 1.38;

    if (s.trashRummage > 0.01) {
      this.world.trashBags.rotation.z = Math.sin(t * 16) * 0.045 * s.trashRummage;
      this.world.trashBags.position.y = Math.abs(Math.sin(t * 12)) * 0.03 * s.trashRummage;
    } else {
      this.world.trashBags.rotation.z = 0;
      this.world.trashBags.position.y = 0;
    }

    this.world.kibbleMesh.scale.set(
      0.85 + s.kibbleLevel * 0.15,
      Math.max(0.08, s.kibbleLevel * 0.44),
      0.85 + s.kibbleLevel * 0.15,
    );

    const sunElev = 0.64 - s.dayProgress * 0.34;
    const sunAz = 0.62 - s.dayProgress * 1.15;
    _sunDir.set(Math.sin(sunAz), sunElev, Math.cos(sunAz)).normalize();
    this.sunLight.position.copy(_sunDir).multiplyScalar(32);

    const storm = s.stormAmount;
    const flash = s.lightningFlash;

    const topCol = _cTmpA.copy(_cDayTop).lerp(_cGoldTop, s.dayProgress).lerp(_cStormTop, storm);
    const horiCol = _cTmpB.copy(_cDayHori).lerp(_cGoldHori, s.dayProgress).lerp(_cStormHori, storm);

    this.world.skyMaterial.uniforms.uTime.value = t;
    this.world.skyMaterial.uniforms.uTopColor.value.copy(topCol);
    this.world.skyMaterial.uniforms.uHorizonColor.value.copy(horiCol);
    this.world.skyMaterial.uniforms.uSunDir.value.copy(_sunDir);
    this.world.skyMaterial.uniforms.uSunColor.value.copy(_cSunBright).lerp(_cSunGold, s.dayProgress);
    this.world.skyMaterial.uniforms.uStorm.value = storm;

    this.scene.background = horiCol;
    this.fog.color.copy(horiCol);
    this.fog.density = 0.0058 + storm * 0.011;

    this.sunLight.intensity = Math.max(0.28, 4.4 * (1 - storm * 0.85)) + flash * 5.0;
    this.sunLight.color.copy(_cSunBright).lerp(_cSunGold, s.dayProgress * 0.85);
    this.hemiLight.intensity = 0.09 * (1 - storm * 0.4) + flash * 0.35;

    const lampBoost = 0.65 + s.interiorView * 0.65 + storm * 0.6;
    this.world.lampLight.intensity = 4.5 * lampBoost;
    this.world.lampBulbMat.emissiveIntensity = 1.0 + lampBoost * 0.5;
    this.world.bathLight.intensity = s.bathPhase !== 'none' ? 6.6 : 2.6;
    this.world.windowGlowMats.forEach((m) => {
      m.emissiveIntensity = 0.25 + storm * 0.6;
    });

    this.world.puddleMat.opacity = Math.min(0.65, s.rainIntensity * 0.72);

    this.world.rainMat.opacity = s.rainIntensity * 0.58;
    this.world.rainLines.visible = s.rainIntensity > 0.02;
    if (this.world.rainLines.visible) {
      const pos = this.world.rainPositions;
      const spd = this.world.rainSpeeds;
      for (let i = 0; i < spd.length; i++) {
        const idx = i * 6;
        let ry = pos[idx + 1] - spd[i] * dt;
        let rx = pos[idx] - 2.1 * dt;
        if (ry < 0) {
          ry += 14;
          rx = ((i * 7.3) % 34) - 16;
        }
        pos[idx] = rx;
        pos[idx + 1] = ry;
        pos[idx + 3] = rx - 0.16;
        pos[idx + 4] = ry - 0.78;
      }
      this.world.rainLines.geometry.attributes.position.needsUpdate = true;
    }

    const showBubbles = s.bathBubbles > 0.05;
    this.world.bathWaterMat.color.setHex(showBubbles ? 0xc2f2ff : 0x8fd0ea);
    this.world.soapBubbles.forEach((b) => {
      b.mesh.visible = showBubbles;
      if (!showBubbles) return;
      const cycle = (t * b.speed + b.phase) % 1.0;
      b.mesh.position.set(
        b.baseX + Math.sin(t * 2.4 + b.phase) * 0.09,
        0.44 + cycle * 1.08,
        b.baseZ + Math.cos(t * 2.1 + b.phase) * 0.07,
      );
      b.mesh.scale.setScalar(s.bathBubbles * (0.7 + Math.sin(cycle * Math.PI) * 0.48));
    });

    this.world.rinseLines.visible = s.bathPhase === 'rinse';
    if (this.world.rinseLines.visible) {
      const rp = this.world.rinsePositions;
      const originX = BATH_CENTER.x - 0.25 + Math.sin(t * 3.2) * 0.08;
      const originY = FLOOR_Y + 1.12;
      const originZ = BATH_CENTER.z - 0.18 + Math.cos(t * 2.5) * 0.06;
      for (let i = 0; i < rp.length / 6; i++) {
        const cycle = (t * 4.5 + i * 0.17) % 1;
        const spreadX = Math.sin(i * 2.3) * 0.18 * cycle + cycle * 0.22;
        const spreadZ = Math.cos(i * 1.9) * 0.16 * cycle + cycle * 0.16;
        const x0 = originX + spreadX;
        const y0 = originY - cycle * 0.62;
        const z0 = originZ + spreadZ;
        const idx = i * 6;
        rp[idx] = x0;
        rp[idx + 1] = y0;
        rp[idx + 2] = z0;
        rp[idx + 3] = x0 + 0.03;
        rp[idx + 4] = y0 - 0.11;
        rp[idx + 5] = z0 + 0.02;
      }
      this.world.rinseLines.geometry.attributes.position.needsUpdate = true;
    }

    this.world.dryerLines.visible = s.bathPhase === 'dry';
    if (this.world.dryerLines.visible) {
      const dp = this.world.dryerPositions;
      const ox = DRY_POS.x - 0.34;
      const oy = DRY_POS.y + 0.35;
      const oz = DRY_POS.z - 0.25;
      for (let i = 0; i < dp.length / 6; i++) {
        const cycle = (t * 5.2 + i * 0.23) % 1;
        const idx = i * 6;
        const yWob = Math.sin(t * 8 + i) * 0.08;
        dp[idx] = ox + cycle * 0.34;
        dp[idx + 1] = oy - cycle * 0.22 + yWob;
        dp[idx + 2] = oz + cycle * 0.22;
        dp[idx + 3] = ox + cycle * 0.34 + 0.09;
        dp[idx + 4] = oy - cycle * 0.22 + yWob - 0.04;
        dp[idx + 5] = oz + cycle * 0.22 + 0.05;
      }
      this.world.dryerLines.geometry.attributes.position.needsUpdate = true;
    }

    _camPosTarget.set(s.camPos[0], s.camPos[1], s.camPos[2]);
    _camLookTarget.set(s.camTarget[0], s.camTarget[1], s.camTarget[2]);
    if (snapCam || s.camCut !== this.lastCamCut) {
      this.camera.position.copy(_camPosTarget);
      _camLookCurrent.copy(_camLookTarget);
      this.lastCamCut = s.camCut;
    } else {
      const k = 1 - Math.exp(-4.0 * dt);
      this.camera.position.lerp(_camPosTarget, k);
      _camLookCurrent.lerp(_camLookTarget, k);
    }
    this.camera.lookAt(_camLookCurrent);

    this.audio.updateAmbience(s.rainIntensity, s.interiorView, this.isPlaying);

    if (this.isPlaying && !this.isEnded) {
      // Surface-aware footsteps for EVERY character AND Dobi!
      const checkStep = (
        key: keyof typeof this.lastStepHalf,
        pose: { visible: boolean; walkSpeed: number; x: number; y: number; z: number; bobOffset?: number },
        isHuman: boolean,
      ) => {
        if (!pose.visible || pose.walkSpeed <= 0.5 || (!isHuman && pose.y > 0.3)) return;
        const phase = t * pose.walkSpeed + (pose.bobOffset ?? 0);
        const half = Math.floor(phase / Math.PI);
        if (half !== this.lastStepHalf[key]) {
          this.lastStepHalf[key] = half;
          this.audio.triggerFootstep(isHuman, getSurfaceAt(pose.x, pose.z));
        }
      };
      checkStep('son', s.son, true);
      checkStep('mom', s.mom, true);
      checkStep('daughter', s.daughter, true);
      checkStep('stranger', s.stranger, true);
      checkStep('puppy', s.puppy, false);

      for (const cue of PUPPY_SFX_CUES) {
        if (!this.firedSfx.has(cue.id) && t >= cue.time && t - cue.time < 0.6) {
          this.firedSfx.add(cue.id);
          this.audio.playSfx(cue.type);
        }
      }

      const sub = getActivePuppySubtitle(t);
      if (sub && sub.id !== this.lastSubId) {
        this.lastSubId = sub.id;
        this.audio.speak(sub.text, sub.voiceRole);
      } else if (!sub && this.lastSubId) {
        this.lastSubId = '';
      }
    }
  }

  private emitUiSnapshot(force: boolean) {
    if (force) this.lastUiNotify = performance.now();
    else this.lastUiNotify = performance.now();
    const sub = getActivePuppySubtitle(this.movieTime);
    this.onUpdate({
      time: this.movieTime,
      duration: PUPPY_DURATION,
      isPlaying: this.isPlaying,
      isEnded: this.isEnded,
      chapter: getActivePuppyChapter(this.movieTime),
      subtitle: sub
        ? {
            id: sub.id,
            startTime: sub.startTime,
            endTime: sub.endTime,
            speaker: sub.speaker,
            text: sub.text,
            voiceRole: 'narrator',
          }
        : null,
    });
  }

  public play() {
    this.audio.unlock();
    if (this.isEnded) this.seek(0);
    this.isPlaying = true;
    this.isEnded = false;
    this.lastTimestamp = performance.now();
    const sub = getActivePuppySubtitle(this.movieTime);
    if (sub && sub.id !== this.lastSubId) {
      this.lastSubId = sub.id;
      this.audio.speak(sub.text, sub.voiceRole);
    }
    this.emitUiSnapshot(true);
  }

  public pause() {
    this.isPlaying = false;
    this.audio.stopSpeech();
    this.audio.updateAmbience(0, 0, false);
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
    const clamped = Math.max(0, Math.min(PUPPY_DURATION, targetTime));
    this.movieTime = clamped;
    this.isEnded = clamped >= PUPPY_DURATION;
    this.audio.stopSpeech();
    this.audio.stopMusic();
    this.lastSubId = '';
    this.firedSfx.clear();
    for (const cue of PUPPY_SFX_CUES) {
      if (cue.time < clamped - 0.1) this.firedSfx.add(cue.id);
    }
    this.lastStepHalf = { son: -1, mom: -1, daughter: -1, stranger: -1, puppy: -1 };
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
