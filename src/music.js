// Hudba: generovaná přímo ve Web Audio (žádné soubory). Chytlavá smyčka C–G–Am–F s melodií,
// basou, bicími a arpeggiem. Intenzita podle fáze: kvalifikace, rošt, závod, finále, vítěz.

const N = (m) => 440 * 2 ** ((m - 69) / 12);
const _ = -1;
// melodie: 8 taktů po 16 šestnáctinách (A + B)
const LEAD = [
  [76, _, 76, _, 79, _, 76, _, 72, _, 74, _, 76, _, _, _],
  [74, _, 74, _, 79, _, 74, _, 71, _, 72, _, 74, _, _, _],
  [72, _, 72, _, 76, _, 72, _, 69, _, 71, _, 72, _, 76, _],
  [77, _, 76, _, 74, _, 72, _, 74, _, _, _, 67, _, _, _],
  [79, _, 79, 81, 79, _, 76, _, 72, _, 76, _, 79, _, 84, _],
  [83, _, 81, _, 79, _, 74, _, 79, _, _, _, 74, _, _, _],
  [81, _, 79, _, 76, _, 72, _, 76, _, 79, _, 81, _, 84, _],
  [84, _, 83, _, 81, _, 77, _, 79, _, _, _, _, _, _, _],
];
const CHORDS = [[48, 64, 67, 72], [43, 62, 67, 71], [45, 64, 69, 72], [41, 65, 69, 72]]; // C G Am F (basa + tóny)
const FANFARE = [[72, 0, 0.12], [76, 0.12, 0.12], [79, 0.24, 0.12], [84, 0.36, 0.5], [79, 0.9, 0.12], [84, 1.02, 0.9]];

const MODES = {
  off: { vol: 0 },
  qual: { bpm: 112, kick: 1, snare: 0, hat: 1, bass: 1, arp: 1, lead: 0, vol: 0.55 },
  grid: { bpm: 112, kick: 1, snare: 0, hat: 2, bass: 1, arp: 0, lead: 0, vol: 0.6 },
  race: { bpm: 128, kick: 1, snare: 1, hat: 2, bass: 1, arp: 1, lead: 1, vol: 0.8 },
  final: { bpm: 140, kick: 2, snare: 1, hat: 2, bass: 1, arp: 1, lead: 1, vol: 0.95 },
  win: { bpm: 120, kick: 1, snare: 1, hat: 1, bass: 1, arp: 1, lead: 1, vol: 0.7 },
};

export class Music {
  constructor() {
    this.ctx = null;
    this.mode = 'off';
    this.want = 'off';
    this.enabled = localStorage.getItem('marble-music') !== '0';
    this.step = 0;
    this.nextT = 0;
  }

  // AudioContext jde vytvořit až po kliknutí uživatele
  ensure() {
    if (!this.enabled) return;
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      const c = (this.ctx = new AC());
      this.master = c.createGain(); this.master.gain.value = 0;
      const comp = c.createDynamicsCompressor();
      comp.threshold.value = -16; comp.ratio.value = 4;
      this.master.connect(comp); comp.connect(c.destination);
      // šum pro bicí
      const len = c.sampleRate;
      this.noise = c.createBuffer(1, len, c.sampleRate);
      const d = this.noise.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
      // ozvěna pro melodii
      this.delay = c.createDelay(1); this.delay.delayTime.value = 0.34;
      const fb = c.createGain(); fb.gain.value = 0.28;
      this.delay.connect(fb); fb.connect(this.delay); this.delay.connect(this.master);
      this.nextT = c.currentTime + 0.1;
      this.timer = setInterval(() => this.schedule(), 25);
    }
    if (this.ctx.state === 'suspended') this.ctx.resume();
    this.apply(this.want);
  }

  toggle() {
    this.enabled = !this.enabled;
    localStorage.setItem('marble-music', this.enabled ? '1' : '0');
    if (this.enabled) this.ensure();
    else if (this.ctx) this.master.gain.setTargetAtTime(0, this.ctx.currentTime, 0.1);
    return this.enabled;
  }

  setMode(m) {
    if (m === this.want) return;
    this.want = m;
    if (this.ctx && this.enabled) this.apply(m);
  }

  apply(m) {
    const prev = this.mode;
    this.mode = m;
    const cfg = MODES[m] || MODES.off;
    this.master.gain.setTargetAtTime(this.enabled ? 0.22 * cfg.vol : 0, this.ctx.currentTime, 0.4);
    if (m === 'win' && prev !== 'win') this.fanfare();
    if ((m === 'race' && prev !== 'final') || m === 'win') this.step = 0; // nová fáze začíná od refrénu
  }

  schedule() {
    const c = this.ctx;
    if (!c || !this.enabled) return;
    const cfg = MODES[this.mode];
    if (!cfg || !cfg.bpm) { this.nextT = c.currentTime + 0.05; return; }
    const sixteenth = 60 / cfg.bpm / 4;
    while (this.nextT < c.currentTime + 0.12) {
      this.playStep(this.step, this.nextT, cfg, sixteenth);
      this.step = (this.step + 1) % 128;
      this.nextT += sixteenth;
    }
  }

  playStep(st, t, cfg, dur) {
    const bar = Math.floor(st / 16) % 8, s = st % 16;
    const ch = CHORDS[bar % 4];
    if (cfg.kick && (s % 4 === 0 || (cfg.kick > 1 && s === 14))) this.kick(t);
    if (cfg.snare && (s === 4 || s === 12)) this.snare(t);
    if (cfg.hat && (cfg.hat > 1 ? s % 2 === 1 || s % 4 === 2 : s % 4 === 2)) this.hat(t, s % 4 === 2 ? 0.22 : 0.12);
    if (cfg.bass && s % 2 === 0) this.tone('sawtooth', N(ch[0] + (s % 4 === 2 ? 12 : 0)), t, dur * 1.7, 0.32, 700);
    if (cfg.arp && s % 2 === 1) this.tone('triangle', N(ch[1 + ((s >> 1) % 3)] + 12), t, dur * 1.2, 0.09, 4000);
    if (cfg.lead) {
      const n = LEAD[bar][s];
      if (n > 0) {
        let len = 1; while (s + len < 16 && LEAD[bar][s + len] === _ && len < 3) len++;
        this.tone('square', N(n), t, dur * len * 0.9, 0.12, 2600, true);
      }
    }
  }

  tone(type, f, t, d, v, cut, echo = false) {
    const c = this.ctx;
    const o = c.createOscillator(), g = c.createGain(), fl = c.createBiquadFilter();
    o.type = type; o.frequency.value = f;
    fl.type = 'lowpass'; fl.frequency.value = cut;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(v, t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.connect(fl); fl.connect(g); g.connect(this.master);
    if (echo) { const eg = c.createGain(); eg.gain.value = 0.35; g.connect(eg); eg.connect(this.delay); }
    o.start(t); o.stop(t + d + 0.05);
  }

  kick(t) {
    const c = this.ctx, o = c.createOscillator(), g = c.createGain();
    o.frequency.setValueAtTime(150, t); o.frequency.exponentialRampToValueAtTime(42, t + 0.12);
    g.gain.setValueAtTime(0.9, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
    o.connect(g); g.connect(this.master); o.start(t); o.stop(t + 0.25);
  }

  noiseHit(t, d, v, type, f) {
    const c = this.ctx, src = c.createBufferSource(), g = c.createGain(), fl = c.createBiquadFilter();
    src.buffer = this.noise; fl.type = type; fl.frequency.value = f;
    g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.001, t + d);
    src.connect(fl); fl.connect(g); g.connect(this.master);
    src.start(t, Math.random() * 0.5); src.stop(t + d + 0.02);
  }
  snare(t) { this.noiseHit(t, 0.16, 0.45, 'bandpass', 1800); this.tone('triangle', 190, t, 0.08, 0.2, 2000); }
  hat(t, v) { this.noiseHit(t, 0.04, v, 'highpass', 7500); }

  fanfare() {
    const t0 = this.ctx.currentTime + 0.05;
    for (const [n, at, d] of FANFARE) { this.tone('square', N(n), t0 + at, d, 0.16, 3500, true); this.tone('sawtooth', N(n - 12), t0 + at, d, 0.08, 1500); }
  }

  // krátké efekty: start, skok
  sfx(kind) {
    if (!this.ctx || !this.enabled) return;
    const t = this.ctx.currentTime + 0.01;
    if (kind === 'beep') this.tone('square', N(69), t, 0.18, 0.15, 3000);
    else if (kind === 'go') { this.tone('square', N(81), t, 0.45, 0.18, 4000); this.noiseHit(t, 0.35, 0.6, 'lowpass', 900); }
    else if (kind === 'leap') { const o = this.ctx.createOscillator(), g = this.ctx.createGain(); o.type = 'square'; o.frequency.setValueAtTime(300, t); o.frequency.exponentialRampToValueAtTime(1200, t + 0.3); g.gain.setValueAtTime(0.1, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.35); o.connect(g); g.connect(this.master); o.start(t); o.stop(t + 0.4); }
    else if (kind === 'fail') { this.tone('sawtooth', N(50), t, 0.3, 0.15, 900); this.tone('sawtooth', N(45), t + 0.15, 0.4, 0.15, 900); }
  }
}
