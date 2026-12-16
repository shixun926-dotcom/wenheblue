// audio.js — Minimalist Procedural Japanese Ambient Soundscape (Zero external audio assets)
// Gentle ocean breeze + soft pentatonic wind chimes + quiet footsteps

export class AmbientAudio {
  constructor() {
    this.ctx = null;
    this.enabled = false;
    this.master = null;
    this.windGain = null;
    this.chimeTimer = 3.5;
    // Japanese Yo pentatonic scale frequencies (D5, E5, G5, A5, B5, D6, E6)
    this.scale = [587.33, 659.25, 783.99, 880.0, 987.77, 1174.66, 1318.51];
  }

  toggle() {
    if (!this.ctx) {
      this._init();
    }
    this.enabled = !this.enabled;
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
    const now = this.ctx.currentTime;
    this.master.gain.cancelScheduledValues(now);
    this.master.gain.linearRampToValueAtTime(this.enabled ? 0.5 : 0.0, now + 0.5);
    return this.enabled;
  }

  _init() {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    this.ctx = new AudioCtx();
    this.master = this.ctx.createGain();
    this.master.gain.value = 0;
    this.master.connect(this.ctx.destination);

    // Filtered pink-ish noise for gentle coastal breeze
    const bufferSize = this.ctx.sampleRate * 3;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.997 * b0 + white * 0.029;
      b1 = 0.985 * b1 + white * 0.032;
      b2 = 0.950 * b2 + white * 0.048;
      data[i] = (b0 + b1 + b2) * 0.45;
    }

    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;
    noise.loop = true;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 420;

    this.windGain = this.ctx.createGain();
    this.windGain.gain.value = 0.14;

    noise.connect(filter);
    filter.connect(this.windGain);
    this.windGain.connect(this.master);
    noise.start();
  }

  playChime(noteIndex = null) {
    if (!this.enabled || !this.ctx) return;
    const now = this.ctx.currentTime;
    const freq =
      noteIndex !== null
        ? this.scale[noteIndex % this.scale.length]
        : this.scale[Math.floor(Math.random() * this.scale.length)];

    const osc = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.value = freq;
    osc2.type = 'triangle';
    osc2.frequency.value = freq * 2.002;

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.09, now + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 2.8);

    const g2 = this.ctx.createGain();
    g2.gain.value = 0.16;

    osc.connect(gain);
    osc2.connect(g2);
    g2.connect(gain);
    gain.connect(this.master);

    osc.start(now);
    osc2.start(now);
    osc.stop(now + 3.0);
    osc2.stop(now + 3.0);
  }

  playFootstep() {
    if (!this.enabled || !this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(145 + Math.random() * 25, now);
    osc.frequency.exponentialRampToValueAtTime(55, now + 0.05);
    gain.gain.setValueAtTime(0.045, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.06);
    osc.connect(gain);
    gain.connect(this.master);
    osc.start(now);
    osc.stop(now + 0.07);
  }

  update(dt) {
    if (!this.enabled || !this.ctx) return;
    this.chimeTimer -= dt;
    if (this.chimeTimer <= 0) {
      this.chimeTimer = 5.5 + Math.random() * 7.5;
      this.playChime();
    }
  }
}
