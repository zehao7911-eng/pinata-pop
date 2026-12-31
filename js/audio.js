// Joyful Procedural Fiesta Marimba, Acoustic Strum & Mariachi Trumpet Party Audio + Tactile Piñata Cracks, Shatter & Candy Bloops!
const NOTE = (n) => 440 * Math.pow(2, (n - 69) / 12);
const PENTA = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21];

export class FiestaAudio {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.started = false;
    this.nextStep = 0;
    this.step = 0;
    this.fever = false;
  }

  ensure() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
      const c = this.ctx;
      this.comp = c.createDynamicsCompressor();
      this.comp.threshold.value = -12;
      this.comp.ratio.value = 4.0;

      this.master = c.createGain();
      this.master.gain.value = this.muted ? 0 : 0.86;
      this.master.connect(this.comp);
      this.comp.connect(c.destination);

      this.music = c.createGain();
      this.music.gain.value = 0.22;
      this.music.connect(this.master);

      this.sfx = c.createGain();
      this.sfx.gain.value = 0.98;
      this.sfx.connect(this.master);

      const len = c.sampleRate * 1.0;
      this.noiseBuf = c.createBuffer(1, len, c.sampleRate);
      const d = this.noiseBuf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    }
    if (this.ctx.state === 'suspended') this.ctx.resume();
  }

  setFever(on) {
    this.fever = on;
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.ctx) this.master.gain.setTargetAtTime(this.muted ? 0 : 0.86, this.ctx.currentTime, 0.03);
    return this.muted;
  }

  _tone(freq, t, dur, { type = 'sine', gain = 0.18, attack = 0.004, glide = null, dest = null } = {}) {
    if (!this.ctx) return;
    const c = this.ctx;
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, t);
    if (glide) o.frequency.exponentialRampToValueAtTime(Math.max(30, glide), t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(gain, t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g);
    g.connect(dest || this.sfx);
    o.start(t);
    o.stop(t + dur + 0.04);
  }

  _noise(t, dur, { type = 'bandpass', freq = 2200, q = 1.6, gain = 0.22, sweep = null, dest = null } = {}) {
    if (!this.ctx) return;
    const c = this.ctx;
    const s = c.createBufferSource();
    s.buffer = this.noiseBuf;
    s.loop = true;
    const f = c.createBiquadFilter();
    f.type = type;
    f.frequency.setValueAtTime(freq, t);
    if (sweep) f.frequency.exponentialRampToValueAtTime(Math.max(90, sweep), t + dur);
    f.Q.value = q;
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(gain, t + 0.002);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f);
    f.connect(g);
    g.connect(dest || this.sfx);
    s.start(t, Math.random());
    s.stop(t + dur + 0.04);
  }

  startMusic() {
    if (!this.ctx || this.started) return;
    this.started = true;
    this.nextStep = this.ctx.currentTime + 0.05;
    this.step = 0;
    this.timer = setInterval(() => this._schedule(), 35);
  }

  _schedule() {
    const c = this.ctx;
    const bpm = this.fever ? 148 : 130;
    const stepDur = 60 / bpm / 4;
    // Bouncy Sunny Fiesta Marimba + Bass + Maraca Shaker Groove!
    const kick = [1, 0, 0, 1, 0, 0, 1, 0, 1, 0, 0, 1, 0, 0, 1, 0];
    const maraca = [0, 1, 1, 0, 1, 0, 1, 1, 0, 1, 1, 0, 1, 0, 1, 1];
    const marimba = [72, -1, 76, 79, -1, 84, 81, -1, 79, 76, 74, -1, 79, -1, 76, -1];
    const bass = [48, -1, -1, 55, -1, -1, 53, -1, 55, -1, -1, 50, -1, -1, 55, -1];

    while (this.nextStep < c.currentTime + 0.14) {
      const t = this.nextStep;
      const s16 = this.step % 16;

      if (kick[s16]) this._tone(132, t, 0.11, { type: 'sine', gain: 0.34, glide: 54, dest: this.music });
      if (maraca[s16]) this._noise(t, 0.032, { type: 'highpass', freq: 5200, gain: 0.08, dest: this.music });
      if (bass[s16] > 0) this._tone(NOTE(bass[s16]), t, 0.14, { type: 'triangle', gain: 0.24, dest: this.music });
      if (marimba[s16] > 0) {
        this._tone(NOTE(marimba[s16]), t, 0.11, { type: 'sine', gain: 0.20, dest: this.music });
        this._tone(NOTE(marimba[s16] + 12), t, 0.05, { type: 'triangle', gain: 0.06, dest: this.music });
      }
      this.nextStep += stepDur;
      this.step++;
    }
  }

  batSwing() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    this._noise(t, 0.09, { type: 'bandpass', freq: 950, sweep: 2200, q: 1.2, gain: 0.18 });
  }

  // Hollow crisp paper-mâché CRACK + punchy bass thump!
  pinataWhack(counter = false) {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    this._tone(counter ? 260 : 190, t, 0.14, { type: 'sine', gain: 0.42, glide: 78 });
    this._noise(t, 0.12, { type: 'bandpass', freq: counter ? 2400 : 1700, sweep: 700, q: 1.1, gain: 0.34 });
    this._tone(counter ? 1320 : 880, t, 0.07, { type: 'triangle', gain: 0.24, glide: 520 });
    if (counter) {
      [76, 81, 84, 88].forEach((n, i) => {
        this._tone(NOTE(n), t + 0.02 + i * 0.032, 0.18, { type: 'triangle', gain: 0.18 });
      });
    }
  }

  // Glorious Piñata SHATTER Explosion + Celebratory Mariachi Brass Fanfare!
  pinataShatter() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    this._tone(160, t, 0.26, { type: 'sine', gain: 0.46, glide: 48 });
    this._noise(t, 0.34, { type: 'bandpass', freq: 2800, sweep: 620, q: 0.8, gain: 0.40 });
    const fanfare = [72, 76, 79, 84, 88];
    fanfare.forEach((n, i) => {
      this._tone(NOTE(n), t + 0.03 + i * 0.045, 0.34, { type: 'sawtooth', gain: 0.10 });
      this._tone(NOTE(n), t + 0.03 + i * 0.045, 0.38, { type: 'triangle', gain: 0.20 });
    });
  }

  // Ascending Pentatonic Candy Scoop Bloop!
  candyScoop(kind = 'candy', combo = 1) {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    const lift = Math.min(PENTA.length - 1, Math.max(0, combo - 1));
    const semi = PENTA[lift];
    const base = 72 + Math.min(14, semi);
    if (kind === 'star' || kind === 'lollipop') {
      [0, 4, 7, 12].forEach((iv, i) => {
        this._tone(NOTE(base + iv), t + i * 0.036, 0.22, { type: 'triangle', gain: 0.18 });
      });
    } else {
      this._tone(NOTE(base), t, 0.11, { type: 'sine', gain: 0.22, glide: NOTE(base + 5) });
      this._tone(NOTE(base + 12), t + 0.02, 0.09, { type: 'triangle', gain: 0.10 });
    }
  }

  bonkRival() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    this._tone(320, t, 0.18, { type: 'sine', gain: 0.34, glide: 760 });
    this._tone(640, t + 0.07, 0.15, { type: 'triangle', gain: 0.18, glide: 280 });
  }

  cactusBoom() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    this._tone(210, t, 0.32, { type: 'sawtooth', gain: 0.22, glide: 55 });
    this._noise(t, 0.28, { type: 'lowpass', freq: 1400, gain: 0.34 });
  }

  frenzyStart() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    [72, 76, 79, 84, 88, 91].forEach((n, i) => {
      this._tone(NOTE(n), t + i * 0.04, 0.32, { type: 'triangle', gain: 0.20 });
    });
  }

  finaleFanfare(won = true) {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    const notes = won ? [72, 76, 79, 84, 88, 91] : [79, 76, 74, 72];
    notes.forEach((n, i) => {
      this._tone(NOTE(n), t + i * 0.075, i === notes.length - 1 ? 0.85 : 0.22, { type: 'triangle', gain: 0.22 });
      this._tone(NOTE(n), t + i * 0.075, i === notes.length - 1 ? 0.72 : 0.18, { type: 'sawtooth', gain: 0.07 });
    });
  }
}
