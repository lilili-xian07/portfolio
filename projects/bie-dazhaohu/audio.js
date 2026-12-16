// Tiny synthesized arcade sound box. No samples, no network, no external dependencies.
export class SoundBox {
  constructor() { this.ctx = null; this.master = null; this.muted = false; this._noiseBuf = null; }

  ensure() {
    try {
      if (!this.ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return false;
        this.ctx = new AC();
        this.master = this.ctx.createGain();
        this.master.gain.value = this.muted ? 0 : 0.26;
        this.master.connect(this.ctx.destination);
      }
      if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
      return true;
    } catch { return false; }
  }

  unlock() { this.ensure(); }

  setMuted(v) {
    this.muted = !!v;
    if (this.master && this.ctx) {
      try { this.master.gain.setTargetAtTime(this.muted ? 0 : 0.26, this.ctx.currentTime, .015); } catch { this.master.gain.value = this.muted ? 0 : 0.26; }
    }
  }

  tone(freq, dur = .1, { type = 'square', vol = .15, when = 0, to = null } = {}) {
    if (!this.ensure()) return;
    const c = this.ctx, t = c.currentTime + when;
    const o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.setValueAtTime(Math.max(30, freq), t);
    if (to) o.frequency.exponentialRampToValueAtTime(Math.max(30, to), t + dur);
    g.gain.setValueAtTime(.0001, t);
    g.gain.exponentialRampToValueAtTime(Math.max(.0002, vol), t + .008);
    g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    o.connect(g); g.connect(this.master);
    o.start(t); o.stop(t + dur + .04);
  }

  noise(dur = .12, vol = .1, when = 0, cutoff = 1200) {
    if (!this.ensure()) return;
    const c = this.ctx, t = c.currentTime + when;
    if (!this._noiseBuf) {
      const len = Math.floor(c.sampleRate * .3);
      this._noiseBuf = c.createBuffer(1, len, c.sampleRate);
      const d = this._noiseBuf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    }
    const s = c.createBufferSource(); s.buffer = this._noiseBuf;
    const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = cutoff;
    const g = c.createGain(); g.gain.setValueAtTime(Math.max(.0002, vol), t); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    s.connect(f); f.connect(g); g.connect(this.master);
    s.start(t); s.stop(t + dur + .03);
  }

  click() { this.tone(620, .045, { type: 'square', vol: .08 }); this.tone(880, .05, { type: 'triangle', vol: .1, when: .035 }); }
  cueSafe() { this.tone(740, .065, { type: 'triangle', vol: .08 }); }
  cueWatch() { this.tone(330, .07, { type: 'square', vol: .08 }); this.tone(250, .09, { type: 'square', vol: .08, when: .085 }); }
  step(combo, near) {
    const base = 330 + Math.min(combo, 16) * 16;
    this.noise(.11, .08, 0, 900);
    this.tone(base, .07, { type: 'triangle', vol: .15 });
    this.tone(base * 1.5, .07, { type: 'triangle', vol: .12, when: .055 });
    if (near) { this.tone(1320, .08, { type: 'square', vol: .07, when: .1 }); this.tone(1760, .12, { type: 'triangle', vol: .09, when: .15 }); }
  }
  caught() {
    this.tone(260, .3, { type: 'sawtooth', vol: .12, to: 95 });
    this.noise(.17, .11, 0, 1800);
    this.tone(348, .11, { type: 'square', vol: .08, when: .36 });
    this.tone(262, .15, { type: 'square', vol: .08, when: .47 });
  }
  tickLow(critical) {
    this.tone(critical ? 1100 : 860, .035, { type: 'square', vol: critical ? .065 : .04 });
  }
  win() {
    [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => this.tone(f, .15, { type: 'triangle', vol: .12, when: i * .08 }));
    this.tone(1568, .36, { type: 'triangle', vol: .1, when: .42 }); this.tone(1318.5, .36, { type: 'triangle', vol: .08, when: .42 });
    this.noise(.22, .05, .42, 5000);
  }
  loss() {
    [392, 329.6, 261.6, 196].forEach((f, i) => this.tone(f, .21, { type: 'sawtooth', vol: .07, when: i * .13 }));
    this.tone(130.8, .33, { type: 'triangle', vol: .11, when: .52 });
  }
  pause() { this.tone(440, .07, { type: 'triangle', vol: .07 }); }
}
