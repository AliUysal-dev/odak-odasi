/**
 * Procedural Web Audio API ambient focus engine.
 * Synthesizes three clean, offline, royalty-free acoustic layers:
 * - rain: filtered pink noise rainfall
 * - brown: warm 1/f^2 deep brown noise
 * - room: subtle warm studio harmonic room tone
 * Also provides a gentle resonant bell chime on timer completion.
 */

class AmbientAudioEngine {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.analyser = null;
    this.channels = {};
    this.freqData = null;
  }

  ensureContext() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') {
        this.ctx.resume();
      }
      return this.ctx;
    }
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;

    this.ctx = new AudioCtx();
    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.value = 0.85;

    this.analyser = this.ctx.createAnalyser();
    this.analyser.fftSize = 64;
    this.analyser.smoothingTimeConstant = 0.82;
    this.freqData = new Uint8Array(this.analyser.frequencyBinCount);

    this.masterGain.connect(this.analyser);
    this.analyser.connect(this.ctx.destination);

    this._initRain();
    this._initBrown();
    this._initRoom();
    return this.ctx;
  }

  _createNoiseBuffer(type) {
    const sr = this.ctx.sampleRate;
    const len = sr * 4;
    const buf = this.ctx.createBuffer(2, len, sr);
    for (let ch = 0; ch < 2; ch++) {
      const out = buf.getChannelData(ch);
      if (type === 'pink') {
        let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
        for (let i = 0; i < len; i++) {
          const w = Math.random() * 2 - 1;
          b0 = 0.99886 * b0 + w * 0.0555179;
          b1 = 0.99332 * b1 + w * 0.0750759;
          b2 = 0.96900 * b2 + w * 0.1538520;
          b3 = 0.86650 * b3 + w * 0.3104856;
          b4 = 0.55000 * b4 + w * 0.5329522;
          b5 = -0.7616 * b5 - w * 0.0168980;
          out[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * 0.5362) * 0.045;
          b6 = w * 0.115926;
        }
      } else {
        // Brown noise (1/f^2)
        let last = 0;
        for (let i = 0; i < len; i++) {
          const w = Math.random() * 2 - 1;
          out[i] = (last + 0.02 * w) / 1.02;
          last = out[i];
          out[i] *= 2.4;
        }
      }
    }
    return buf;
  }

  _initRain() {
    const src = this.ctx.createBufferSource();
    src.buffer = this._createNoiseBuffer('pink');
    src.loop = true;

    const band = this.ctx.createBiquadFilter();
    band.type = 'bandpass';
    band.frequency.value = 1150;
    band.Q.value = 0.55;

    const hiCut = this.ctx.createBiquadFilter();
    hiCut.type = 'lowpass';
    hiCut.frequency.value = 3400;

    const gain = this.ctx.createGain();
    gain.gain.value = 0;

    src.connect(band);
    band.connect(hiCut);
    hiCut.connect(gain);
    gain.connect(this.masterGain);
    src.start();

    this.channels.rain = { gain, maxGain: 0.42 };
  }

  _initBrown() {
    const src = this.ctx.createBufferSource();
    src.buffer = this._createNoiseBuffer('brown');
    src.loop = true;

    const lp = this.ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 310;

    const gain = this.ctx.createGain();
    gain.gain.value = 0;

    src.connect(lp);
    lp.connect(gain);
    gain.connect(this.masterGain);
    src.start();

    this.channels.brown = { gain, maxGain: 0.36 };
  }

  _initRoom() {
    const gain = this.ctx.createGain();
    gain.gain.value = 0;

    const lp = this.ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 240;

    // Gentle warm low-level harmonic room bed (D2 + A2)
    [73.42, 110.0].forEach((freq) => {
      const osc = this.ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = freq;
      const g = this.ctx.createGain();
      g.gain.value = 0.06;
      osc.connect(g);
      g.connect(lp);
      osc.start();
    });

    const air = this.ctx.createBufferSource();
    air.buffer = this._createNoiseBuffer('pink');
    air.loop = true;
    const airGain = this.ctx.createGain();
    airGain.gain.value = 0.14;
    air.connect(airGain);
    airGain.connect(lp);
    air.start();

    lp.connect(gain);
    gain.connect(this.masterGain);

    this.channels.room = { gain, maxGain: 0.48 };
  }

  syncChannels(ambientState, muted) {
    const anyEnabled = !muted && Object.values(ambientState).some((c) => c.enabled);
    if (!anyEnabled && !this.ctx) return;

    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    Object.entries(ambientState).forEach(([key, cfg]) => {
      const ch = this.channels[key];
      if (!ch) return;
      const target = !muted && cfg.enabled ? cfg.volume * ch.maxGain : 0;
      ch.gain.gain.cancelScheduledValues(now);
      ch.gain.gain.setTargetAtTime(target, now, 0.14);
    });
  }

  getVisualizerBars(barCount = 16) {
    if (!this.analyser || !this.freqData) {
      return new Array(barCount).fill(0.08);
    }
    this.analyser.getByteFrequencyData(this.freqData);
    const out = [];
    for (let i = 0; i < barCount; i++) {
      const val = this.freqData[i] / 255;
      out.push(Math.max(0.08, Math.min(1, val * 1.45)));
    }
    return out;
  }

  playChime() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const notes = [523.25, 659.25, 783.99]; // Clean C-major acoustic desk bell
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.14);
      g.gain.setValueAtTime(0.0001, now + idx * 0.14);
      g.gain.exponentialRampToValueAtTime(0.11, now + idx * 0.14 + 0.03);
      g.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.14 + 1.15);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(now + idx * 0.14);
      osc.stop(now + idx * 0.14 + 1.2);
    });
  }
}

export const ambientEngine = new AmbientAudioEngine();
