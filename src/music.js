// Hudba ve stylu Commodore 64 (čip SID): tři hlasy – pulzní melodie s vibratem, rychlé arpeggio akordů
// (typické „cvrlikání" C64), oktávová basa – a šumové bicí. Všechno generované ve Web Audio, lehce „bitcrush".
// Intenzita podle fáze: kvalifikace, rošt, závod, finále, vítěz.

const N = (m) => 440 * 2 ** ((m - 69) / 12);
const _ = -1;
// melodie: 8 taktů po 16 šestnáctinách, a moll (Am – F – C – G, pak Am – F – G – E)
const LEAD = [
  [69, _, 72, _, 76, _, 74, 72, 74, _, 76, _, 69, _, _, _],
  [77, _, 76, _, 74, _, 72, _, 74, 76, 77, _, 76, _, 72, _],
  [72, _, 76, _, 79, _, 84, _, 83, _, 79, _, 76, _, 79, _],
  [79, _, 78, _, 79, _, 81, _, 83, _, _, _, 74, 76, 79, _],
  [81, _, 81, 83, 84, _, 81, _, 76, _, 81, _, 84, _, 88, _],
  [89, _, 88, _, 84, _, 81, _, 77, _, 81, _, 84, _, 81, _],
  [79, _, 83, _, 86, _, 83, _, 79, _, 74, _, 79, 81, 83, _],
  [80, _, 83, _, 88, _, 86, 84, 83, _, _, _, 76, _, 80, 83],
];
const CHORDS = [[45, 57, 60, 64], [41, 57, 60, 65], [48, 55, 60, 64], [43, 55, 59, 62],
  [45, 57, 60, 64], [41, 57, 60, 65], [43, 55, 59, 62], [40, 56, 59, 64]]; // basa + tóny akordu
const FANFARE = [[72, 0, 0.1], [76, 0.1, 0.1], [79, 0.2, 0.1], [84, 0.3, 0.45], [79, 0.8, 0.1], [84, 0.9, 0.1], [88, 1.0, 0.9]];

const MODES = {
  off: { vol: 0 },
  qual: { bpm: 120, kick: 1, snare: 0, hat: 1, bass: 1, arp: 1, lead: 0, vol: 0.55 },
  grid: { bpm: 120, kick: 1, snare: 0, hat: 2, bass: 1, arp: 0, lead: 0, vol: 0.6 },
  race: { bpm: 140, kick: 1, snare: 1, hat: 2, bass: 1, arp: 1, lead: 1, vol: 0.8 },
  final: { bpm: 152, kick: 2, snare: 1, hat: 2, bass: 1, arp: 1, lead: 1, vol: 0.95 },
  win: { bpm: 128, kick: 1, snare: 1, hat: 1, bass: 1, arp: 1, lead: 1, vol: 0.7 },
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
      // „bitcrush": hrubé kvantování amplitudy (zvuk osmibitového čipu)
      const crush = c.createWaveShaper(), curve = new Float32Array(1024), lv = 24;
      for (let i = 0; i < curve.length; i++) { const x = (i / (curve.length - 1)) * 2 - 1; curve[i] = Math.round(x * lv) / lv; }
      crush.curve = curve;
      const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 7000; // filtr SIDu
      const comp = c.createDynamicsCompressor();
      comp.threshold.value = -16; comp.ratio.value = 4;
      this.master.connect(crush); crush.connect(lp); lp.connect(comp); comp.connect(c.destination);
      // šum pro bicí
      const len = c.sampleRate;
      this.noise = c.createBuffer(1, len, c.sampleRate);
      const d = this.noise.getChannelData(0);
      // šum C64 je „zrnitý" – hodnota drží pár vzorků
      let v = 0;
      for (let i = 0; i < len; i++) { if (i % 3 === 0) v = Math.random() * 2 - 1; d[i] = v; }
      // pulzní vlny s různou šířkou (25 %, 12,5 %) – SID je umí, Web Audio přes PeriodicWave
      this.pulse = [0.5, 0.25, 0.125].map((w) => {
        const n = 48, re = new Float32Array(n), im = new Float32Array(n);
        for (let k = 1; k < n; k++) { im[k] = (2 / (k * Math.PI)) * Math.sin(k * Math.PI * w); re[k] = (2 / (k * Math.PI)) * (1 - Math.cos(k * Math.PI * w)) * 0; }
        return c.createPeriodicWave(re, im);
      });
      // ozvěna pro melodii
      this.delay = c.createDelay(1); this.delay.delayTime.value = 0.32;
      const fb = c.createGain(); fb.gain.value = 0.25;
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
    if ((m === 'race' && prev !== 'final') || m === 'win') this.step = 0; // nová fáze začíná od začátku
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
    const ch = CHORDS[bar];
    // bicí: kopák = šum + rychle klesající puls, virbl = šum, hi-hat = krátký vysoký šum
    if (cfg.kick && (s % 4 === 0 || (cfg.kick > 1 && (s === 14 || s === 7)))) this.kick(t);
    if (cfg.snare && (s === 4 || s === 12 || (cfg.kick > 1 && s === 15))) this.snare(t);
    if (cfg.hat && (cfg.hat > 1 ? s % 2 === 1 : s % 4 === 2)) this.hat(t, s % 4 === 3 ? 0.16 : 0.1);
    // basa: oktávové skoky (typická C64 basa), pulz 25 %
    if (cfg.bass && s % 2 === 0) this.voice(this.pulse[1], [N(ch[0] + (s % 4 === 2 ? 12 : 0))], t, dur * 1.8, 0.3, 1400);
    // arpeggio: jeden hlas rychle střídá tóny akordu (50× za s) – zní jako akord
    if (cfg.arp && s % 4 === 0) this.voice(this.pulse[2], ch.slice(1).map((n) => N(n + 12)), t, dur * 3.6, 0.07, 5000);
    if (cfg.lead) {
      const n = LEAD[bar][s];
      if (n > 0) {
        let len = 1; while (s + len < 16 && LEAD[bar][s + len] === _ && len < 4) len++;
        this.voice(this.pulse[0], [N(n)], t, dur * len * 0.95, 0.11, 4200, true, len >= 2);
      }
    }
  }

  // hlas SIDu: pulzní vlna, obálka (rychlý nástup, pokles), volitelně arpeggio (více tónů) a vibrato
  voice(wave, freqs, t, d, v, cut, echo = false, vib = false) {
    const c = this.ctx;
    const o = c.createOscillator(), g = c.createGain(), fl = c.createBiquadFilter();
    o.setPeriodicWave(wave);
    if (freqs.length > 1) {
      const sp = 1 / 50;
      let k = 0;
      for (let tt = t; tt < t + d; tt += sp, k++) o.frequency.setValueAtTime(freqs[k % freqs.length], tt);
    } else {
      o.frequency.setValueAtTime(freqs[0], t);
      if (vib) {
        const lfo = c.createOscillator(), lg = c.createGain();
        lfo.frequency.value = 6; lg.gain.setValueAtTime(0, t); lg.gain.linearRampToValueAtTime(freqs[0] * 0.012, t + Math.min(0.25, d * 0.6));
        lfo.connect(lg); lg.connect(o.frequency); lfo.start(t); lfo.stop(t + d + 0.05);
      }
    }
    fl.type = 'lowpass'; fl.frequency.value = cut;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(v, t + 0.004);
    g.gain.exponentialRampToValueAtTime(v * 0.6, t + Math.min(d * 0.5, 0.12));
    g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.connect(fl); fl.connect(g); g.connect(this.master);
    if (echo) { const eg = c.createGain(); eg.gain.value = 0.3; g.connect(eg); eg.connect(this.delay); }
    o.start(t); o.stop(t + d + 0.05);
  }

  tone(type, f, t, d, v, cut, echo = false) {
    if (type === 'square' && this.pulse) return this.voice(this.pulse[0], [f], t, d, v, cut, echo);
    const c = this.ctx;
    const o = c.createOscillator(), g = c.createGain(), fl = c.createBiquadFilter();
    o.type = type; o.frequency.value = f;
    fl.type = 'lowpass'; fl.frequency.value = cut;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(v, t + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.connect(fl); fl.connect(g); g.connect(this.master);
    if (echo) { const eg = c.createGain(); eg.gain.value = 0.35; g.connect(eg); eg.connect(this.delay); }
    o.start(t); o.stop(t + d + 0.05);
  }

  kick(t) {
    const c = this.ctx, o = c.createOscillator(), g = c.createGain();
    o.setPeriodicWave(this.pulse[0]);
    o.frequency.setValueAtTime(180, t); o.frequency.exponentialRampToValueAtTime(40, t + 0.09);
    g.gain.setValueAtTime(0.7, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.16);
    o.connect(g); g.connect(this.master); o.start(t); o.stop(t + 0.18);
    this.noiseHit(t, 0.02, 0.4, 'lowpass', 3000);
  }

  noiseHit(t, d, v, type, f) {
    const c = this.ctx, src = c.createBufferSource(), g = c.createGain(), fl = c.createBiquadFilter();
    src.buffer = this.noise; fl.type = type; fl.frequency.value = f;
    g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.001, t + d);
    src.connect(fl); fl.connect(g); g.connect(this.master);
    src.start(t, Math.random() * 0.5); src.stop(t + d + 0.02);
  }
  snare(t) { this.noiseHit(t, 0.14, 0.5, 'bandpass', 2200); this.voice(this.pulse[1], [N(50)], t, 0.05, 0.15, 3000); }
  hat(t, v) { this.noiseHit(t, 0.03, v, 'highpass', 8000); }

  fanfare() {
    const t0 = this.ctx.currentTime + 0.05;
    for (const [n, at, d] of FANFARE) {
      this.voice(this.pulse[0], [N(n)], t0 + at, d, 0.15, 5000, true, d > 0.3);
      this.voice(this.pulse[2], [N(n - 12), N(n - 5), N(n)], t0 + at, d, 0.06, 5000);
    }
  }

  // krátké efekty: start, skok
  sfx(kind) {
    if (!this.ctx || !this.enabled) return;
    const t = this.ctx.currentTime + 0.01;
    if (kind === 'beep') this.voice(this.pulse[0], [N(69)], t, 0.18, 0.15, 4000);
    else if (kind === 'go') { this.voice(this.pulse[0], [N(81)], t, 0.45, 0.18, 5000); this.noiseHit(t, 0.35, 0.6, 'lowpass', 900); }
    else if (kind === 'leap') { const o = this.ctx.createOscillator(), g = this.ctx.createGain(); o.setPeriodicWave(this.pulse[1]); o.frequency.setValueAtTime(300, t); o.frequency.exponentialRampToValueAtTime(1200, t + 0.3); g.gain.setValueAtTime(0.1, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.35); o.connect(g); g.connect(this.master); o.start(t); o.stop(t + 0.4); }
    else if (kind === 'fail') { this.voice(this.pulse[1], [N(50)], t, 0.3, 0.15, 1500); this.voice(this.pulse[1], [N(45)], t + 0.15, 0.4, 0.15, 1500); }
  }
}
