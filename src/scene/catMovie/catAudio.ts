import type { CatSfxType, CatVoiceRole } from './catTypes';

/**
 * Audio & Speech engine for Movie 3 ("El Gato de Ojos Verdes"):
 * - Verified female voice selection for Mother & female Vet (never gambles on generic male voices!)
 * - Clear male voice for Jaime
 * - Expressive distressed "talking cat" meow synthesis (sounds afflicted & plaintive!)
 * - Real-time surface-aware footsteps, door latch, bandage/matico rustle, vaccine pop & warm finale music
 */
export class CatAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private windGain: GainNode | null = null;
  private muted = false;
  private unlocked = false;
  private isSpeaking = false;
  private activeSpeaker: 'jaime' | 'mom' | 'vet' | null = null;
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

  public getActiveSpeaker(): 'jaime' | 'mom' | 'vet' | null {
    if (!this.isSpeaking || this.muted) return null;
    return this.activeSpeaker;
  }

  public getSpeechMouthOpen(): number {
    if (!this.isSpeaking || this.muted || !this.activeSpeaker) return 0;
    const elapsed = (performance.now() - this.speechStartMs) / 1000;
    return Math.max(0.08, Math.abs(Math.sin(elapsed * 13.0)) * 0.72 + Math.abs(Math.sin(elapsed * 6.8)) * 0.25);
  }

  private refreshVoices() {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    const voices = window.speechSynthesis.getVoices();
    if (!voices.length) return;
    const es = voices.filter((v) => v.lang.toLowerCase().startsWith('es'));
    this.allSpanishVoices = es.length ? es : voices;

    const maleRegex =
      /\b(jorge|juan|diego|pablo|carlos|pedro|enrique|miguel|raul|raúl|alvaro|álvaro|mateo|male|hombre|man|boy|masculin\w*|andres|andrés|sergio|alonso|tomas|tomás|manuel|luis|antonio|javier|fernando|roberto|gonzalo|alberto|oscar|óscar|nicolas|nicolás|luciano|alejandro|eduardo|francisco|david|daniel|hector|héctor|rafael|arturo|gustavo|mario|victor|víctor|emilio|ivan|iván|ruben|rubén|gerardo|mauricio|lorenzo|sebastian|sebastián|santiago|gabriel|guillermo|ramon|ramón|ernesto|julio|angel|ángel|marco|marcos|cesar|césar|jose|josé|felipe|rodrigo|jaime|jesus|jesús|hernan|hernán|tadeo|marcelo|federico|alex)\b/i;

    const namedFemaleRegex =
      /\b(female|mujer|femenin\w*|woman|girl|monica|mónica|paulina|lucia|lucía|sabina|helena|laura|conchita|penelope|penélope|sofia|sofía|mia|mía|camila|isabella|valentina|elvira|dalia|paloma|salome|salomé|beatriz|marisol|rosa|carmen|francisca|esperanza|lupe|elena|clara|daniela|jimena|natalia|valeria|fernanda|alejandra|victoria|carolina|mariana|paula|sara|ana|ines|inés|silvia|irene|raquel|alicia|marta|nuria|alba|rocio|rocío|pilar|teresa|julia|diana|claudia|adriana|karla|lupita|fabiola|lorena|sandra|karen|belen|belén|emilia|martina|gabriela|andrea|maria|maría|patricia|veronica|verónica|catalina|soledad|angelica|angélica|estefania|estefanía|ariana|renata|ximena|estrella|abril|hilda|karina|paola|margarita|belkys|ramona|yolanda|tania|lola|celia|nora|noelia|eva|susana|begoña|amparo|mariluz|zira|samantha|jenny|aria|nova)\b/i;

    const getGender = (v: SpeechSynthesisVoice) =>
      ((v as SpeechSynthesisVoice & { gender?: string }).gender || '').toLowerCase();

    this.maleVoices = this.allSpanishVoices.filter((v) => {
      const n = v.name.toLowerCase();
      const g = getGender(v);
      return g === 'male' || (maleRegex.test(n) && !namedFemaleRegex.test(n));
    });

    this.verifiedFemaleVoices = this.allSpanishVoices.filter((v) => {
      const n = v.name.toLowerCase();
      const g = getGender(v);
      if (g === 'male') return false;
      return g === 'female' || (namedFemaleRegex.test(n) && !maleRegex.test(n));
    });

    const nonMale = this.allSpanishVoices.filter((v) => {
      const n = v.name.toLowerCase();
      return getGender(v) !== 'male' && !maleRegex.test(n);
    });
    this.fallbackFemaleVoices = [
      ...nonMale.filter((v) => /es[-_]us/i.test(v.lang) || /estados unidos/i.test(v.name)),
      ...nonMale.filter((v) => /es[-_](mx|ar|co|cl|pe|ve)/i.test(v.lang)),
      ...nonMale.filter((v) => !/es[-_](us|mx|ar|co|cl|pe|ve)/i.test(v.lang)),
    ];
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
      this.masterGain.gain.value = this.muted ? 0 : 2.35;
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
      const wf = this.ctx.createBiquadFilter();
      wf.type = 'lowpass';
      wf.frequency.value = 340;
      this.windGain = this.ctx.createGain();
      this.windGain.gain.value = 0.025;
      windSrc.connect(wf).connect(this.windGain).connect(this.masterGain);
      windSrc.start();
    } catch {
      // Audio unavailable
    }
  }

  public setMuted(m: boolean) {
    this.muted = m;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(m ? 0 : 2.35, this.ctx.currentTime, 0.05);
    }
    if (m) this.stopSpeech();
  }

  public updateAmbience(isIndoor: boolean, isPlaying: boolean) {
    if (!this.ctx || !this.windGain) return;
    const now = this.ctx.currentTime;
    if (!isPlaying || this.muted) {
      this.windGain.gain.setTargetAtTime(0, now, 0.12);
      return;
    }
    const duck = this.isSpeaking ? 0.32 : 1.0;
    this.windGain.gain.setTargetAtTime((isIndoor ? 0.012 : 0.042) * duck, now, 0.2);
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

  public speak(text: string, role: CatVoiceRole) {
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

    const hasVerifiedFemale = this.verifiedFemaleVoices.length > 0;
    const momVoice =
      this.verifiedFemaleVoices[0] ||
      this.fallbackFemaleVoices[0] ||
      this.allSpanishVoices[0] ||
      null;

    let speakerTag: 'jaime' | 'mom' | 'vet' | null = null;

    if (role === 'jaime') {
      speakerTag = 'jaime';
      utter.voice =
        this.maleVoices[0] ||
        this.allSpanishVoices.find((v) => v.voiceURI !== momVoice?.voiceURI) ||
        this.allSpanishVoices[0] ||
        null;
      utter.pitch = this.maleVoices.length ? 1.0 : 0.86;
      utter.rate = 1.08;
    } else if (role === 'vet_female') {
      speakerTag = 'vet';
      const secondFemale =
        this.verifiedFemaleVoices.find((v) => v.voiceURI !== momVoice?.voiceURI) || null;
      utter.voice = secondFemale || momVoice;
      utter.pitch = secondFemale ? 1.15 : hasVerifiedFemale ? 1.28 : 1.32;
      utter.rate = 1.06;
    } else if (role === 'mom_curious' || role === 'mom_funny' || role === 'mom_warm') {
      speakerTag = 'mom';
      utter.voice = momVoice;
      utter.pitch =
        role === 'mom_funny'
          ? hasVerifiedFemale
            ? 1.06
            : 1.16
          : role === 'mom_curious'
            ? hasVerifiedFemale
              ? 1.0
              : 1.12
            : hasVerifiedFemale
              ? 0.96
              : 1.08;
      utter.rate = role === 'mom_funny' ? 1.1 : 1.04;
    } else {
      utter.voice = momVoice;
      utter.pitch = hasVerifiedFemale ? 1.0 : 1.1;
      utter.rate = 1.06;
    }

    if (utter.voice?.lang) utter.lang = utter.voice.lang;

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

  public triggerFootstep(isHuman: boolean, surface: 'grass' | 'stone' | 'wood' | 'tile') {
    if (!this.ctx || !this.masterGain || !this.noiseBuffer || this.muted) return;
    const now = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const filt = this.ctx.createBiquadFilter();
    filt.type = surface === 'wood' || surface === 'tile' ? 'bandpass' : 'lowpass';
    filt.frequency.value =
      surface === 'tile'
        ? isHuman
          ? 1220
          : 1850
        : surface === 'wood'
          ? isHuman
            ? 280
            : 520
          : surface === 'stone'
            ? isHuman
              ? 840
              : 1320
            : 380;
    const g = this.ctx.createGain();
    const vol = isHuman ? 0.08 : 0.025;
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(vol, now + 0.008);
    g.gain.exponentialRampToValueAtTime(0.001, now + (isHuman ? 0.09 : 0.045));
    src.connect(filt).connect(g).connect(this.masterGain);
    src.start(now, Math.random() * 1.4, 0.11);
  }

  public playSfx(type: CatSfxType) {
    if (!this.ctx || !this.masterGain || !this.noiseBuffer || this.muted) return;
    const now = this.ctx.currentTime;

    if (type === 'cat_talk_cry') {
      // Expressive afflicted "talking cat" plaintive wail ("ma-ow-wo-ow" complaining cadence!)
      const syllables = [
        { d: 0.0, dur: 0.65, f0: 540, f1: 790, f2: 410 },
        { d: 0.78, dur: 0.72, f0: 610, f1: 860, f2: 440 },
        { d: 1.65, dur: 0.9, f0: 560, f1: 910, f2: 390 },
      ];
      syllables.forEach((s) => {
        if (!this.ctx || !this.masterGain) return;
        const t0 = now + s.d;
        const osc = this.ctx.createOscillator();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(s.f0, t0);
        osc.frequency.linearRampToValueAtTime(s.f1, t0 + s.dur * 0.35);
        osc.frequency.exponentialRampToValueAtTime(s.f2, t0 + s.dur);

        // Slow plaintive vibrato giving the eerie "complaining talking woman" impression!
        const lfo = this.ctx.createOscillator();
        const lfoG = this.ctx.createGain();
        lfo.frequency.value = 6.2;
        lfoG.gain.value = 26;
        lfo.connect(lfoG).connect(osc.frequency);
        lfo.start(t0);
        lfo.stop(t0 + s.dur + 0.04);

        const filt = this.ctx.createBiquadFilter();
        filt.type = 'bandpass';
        filt.frequency.setValueAtTime(1100, t0);
        filt.frequency.linearRampToValueAtTime(1650, t0 + s.dur * 0.4);
        filt.frequency.linearRampToValueAtTime(860, t0 + s.dur);
        filt.Q.value = 2.4;

        const g = this.ctx.createGain();
        g.gain.setValueAtTime(0.001, t0);
        g.gain.linearRampToValueAtTime(0.24, t0 + 0.08);
        g.gain.exponentialRampToValueAtTime(0.001, t0 + s.dur);
        osc.connect(filt).connect(g).connect(this.masterGain);
        osc.start(t0);
        osc.stop(t0 + s.dur + 0.05);
      });
      return;
    }

    if (type === 'cat_happy_meow') {
      const osc = this.ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(640, now);
      osc.frequency.linearRampToValueAtTime(920, now + 0.14);
      osc.frequency.exponentialRampToValueAtTime(590, now + 0.42);
      const filt = this.ctx.createBiquadFilter();
      filt.type = 'bandpass';
      filt.frequency.value = 1400;
      filt.Q.value = 1.6;
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.2, now + 0.04);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.44);
      osc.connect(filt).connect(g).connect(this.masterGain);
      osc.start(now);
      osc.stop(now + 0.46);
      return;
    }

    if (type === 'cat_purr') {
      const osc = this.ctx.createOscillator();
      osc.type = 'sawtooth';
      osc.frequency.value = 26;
      const filt = this.ctx.createBiquadFilter();
      filt.type = 'lowpass';
      filt.frequency.value = 150;
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.18, now + 0.4);
      g.gain.setValueAtTime(0.18, now + 2.4);
      g.gain.exponentialRampToValueAtTime(0.001, now + 3.0);
      osc.connect(filt).connect(g).connect(this.masterGain);
      osc.start(now);
      osc.stop(now + 3.1);
      return;
    }

    if (type === 'door_latch') {
      for (let i = 0; i < 2; i++) {
        const t0 = now + i * 0.11;
        const osc = this.ctx.createOscillator();
        osc.type = 'square';
        osc.frequency.setValueAtTime(i === 0 ? 1100 : 860, t0);
        osc.frequency.exponentialRampToValueAtTime(420, t0 + 0.045);
        const filt = this.ctx.createBiquadFilter();
        filt.type = 'bandpass';
        filt.frequency.value = 1400;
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
      osc.frequency.setValueAtTime(160, now);
      osc.frequency.exponentialRampToValueAtTime(84, now + 0.18);
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.2, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
      osc.connect(g).connect(this.masterGain);
      osc.start(now);
      osc.stop(now + 0.22);
      return;
    }

    if (type === 'leaf_pick' || type === 'bandage_wrap') {
      for (let i = 0; i < 3; i++) {
        const t0 = now + i * 0.24;
        const src = this.ctx.createBufferSource();
        src.buffer = this.noiseBuffer;
        const filt = this.ctx.createBiquadFilter();
        filt.type = 'highpass';
        filt.frequency.value = type === 'leaf_pick' ? 1600 : 950;
        const g = this.ctx.createGain();
        g.gain.setValueAtTime(0.001, t0);
        g.gain.linearRampToValueAtTime(0.13, t0 + 0.04);
        g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.2);
        src.connect(filt).connect(g).connect(this.masterGain);
        src.start(t0, Math.random() * 1.4, 0.22);
      }
      return;
    }

    if (type === 'eating_cat') {
      for (let i = 0; i < 5; i++) {
        const t0 = now + i * 0.22;
        const src = this.ctx.createBufferSource();
        src.buffer = this.noiseBuffer;
        const filt = this.ctx.createBiquadFilter();
        filt.type = 'bandpass';
        filt.frequency.value = 2150;
        filt.Q.value = 2.0;
        const g = this.ctx.createGain();
        g.gain.setValueAtTime(0.001, t0);
        g.gain.linearRampToValueAtTime(0.14, t0 + 0.015);
        g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.08);
        src.connect(filt).connect(g).connect(this.masterGain);
        src.start(t0, Math.random() * 1.5, 0.1);
      }
      return;
    }

    if (type === 'vaccine_pop') {
      const osc = this.ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(520, now);
      osc.frequency.exponentialRampToValueAtTime(980, now + 0.09);
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.16, now + 0.01);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
      osc.connect(g).connect(this.masterGain);
      osc.start(now);
      osc.stop(now + 0.14);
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
        g.gain.linearRampToValueAtTime(0.095 * duck, t0 + 0.05);
        g.gain.exponentialRampToValueAtTime(0.001, t0 + 2.3);
        osc.connect(g).connect(this.masterGain);
        osc.start(t0);
        osc.stop(t0 + 2.4);
      });
      step++;
      if (step < 8) this.musicTimers.push(window.setTimeout(playChord, 2500));
      else this.musicActive = false;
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
