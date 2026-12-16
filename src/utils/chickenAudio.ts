/**
 * Chicken Road 2.0 Audio Controller
 * Synthesizes & plays authentic cartoon hop "pop/boing", ambient passing car whooshes,
 * car horns ("beep-beep!"), tire brake screeches when stopping at barriers,
 * chicken scream + car impact on crash, and cash-out fanfare.
 */

class ChickenAudioController {
  private enabled: boolean = true;
  private audioCtx: AudioContext | null = null;
  private masterMix: GainNode | null = null;
  private ambientBus: GainNode | null = null;
  private passingBus: GainNode | null = null;

  // Continuous ambient asphalt/distant traffic loop nodes
  private ambientActive: boolean = false;
  private ambientSource: AudioBufferSourceNode | null = null;
  private ambientLfo: OscillatorNode | null = null;
  private lastPassAt: number = 0;

  constructor() {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('usx_chicken_sound');
      if (saved !== null) {
        this.enabled = saved === 'true';
      }
    }
  }

  private ensureMixingBuses() {
    if (!this.audioCtx) return;
    if (this.masterMix && this.ambientBus && this.passingBus) return;

    const compressor = this.audioCtx.createDynamicsCompressor();
    compressor.threshold.setValueAtTime(-16, this.audioCtx.currentTime);
    compressor.knee.setValueAtTime(14, this.audioCtx.currentTime);
    compressor.ratio.setValueAtTime(3.5, this.audioCtx.currentTime);
    compressor.attack.setValueAtTime(0.015, this.audioCtx.currentTime);
    compressor.release.setValueAtTime(0.22, this.audioCtx.currentTime);

    const master = this.audioCtx.createGain();
    master.gain.setValueAtTime(1.0, this.audioCtx.currentTime);

    // Ambient road bed stays subtle so passing vehicles & monkey SFX cut through cleanly
    const ambient = this.audioCtx.createGain();
    ambient.gain.setValueAtTime(0.0, this.audioCtx.currentTime);

    // Dynamic vehicle pass-by bus sits clearly above ambient bed without clipping
    const passing = this.audioCtx.createGain();
    passing.gain.setValueAtTime(0.95, this.audioCtx.currentTime);

    ambient.connect(master);
    passing.connect(master);
    master.connect(compressor);
    compressor.connect(this.audioCtx.destination);

    this.masterMix = master;
    this.ambientBus = ambient;
    this.passingBus = passing;
  }

  public initCtx() {
    if (!this.audioCtx && typeof window !== 'undefined') {
      const AudioContextClass =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioContextClass) {
        this.audioCtx = new AudioContextClass();
      }
    }
    if (this.audioCtx) {
      this.ensureMixingBuses();
      if (this.audioCtx.state === 'suspended') {
        this.audioCtx.resume().catch(() => {});
      }
    }
  }

  public isEnabled(): boolean {
    return this.enabled;
  }

  public toggle(): boolean {
    this.enabled = !this.enabled;
    if (typeof window !== 'undefined') {
      localStorage.setItem('usx_chicken_sound', String(this.enabled));
    }
    if (!this.enabled) {
      this.stopAmbientRoad();
    }
    return this.enabled;
  }

  public setEnabled(val: boolean) {
    this.enabled = val;
    if (typeof window !== 'undefined') {
      localStorage.setItem('usx_chicken_sound', String(val));
    }
    if (!this.enabled) {
      this.stopAmbientRoad();
    }
  }

  /**
   * 2. Continuous Ambient Road Noise (Low, steady distant traffic & tire-on-asphalt rolling bed)
   */
  public startAmbientRoad() {
    if (!this.enabled) return;
    this.initCtx();
    if (!this.audioCtx || !this.ambientBus) return;
    if (this.ambientActive) return;

    if (this.audioCtx.state === 'suspended') {
      this.audioCtx
        .resume()
        .then(() => {
          if (this.enabled && !this.ambientActive && this.audioCtx?.state === 'running') {
            this.startAmbientRoad();
          }
        })
        .catch(() => {});
      return;
    }
    if (this.audioCtx.state !== 'running') return;

    try {
      const ctx = this.audioCtx;
      const now = ctx.currentTime;
      const loopSec = 4.0;
      const sampleCount = Math.floor(ctx.sampleRate * loopSec);
      const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
      const out = buffer.getChannelData(0);

      // Generate warm brown/pink noise texture simulating asphalt tire grain
      let b0 = 0, b1 = 0, b2 = 0, brown = 0;
      for (let i = 0; i < sampleCount; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.99765 * b0 + white * 0.099046;
        b1 = 0.96300 * b1 + white * 0.2965164;
        b2 = 0.57000 * b2 + white * 1.0526913;
        const pink = (b0 + b1 + b2 + white * 0.1848) * 0.14;
        brown = (brown + 0.03 * white) / 1.03;
        out[i] = pink * 0.52 + brown * 1.25;
      }

      // Crossfade loop ends (120ms) for a completely seamless, click-free continuous loop
      const fadeSamples = Math.floor(ctx.sampleRate * 0.12);
      for (let i = 0; i < fadeSamples; i++) {
        const t = i / fadeSamples;
        const tailIdx = sampleCount - fadeSamples + i;
        const blended = out[i] * t + out[tailIdx] * (1 - t);
        out[i] = blended;
        out[tailIdx] = blended;
      }

      const source = ctx.createBufferSource();
      source.buffer = buffer;
      source.loop = true;

      // Low asphalt rumble + subtle mid-low tire friction band
      const rumbleFilter = ctx.createBiquadFilter();
      rumbleFilter.type = 'lowpass';
      rumbleFilter.frequency.setValueAtTime(195, now);
      rumbleFilter.Q.setValueAtTime(0.6, now);

      const tireFilter = ctx.createBiquadFilter();
      tireFilter.type = 'bandpass';
      tireFilter.frequency.setValueAtTime(520, now);
      tireFilter.Q.setValueAtTime(0.65, now);

      const rumbleGain = ctx.createGain();
      rumbleGain.gain.setValueAtTime(0.55, now);

      const tireGain = ctx.createGain();
      tireGain.gain.setValueAtTime(0.24, now);

      source.connect(rumbleFilter);
      rumbleFilter.connect(rumbleGain);
      rumbleGain.connect(this.ambientBus);

      source.connect(tireFilter);
      tireFilter.connect(tireGain);
      tireGain.connect(this.ambientBus);

      // Gentle breathing modulation so ambient distant highway feels natural, never static
      const lfo = ctx.createOscillator();
      const lfoDepth = ctx.createGain();
      lfo.type = 'sine';
      lfo.frequency.setValueAtTime(0.16, now);
      lfoDepth.gain.setValueAtTime(0.012, now);
      lfo.connect(lfoDepth);
      lfoDepth.connect(this.ambientBus.gain);

      // Keep ambient low & steady (~0.065) so passing vehicles & SFX stay clear on top
      this.ambientBus.gain.cancelScheduledValues(now);
      this.ambientBus.gain.setValueAtTime(0.001, now);
      this.ambientBus.gain.linearRampToValueAtTime(0.068, now + 0.7);

      source.start(now);
      lfo.start(now);

      this.ambientSource = source;
      this.ambientLfo = lfo;
      this.ambientActive = true;
    } catch {
      // safe
    }
  }

  public stopAmbientRoad() {
    if (!this.ambientActive) return;
    try {
      const ctx = this.audioCtx;
      if (ctx && this.ambientBus) {
        const now = ctx.currentTime;
        this.ambientBus.gain.cancelScheduledValues(now);
        this.ambientBus.gain.setValueAtTime(this.ambientBus.gain.value, now);
        this.ambientBus.gain.linearRampToValueAtTime(0.0001, now + 0.18);
      }
      const src = this.ambientSource;
      const lfo = this.ambientLfo;
      window.setTimeout(() => {
        try {
          src?.stop();
          src?.disconnect();
        } catch {
          // ignore
        }
        try {
          lfo?.stop();
          lfo?.disconnect();
        } catch {
          // ignore
        }
      }, 210);
    } catch {
      // safe
    } finally {
      this.ambientSource = null;
      this.ambientLfo = null;
      this.ambientActive = false;
    }
  }

  /**
   * 1. Idle Tension Sound: soft nervous breath + subtle heartbeat + quiet "hoon... hoon..."
   */
  public playMonkeyIdleTension() {
    if (!this.enabled) return;
    if (!this.audioCtx || this.audioCtx.state !== 'running') return;

    try {
      const now = this.audioCtx.currentTime;

      // Faint nervous heartbeat ("lub-dub")
      [0, 0.16].forEach((offset, idx) => {
        if (!this.audioCtx) return;
        const beat = this.audioCtx.createOscillator();
        const bGain = this.audioCtx.createGain();
        beat.type = 'sine';
        beat.frequency.setValueAtTime(idx === 0 ? 74 : 62, now + offset);
        beat.frequency.exponentialRampToValueAtTime(36, now + offset + 0.11);

        bGain.gain.setValueAtTime(0.08, now + offset);
        bGain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.12);

        beat.connect(bGain);
        bGain.connect(this.audioCtx.destination);
        beat.start(now + offset);
        beat.stop(now + offset + 0.12);
      });

      // Quiet nervous "hoon... hoon..." monkey murmur
      [0.24, 0.56].forEach((offset, idx) => {
        if (!this.audioCtx) return;
        const hum = this.audioCtx.createOscillator();
        const hFilter = this.audioCtx.createBiquadFilter();
        const hGain = this.audioCtx.createGain();

        hum.type = 'triangle';
        const base = idx === 0 ? 290 : 270;
        hum.frequency.setValueAtTime(base, now + offset);
        hum.frequency.linearRampToValueAtTime(base + 45, now + offset + 0.08);
        hum.frequency.exponentialRampToValueAtTime(base - 30, now + offset + 0.22);

        hFilter.type = 'bandpass';
        hFilter.frequency.setValueAtTime(620, now + offset);
        hFilter.Q.setValueAtTime(2.4, now + offset);

        hGain.gain.setValueAtTime(0.001, now + offset);
        hGain.gain.linearRampToValueAtTime(0.045, now + offset + 0.05);
        hGain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.23);

        hum.connect(hFilter);
        hFilter.connect(hGain);
        hGain.connect(this.audioCtx.destination);
        hum.start(now + offset);
        hum.stop(now + offset + 0.24);
      });

      // Soft anxious exhale breath
      const breathLen = 0.26;
      const bufSize = Math.floor(this.audioCtx.sampleRate * breathLen);
      const buf = this.audioCtx.createBuffer(1, bufSize, this.audioCtx.sampleRate);
      const ch = buf.getChannelData(0);
      for (let i = 0; i < bufSize; i++) {
        ch[i] = (Math.random() * 2 - 1) * Math.sin((i / bufSize) * Math.PI);
      }
      const breath = this.audioCtx.createBufferSource();
      breath.buffer = buf;
      const bFilter = this.audioCtx.createBiquadFilter();
      bFilter.type = 'bandpass';
      bFilter.frequency.setValueAtTime(900, now + 0.08);
      const brGain = this.audioCtx.createGain();
      brGain.gain.setValueAtTime(0.03, now + 0.08);
      brGain.gain.exponentialRampToValueAtTime(0.001, now + 0.08 + breathLen);
      breath.connect(bFilter);
      bFilter.connect(brGain);
      brGain.connect(this.audioCtx.destination);
      breath.start(now + 0.08);
    } catch {
      // safe
    }
  }

  /**
   * 2. Funny Monkey Jump ("Hoo-Haah!" / "Yeeeah!" Chatter + Spring Boing)
   */
  public playJump() {
    if (!this.enabled) return;
    this.initCtx();

    if (!this.audioCtx) return;
    try {
      const now = this.audioCtx.currentTime;

      // Playful two-syllable Monkey Whoop: "Hoo-Haah!"
      const syllables = [
        { offset: 0, startFreq: 420, peakFreq: 760, endFreq: 540, dur: 0.11 },
        { offset: 0.10, startFreq: 560, peakFreq: 1080, endFreq: 720, dur: 0.17 },
      ];

      syllables.forEach((s) => {
        if (!this.audioCtx) return;
        const osc = this.audioCtx.createOscillator();
        const formant = this.audioCtx.createBiquadFilter();
        const gain = this.audioCtx.createGain();

        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(s.startFreq, now + s.offset);
        osc.frequency.exponentialRampToValueAtTime(s.peakFreq, now + s.offset + s.dur * 0.45);
        osc.frequency.exponentialRampToValueAtTime(s.endFreq, now + s.offset + s.dur);

        formant.type = 'bandpass';
        formant.frequency.setValueAtTime(1150, now + s.offset);
        formant.Q.setValueAtTime(2.6, now + s.offset);

        gain.gain.setValueAtTime(0.01, now + s.offset);
        gain.gain.linearRampToValueAtTime(0.24, now + s.offset + 0.025);
        gain.gain.exponentialRampToValueAtTime(0.001, now + s.offset + s.dur);

        osc.connect(formant);
        formant.connect(gain);
        gain.connect(this.audioCtx.destination);
        osc.start(now + s.offset);
        osc.stop(now + s.offset + s.dur + 0.01);
      });

      // Cartoon somersault "boing / zip" upward swing
      const spring = this.audioCtx.createOscillator();
      const sGain = this.audioCtx.createGain();
      spring.type = 'sine';
      spring.frequency.setValueAtTime(260, now);
      spring.frequency.exponentialRampToValueAtTime(790, now + 0.18);
      sGain.gain.setValueAtTime(0.20, now);
      sGain.gain.exponentialRampToValueAtTime(0.001, now + 0.19);
      spring.connect(sGain);
      sGain.connect(this.audioCtx.destination);
      spring.start(now);
      spring.stop(now + 0.2);
    } catch {
      // safe
    }
  }

  /**
   * 3. Dynamic Vehicle Passing Effect (Organic Air Rush + Asphalt Resonance)
   * Swells smoothly as the vehicle enters the viewport, peaks near the player/pad,
   * and fades softly down as the vehicle exits—with zero robotic tones.
   */
  public playDynamicCarPass(options?: {
    proximity?: number;   // 0.3 (far lane) .. 1.0 (next/close lane)
    pan?: number;         // -0.6 .. +0.6 horizontal stereo placement
    heavy?: boolean;      // true for truck / fire engine
    speedScale?: number;  // ~0.85 .. 1.4
  }) {
    if (!this.enabled) return;
    if (!this.audioCtx || this.audioCtx.state !== 'running') return;
    this.ensureMixingBuses();
    if (!this.passingBus) return;

    const nowMs = performance.now();
    if (nowMs - this.lastPassAt < 450) return;
    this.lastPassAt = nowMs;

    try {
      const ctx = this.audioCtx;
      const now = ctx.currentTime;

      const proximity = Math.min(1, Math.max(0.28, options?.proximity ?? 0.78));
      const panVal = Math.min(0.65, Math.max(-0.65, options?.pan ?? 0));
      const heavy = Boolean(options?.heavy);
      const speedScale = Math.min(1.5, Math.max(0.75, options?.speedScale ?? 1));

      // Duration tracks real on-screen travel speed (~0.95s fast car, ~1.35s heavier vehicle)
      const duration = (heavy ? 1.32 : 1.02) / speedScale;
      const peakTime = duration * 0.44;
      const bufSize = Math.floor(ctx.sampleRate * duration);

      // Pink-weighted aerodynamic air + tire friction noise buffer
      const buffer = ctx.createBuffer(1, bufSize, ctx.sampleRate);
      const ch = buffer.getChannelData(0);
      let b0 = 0, b1 = 0, b2 = 0;
      for (let i = 0; i < bufSize; i++) {
        const w = Math.random() * 2 - 1;
        b0 = 0.997 * b0 + w * 0.099;
        b1 = 0.960 * b1 + w * 0.295;
        b2 = 0.570 * b2 + w * 1.050;
        ch[i] = (b0 + b1 + b2 + w * 0.18) * 0.19;
      }

      const noiseSrc = ctx.createBufferSource();
      noiseSrc.buffer = buffer;

      // Layer A: Subtle deep road resonance ("halki si goonj")
      const goonjFilter = ctx.createBiquadFilter();
      goonjFilter.type = 'lowpass';
      goonjFilter.Q.setValueAtTime(1.1, now);
      goonjFilter.frequency.setValueAtTime(heavy ? 85 : 110, now);
      goonjFilter.frequency.exponentialRampToValueAtTime(heavy ? 195 : 250, now + peakTime);
      goonjFilter.frequency.exponentialRampToValueAtTime(heavy ? 70 : 90, now + duration);

      const goonjGain = ctx.createGain();
      const goonjPeak = (heavy ? 0.26 : 0.19) * proximity;
      goonjGain.gain.setValueAtTime(0.001, now);
      goonjGain.gain.exponentialRampToValueAtTime(goonjPeak, now + peakTime);
      goonjGain.gain.exponentialRampToValueAtTime(0.001, now + duration);

      // Layer B: Sweeping aerodynamic air rush & tire hiss ("hawa ka shor" Doppler sweep)
      const airFilter = ctx.createBiquadFilter();
      airFilter.type = 'bandpass';
      airFilter.Q.setValueAtTime(1.35, now);
      airFilter.frequency.setValueAtTime(heavy ? 190 : 270, now);
      airFilter.frequency.exponentialRampToValueAtTime(heavy ? 620 : 920, now + peakTime * 0.92);
      airFilter.frequency.exponentialRampToValueAtTime(heavy ? 145 : 195, now + duration);

      const airGain = ctx.createGain();
      const airPeak = (heavy ? 0.18 : 0.22) * proximity;
      airGain.gain.setValueAtTime(0.001, now);
      airGain.gain.exponentialRampToValueAtTime(airPeak, now + peakTime);
      airGain.gain.exponentialRampToValueAtTime(0.001, now + duration);

      const panner = ctx.createStereoPanner ? ctx.createStereoPanner() : null;
      if (panner) {
        panner.pan.setValueAtTime(panVal, now);
        panner.connect(this.passingBus);
      }

      const dest: AudioNode = panner || this.passingBus;

      noiseSrc.connect(goonjFilter);
      goonjFilter.connect(goonjGain);
      goonjGain.connect(dest);

      noiseSrc.connect(airFilter);
      airFilter.connect(airGain);
      airGain.connect(dest);

      noiseSrc.start(now);
      noiseSrc.stop(now + duration + 0.02);
    } catch {
      // safe
    }
  }

  /**
   * Car Tire Brake Screech when stopping right behind the yellow/grey barrier!
   */
  public playCarBrake() {
    if (!this.enabled) return;
    this.initCtx();
    if (!this.audioCtx) return;

    try {
      const now = this.audioCtx.currentTime;

      // 1. Short tire brake squeal
      const squeal = this.audioCtx.createOscillator();
      const squealGain = this.audioCtx.createGain();
      squeal.type = 'sawtooth';
      squeal.frequency.setValueAtTime(1650, now);
      squeal.frequency.exponentialRampToValueAtTime(1150, now + 0.18);

      const bandpass = this.audioCtx.createBiquadFilter();
      bandpass.type = 'bandpass';
      bandpass.frequency.setValueAtTime(1400, now);
      bandpass.Q.setValueAtTime(4, now);

      squealGain.gain.setValueAtTime(0.12, now);
      squealGain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);

      squeal.connect(bandpass);
      bandpass.connect(squealGain);
      squealGain.connect(this.audioCtx.destination);
      squeal.start(now);
      squeal.stop(now + 0.2);

      // 2. Asphalt tire friction skid
      const bufSize = Math.floor(this.audioCtx.sampleRate * 0.22);
      const buf = this.audioCtx.createBuffer(1, bufSize, this.audioCtx.sampleRate);
      const ch = buf.getChannelData(0);
      for (let i = 0; i < bufSize; i++) {
        ch[i] = (Math.random() * 2 - 1) * (1 - i / bufSize);
      }
      const noise = this.audioCtx.createBufferSource();
      noise.buffer = buf;

      const filter = this.audioCtx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(1800, now);

      const nGain = this.audioCtx.createGain();
      nGain.gain.setValueAtTime(0.18, now);
      nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);

      noise.connect(filter);
      filter.connect(nGain);
      nGain.connect(this.audioCtx.destination);
      noise.start(now);
    } catch {
      // safe
    }
  }

  /**
   * 3. Safe Lane Landing: Crisp "Thup / Boing" + Relieved "Phew" Exhale + Car Braking
   */
  public playScore(stepMultiplier: number = 1.0) {
    if (!this.enabled) return;
    this.initCtx();

    // Play car braking sound as the car stops behind the barrier
    this.playCarBrake();

    if (!this.audioCtx) return;
    try {
      const now = this.audioCtx.currentTime;

      // Foot-landing weighted "thup" thud
      const thup = this.audioCtx.createOscillator();
      const tGain = this.audioCtx.createGain();
      thup.type = 'sine';
      thup.frequency.setValueAtTime(165, now);
      thup.frequency.exponentialRampToValueAtTime(58, now + 0.11);
      tGain.gain.setValueAtTime(0.32, now);
      tGain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
      thup.connect(tGain);
      tGain.connect(this.audioCtx.destination);
      thup.start(now);
      thup.stop(now + 0.12);

      // Gentle "boing" bounce recovery chime
      const baseFreq = Math.min(1150, 480 + stepMultiplier * 32);
      [0.02, 0.08].forEach((delay, idx) => {
        if (!this.audioCtx) return;
        const osc = this.audioCtx.createOscillator();
        const gain = this.audioCtx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(baseFreq * (idx === 0 ? 1 : 1.25), now + delay);

        gain.gain.setValueAtTime(0.18, now + delay);
        gain.gain.exponentialRampToValueAtTime(0.001, now + delay + 0.17);

        osc.connect(gain);
        gain.connect(this.audioCtx.destination);

        osc.start(now + delay);
        osc.stop(now + delay + 0.17);
      });

      // Soft relieved "phew!" exhale puff
      const puffLen = 0.22;
      const bufSize = Math.floor(this.audioCtx.sampleRate * puffLen);
      const buf = this.audioCtx.createBuffer(1, bufSize, this.audioCtx.sampleRate);
      const ch = buf.getChannelData(0);
      for (let i = 0; i < bufSize; i++) {
        ch[i] = (Math.random() * 2 - 1) * (1 - i / bufSize);
      }
      const puff = this.audioCtx.createBufferSource();
      puff.buffer = buf;
      const pFilter = this.audioCtx.createBiquadFilter();
      pFilter.type = 'bandpass';
      pFilter.frequency.setValueAtTime(1250, now + 0.06);
      pFilter.frequency.exponentialRampToValueAtTime(650, now + 0.06 + puffLen);
      const pGain = this.audioCtx.createGain();
      pGain.gain.setValueAtTime(0.11, now + 0.06);
      pGain.gain.exponentialRampToValueAtTime(0.001, now + 0.06 + puffLen);
      puff.connect(pFilter);
      pFilter.connect(pGain);
      pGain.connect(this.audioCtx.destination);
      puff.start(now + 0.06);
    } catch {
      // safe
    }
  }

  /**
   * 4. Hit / Crash: Funny Cartoon "Ohho! / Ouch!" Monkey Yelp + Cartoon Bonk + Dizzy Birds
   */
  public playCrash() {
    if (!this.enabled) return;
    this.initCtx();

    if (!this.audioCtx) return;
    try {
      const now = this.audioCtx.currentTime;

      // 1. Fast Car Tire Skid + Cartoon Bonk
      const bufferSize = Math.floor(this.audioCtx.sampleRate * 0.35);
      const buffer = this.audioCtx.createBuffer(1, bufferSize, this.audioCtx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (this.audioCtx.sampleRate * 0.11));
      }
      const skid = this.audioCtx.createBufferSource();
      skid.buffer = buffer;

      const filter = this.audioCtx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(1100, now);
      filter.frequency.exponentialRampToValueAtTime(280, now + 0.32);

      const skidGain = this.audioCtx.createGain();
      skidGain.gain.setValueAtTime(0.4, now);
      skidGain.gain.exponentialRampToValueAtTime(0.001, now + 0.34);

      skid.connect(filter);
      filter.connect(skidGain);
      skidGain.connect(this.audioCtx.destination);
      skid.start(now);

      // Comedic "BONK!" drum thud
      const bonk = this.audioCtx.createOscillator();
      const bonkGain = this.audioCtx.createGain();
      bonk.type = 'triangle';
      bonk.frequency.setValueAtTime(240, now);
      bonk.frequency.exponentialRampToValueAtTime(75, now + 0.18);
      bonkGain.gain.setValueAtTime(0.45, now);
      bonkGain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
      bonk.connect(bonkGain);
      bonkGain.connect(this.audioCtx.destination);
      bonk.start(now);
      bonk.stop(now + 0.21);

      // 2. Funny Monkey "OHHO! / OUCH!" downward comedic yelp
      const yelp = this.audioCtx.createOscillator();
      const yFilter = this.audioCtx.createBiquadFilter();
      const yelpGain = this.audioCtx.createGain();
      yelp.type = 'sawtooth';
      yelp.frequency.setValueAtTime(980, now + 0.03);
      yelp.frequency.exponentialRampToValueAtTime(1240, now + 0.10);
      yelp.frequency.exponentialRampToValueAtTime(310, now + 0.42);

      yFilter.type = 'bandpass';
      yFilter.frequency.setValueAtTime(1050, now + 0.03);
      yFilter.Q.setValueAtTime(2.2, now + 0.03);

      yelpGain.gain.setValueAtTime(0.28, now + 0.03);
      yelpGain.gain.exponentialRampToValueAtTime(0.001, now + 0.44);

      yelp.connect(yFilter);
      yFilter.connect(yelpGain);
      yelpGain.connect(this.audioCtx.destination);
      yelp.start(now + 0.03);
      yelp.stop(now + 0.45);

      // 3. Little Cartoon Dizzy Birdie Tweets ("tweet-tweet!")
      [0.28, 0.44].forEach((offset) => {
        if (!this.audioCtx) return;
        const tweet = this.audioCtx.createOscillator();
        const tGain = this.audioCtx.createGain();
        tweet.type = 'sine';
        tweet.frequency.setValueAtTime(1850, now + offset);
        tweet.frequency.exponentialRampToValueAtTime(2450, now + offset + 0.05);
        tweet.frequency.exponentialRampToValueAtTime(1750, now + offset + 0.10);
        tGain.gain.setValueAtTime(0.09, now + offset);
        tGain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.11);
        tweet.connect(tGain);
        tGain.connect(this.audioCtx.destination);
        tweet.start(now + offset);
        tweet.stop(now + offset + 0.12);
      });
    } catch {
      // safe
    }
  }

  /**
   * Cash Out Win Fanfare
   */
  public playCashOut() {
    if (!this.enabled) return;
    this.initCtx();

    if (!this.audioCtx) return;
    try {
      const now = this.audioCtx.currentTime;
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((freq, i) => {
        if (!this.audioCtx) return;
        const osc = this.audioCtx.createOscillator();
        const gain = this.audioCtx.createGain();

        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, now + i * 0.07);

        gain.gain.setValueAtTime(0.25, now + i * 0.07);
        gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.07 + 0.3);

        osc.connect(gain);
        gain.connect(this.audioCtx.destination);

        osc.start(now + i * 0.07);
        osc.stop(now + i * 0.07 + 0.3);
      });
    } catch {
      // safe
    }
  }

  public playClick() {
    if (!this.enabled) return;
    this.initCtx();
    if (!this.audioCtx) return;
    try {
      const now = this.audioCtx.currentTime;
      const osc = this.audioCtx.createOscillator();
      const gain = this.audioCtx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(750, now);
      gain.gain.setValueAtTime(0.1, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.04);

      osc.connect(gain);
      gain.connect(this.audioCtx.destination);

      osc.start(now);
      osc.stop(now + 0.04);
    } catch {
      // safe
    }
  }

  public playStart() {
    this.playJump();
  }
}

export const chickenAudio = new ChickenAudioController();
