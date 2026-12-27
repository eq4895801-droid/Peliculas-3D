import type { PuppySfxType, PuppyVoiceRole } from './puppyTypes';

/**
 * Louder cinema audio engine for Movie 2 ("El Perrito Blanco"):
 * - Boosted master gain (2.45) through clean limiter compressor
 * - Auto-ducks ambient wind/rain/music while characters are speaking so MALE & FEMALE voices pop loudly!
 * - Added Foley for brass doorknob latch, sponge scrubbing, shower rinse spray, and warm hairdryer whoosh.
 */
export class PuppyAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private windGain: GainNode | null = null;
  private rainGain: GainNode | null = null;
  private muted = false;
  private unlocked = false;
  private isSpeaking = false;
  private activeSpeaker: 'son' | 'mom' | 'daughter' | null = null;
  private speechStartMs = 0;

  private maleVoices: SpeechSynthesisVoice[] = [];
  private verifiedFemaleVoices: SpeechSynthesisVoice[] = [];
  private fallbackFemaleVoices: SpeechSynthesisVoice[] = [];
  private allSpanishVoices: SpeechSynthesisVoice[] = [];
  private voicesLoaded = false;
  private voicesHandler: (() => void) | null = null;
  private lastSpokenKey = '';
  private lastSpokenAt = 0;

  private musicTimers: number[] = [];
  private musicActive = false;

  constructor() {
    this.initVoices();
  }

  public getActiveSpeaker(): 'son' | 'mom' | 'daughter' | null {
    if (!this.isSpeaking || this.muted) return null;
    return this.activeSpeaker;
  }

  public getSpeechMouthOpen(): number {
    if (!this.isSpeaking || this.muted || !this.activeSpeaker) return 0;
    const elapsed = (performance.now() - this.speechStartMs) / 1000;
    // Crisp natural syllable articulation while voice is actually playing
    return Math.max(0.08, Math.abs(Math.sin(elapsed * 13.5)) * 0.72 + Math.abs(Math.sin(elapsed * 7.2)) * 0.25);
  }

  private refreshVoices() {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    const voices = window.speechSynthesis.getVoices();
    if (!voices.length) return;
    const es = voices.filter((v) => v.lang.toLowerCase().startsWith('es'));
    this.allSpanishVoices = es.length ? es : voices;

    const maleRegex =
      /\b(jorge|juan|diego|pablo|carlos|pedro|enrique|miguel|raul|raúl|alvaro|álvaro|mateo|male|hombre|man|boy|masculin\w*|andres|andrés|sergio|alonso|tomas|tomás|manuel|luis|antonio|javier|fernando|roberto|gonzalo|alberto|oscar|óscar|nicolas|nicolás|luciano|alejandro|eduardo|francisco|david|daniel|hector|héctor|rafael|arturo|gustavo|mario|victor|víctor|emilio|ivan|iván|ruben|rubén|gerardo|mauricio|lorenzo|sebastian|sebastián|santiago|gabriel|guillermo|ramon|ramón|ernesto|julio|angel|ángel|marco|marcos|cesar|césar|jose|josé|felipe|rodrigo|jaime|jesus|jesús|hernan|hernán|tadeo|marcelo|federico|alex)\b/i;

    // Strictly real woman names & explicit female labels (NO generic "Google español" here!)
    const namedFemaleRegex =
      /\b(female|mujer|femenin\w*|woman|girl|monica|mónica|paulina|lucia|lucía|sabina|helena|laura|conchita|penelope|penélope|sofia|sofía|mia|mía|camila|isabella|valentina|elvira|dalia|paloma|salome|salomé|beatriz|marisol|rosa|carmen|francisca|esperanza|lupe|elena|clara|daniela|jimena|natalia|valeria|fernanda|alejandra|victoria|carolina|mariana|paula|sara|ana|ines|inés|silvia|irene|raquel|alicia|marta|nuria|alba|rocio|rocío|pilar|teresa|julia|diana|claudia|adriana|karla|lupita|fabiola|lorena|sandra|karen|belen|belén|emilia|martina|gabriela|andrea|maria|maría|patricia|veronica|verónica|catalina|soledad|angelica|angélica|estefania|estefanía|ariana|renata|ximena|estrella|abril|hilda|karina|paola|margarita|belkys|ramona|yolanda|tania|lola|celia|nora|noelia|eva|susana|begoña|amparo|mariluz|zira|samantha|jenny|aria|nova)\b/i;

    const getGender = (v: SpeechSynthesisVoice) =>
      ((v as SpeechSynthesisVoice & { gender?: string }).gender || '').toLowerCase();

    this.maleVoices = this.allSpanishVoices.filter((v) => {
      const n = v.name.toLowerCase();
      const g = getGender(v);
      return g === 'male' || (maleRegex.test(n) && !namedFemaleRegex.test(n));
    });

    // 100% verified female Spanish voices (explicit gender='female' or real woman's name)
    this.verifiedFemaleVoices = this.allSpanishVoices.filter((v) => {
      const n = v.name.toLowerCase();
      const g = getGender(v);
      if (g === 'male') return false;
      return g === 'female' || (namedFemaleRegex.test(n) && !maleRegex.test(n));
    });

    // Fallback ONLY if zero named female voices exist: prefer es-US ("Google español de Estados Unidos")
    // because generic es-ES ("Google español") is male on several Chrome platforms!
    const nonMale = this.allSpanishVoices.filter((v) => {
      const n = v.name.toLowerCase();
      const g = getGender(v);
      return g !== 'male' && !maleRegex.test(n);
    });
    const esUsFirst = [
      ...nonMale.filter((v) => /es[-_]us/i.test(v.lang) || /estados unidos/i.test(v.name)),
      ...nonMale.filter((v) => /es[-_](mx|ar|co|cl|pe|ve)/i.test(v.lang)),
      ...nonMale.filter((v) => !/es[-_](us|mx|ar|co|cl|pe|ve)/i.test(v.lang)),
    ];
    this.fallbackFemaleVoices = esUsFirst;
    this.voicesLoaded = true;
  }

  private initVoices() {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    const load = () => this.refreshVoices();
    this.voicesHandler = load;
    load();
    window.speechSynthesis.addEventListener('voiceschanged', load);
  }

  public unlock() {
    if (this.unlocked) {
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return;
    }
    this.unlocked = true;
    try {
      const AudioCtx =
        window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();

      const comp = this.ctx.createDynamicsCompressor();
      comp.threshold.value = -10;
      comp.knee.value = 10;
      comp.ratio.value = 4.5;
      comp.attack.value = 0.004;
      comp.release.value = 0.14;
      comp.connect(this.ctx.destination);

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.muted ? 0 : 2.45;
      this.masterGain.connect(comp);

      const sr = this.ctx.sampleRate;
      const len = sr * 3;
      this.noiseBuffer = this.ctx.createBuffer(1, len, sr);
      const data = this.noiseBuffer.getChannelData(0);
      let b0 = 0;
      for (let i = 0; i < len; i++) {
        const w = Math.random() * 2 - 1;
        b0 = 0.96 * b0 + w * 0.08;
        data[i] = Math.max(-1, Math.min(1, w * 0.45 + b0 * 2.2));
      }

      const windSrc = this.ctx.createBufferSource();
      windSrc.buffer = this.noiseBuffer;
      windSrc.loop = true;
      const windFilter = this.ctx.createBiquadFilter();
      windFilter.type = 'lowpass';
      windFilter.frequency.value = 340;
      this.windGain = this.ctx.createGain();
      this.windGain.gain.value = 0.03;
      windSrc.connect(windFilter).connect(this.windGain).connect(this.masterGain);
      windSrc.start();

      const rainSrc = this.ctx.createBufferSource();
      rainSrc.buffer = this.noiseBuffer;
      rainSrc.loop = true;
      const rainFilter = this.ctx.createBiquadFilter();
      rainFilter.type = 'bandpass';
      rainFilter.frequency.value = 1650;
      rainFilter.Q.value = 0.65;
      this.rainGain = this.ctx.createGain();
      this.rainGain.gain.value = 0.0;
      rainSrc.connect(rainFilter).connect(this.rainGain).connect(this.masterGain);
      rainSrc.start();
    } catch {
      // Audio unavailable
    }
  }

  public setMuted(m: boolean) {
    this.muted = m;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(m ? 0 : 2.45, this.ctx.currentTime, 0.05);
    }
    if (m) this.stopSpeech();
  }

  public updateAmbience(rainIntensity: number, interiorView: number, isPlaying: boolean) {
    if (!this.ctx || !this.windGain || !this.rainGain) return;
    const now = this.ctx.currentTime;
    if (!isPlaying || this.muted) {
      this.windGain.gain.setTargetAtTime(0, now, 0.12);
      this.rainGain.gain.setTargetAtTime(0, now, 0.12);
      return;
    }
    const duck = this.isSpeaking ? 0.3 : 1.0;
    const indoorDamp = 1 - interiorView * 0.58;
    this.windGain.gain.setTargetAtTime((0.045 * indoorDamp + rainIntensity * 0.035) * duck, now, 0.18);
    this.rainGain.gain.setTargetAtTime(rainIntensity * 0.22 * (1 - interiorView * 0.38) * duck, now, 0.18);
  }

  public stopSpeech() {
    this.isSpeaking = false;
    this.activeSpeaker = null;
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // Ignore
      }
    }
  }

  public stopMusic() {
    this.musicActive = false;
    this.musicTimers.forEach((id) => window.clearTimeout(id));
    this.musicTimers = [];
  }

  public speak(text: string, role: PuppyVoiceRole) {
    if (this.muted || typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    if (!this.voicesLoaded || this.verifiedFemaleVoices.length < 2) {
      this.refreshVoices();
    }

    const nowMs = performance.now();
    const key = `${role}:${text}`;
    if (key === this.lastSpokenKey && nowMs - this.lastSpokenAt < 350) return;
    this.lastSpokenKey = key;
    this.lastSpokenAt = nowMs;

    this.stopSpeech();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = 'es-ES';
    utter.volume = 1.0;

    const isMale = role === 'son_excited' || role === 'son_plead' || role === 'son_gentle';
    const isMom = role === 'mom_angry' || role === 'mom_reluctant' || role === 'mom_warm';
    const isDaughter = role === 'daughter_happy';
    const speakerTag: 'son' | 'mom' | 'daughter' | null = isMale
      ? 'son'
      : isMom
        ? 'mom'
        : isDaughter
          ? 'daughter'
          : null;

    const hasVerifiedFemale = this.verifiedFemaleVoices.length > 0;
    const momVoice =
      this.verifiedFemaleVoices[0] ||
      this.fallbackFemaleVoices[0] ||
      this.allSpanishVoices[0] ||
      null;

    if (isMale) {
      utter.voice =
        this.maleVoices[0] ||
        this.allSpanishVoices.find((v) => v.voiceURI !== momVoice?.voiceURI) ||
        this.allSpanishVoices[0] ||
        null;
      if (role === 'son_excited') {
        utter.pitch = this.maleVoices.length ? 1.03 : 0.88;
        utter.rate = 1.12;
      } else if (role === 'son_plead') {
        utter.pitch = this.maleVoices.length ? 1.13 : 0.94;
        utter.rate = 1.16;
      } else {
        utter.pitch = this.maleVoices.length ? 0.96 : 0.85;
        utter.rate = 1.08;
      }
    } else if (isDaughter) {
      // NEVER gamble on generic/unlabeled voices (like Google español es-ES which can be MALE!).
      // Only switch to a second voice if it is a 100% VERIFIED named female voice.
      const secondVerifiedFemale =
        this.verifiedFemaleVoices.find((v) => v.voiceURI !== momVoice?.voiceURI) || null;
      utter.voice = secondVerifiedFemale || momVoice;
      // Guaranteed unmistakable young woman register (clearly feminine & clearly distinct from Mom!)
      utter.pitch = secondVerifiedFemale ? 1.18 : hasVerifiedFemale ? 1.32 : 1.38;
      utter.rate = secondVerifiedFemale ? 1.08 : 1.1;
    } else if (isMom) {
      utter.voice = momVoice;
      // Warm mature adult woman register (clearly female, lower than daughter!)
      if (role === 'mom_angry') {
        utter.pitch = hasVerifiedFemale ? 1.0 : 1.14;
        utter.rate = 1.14;
      } else if (role === 'mom_reluctant') {
        utter.pitch = hasVerifiedFemale ? 0.93 : 1.04;
        utter.rate = 1.02;
      } else {
        utter.pitch = hasVerifiedFemale ? 0.96 : 1.08;
        utter.rate = 1.0;
      }
    } else {
      utter.voice = momVoice;
      utter.pitch = hasVerifiedFemale ? 1.0 : 1.12;
      utter.rate = 1.08;
    }

    // Match utterance lang to the chosen voice so the browser honors the selected female voice accurately
    if (utter.voice?.lang) {
      utter.lang = utter.voice.lang;
    }

    // Exact start/end lip-sync — mouth NEVER flaps before voice starts or after it finishes!
    utter.onstart = () => {
      this.isSpeaking = true;
      this.activeSpeaker = speakerTag;
      this.speechStartMs = performance.now();
    };
    utter.onend = () => {
      if (this.activeSpeaker === speakerTag || !speakerTag) {
        this.isSpeaking = false;
        this.activeSpeaker = null;
      }
    };
    utter.onerror = () => {
      this.isSpeaking = false;
      this.activeSpeaker = null;
    };

    try {
      window.speechSynthesis.speak(utter);
    } catch {
      this.isSpeaking = false;
      this.activeSpeaker = null;
    }
  }

  public triggerFootstep(isHuman: boolean, surface: 'grass' | 'sidewalk' | 'wood' | 'tile') {
    if (!this.ctx || !this.masterGain || !this.noiseBuffer || this.muted) return;
    const now = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = surface === 'wood' || surface === 'tile' ? 'bandpass' : 'lowpass';
    filter.frequency.value =
      surface === 'tile'
        ? isHuman
          ? 1240
          : 1950
        : surface === 'wood'
          ? isHuman
            ? 290
            : 540
          : surface === 'sidewalk'
            ? isHuman
              ? 820
              : 1300
            : 390;
    filter.Q.value = surface === 'tile' ? 1.8 : 0.9;
    const g = this.ctx.createGain();
    const vol = isHuman
      ? surface === 'tile'
        ? 0.088
        : surface === 'wood'
          ? 0.095
          : surface === 'sidewalk'
            ? 0.08
            : 0.055
      : surface === 'tile'
        ? 0.042
        : surface === 'wood'
          ? 0.036
          : 0.028;
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(vol, now + 0.008);
    g.gain.exponentialRampToValueAtTime(0.001, now + (isHuman ? 0.095 : 0.05));
    src.connect(filter).connect(g).connect(this.masterGain);
    src.start(now, Math.random() * 1.5, 0.12);
  }

  public playSfx(type: PuppySfxType) {
    if (!this.ctx || !this.masterGain || !this.noiseBuffer || this.muted) return;
    const now = this.ctx.currentTime;

    if (type === 'door_latch') {
      // Realistic metallic doorknob handle click-clack!
      for (let i = 0; i < 2; i++) {
        const t0 = now + i * 0.11;
        const osc = this.ctx.createOscillator();
        osc.type = 'square';
        osc.frequency.setValueAtTime(i === 0 ? 1120 : 880, t0);
        osc.frequency.exponentialRampToValueAtTime(420, t0 + 0.045);
        const filt = this.ctx.createBiquadFilter();
        filt.type = 'bandpass';
        filt.frequency.value = 1400;
        filt.Q.value = 2.0;
        const g = this.ctx.createGain();
        g.gain.setValueAtTime(0.14, t0);
        g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.055);
        osc.connect(filt).connect(g).connect(this.masterGain);
        osc.start(t0);
        osc.stop(t0 + 0.06);
      }
      return;
    }

    if (type === 'door_open') {
      const osc = this.ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(165, now);
      osc.frequency.exponentialRampToValueAtTime(82, now + 0.18);
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.2, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
      osc.connect(g).connect(this.masterGain);
      osc.start(now);
      osc.stop(now + 0.22);
      return;
    }

    if (type === 'sponge_scrub') {
      // Sudsy foamy circular sponge scrubbing swishes
      for (let i = 0; i < 4; i++) {
        const t0 = now + i * 0.42;
        const src = this.ctx.createBufferSource();
        src.buffer = this.noiseBuffer;
        const filt = this.ctx.createBiquadFilter();
        filt.type = 'bandpass';
        filt.frequency.setValueAtTime(1400 + (i % 2) * 520, t0);
        filt.Q.value = 1.2;
        const g = this.ctx.createGain();
        g.gain.setValueAtTime(0.001, t0);
        g.gain.linearRampToValueAtTime(0.15, t0 + 0.08);
        g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.34);
        src.connect(filt).connect(g).connect(this.masterGain);
        src.start(t0, Math.random() * 1.4, 0.38);
      }
      return;
    }

    if (type === 'shower_rinse') {
      // Continuous warm rinsing showerhead spray (3.4s)
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      src.loop = true;
      const filt = this.ctx.createBiquadFilter();
      filt.type = 'bandpass';
      filt.frequency.value = 2150;
      filt.Q.value = 0.7;
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.18, now + 0.25);
      g.gain.setValueAtTime(0.18, now + 2.9);
      g.gain.exponentialRampToValueAtTime(0.001, now + 3.4);
      src.connect(filt).connect(g).connect(this.masterGain);
      src.start(now);
      src.stop(now + 3.5);
      return;
    }

    if (type === 'hairdryer_hum') {
      // Soft realistic warm blow-dryer rushing air & gentle motor hum (3.8s)
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      src.loop = true;
      const filt = this.ctx.createBiquadFilter();
      filt.type = 'bandpass';
      filt.frequency.value = 920;
      filt.Q.value = 0.9;
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.17, now + 0.3);
      g.gain.setValueAtTime(0.17, now + 3.2);
      g.gain.exponentialRampToValueAtTime(0.001, now + 3.8);
      src.connect(filt).connect(g).connect(this.masterGain);
      src.start(now);
      src.stop(now + 3.9);

      const motor = this.ctx.createOscillator();
      motor.type = 'triangle';
      motor.frequency.value = 210;
      const mg = this.ctx.createGain();
      mg.gain.setValueAtTime(0.001, now);
      mg.gain.linearRampToValueAtTime(0.055, now + 0.3);
      mg.gain.setValueAtTime(0.055, now + 3.2);
      mg.gain.exponentialRampToValueAtTime(0.001, now + 3.8);
      motor.connect(mg).connect(this.masterGain);
      motor.start(now);
      motor.stop(now + 3.9);
      return;
    }

    if (type === 'puppy_whimper') {
      for (let i = 0; i < 3; i++) {
        const t0 = now + i * 0.54;
        const osc = this.ctx.createOscillator();
        osc.type = 'triangle';
        const fStart = 760 + (i % 2) * 85;
        osc.frequency.setValueAtTime(fStart * 0.92, t0);
        osc.frequency.linearRampToValueAtTime(fStart, t0 + 0.08);
        osc.frequency.exponentialRampToValueAtTime(510 + i * 25, t0 + 0.4);
        const lfo = this.ctx.createOscillator();
        const lfoG = this.ctx.createGain();
        lfo.frequency.value = 18;
        lfoG.gain.value = 18;
        lfo.connect(lfoG).connect(osc.frequency);
        lfo.start(t0);
        lfo.stop(t0 + 0.42);
        const filt = this.ctx.createBiquadFilter();
        filt.type = 'bandpass';
        filt.frequency.value = 980;
        filt.Q.value = 1.6;
        const g = this.ctx.createGain();
        g.gain.setValueAtTime(0.001, t0);
        g.gain.linearRampToValueAtTime(0.18, t0 + 0.06);
        g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.42);
        osc.connect(filt).connect(g).connect(this.masterGain);
        osc.start(t0);
        osc.stop(t0 + 0.44);
      }
      return;
    }

    if (type === 'puppy_happy_bark') {
      for (let i = 0; i < 2; i++) {
        const t0 = now + i * 0.22;
        const osc = this.ctx.createOscillator();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(520 + i * 40, t0);
        osc.frequency.exponentialRampToValueAtTime(280, t0 + 0.14);
        const filt = this.ctx.createBiquadFilter();
        filt.type = 'bandpass';
        filt.frequency.value = 920;
        filt.Q.value = 1.4;
        const g = this.ctx.createGain();
        g.gain.setValueAtTime(0.001, t0);
        g.gain.linearRampToValueAtTime(0.24, t0 + 0.02);
        g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.15);
        osc.connect(filt).connect(g).connect(this.masterGain);
        osc.start(t0);
        osc.stop(t0 + 0.16);
      }
      return;
    }

    if (type === 'trash_rustle') {
      for (let i = 0; i < 3; i++) {
        const t0 = now + i * 0.22;
        const src = this.ctx.createBufferSource();
        src.buffer = this.noiseBuffer;
        const filt = this.ctx.createBiquadFilter();
        filt.type = 'highpass';
        filt.frequency.value = 1200 + i * 380;
        const g = this.ctx.createGain();
        g.gain.setValueAtTime(0.001, t0);
        g.gain.linearRampToValueAtTime(0.16, t0 + 0.04);
        g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.2);
        src.connect(filt).connect(g).connect(this.masterGain);
        src.start(t0, Math.random() * 1.4, 0.22);
      }
      return;
    }

    if (type === 'thunder_distant') {
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const filt = this.ctx.createBiquadFilter();
      filt.type = 'lowpass';
      filt.frequency.setValueAtTime(220, now);
      filt.frequency.exponentialRampToValueAtTime(68, now + 2.4);
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.55, now + 0.18);
      g.gain.exponentialRampToValueAtTime(0.001, now + 2.6);
      src.connect(filt).connect(g).connect(this.masterGain);
      src.start(now, 0, 2.7);
      return;
    }

    if (type === 'bath_splash') {
      for (let i = 0; i < 3; i++) {
        const t0 = now + i * 0.34;
        const src = this.ctx.createBufferSource();
        src.buffer = this.noiseBuffer;
        const filt = this.ctx.createBiquadFilter();
        filt.type = 'bandpass';
        filt.frequency.setValueAtTime(950 + i * 240, t0);
        filt.Q.value = 0.85;
        const g = this.ctx.createGain();
        g.gain.setValueAtTime(0.001, t0);
        g.gain.linearRampToValueAtTime(0.2, t0 + 0.05);
        g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.32);
        src.connect(filt).connect(g).connect(this.masterGain);
        src.start(t0, Math.random() * 1.4, 0.35);
      }
      return;
    }

    if (type === 'eating_kibble') {
      for (let i = 0; i < 6; i++) {
        const t0 = now + i * 0.22;
        const src = this.ctx.createBufferSource();
        src.buffer = this.noiseBuffer;
        const filt = this.ctx.createBiquadFilter();
        filt.type = 'bandpass';
        filt.frequency.value = 2100 + (i % 3) * 350;
        filt.Q.value = 2.1;
        const g = this.ctx.createGain();
        g.gain.setValueAtTime(0.001, t0);
        g.gain.linearRampToValueAtTime(0.18, t0 + 0.015);
        g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.09);
        src.connect(filt).connect(g).connect(this.masterGain);
        src.start(t0, Math.random() * 1.5, 0.1);
      }
      return;
    }

    if (type === 'finale_music') {
      this.startFinaleMusic();
    }
  }

  private startFinaleMusic() {
    if (this.musicActive || !this.ctx || !this.masterGain || this.muted) return;
    this.musicActive = true;
    const chords = [
      [261.63, 329.63, 392.0, 523.25],
      [220.0, 261.63, 329.63, 440.0],
      [174.61, 220.0, 261.63, 349.23],
      [196.0, 246.94, 293.66, 392.0],
      [261.63, 329.63, 392.0, 523.25],
    ];
    let step = 0;
    const playChord = () => {
      if (!this.musicActive || !this.ctx || !this.masterGain) return;
      const notes = chords[step % chords.length];
      const now = this.ctx.currentTime;
      const duck = this.isSpeaking ? 0.35 : 1.0;
      notes.forEach((freq, idx) => {
        if (!this.ctx || !this.masterGain) return;
        const t0 = now + idx * 0.22;
        const osc = this.ctx.createOscillator();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, t0);
        const g = this.ctx.createGain();
        g.gain.setValueAtTime(0.001, t0);
        g.gain.linearRampToValueAtTime(0.1 * duck, t0 + 0.05);
        g.gain.exponentialRampToValueAtTime(0.001, t0 + 2.3);
        osc.connect(g).connect(this.masterGain);
        osc.start(t0);
        osc.stop(t0 + 2.4);
      });
      step++;
      if (step < 8) {
        this.musicTimers.push(window.setTimeout(playChord, 2500));
      } else {
        this.musicActive = false;
      }
    };
    playChord();
  }

  public dispose() {
    this.stopMusic();
    this.stopSpeech();
    if (this.voicesHandler && typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.removeEventListener('voiceschanged', this.voicesHandler);
      this.voicesHandler = null;
    }
    try {
      this.ctx?.close();
    } catch {
      // Ignore
    }
    this.ctx = null;
  }
}
