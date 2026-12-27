import type { SfxCueType, SubtitleCue } from './types';

export class AudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private ambientWaterGain: GainNode | null = null;
  private ambientWindGain: GainNode | null = null;
  private ambientCityGain: GainNode | null = null;
  private ambientCityFilter: BiquadFilterNode | null = null;
  private ambientCityPanner: StereoPannerNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private muted = false;
  private birdTimer: number | null = null;
  private cityEventTimer: number | null = null;
  private lastCityKind = '';
  private femaleSpanishVoices: SpeechSynthesisVoice[] = [];
  private allSpanishVoices: SpeechSynthesisVoice[] = [];
  private isPlaying = false;
  private currentZone: 'city' | 'park' | 'road' | 'meadow' | 'lagoon' = 'city';
  private lastCarPassTime = 0;
  private lastFootstepTime = 0;

  constructor() {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      const loadVoices = () => {
        const all = window.speechSynthesis.getVoices();
        const es = all.filter((v) => v.lang.toLowerCase().startsWith('es'));
        this.allSpanishVoices = es;

        const femaleHints = /female|mujer|monica|mónica|paulina|lucia|lucía|sabina|helena|laura|conchita|penelope|penélope|sofia|sofía|mia|mía|camila|isabella|valentina|elvira|dalia|paloma|salome|salomé|beatriz|marisol|rosa|carmen|francisca|esperanza|google español/i;
        const maleExclude = /jorge|juan|diego|pablo|carlos|pedro|enrique|miguel|raul|raúl|alvaro|álvaro|mateo|male|hombre|andres|andrés|sergio|alonso|tomas|tomás|manuel|luis/i;

        const picked = es.filter((v) => femaleHints.test(v.name) && !maleExclude.test(v.name));
        this.femaleSpanishVoices = picked.length > 0 ? picked : es.filter((v) => !maleExclude.test(v.name));
      };
      loadVoices();
      window.speechSynthesis.onvoiceschanged = loadVoices;
    }
  }

  public unlock() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.muted ? 0 : 2.15;
      const limiter = this.ctx.createDynamicsCompressor();
      limiter.threshold.value = -8;
      limiter.knee.value = 12;
      limiter.ratio.value = 4;
      limiter.attack.value = 0.005;
      limiter.release.value = 0.14;
      this.masterGain.connect(limiter);
      limiter.connect(this.ctx.destination);

      const len = this.ctx.sampleRate * 2.5;
      this.noiseBuffer = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const data = this.noiseBuffer.getChannelData(0);
      for (let i = 0; i < len; i++) {
        data[i] = Math.random() * 2 - 1;
      }

      this.startAmbientBeds();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  private startAmbientBeds() {
    if (!this.ctx || !this.masterGain || !this.noiseBuffer) return;

    // 1. Soft breeze bed
    const windSrc = this.ctx.createBufferSource();
    windSrc.buffer = this.noiseBuffer;
    windSrc.loop = true;
    const windFilter = this.ctx.createBiquadFilter();
    windFilter.type = 'lowpass';
    windFilter.frequency.value = 340;
    this.ambientWindGain = this.ctx.createGain();
    this.ambientWindGain.gain.value = 0.0;
    windSrc.connect(windFilter);
    windFilter.connect(this.ambientWindGain);
    this.ambientWindGain.connect(this.masterGain);
    windSrc.start();

    // 2. Lagoon lapping water bed
    const waterSrc = this.ctx.createBufferSource();
    waterSrc.buffer = this.noiseBuffer;
    waterSrc.loop = true;
    const waterFilter = this.ctx.createBiquadFilter();
    waterFilter.type = 'bandpass';
    waterFilter.frequency.value = 640;
    waterFilter.Q.value = 0.85;
    this.ambientWaterGain = this.ctx.createGain();
    this.ambientWaterGain.gain.value = 0.0;
    waterSrc.connect(waterFilter);
    waterFilter.connect(this.ambientWaterGain);
    this.ambientWaterGain.connect(this.masterGain);
    waterSrc.start();

    // 3. Distant city traffic hum (NO constant tones/beeps — pure softly filtered distant air/tire bed panned toward the far vanishing street corner!)
    const citySrc = this.ctx.createBufferSource();
    citySrc.buffer = this.noiseBuffer;
    citySrc.loop = true;
    this.ambientCityFilter = this.ctx.createBiquadFilter();
    this.ambientCityFilter.type = 'lowpass';
    this.ambientCityFilter.frequency.value = 340;
    this.ambientCityGain = this.ctx.createGain();
    this.ambientCityGain.gain.value = 0.0;
    citySrc.connect(this.ambientCityFilter);
    this.ambientCityFilter.connect(this.ambientCityGain);
    if (this.ctx.createStereoPanner) {
      this.ambientCityPanner = this.ctx.createStereoPanner();
      this.ambientCityPanner.pan.value = -0.35;
      this.ambientCityGain.connect(this.ambientCityPanner);
      this.ambientCityPanner.connect(this.masterGain);
    } else {
      this.ambientCityGain.connect(this.masterGain);
    }
    citySrc.start();

    // Organic irregular bird song scheduler (no steady metronome)
    const scheduleBird = () => {
      const delay = 2200 + Math.random() * 3400;
      this.birdTimer = window.setTimeout(() => {
        if (this.isPlaying && !this.muted && this.ctx && this.ctx.state === 'running') {
          if (this.currentZone === 'park') {
            if (Math.random() < 0.65) this.playBirdChirp(0.032 + Math.random() * 0.015);
          } else if (this.currentZone === 'meadow' || this.currentZone === 'lagoon') {
            if (Math.random() < 0.78) this.playBirdChirp(0.042 + Math.random() * 0.02);
          }
        }
        if (this.ctx) scheduleBird();
      }, delay);
    };
    scheduleBird();

    // Irregular, non-repeating distant city event scheduler originating from the far road corner!
    this.scheduleNextCityEvent(1800 + Math.random() * 2200);
  }

  private scheduleNextCityEvent(delayMs: number) {
    this.cityEventTimer = window.setTimeout(() => {
      if (!this.ctx) return;
      if (this.isPlaying && !this.muted && this.ctx.state === 'running') {
        const z = this.currentZone;
        // Origin panned toward the far corner where the street disappears out of sight
        const farCornerPan =
          z === 'meadow' || z === 'lagoon'
            ? -0.78 - Math.random() * 0.18 // Deep far-left vanishing corner behind the trees
            : z === 'park'
              ? (Math.random() < 0.7 ? -0.68 : 0.62) + (Math.random() - 0.5) * 0.25
              : (Math.random() < 0.5 ? -1 : 1) * (0.45 + Math.random() * 0.48);

        const kinds = ['moto', 'horn', 'truck'] as const;
        let pick = kinds[Math.floor(Math.random() * kinds.length)];
        if (pick === this.lastCityKind) {
          pick = kinds[(kinds.indexOf(pick) + 1) % kinds.length];
        }
        this.lastCityKind = pick;

        const strengthVar = 0.55 + Math.random() * 0.85; // Varied closer vs further loudness

        if (z === 'road') {
          if (pick === 'moto') this.playDistantMotorcycle(0.075 * strengthVar, farCornerPan);
          else if (pick === 'horn') this.playDistantCarHorn(0.036 * strengthVar, farCornerPan);
          else this.playDistantTruckRumble(0.09 * strengthVar, farCornerPan);
        } else if (z === 'city' || z === 'park') {
          if (pick === 'moto') this.playDistantMotorcycle(0.048 * strengthVar, farCornerPan);
          else if (pick === 'horn') this.playDistantCarHorn(0.024 * strengthVar, farCornerPan);
          else this.playDistantTruckRumble(0.055 * strengthVar, farCornerPan);
        } else if (z === 'meadow' && Math.random() < 0.34) {
          // Very faint, heavily muffled trace from way off where the street ends
          if (pick === 'moto') this.playDistantMotorcycle(0.011 * strengthVar, farCornerPan, true);
          else if (pick === 'horn') this.playDistantCarHorn(0.008 * strengthVar, farCornerPan, true);
          else this.playDistantTruckRumble(0.014 * strengthVar, farCornerPan, true);
        } else if (z === 'lagoon' && Math.random() < 0.16) {
          // Almost complete countryside silence — only the faintest distant whisper every once in a while
          this.playDistantTruckRumble(0.007 * strengthVar, farCornerPan, true);
        }
      }

      const nextDelay =
        this.currentZone === 'road'
          ? 2400 + Math.random() * 4400
          : this.currentZone === 'city' || this.currentZone === 'park'
            ? 3400 + Math.random() * 5800
            : 5800 + Math.random() * 8200;
      this.scheduleNextCityEvent(nextDelay);
    }, delayMs);
  }

  public setMuted(muted: boolean) {
    this.muted = muted;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(muted ? 0 : 2.15, this.ctx.currentTime, 0.05);
    }
    if (muted && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  }

  public setPlaying(playing: boolean, zone: 'city' | 'park' | 'road' | 'meadow' | 'lagoon') {
    this.isPlaying = playing;
    this.currentZone = zone;
    if (!this.ctx || !this.ambientWindGain || !this.ambientWaterGain) return;
    const now = this.ctx.currentTime;
    if (!playing) {
      this.ambientWindGain.gain.setTargetAtTime(0, now, 0.2);
      this.ambientWaterGain.gain.setTargetAtTime(0, now, 0.2);
      this.ambientCityGain?.gain.setTargetAtTime(0, now, 0.2);
      if ('speechSynthesis' in window) window.speechSynthesis.cancel();
      return;
    }

    const windVol = zone === 'road' ? 0.048 : zone === 'meadow' ? 0.062 : zone === 'lagoon' ? 0.05 : 0.034;
    const waterVol = zone === 'lagoon' ? 0.105 : zone === 'meadow' ? 0.038 : 0.0;
    const cityVol =
      zone === 'road' ? 0.065 :
      zone === 'city' ? 0.038 :
      zone === 'park' ? 0.026 :
      zone === 'meadow' ? 0.0065 : 0.0028;
    const cityCutoff =
      zone === 'road' ? 420 :
      zone === 'city' ? 310 :
      zone === 'park' ? 250 : 145;
    const cityPan =
      zone === 'meadow' || zone === 'lagoon' ? -0.82 :
      zone === 'park' ? -0.45 :
      zone === 'city' ? -0.25 : 0.0;

    this.ambientWindGain.gain.setTargetAtTime(windVol, now, 0.45);
    this.ambientWaterGain.gain.setTargetAtTime(waterVol, now, 0.5);
    this.ambientCityGain?.gain.setTargetAtTime(cityVol, now, 0.6);
    this.ambientCityFilter?.frequency.setTargetAtTime(cityCutoff, now, 0.65);
    this.ambientCityPanner?.pan.setTargetAtTime(cityPan, now, 0.7);
  }

  public cancelSpeech() {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  }

  /**
   * Realistic Doppler car pass-by whoosh & tire/engine sound triggered when moving cars pass near crosswalk.
   */
  public triggerCarPass(speed: number) {
    if (this.muted || !this.isPlaying || !this.ctx || !this.masterGain || !this.noiseBuffer || this.ctx.state !== 'running') return;
    const nowMs = performance.now();
    if (nowMs - this.lastCarPassTime < 550) return;
    this.lastCarPassTime = nowMs;

    const now = this.ctx.currentTime;
    const spdFactor = Math.min(1.4, Math.max(0.5, speed / 12));

    // Tire & air whoosh with Doppler pitch sweep
    const noise = this.ctx.createBufferSource();
    noise.buffer = this.noiseBuffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(980 * spdFactor, now);
    filter.frequency.exponentialRampToValueAtTime(280 * spdFactor, now + 0.65);
    filter.Q.value = 0.85;
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.14 * spdFactor, now + 0.2);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.72);
    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    noise.start(now);
    noise.stop(now + 0.75);

    // Subtle low Doppler engine hum
    const eng = this.ctx.createOscillator();
    eng.type = 'sawtooth';
    eng.frequency.setValueAtTime(115 * spdFactor, now);
    eng.frequency.exponentialRampToValueAtTime(68 * spdFactor, now + 0.65);
    const ef = this.ctx.createBiquadFilter();
    ef.type = 'lowpass';
    ef.frequency.value = 260;
    const eg = this.ctx.createGain();
    eg.gain.setValueAtTime(0.001, now);
    eg.gain.linearRampToValueAtTime(0.055 * spdFactor, now + 0.18);
    eg.gain.exponentialRampToValueAtTime(0.001, now + 0.68);
    eng.connect(ef);
    ef.connect(eg);
    eg.connect(this.masterGain);
    eng.start(now);
    eng.stop(now + 0.72);
  }

  /**
   * Real-time subtle duck footstep sound tailored to the ground surface beneath each duck.
   */
  public triggerFootstep(surface: 'stone' | 'asphalt' | 'grass' | 'earth', isMom: boolean) {
    if (this.muted || !this.isPlaying || !this.ctx || !this.masterGain || !this.noiseBuffer || this.ctx.state !== 'running') return;
    const nowMs = performance.now();
    // Prevent harsh clipping when 8 ducklings step simultaneously while preserving adorable chatter
    if (!isMom && nowMs - this.lastFootstepTime < 62) return;
    this.lastFootstepTime = nowMs;

    const now = this.ctx.currentTime;
    const volScale = isMom ? 1.0 : 0.44 + Math.random() * 0.2;
    const pitchJit = 0.88 + Math.random() * 0.24;

    const noise = this.ctx.createBufferSource();
    noise.buffer = this.noiseBuffer;
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();

    if (surface === 'stone') {
      // Soft webbed-foot slap on stone sidewalk pavers
      filter.type = 'bandpass';
      filter.frequency.value = (isMom ? 1150 : 1650) * pitchJit;
      filter.Q.value = 1.6;
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.048 * volScale, now + 0.006);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.055);
      noise.connect(filter);
      filter.connect(gain);
      gain.connect(this.masterGain);
      noise.start(now);
      noise.stop(now + 0.065);
    } else if (surface === 'asphalt') {
      // Gritty dry street tap
      filter.type = 'bandpass';
      filter.frequency.value = (isMom ? 820 : 1240) * pitchJit;
      filter.Q.value = 1.1;
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.042 * volScale, now + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.062);
      noise.connect(filter);
      filter.connect(gain);
      gain.connect(this.masterGain);
      noise.start(now);
      noise.stop(now + 0.072);
    } else if (surface === 'earth') {
      // Soft muffled soil crunch
      filter.type = 'lowpass';
      filter.frequency.value = (isMom ? 640 : 950) * pitchJit;
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.052 * volScale, now + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.078);
      noise.connect(filter);
      filter.connect(gain);
      gain.connect(this.masterGain);
      noise.start(now);
      noise.stop(now + 0.088);
    } else {
      // Gentle grass brush / rustle
      filter.type = 'highpass';
      filter.frequency.value = (isMom ? 1400 : 1950) * pitchJit;
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.026 * volScale, now + 0.016);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.085);
      noise.connect(filter);
      filter.connect(gain);
      gain.connect(this.masterGain);
      noise.start(now);
      noise.stop(now + 0.095);
    }
  }

  private connectWithPan(node: AudioNode, pan: number) {
    if (!this.ctx || !this.masterGain) return;
    if (this.ctx.createStereoPanner) {
      const p = this.ctx.createStereoPanner();
      p.pan.value = Math.max(-1, Math.min(1, pan));
      node.connect(p);
      p.connect(this.masterGain);
    } else {
      node.connect(this.masterGain);
    }
  }

  /**
   * Realistic multi-layered water entry / splash Foley (plop bubble + spray burst + scattered droplet plinks).
   */
  public triggerWaterSplash(intensity: number, pan = 0) {
    if (this.muted || !this.isPlaying || !this.ctx || !this.masterGain || !this.noiseBuffer || this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime;
    const amp = Math.max(0.08, Math.min(1.15, intensity));

    // 1. Low submerged "plop" cavity drop
    const plop = this.ctx.createOscillator();
    plop.type = 'sine';
    const plopStart = 180 + Math.random() * 85 - amp * 35;
    plop.frequency.setValueAtTime(plopStart, now);
    plop.frequency.exponentialRampToValueAtTime(plopStart * 0.42, now + 0.09);
    plop.frequency.exponentialRampToValueAtTime(plopStart * 1.9, now + 0.17 + amp * 0.08);
    const pg = this.ctx.createGain();
    pg.gain.setValueAtTime(0.001, now);
    pg.gain.linearRampToValueAtTime(0.14 * amp, now + 0.015);
    pg.gain.exponentialRampToValueAtTime(0.001, now + 0.19 + amp * 0.1);
    plop.connect(pg);
    this.connectWithPan(pg, pan);
    plop.start(now);
    plop.stop(now + 0.34);

    // 2. Crisp broadband splashing water spray burst
    const dur = 0.22 + amp * 0.38;
    const spray = this.ctx.createBufferSource();
    spray.buffer = this.noiseBuffer;
    const sf = this.ctx.createBiquadFilter();
    sf.type = 'bandpass';
    sf.frequency.setValueAtTime(1650 + Math.random() * 550, now);
    sf.frequency.exponentialRampToValueAtTime(360 + Math.random() * 140, now + dur);
    sf.Q.value = 0.65;
    const sg = this.ctx.createGain();
    sg.gain.setValueAtTime(0.001, now);
    sg.gain.linearRampToValueAtTime(0.28 * amp, now + 0.022);
    sg.gain.exponentialRampToValueAtTime(0.001, now + dur);
    spray.connect(sf);
    sf.connect(sg);
    this.connectWithPan(sg, pan);
    spray.start(now);
    spray.stop(now + dur + 0.04);

    // 3. Staggered glistening secondary water droplet plinks
    const drops = Math.floor(2 + amp * 4);
    for (let i = 0; i < drops; i++) {
      const dt = 0.07 + i * 0.055 + Math.random() * 0.06;
      const t = now + dt;
      const d = this.ctx.createOscillator();
      d.type = 'sine';
      const df = 720 + Math.random() * 680;
      d.frequency.setValueAtTime(df, t);
      d.frequency.exponentialRampToValueAtTime(df * 1.48, t + 0.048);
      const dg = this.ctx.createGain();
      dg.gain.setValueAtTime(0.001, t);
      dg.gain.linearRampToValueAtTime(0.042 * amp * (0.55 + Math.random() * 0.45), t + 0.008);
      dg.gain.exponentialRampToValueAtTime(0.001, t + 0.062);
      d.connect(dg);
      this.connectWithPan(dg, pan + (Math.random() - 0.5) * 0.25);
      d.start(t);
      d.stop(t + 0.075);
    }
  }

  private playDistantMotorcycle(vol: number, pan: number, veryFar = false) {
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const dur = 1.9 + Math.random() * 1.8;
    const osc = this.ctx.createOscillator();
    osc.type = 'sawtooth';
    const isScooter = Math.random() < 0.45;
    const startF = (isScooter ? 185 : 108) + Math.random() * 55;
    osc.frequency.setValueAtTime(startF, now);
    osc.frequency.exponentialRampToValueAtTime(startF * (1.25 + Math.random() * 0.35), now + dur * 0.42);
    osc.frequency.exponentialRampToValueAtTime(startF * 0.68, now + dur);

    const lfo = this.ctx.createOscillator();
    const lfoG = this.ctx.createGain();
    lfo.frequency.value = isScooter ? 38 + Math.random() * 10 : 24 + Math.random() * 8;
    lfoG.gain.value = 9 + Math.random() * 7;
    lfo.connect(lfoG);
    lfoG.connect(osc.frequency);

    const f = this.ctx.createBiquadFilter();
    f.type = veryFar ? 'lowpass' : 'bandpass';
    f.frequency.value = veryFar ? 240 + Math.random() * 90 : 390 + Math.random() * 190;
    f.Q.value = 1.2;

    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(vol, now + dur * 0.4);
    g.gain.exponentialRampToValueAtTime(0.001, now + dur);

    osc.connect(f);
    f.connect(g);
    this.connectWithPan(g, pan);
    osc.start(now);
    lfo.start(now);
    osc.stop(now + dur + 0.05);
    lfo.stop(now + dur + 0.05);
  }

  private playDistantTruckRumble(vol: number, pan: number, veryFar = false) {
    if (!this.ctx || !this.masterGain || !this.noiseBuffer) return;
    const now = this.ctx.currentTime;
    const dur = 2.6 + Math.random() * 2.2;
    const noise = this.ctx.createBufferSource();
    noise.buffer = this.noiseBuffer;

    const f = this.ctx.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.setValueAtTime(veryFar ? 140 : 230 + Math.random() * 70, now);
    f.frequency.linearRampToValueAtTime(veryFar ? 95 : 140, now + dur);

    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(vol, now + dur * 0.45);
    g.gain.exponentialRampToValueAtTime(0.001, now + dur);

    noise.connect(f);
    f.connect(g);
    this.connectWithPan(g, pan);
    noise.start(now);
    noise.stop(now + dur + 0.08);
  }

  private playDistantCarHorn(vol: number, pan: number, veryFar = false) {
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const roll = Math.random();
    const offsets = roll < 0.35 ? [0] : roll < 0.8 ? [0, 0.18 + Math.random() * 0.14] : [0, 0.16, 0.34];
    const baseF = 335 + Math.random() * 145;
    const interval = Math.random() < 0.5 ? 1.25 : 1.18;

    offsets.forEach((off, i) => {
      if (!this.ctx || !this.masterGain) return;
      const t = now + off;
      const dur = i === offsets.length - 1 ? 0.22 + Math.random() * 0.18 : 0.11 + Math.random() * 0.06;
      const oscA = this.ctx.createOscillator();
      const oscB = this.ctx.createOscillator();
      oscA.type = 'triangle';
      oscB.type = 'sawtooth';
      oscA.frequency.setValueAtTime(baseF, t);
      oscB.frequency.setValueAtTime(baseF * interval, t);

      const lpf = this.ctx.createBiquadFilter();
      lpf.type = 'lowpass';
      lpf.frequency.value = veryFar ? 520 : 880 + Math.random() * 240;

      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(vol, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.001, t + dur);

      oscA.connect(lpf);
      oscB.connect(lpf);
      lpf.connect(g);
      this.connectWithPan(g, pan);
      oscA.start(t);
      oscB.start(t);
      oscA.stop(t + dur + 0.04);
      oscB.stop(t + dur + 0.04);
    });
  }

  public speakCue(cue: SubtitleCue) {
    if (this.muted || cue.voiceRole === 'narrator') return;
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;

    // Immediately interrupt any trailing previous line so dialogue NEVER lags behind the subtitle!
    window.speechSynthesis.cancel();

    // Extra expressive layered emotional sound right underneath Mom's panicked scream!
    if (cue.voiceRole === 'mom_panic') {
      this.playPanicScreamSwell();
    } else if (cue.voiceRole === 'mom_angry') {
      this.playMomQuackAccent(true);
    } else if (cue.voiceRole === 'duckling_cry') {
      this.playRealCryingBurst();
    }

    const utter = new SpeechSynthesisUtterance(cue.text);
    utter.lang = 'es-ES';

    // Always prefer female Spanish voices for Mother Duck & cute light duckling voices!
    const pool = this.femaleSpanishVoices.length > 0 ? this.femaleSpanishVoices : this.allSpanishVoices;
    if (pool.length > 0) {
      if (cue.voiceRole.startsWith('mom')) {
        utter.voice = pool[0];
      } else if (cue.voiceRole === 'duckling_a') {
        utter.voice = pool[0];
      } else if (cue.voiceRole === 'duckling_b') {
        utter.voice = pool[Math.min(1, pool.length - 1)];
      } else {
        utter.voice = pool[pool.length - 1];
      }
    }

    switch (cue.voiceRole) {
      case 'mom_calm':
        utter.pitch = 1.15; // Warm, caring, expressive feminine mother voice
        utter.rate = 0.96;
        utter.volume = 1.0;
        break;
      case 'mom_angry':
        utter.pitch = 1.06; // Punchy scolding feminine voice with strong authority
        utter.rate = 1.1;
        utter.volume = 1.0;
        break;
      case 'mom_panic':
        utter.pitch = 1.56; // Urgent, breathless terrified mother scream!
        utter.rate = 1.35;
        utter.volume = 1.0;
        break;
      case 'duckling_a':
        utter.pitch = 1.88; // Tiny energetic baby duckling voice
        utter.rate = 1.2;
        utter.volume = 1.0;
        break;
      case 'duckling_b':
        utter.pitch = 2.02; // Super cute high-pitched sibling
        utter.rate = 1.26;
        utter.volume = 1.0;
        break;
      case 'duckling_c':
        utter.pitch = 1.74; // Gentle sweet little duckling
        utter.rate = 1.12;
        utter.volume = 1.0;
        break;
      case 'duckling_shy':
        utter.pitch = 1.78; // Small tired timid baby duckling
        utter.rate = 0.95;
        utter.volume = 1.0;
        break;
      case 'duckling_cry':
        utter.pitch = 1.92;
        utter.rate = 0.84;
        utter.volume = 1.0;
        break;
    }

    // Small 10ms defer after cancel avoids Chrome swallowing utterances intermittently
    window.setTimeout(() => {
      if (this.muted || !this.isPlaying) return;
      try {
        window.speechSynthesis.speak(utter);
      } catch {
        // Ignore restricted speech errors
      }
    }, 10);
  }

  public playSfx(type: SfxCueType) {
    if (this.muted || !this.ctx || !this.masterGain || this.ctx.state !== 'running') return;
    switch (type) {
      case 'dog_bark':
        this.playDogBarkSequence();
        break;
      case 'traffic_bell':
        this.playTrafficBell();
        break;
      case 'car_brake':
        this.playCarBrake();
        break;
      case 'picnic_open':
        this.playSoftRustle();
        break;
      case 'picnic_eat':
        this.playHappyPeck();
        break;
      case 'splash_big':
        this.playSplash(0.38, 0.5);
        break;
      case 'splash_flail':
        this.playSplash(0.28, 0.3);
        setTimeout(() => this.playSplash(0.24, 0.24), 240);
        setTimeout(() => this.playSplash(0.3, 0.34), 480);
        break;
      case 'giggle_group':
        this.playLoudDucklingLaughter();
        break;
      case 'cry_sniffle':
        this.playRealCryingBurst();
        break;
      case 'swim_happy':
        this.playSplash(0.14, 0.28);
        this.playHappyChord();
        break;
      case 'finale_chime':
        this.playFinaleMusic();
        break;
    }
  }

  private playMomQuackAccent(angry: boolean) {
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    // Expressive sharp double duck-vocal inflection when Mom speaks angrily
    [0, 0.14].forEach((off, i) => {
      if (!this.ctx || !this.masterGain) return;
      const t = now + off;
      const osc = this.ctx.createOscillator();
      osc.type = 'sawtooth';
      const base = angry ? (i === 0 ? 480 : 390) : 360;
      osc.frequency.setValueAtTime(base, t);
      osc.frequency.exponentialRampToValueAtTime(base * 0.58, t + 0.14);
      const f = this.ctx.createBiquadFilter();
      f.type = 'bandpass';
      f.frequency.setValueAtTime(1450, t);
      f.frequency.exponentialRampToValueAtTime(880, t + 0.14);
      f.Q.value = 2.2;
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(angry ? 0.16 : 0.1, t + 0.015);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.16);
      osc.connect(f);
      f.connect(g);
      g.connect(this.masterGain);
      osc.start(t);
      osc.stop(t + 0.18);
    });
  }

  private playPanicScreamSwell() {
    if (!this.ctx || !this.masterGain || !this.noiseBuffer) return;
    const now = this.ctx.currentTime;
    // Dramatic panicked mother-duck scream with breathless rasp & high trembling resonance
    [0, 0.15, 0.34].forEach((off, i) => {
      if (!this.ctx || !this.masterGain || !this.noiseBuffer) return;
      const t = now + off;
      const osc = this.ctx.createOscillator();
      osc.type = 'sawtooth';
      const f0 = i === 0 ? 520 : i === 1 ? 740 : 680;
      const fPeak = i === 0 ? 960 : i === 1 ? 1080 : 840;
      osc.frequency.setValueAtTime(f0, t);
      osc.frequency.exponentialRampToValueAtTime(fPeak, t + 0.09);
      osc.frequency.exponentialRampToValueAtTime(420, t + 0.28);

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = 1850;
      filter.Q.value = 1.6;
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.24, t + 0.025);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.32);
      osc.connect(filter);
      filter.connect(g);
      g.connect(this.masterGain);
      osc.start(t);
      osc.stop(t + 0.34);

      const rasp = this.ctx.createBufferSource();
      rasp.buffer = this.noiseBuffer;
      const rf = this.ctx.createBiquadFilter();
      rf.type = 'bandpass';
      rf.frequency.value = 2100;
      const rg = this.ctx.createGain();
      rg.gain.setValueAtTime(0.001, t);
      rg.gain.linearRampToValueAtTime(0.09, t + 0.02);
      rg.gain.exponentialRampToValueAtTime(0.001, t + 0.2);
      rasp.connect(rf);
      rf.connect(rg);
      rg.connect(this.masterGain);
      rasp.start(t);
      rasp.stop(t + 0.22);
    });
  }

  private playBirdChirp(vol = 0.04) {
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const twoNote = Math.random() < 0.6;
    const notes = twoNote ? [0, 0.14] : [0];
    const base = 2300 + Math.random() * 1450;
    notes.forEach((off, idx) => {
      if (!this.ctx || !this.masterGain) return;
      const t = now + off;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      const f = base * (idx === 0 ? 1 : 1.18);
      osc.frequency.setValueAtTime(f, t);
      osc.frequency.exponentialRampToValueAtTime(f * 1.38, t + 0.075);
      osc.frequency.exponentialRampToValueAtTime(f * 0.94, t + 0.15);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(vol, t + 0.025);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.17);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(t);
      osc.stop(t + 0.19);
    });
  }

  /**
   * Realistic layered multi-dog barking chorus representing all 4 different dogs behind the fences!
   */
  private playDogBarkSequence() {
    if (!this.ctx || !this.masterGain || !this.noiseBuffer) return;
    const dogs = [
      { delay: 0.0, pitch: 128, formant: 560, rasp: 720, vol: 0.30 }, // Deep shepherd
      { delay: 0.22, pitch: 245, formant: 1050, rasp: 1450, vol: 0.22 }, // Sharp terrier/medium
      { delay: 0.44, pitch: 168, formant: 720, rasp: 980, vol: 0.27 }, // Woody guard dog
      { delay: 0.72, pitch: 134, formant: 590, rasp: 760, vol: 0.28 }, // Deep double-bark
      { delay: 0.96, pitch: 218, formant: 940, rasp: 1320, vol: 0.24 }, // Raspy bark
      { delay: 1.24, pitch: 162, formant: 700, rasp: 920, vol: 0.25 }, // Distant echo bark
    ];
    dogs.forEach((d) => {
      if (!this.ctx || !this.masterGain || !this.noiseBuffer) return;
      const now = this.ctx.currentTime + d.delay;

      // Vocal fold pulse with realistic upward "wuh-" attack then sharp "-f" drop
      const osc1 = this.ctx.createOscillator();
      osc1.type = 'sawtooth';
      osc1.frequency.setValueAtTime(d.pitch * 0.85, now);
      osc1.frequency.exponentialRampToValueAtTime(d.pitch * 1.65, now + 0.035);
      osc1.frequency.exponentialRampToValueAtTime(d.pitch * 0.62, now + 0.16);

      const osc2 = this.ctx.createOscillator();
      osc2.type = 'triangle';
      osc2.frequency.setValueAtTime(d.pitch * 1.7, now);
      osc2.frequency.exponentialRampToValueAtTime(d.pitch * 2.1, now + 0.035);
      osc2.frequency.exponentialRampToValueAtTime(d.pitch * 0.9, now + 0.15);

      const bodyFilter = this.ctx.createBiquadFilter();
      bodyFilter.type = 'bandpass';
      bodyFilter.frequency.setValueAtTime(d.formant * 1.2, now);
      bodyFilter.frequency.exponentialRampToValueAtTime(d.formant * 0.55, now + 0.16);
      bodyFilter.Q.value = 1.9;

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(d.vol, now + 0.022);
      gain.gain.exponentialRampToValueAtTime(d.vol * 0.45, now + 0.08);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.20);

      osc1.connect(bodyFilter);
      osc2.connect(bodyFilter);
      bodyFilter.connect(gain);
      gain.connect(this.masterGain);
      osc1.start(now);
      osc2.start(now);
      osc1.stop(now + 0.22);
      osc2.stop(now + 0.22);

      // Gritty throat air puff attack
      const noise = this.ctx.createBufferSource();
      noise.buffer = this.noiseBuffer;
      const nf = this.ctx.createBiquadFilter();
      nf.type = 'bandpass';
      nf.frequency.setValueAtTime(d.rasp, now);
      nf.frequency.exponentialRampToValueAtTime(d.rasp * 0.45, now + 0.14);
      nf.Q.value = 1.1;
      const ng = this.ctx.createGain();
      ng.gain.setValueAtTime(0.001, now);
      ng.gain.linearRampToValueAtTime(d.vol * 0.72, now + 0.018);
      ng.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
      noise.connect(nf);
      nf.connect(ng);
      ng.connect(this.masterGain);
      noise.start(now);
      noise.stop(now + 0.18);
    });
  }

  private playTrafficBell() {
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(1046, now);
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.12, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.5);
  }

  private playCarBrake() {
    if (!this.ctx || !this.masterGain || !this.noiseBuffer) return;
    const now = this.ctx.currentTime;
    const noise = this.ctx.createBufferSource();
    noise.buffer = this.noiseBuffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.value = 1800;
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.055, now + 0.08);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.55);
    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    noise.start(now);
    noise.stop(now + 0.6);
  }

  private playSoftRustle() {
    if (!this.ctx || !this.masterGain || !this.noiseBuffer) return;
    const now = this.ctx.currentTime;
    const noise = this.ctx.createBufferSource();
    noise.buffer = this.noiseBuffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1400, now);
    filter.frequency.linearRampToValueAtTime(600, now + 0.45);
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.1, now + 0.12);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.5);
    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    noise.start(now);
    noise.stop(now + 0.55);
  }

  private playHappyPeck() {
    if (!this.ctx || !this.masterGain) return;
    for (let i = 0; i < 3; i++) {
      const now = this.ctx.currentTime + i * 0.24;
      const osc = this.ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(620 + i * 85, now);
      osc.frequency.exponentialRampToValueAtTime(420, now + 0.07);
      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.07, now + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(now);
      osc.stop(now + 0.1);
    }
  }

  private playSplash(vol: number, duration: number) {
    if (!this.ctx || !this.masterGain || !this.noiseBuffer) return;
    const now = this.ctx.currentTime;
    const noise = this.ctx.createBufferSource();
    noise.buffer = this.noiseBuffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1250, now);
    filter.frequency.exponentialRampToValueAtTime(300, now + duration);
    filter.Q.value = 0.7;
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(vol, now + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    noise.start(now);
    noise.stop(now + duration + 0.05);

    const osc = this.ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(280 + Math.random() * 140, now + 0.04);
    osc.frequency.exponentialRampToValueAtTime(780, now + 0.16);
    const og = this.ctx.createGain();
    og.gain.setValueAtTime(0.001, now + 0.04);
    og.gain.linearRampToValueAtTime(vol * 0.28, now + 0.07);
    og.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
    osc.connect(og);
    og.connect(this.masterGain);
    osc.start(now + 0.04);
    osc.stop(now + 0.2);
  }

  /**
   * Loud, joyful overlapping chorus of little ducklings laughing ("ja ja ja!")
   */
  private playLoudDucklingLaughter() {
    if (!this.ctx || !this.masterGain) return;
    const voices = [
      { delay: 0.0, base: 780, count: 6, step: 0.13 },
      { delay: 0.08, base: 980, count: 5, step: 0.14 },
      { delay: 0.16, base: 860, count: 6, step: 0.125 },
      { delay: 0.24, base: 1120, count: 5, step: 0.135 },
      { delay: 0.32, base: 690, count: 5, step: 0.15 },
    ];
    voices.forEach((v) => {
      for (let i = 0; i < v.count; i++) {
        if (!this.ctx || !this.masterGain) return;
        const t = this.ctx.currentTime + v.delay + i * v.step;
        const osc = this.ctx.createOscillator();
        osc.type = 'triangle';
        const f = v.base + (i % 2 === 0 ? 35 : -25) + i * 16;
        osc.frequency.setValueAtTime(f * 0.92, t);
        osc.frequency.exponentialRampToValueAtTime(f * 1.24, t + 0.05);
        osc.frequency.exponentialRampToValueAtTime(f * 0.82, t + 0.105);

        const filter = this.ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.value = f * 1.5;
        filter.Q.value = 1.4;

        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(0.001, t);
        gain.gain.linearRampToValueAtTime(0.145, t + 0.018);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.115);

        osc.connect(filter);
        filter.connect(gain);
        gain.connect(this.masterGain);
        osc.start(t);
        osc.stop(t + 0.125);
      }
    });
  }

  /**
   * Realistic emotional duckling crying: trembling downward sobs + soft sniffle intake breaths!
   */
  private playRealCryingBurst() {
    if (!this.ctx || !this.masterGain || !this.noiseBuffer) return;
    const sobs = [0, 0.56, 1.15, 1.82, 2.55, 3.2];
    sobs.forEach((off, i) => {
      if (!this.ctx || !this.masterGain || !this.noiseBuffer) return;
      const t = this.ctx.currentTime + off;

      // Soft trembling vocal whimper falling in minor pitch
      const osc = this.ctx.createOscillator();
      osc.type = 'sine';
      const startF = 640 - (i % 2) * 55;
      osc.frequency.setValueAtTime(startF, t);
      osc.frequency.exponentialRampToValueAtTime(startF * 0.62, t + 0.42);

      // Gentle vibrato tremble
      const lfo = this.ctx.createOscillator();
      const lfoG = this.ctx.createGain();
      lfo.frequency.value = 9.5;
      lfoG.gain.value = 18;
      lfo.connect(lfoG);
      lfoG.connect(osc.frequency);

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.14, t + 0.06);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.45);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(t);
      lfo.start(t);
      osc.stop(t + 0.47);
      lfo.stop(t + 0.47);

      // Breathy sniffle gasp between sobs
      const sn = this.ctx.createBufferSource();
      sn.buffer = this.noiseBuffer;
      const sf = this.ctx.createBiquadFilter();
      sf.type = 'bandpass';
      sf.frequency.setValueAtTime(1600, t + 0.34);
      sf.frequency.exponentialRampToValueAtTime(2400, t + 0.48);
      sf.Q.value = 2.0;
      const sg = this.ctx.createGain();
      sg.gain.setValueAtTime(0.001, t + 0.34);
      sg.gain.linearRampToValueAtTime(0.065, t + 0.41);
      sg.gain.exponentialRampToValueAtTime(0.001, t + 0.52);
      sn.connect(sf);
      sf.connect(sg);
      sg.connect(this.masterGain);
      sn.start(t + 0.34);
      sn.stop(t + 0.54);
    });
  }

  private playHappyChord() {
    if (!this.ctx || !this.masterGain) return;
    const freqs = [523.25, 659.25, 783.99];
    freqs.forEach((f, idx) => {
      if (!this.ctx || !this.masterGain) return;
      const t = this.ctx.currentTime + idx * 0.09;
      const osc = this.ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, t);
      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.075, t + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.9);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(t);
      osc.stop(t + 0.95);
    });
  }

  /**
   * Warm, real-sounding acoustic harp & soft string pad finale progression in G Major!
   */
  private playFinaleMusic() {
    if (!this.ctx || !this.masterGain) return;
    const baseTime = this.ctx.currentTime;

    // Warm sustained chord pad (G - Em - C - D - G)
    const chords: [number, number[]][] = [
      [0.0, [196.0, 246.94, 293.66, 392.0]],
      [1.8, [164.81, 196.0, 246.94, 329.63]],
      [3.6, [130.81, 196.0, 261.63, 329.63]],
      [5.4, [146.83, 220.0, 293.66, 369.99]],
      [7.0, [196.0, 246.94, 293.66, 392.0, 587.33]],
    ];

    chords.forEach(([startOff, notes]) => {
      notes.forEach((freq, ni) => {
        if (!this.ctx || !this.masterGain) return;
        const t = baseTime + startOff;
        const osc = this.ctx.createOscillator();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, t);
        const lpf = this.ctx.createBiquadFilter();
        lpf.type = 'lowpass';
        lpf.frequency.value = 680;
        const g = this.ctx.createGain();
        g.gain.setValueAtTime(0.001, t);
        g.gain.linearRampToValueAtTime(ni === 0 ? 0.048 : 0.026, t + 0.35);
        g.gain.exponentialRampToValueAtTime(0.001, t + 2.3);
        osc.connect(lpf);
        lpf.connect(g);
        g.connect(this.masterGain);
        osc.start(t);
        osc.stop(t + 2.4);
      });
    });

    // Delicate plucked acoustic harp/guitar arpeggio melody floating over the pad
    const pluckNotes: [number, number][] = [
      [0.15, 392.0], [0.45, 493.88], [0.75, 587.33], [1.1, 783.99], [1.45, 587.33],
      [1.95, 659.25], [2.28, 493.88], [2.62, 587.33], [3.05, 659.25],
      [3.75, 523.25], [4.08, 659.25], [4.42, 783.99], [4.85, 659.25],
      [5.55, 587.33], [5.88, 739.99], [6.22, 880.0], [6.6, 739.99],
      [7.15, 783.99], [7.55, 987.77], [8.0, 1174.66],
    ];
    pluckNotes.forEach(([off, f]) => {
      if (!this.ctx || !this.masterGain) return;
      const t = baseTime + off;
      const osc = this.ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, t);

      const overtone = this.ctx.createOscillator();
      overtone.type = 'triangle';
      overtone.frequency.setValueAtTime(f * 2.0, t);

      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.088, t + 0.015);
      g.gain.exponentialRampToValueAtTime(0.001, t + 1.45);

      const og = this.ctx.createGain();
      og.gain.setValueAtTime(0.001, t);
      og.gain.linearRampToValueAtTime(0.025, t + 0.01);
      og.gain.exponentialRampToValueAtTime(0.001, t + 0.55);

      osc.connect(g);
      overtone.connect(og);
      g.connect(this.masterGain);
      og.connect(this.masterGain);
      osc.start(t);
      overtone.start(t);
      osc.stop(t + 1.5);
      overtone.stop(t + 0.6);
    });
  }

  public dispose() {
    if (this.birdTimer !== null) {
      clearTimeout(this.birdTimer);
      this.birdTimer = null;
    }
    if (this.cityEventTimer !== null) {
      clearTimeout(this.cityEventTimer);
      this.cityEventTimer = null;
    }
    this.cancelSpeech();
    if (this.ctx) {
      this.ctx.close().catch(() => {});
      this.ctx = null;
    }
  }
}
