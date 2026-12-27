import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import type { PlaybackSnapshot } from '../types';
import {
  createFluffyPuppyModel,
  createRealisticHumanModel,
  type FluffyPuppyRig,
  type HumanRig,
} from '../puppyMovie/puppyModels';
import { createPuppyTextures, type PuppyTextureBundle } from '../puppyMovie/puppyTextures';
import { CatAudioEngine } from './catAudio';
import { createSpottedCatModel, type SpottedCatRig } from './catModels';
import { createCatTextures, type CatTextureBundle } from './catTextures';
import {
  CAT_DURATION,
  CAT_SFX_CUES,
  CAT_SUBTITLES,
  evaluateCatStoryAt,
  getActiveCatChapter,
  getActiveCatSubtitle,
} from './catTimeline';
import { buildCatWorld, type CatWorldRefs } from './catWorld';

const _camGoal = new THREE.Vector3();
const _tgtGoal = new THREE.Vector3();
const _leashA = new THREE.Vector3();
const _leashB = new THREE.Vector3();

export class CatMovieEngine {
  private container: HTMLElement;
  private onSnapshot: (snap: PlaybackSnapshot) => void;
  private onWebglLost: () => void;

  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private pTex: PuppyTextureBundle;
  private cTex: CatTextureBundle;
  private world: CatWorldRefs;
  private audio: CatAudioEngine;
  private isSoftwareGl: boolean;

  private cat: SpottedCatRig;
  private jaime: HumanRig;
  private mom: HumanRig;
  private vet: HumanRig;
  private dobi: FluffyPuppyRig;

  private heldLeaves: THREE.Group;
  private heldSyringe: THREE.Group;
  private heldVitamin: THREE.Group;
  private leashLine: THREE.Line;
  private leashGeo: THREE.BufferGeometry;

  private storyTime = 0;
  private isPlaying = false;
  private isEnded = false;
  private lastCut = '';
  private lastFrameMs = 0;
  private lastUiNotify = 0;
  private frameId = 0;
  private disposed = false;
  private lastSubtitleId = '';
  private firedSfx = new Set<string>();
  private lastStepJaime = 0;
  private lastStepMom = 0;
  private lastStepCat = 0;
  private gaitPhase = { cat: 0, jaime: 0, mom: 0, vet: 0, dobi: 0 };
  private gaitAmp = { cat: 0, jaime: 0, mom: 0, vet: 0, dobi: 0 };

  private currentTarget = new THREE.Vector3(5.5, 0.5, -8.8);
  private resizeObserver: ResizeObserver;

  constructor(
    container: HTMLElement,
    onSnapshot: (snap: PlaybackSnapshot) => void,
    onWebglLost: () => void,
  ) {
    this.container = container;
    this.onSnapshot = onSnapshot;
    this.onWebglLost = onWebglLost;

    this.isSoftwareGl = (() => {
      try {
        const probe = document.createElement('canvas').getContext('webgl2');
        if (!probe) return true;
        const ext = probe.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : probe.RENDERER;
        const gpu = String(probe.getParameter(param));
        probe.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return true;
      }
    })();

    const width = Math.max(320, container.clientWidth || window.innerWidth);
    const height = Math.max(240, container.clientHeight || window.innerHeight);

    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.isSoftwareGl,
      powerPreference: 'high-performance',
    });
    this.renderer.setSize(width, height);
    this.renderer.setPixelRatio(this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.04;
    this.renderer.shadowMap.enabled = !this.isSoftwareGl;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(this.renderer.domElement);

    this.renderer.domElement.addEventListener('webglcontextlost', this.handleContextLost);

    this.scene = new THREE.Scene();
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    this.scene.environmentIntensity = 0.14;
    pmrem.dispose();

    this.camera = new THREE.PerspectiveCamera(45, width / height, 0.15, 520);

    const maxAniso = this.renderer.capabilities.getMaxAnisotropy();
    this.pTex = createPuppyTextures(maxAniso);
    this.cTex = createCatTextures(maxAniso);
    this.world = buildCatWorld(this.scene, this.pTex, this.cTex, this.isSoftwareGl);
    this.audio = new CatAudioEngine();

    // Main spotted white/black cat with medium-green eyes!
    this.cat = createSpottedCatModel(this.cTex);
    this.scene.add(this.cat.root);

    // Same Jaime (owner/son with eyeglasses) from Movie 2!
    this.jaime = createRealisticHumanModel(this.pTex, {
      gender: 'male',
      shirtColor: 0x355c7d,
      pantsColor: 0x262930,
      skinColor: 0xe6b99c,
      hairColor: 0x231b15,
      hairStyle: 'short_male',
      hasGlasses: true,
      scale: 1.0,
    });
    this.scene.add(this.jaime.root);

    // Same Mother (early-40s graceful woman with upgraded SHORT WAVY BLONDE hair!)
    this.mom = createRealisticHumanModel(this.pTex, {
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

    // Female Veterinarian in crisp white clinical coat
    this.vet = createRealisticHumanModel(this.pTex, {
      gender: 'female',
      shirtColor: 0xf4f8f7,
      pantsColor: 0x3e6b66,
      skinColor: 0xebbfa3,
      hairColor: 0x4b2f21,
      hairStyle: 'daughter_wavy_golden',
      hasGlasses: false,
      scale: 0.96,
    });
    this.scene.add(this.vet.root);

    // Same Dobi (clean adult white curly dog from Movie 2!)
    this.dobi = createFluffyPuppyModel(this.pTex);
    this.scene.add(this.dobi.root);

    // Hand-held fresh green matico leaves for Mother
    this.heldLeaves = new THREE.Group();
    const leafMat = new THREE.MeshStandardMaterial({
      map: this.cTex.maticoLeafMap,
      bumpMap: this.cTex.maticoLeafBump,
      bumpScale: 0.012,
      side: THREE.DoubleSide,
      roughness: 0.65,
    });
    for (let i = 0; i < 3; i++) {
      const lf = new THREE.Mesh(new THREE.PlaneGeometry(0.11, 0.2), leafMat);
      lf.position.set((i - 1) * 0.04, -0.26, 0.06);
      lf.rotation.set(0.35, (i - 1) * 0.4, 0.2);
      this.heldLeaves.add(lf);
    }
    this.heldLeaves.visible = false;
    this.mom.rightForearm.add(this.heldLeaves);

    // Hand-held vaccine syringe for female Veterinarian
    this.heldSyringe = new THREE.Group();
    const syrBody = new THREE.Mesh(
      new THREE.CylinderGeometry(0.016, 0.016, 0.14, 10),
      new THREE.MeshPhysicalMaterial({ color: 0xe6f6ff, roughness: 0.12, transparent: true, opacity: 0.85 }),
    );
    syrBody.position.set(0, -0.26, 0.06);
    syrBody.rotation.x = Math.PI / 2;
    this.heldSyringe.add(syrBody);
    const needle = new THREE.Mesh(
      new THREE.CylinderGeometry(0.0025, 0.0025, 0.06, 6),
      new THREE.MeshStandardMaterial({ color: 0xcbd5dc, metalness: 0.9, roughness: 0.2 }),
    );
    needle.position.set(0, -0.26, 0.15);
    needle.rotation.x = Math.PI / 2;
    this.heldSyringe.add(needle);
    this.heldSyringe.visible = false;
    this.vet.rightForearm.add(this.heldSyringe);

    // Hand-held Vitamin Bottle handed to owners by Veterinarian
    this.heldVitamin = new THREE.Group();
    const vBody = new THREE.Mesh(
      new THREE.CylinderGeometry(0.044, 0.044, 0.14, 14),
      new THREE.MeshStandardMaterial({ map: this.cTex.vitaminLabelMap, roughness: 0.35 }),
    );
    vBody.position.set(0, -0.26, 0.06);
    this.heldVitamin.add(vBody);
    const vCap = new THREE.Mesh(
      new THREE.CylinderGeometry(0.036, 0.036, 0.028, 12),
      new THREE.MeshStandardMaterial({ color: 0x269966, roughness: 0.4 }),
    );
    vCap.position.set(0, -0.18, 0.06);
    this.heldVitamin.add(vCap);
    this.heldVitamin.visible = false;
    this.vet.rightForearm.add(this.heldVitamin);

    // Red walking leash connecting Jaime's hand to the cat's collar
    this.leashGeo = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]);
    this.leashLine = new THREE.Line(
      this.leashGeo,
      new THREE.LineBasicMaterial({ color: 0xc6322d, linewidth: 2 }),
    );
    this.leashLine.visible = false;
    this.scene.add(this.leashLine);

    if (!this.isSoftwareGl) {
      this.renderer.compile(this.scene, this.camera);
    }

    this.resizeObserver = new ResizeObserver(() => this.handleResize());
    this.resizeObserver.observe(container);

    this.applyState(0, true);
    this.emitSnapshot(true);
    this.lastFrameMs = performance.now();
    this.scheduleNext();
  }

  private handleContextLost = (e: Event) => {
    e.preventDefault();
    this.pause();
    this.onWebglLost();
  };

  private handleResize() {
    if (this.disposed) return;
    const w = Math.max(320, this.container.clientWidth || window.innerWidth);
    const h = Math.max(240, this.container.clientHeight || window.innerHeight);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
  }

  private afterDraw(fn: () => void) {
    const gl = this.renderer.getContext() as WebGL2RenderingContext | null;
    if (gl && typeof gl.fenceSync === 'function') {
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (this.disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const st = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (st === gl.UNSIGNALED) {
          this.frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          this.frameId = window.setTimeout(fn, 80);
        }
      };
      this.frameId = window.setTimeout(poll, 5);
    } else {
      this.frameId = window.setTimeout(fn, 80);
    }
  }

  private scheduleNext() {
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
    const dt = Math.min(0.08, Math.max(0.001, (now - this.lastFrameMs) / 1000));
    this.lastFrameMs = now;

    if (this.isPlaying) {
      this.storyTime += dt;
      if (this.storyTime >= CAT_DURATION) {
        this.storyTime = CAT_DURATION;
        this.isPlaying = false;
        this.isEnded = true;
        this.audio.updateAmbience(false, false);
        this.emitSnapshot(true);
      }
      this.triggerTimelineAudio(this.storyTime);
    }

    this.applyState(dt, false);
    this.renderer.render(this.scene, this.camera);

    if (this.isPlaying && now - this.lastUiNotify > 140) {
      this.emitSnapshot(false);
    }
    this.scheduleNext();
  };

  private triggerTimelineAudio(t: number) {
    for (const cue of CAT_SFX_CUES) {
      if (!this.firedSfx.has(cue.id) && t >= cue.time && t <= cue.time + 1.4) {
        this.firedSfx.add(cue.id);
        this.audio.playSfx(cue.type);
      }
    }
    const sub = getActiveCatSubtitle(t);
    const subId = sub ? sub.id : '';
    if (subId !== this.lastSubtitleId) {
      this.lastSubtitleId = subId;
      if (sub) this.audio.speak(sub.text, sub.voiceRole);
      this.emitSnapshot(true);
    }
  }

  private applyState(dt: number, snapCam: boolean) {
    const st = evaluateCatStoryAt(this.storyTime);
    const interiorBlend = st.zone === 'interior' ? 1 : 0;
    const isVet = st.zone === 'vet';

    // Raise reflection intensity slightly inside vet clinic so stainless steel, glass & glazed tiles gleam sharply while dark corners stay dark
    this.scene.environmentIntensity = isVet ? 0.28 : 0.14;
    this.world.updateAtmosphere(st.dayProgress, interiorBlend, isVet, this.storyTime);
    this.world.frontDoorPivot.rotation.y = st.frontDoorOpen * 1.42;
    this.world.backDoorPivot.rotation.y = st.backDoorOpen * -1.42;
    this.world.maticoLooseLeaves.forEach((lf) => {
      lf.visible = !st.maticoLeavesPicked;
    });
    this.world.catFoodMesh.scale.y = Math.max(0.2, st.catFoodLevel);
    this.world.catWaterMesh.scale.y = Math.max(0.25, st.catWaterLevel);
    this.world.tableVitaminBottle.visible = !st.holdingVitamin;

    this.heldLeaves.visible = st.holdingLeaves;
    this.heldSyringe.visible = st.holdingSyringe;
    this.heldVitamin.visible = st.holdingVitamin;

    // Exact real-time lip sync driven by Web Speech utterance callbacks
    const speaker = this.audio.getActiveSpeaker();
    const open = this.audio.getSpeechMouthOpen();
    st.jaime.mouthOpen = speaker === 'jaime' ? open : 0;
    st.mom.mouthOpen = speaker === 'mom' ? open : 0;
    st.vet.mouthOpen = speaker === 'vet' ? open : 0;

    // Velocity-coupled natural gait synchronization: stride phase tracks true horizontal displacement so paws/shoes never slide!
    const eps = 0.04;
    const prevSt = evaluateCatStoryAt(Math.max(0, this.storyTime - eps));
    const nextSt = evaluateCatStoryAt(Math.min(CAT_DURATION, this.storyTime + eps));
    const span = Math.max(0.01, Math.min(CAT_DURATION, this.storyTime + eps) - Math.max(0, this.storyTime - eps));

    const driveGait = (
      key: keyof typeof this.gaitPhase,
      cur: { x: number; z: number; visible: boolean; walkSpeed: number; stridePhase?: number; strideAmp?: number },
      prev: { x: number; z: number; visible: boolean },
      next: { x: number; z: number; visible: boolean },
      radPerMeter: number,
      maxNaturalSpeed: number,
    ) => {
      if (!cur.visible || !prev.visible || !next.visible || cur.walkSpeed < 0.1) {
        this.gaitAmp[key] = THREE.MathUtils.lerp(this.gaitAmp[key], 0, 1 - Math.exp(-10 * Math.max(dt, 0.016)));
        cur.stridePhase = this.gaitPhase[key];
        cur.strideAmp = this.gaitAmp[key];
        return 0;
      }
      const dist = Math.hypot(next.x - prev.x, next.z - prev.z);
      // Ignore scene-cut teleports (> 3.2 m/s jumps)
      const speed = dist / span;
      if (speed > 3.2 || speed < 0.04) {
        this.gaitAmp[key] = THREE.MathUtils.lerp(this.gaitAmp[key], 0, 1 - Math.exp(-10 * Math.max(dt, 0.016)));
        cur.stridePhase = this.gaitPhase[key];
        cur.strideAmp = this.gaitAmp[key];
        return 0;
      }
      const phaseRate = speed * radPerMeter;
      if (this.isPlaying && dt > 0) {
        this.gaitPhase[key] += phaseRate * dt;
      }
      const targetAmp = THREE.MathUtils.clamp(speed / maxNaturalSpeed, 0.35, 1.15);
      this.gaitAmp[key] = snapCam
        ? targetAmp
        : THREE.MathUtils.lerp(this.gaitAmp[key], targetAmp, 1 - Math.exp(-12 * Math.max(dt, 0.016)));
      cur.stridePhase = this.gaitPhase[key];
      cur.strideAmp = this.gaitAmp[key];
      cur.walkSpeed = phaseRate;
      return speed;
    };

    const catSpeed = driveGait('cat', st.cat, prevSt.cat, nextSt.cat, 13.0, 0.72);
    const jaimeSpeed = driveGait('jaime', st.jaime, prevSt.jaime, nextSt.jaime, 4.45, 1.25);
    const momSpeed = driveGait('mom', st.mom, prevSt.mom, nextSt.mom, 4.65, 1.2);
    driveGait('vet', st.vet, prevSt.vet, nextSt.vet, 4.65, 1.2);
    driveGait('dobi', st.dobi, prevSt.dobi, nextSt.dobi, 11.2, 0.85);

    this.cat.update(st.cat, this.storyTime);
    this.jaime.update(st.jaime, this.storyTime);
    this.mom.update(st.mom, this.storyTime);
    this.vet.update(st.vet, this.storyTime);
    this.dobi.update(st.dobi, this.storyTime, this.pTex);

    // Update walking leash between Jaime's hand and cat's collar
    this.leashLine.visible = st.leashVisible;
    if (st.leashVisible) {
      this.jaime.rightForearm.getWorldPosition(_leashA);
      _leashA.y -= 0.16;
      this.cat.collarRingWorld.getWorldPosition(_leashB);
      const posAttr = this.leashGeo.attributes.position as THREE.BufferAttribute;
      posAttr.setXYZ(0, _leashA.x, _leashA.y, _leashA.z);
      posAttr.setXYZ(1, _leashB.x, _leashB.y, _leashB.z);
      posAttr.needsUpdate = true;
    }

    // Surface-aware footsteps synchronized tightly to real movement speed!
    if (this.isPlaying) {
      const surface = st.zone === 'interior' ? 'wood' : st.zone === 'vet' ? 'tile' : st.zone === 'street' ? 'stone' : 'grass';
      const nowMs = performance.now();
      if (jaimeSpeed > 0.18) {
        const interval = THREE.MathUtils.clamp((Math.PI / (jaimeSpeed * 4.45)) * 1000, 320, 760);
        if (nowMs - this.lastStepJaime > interval) {
          this.lastStepJaime = nowMs;
          this.audio.triggerFootstep(true, surface);
        }
      }
      if (momSpeed > 0.18) {
        const interval = THREE.MathUtils.clamp((Math.PI / (momSpeed * 4.65)) * 1000, 320, 760);
        if (nowMs - this.lastStepMom > interval) {
          this.lastStepMom = nowMs;
          this.audio.triggerFootstep(true, surface);
        }
      }
      if (catSpeed > 0.14 && st.cat.sitBlend < 0.6 && st.cat.sleepBlend < 0.6) {
        const interval = THREE.MathUtils.clamp((Math.PI / (catSpeed * 13.0)) * 1000, 220, 560);
        if (nowMs - this.lastStepCat > interval) {
          this.lastStepCat = nowMs;
          this.audio.triggerFootstep(false, surface);
        }
      }
    }

    this.audio.updateAmbience(st.zone === 'interior' || st.zone === 'vet', this.isPlaying);

    _camGoal.set(st.camPos[0], st.camPos[1], st.camPos[2]);
    _tgtGoal.set(st.camTarget[0], st.camTarget[1], st.camTarget[2]);
    const isCut = st.camCut !== this.lastCut;
    if (snapCam || isCut) {
      this.camera.position.copy(_camGoal);
      this.currentTarget.copy(_tgtGoal);
      this.lastCut = st.camCut;
    } else {
      const alpha = 1 - Math.exp(-3.4 * dt);
      this.camera.position.lerp(_camGoal, alpha);
      this.currentTarget.lerp(_tgtGoal, alpha);
    }
    this.camera.lookAt(this.currentTarget);
  }

  private emitSnapshot(force: boolean) {
    const now = performance.now();
    if (!force && now - this.lastUiNotify < 110) return;
    this.lastUiNotify = now;
    const sub = getActiveCatSubtitle(this.storyTime);
    this.onSnapshot({
      time: this.storyTime,
      duration: CAT_DURATION,
      isPlaying: this.isPlaying,
      isEnded: this.isEnded,
      chapter: getActiveCatChapter(this.storyTime),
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
    if (this.isEnded) this.restart();
    this.isPlaying = true;
    const sub = getActiveCatSubtitle(this.storyTime);
    if (sub && sub.id !== this.lastSubtitleId) {
      this.lastSubtitleId = sub.id;
      this.audio.speak(sub.text, sub.voiceRole);
    }
    this.emitSnapshot(true);
  }

  public pause() {
    this.isPlaying = false;
    this.audio.stopSpeech();
    this.audio.updateAmbience(false, false);
    this.emitSnapshot(true);
  }

  public togglePlay() {
    if (this.isPlaying) this.pause();
    else this.play();
  }

  public restart() {
    this.audio.unlock();
    this.storyTime = 0;
    this.isEnded = false;
    this.lastCut = '';
    this.lastSubtitleId = '';
    this.firedSfx.clear();
    this.gaitPhase = { cat: 0, jaime: 0, mom: 0, vet: 0, dobi: 0 };
    this.gaitAmp = { cat: 0, jaime: 0, mom: 0, vet: 0, dobi: 0 };
    this.audio.stopMusic();
    this.audio.stopSpeech();
    this.isPlaying = true;
    this.applyState(0, true);
    this.emitSnapshot(true);
  }

  public seek(time: number) {
    const target = Math.max(0, Math.min(CAT_DURATION, time));
    this.storyTime = target;
    this.isEnded = target >= CAT_DURATION;
    this.lastCut = '';
    this.lastSubtitleId = '';
    this.gaitPhase = { cat: 0, jaime: 0, mom: 0, vet: 0, dobi: 0 };
    this.gaitAmp = { cat: 0, jaime: 0, mom: 0, vet: 0, dobi: 0 };
    this.audio.stopSpeech();
    this.firedSfx.clear();
    for (const cue of CAT_SFX_CUES) {
      if (cue.time < target - 0.5) this.firedSfx.add(cue.id);
    }
    this.applyState(0, true);
    this.emitSnapshot(true);
  }

  public setMuted(muted: boolean) {
    this.audio.setMuted(muted);
  }

  public dispose() {
    this.disposed = true;
    cancelAnimationFrame(this.frameId);
    window.clearTimeout(this.frameId);
    this.resizeObserver.disconnect();
    this.renderer.domElement.removeEventListener('webglcontextlost', this.handleContextLost);
    this.audio.dispose();
    this.pTex.dispose();
    this.cTex.dispose();
    this.renderer.dispose();
    if (this.renderer.domElement.parentNode === this.container) {
      this.container.removeChild(this.renderer.domElement);
    }
  }
}

export { CAT_SUBTITLES };
