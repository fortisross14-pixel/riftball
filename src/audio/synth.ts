// The sound engine: a small mixing graph and a recipe per cue, all synthesised with Web Audio.
//
//   cue voices -> bus gain (settings) -> master -> limiter -> speakers
//   crowd bed  -> duck gain -> crowd bus gain
//
// Presentation only: it never touches the world or the simulation's RNG.
import { BUSES, busGain, CUE_BUS, DUCK, type Bus, type Cue, type SoundSettings } from './mix';

type Ctx = AudioContext;
const rnd = (a: number, b: number) => a + Math.random() * (b - a);
/** Small random pitch and level offsets, so repeats never sound like a machine gun. */
const vary = () => ({ pitch: rnd(0.96, 1.04), level: rnd(0.85, 1.05) });

export class SoundEngine {
  private ctx: Ctx;
  private master: GainNode;
  private buses = {} as Record<Bus, GainNode>;
  private crowdDuck: GainNode;
  private noise: AudioBuffer;
  private bed?: { src: AudioBufferSourceNode; lfo: OscillatorNode; gain: GainNode };

  constructor(ctx: Ctx, settings: SoundSettings) {
    this.ctx = ctx;
    // Headroom first: voices are quiet, and a limiter catches the rare pile-up.
    const limiter = ctx.createDynamicsCompressor();
    limiter.threshold.value = -6; limiter.knee.value = 4; limiter.ratio.value = 12;
    limiter.attack.value = 0.003; limiter.release.value = 0.25;
    limiter.connect(ctx.destination);
    this.master = ctx.createGain();
    this.master.gain.value = 0.9;
    this.master.connect(limiter);
    for (const b of BUSES) { const g = ctx.createGain(); g.connect(this.master); this.buses[b] = g; }
    // A separate duck stage, so ducking never overwrites the player's crowd slider.
    this.crowdDuck = ctx.createGain();
    this.crowdDuck.connect(this.buses.crowd);
    const len = ctx.sampleRate * 2;
    this.noise = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = this.noise.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    this.apply(settings);
  }

  get context() { return this.ctx; }

  apply(s: SoundSettings) {
    const t = this.ctx.currentTime;
    for (const b of BUSES) this.buses[b].gain.setTargetAtTime(busGain(s, b), t, 0.03);
  }

  /* ---------------------------------------------------------------- building blocks */

  private out(bus: Bus) { return bus === 'crowd' ? this.crowdDuck : this.buses[bus]; }

  /** An attack/decay envelope on a fresh gain node. */
  private env(dest: AudioNode, at: number, peak: number, attack: number, decay: number) {
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, at);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, peak), at + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, at + attack + decay);
    g.connect(dest);
    return g;
  }

  private osc(type: OscillatorType, freq: number, dest: AudioNode, at: number, dur: number) {
    const o = this.ctx.createOscillator();
    o.type = type; o.frequency.setValueAtTime(freq, at);
    o.connect(dest); o.start(at); o.stop(at + dur + 0.05);
    return o;
  }

  private noiseSrc(dest: AudioNode, at: number, dur: number) {
    const s = this.ctx.createBufferSource();
    s.buffer = this.noise; s.loop = true;
    s.connect(dest); s.start(at, Math.random() * 1.5); s.stop(at + dur + 0.05);
    return s;
  }

  private filter(type: BiquadFilterType, freq: number, q: number, dest: AudioNode) {
    const f = this.ctx.createBiquadFilter();
    f.type = type; f.frequency.value = freq; f.Q.value = q; f.connect(dest);
    return f;
  }

  /* ---------------------------------------------------------------- recipes */

  /** A referee's pea whistle: a warbling sine near 3 kHz with a breath of noise. */
  private whistle(bus: Bus, at: number, dur: number, level = 0.28) {
    const v = vary();
    const g = this.env(this.out(bus), at, level * v.level, 0.015, dur);
    const o = this.osc('sine', 2900 * v.pitch, g, at, dur + 0.03);
    const lfo = this.ctx.createOscillator(); const depth = this.ctx.createGain();
    lfo.frequency.value = 28; depth.gain.value = 90; lfo.connect(depth); depth.connect(o.frequency);
    lfo.start(at); lfo.stop(at + dur + 0.05);
    this.noiseSrc(this.filter('bandpass', 3000, 6, this.env(this.out(bus), at, level * 0.25, 0.01, dur)), at, dur);
  }

  /** The crowd: band-limited noise that swells and settles. */
  private roar(at: number, peak: number, attack: number, decay: number, centre = 700) {
    peak *= 2.2; // the crowd sits under the plays, but must still be heard
    const g = this.env(this.out('crowd'), at, peak, attack, decay);
    const f = this.filter('bandpass', centre * rnd(0.9, 1.1), 0.6, g);
    this.noiseSrc(f, at, attack + decay);
    // A low body under the hiss reads as many voices rather than wind.
    const body = this.env(this.out('crowd'), at, peak * 0.5, attack * 1.2, decay * 0.8);
    this.noiseSrc(this.filter('lowpass', 380, 0.7, body), at, attack + decay);
  }

  /** Crowd "ooh"/"boo": detuned buzz through two vowel formants, falling slightly. */
  private groan(at: number, peak: number, dur: number, base = 140) {
    peak *= 3;
    const g = this.env(this.out('crowd'), at, peak, 0.12, dur);
    const f1 = this.filter('bandpass', 520, 4, g); const f2 = this.filter('bandpass', 880, 5, g);
    for (const d of [0.98, 1, 1.03, 1.06]) {
      const o = this.osc('sawtooth', base * d, f1, at, dur); o.connect(f2);
      o.frequency.exponentialRampToValueAtTime(base * d * 0.82, at + dur);
    }
  }

  /** A war drum: a sine that drops in pitch, plus a click of noise. */
  private drum(bus: Bus, at: number, level = 0.5, from = 140) {
    const v = vary();
    const g = this.env(this.out(bus), at, level * v.level, 0.004, 0.45);
    const o = this.osc('sine', from * v.pitch, g, at, 0.5);
    o.frequency.exponentialRampToValueAtTime(42, at + 0.35);
    this.noiseSrc(this.filter('lowpass', 1800, 0.8, this.env(this.out(bus), at, level * 0.35, 0.002, 0.06)), at, 0.08);
  }

  /** A struck bell: inharmonic partials with a long ring. */
  private bell(bus: Bus, at: number, freq: number, level = 0.12, ring = 1.6) {
    for (const [ratio, amp] of [[1, 1], [2.76, 0.45], [5.4, 0.25], [8.93, 0.12]] as const) {
      this.osc('sine', freq * ratio, this.env(this.out(bus), at, level * amp, 0.003, ring / ratio ** 0.4), at, ring);
    }
  }

  /** A gong: low inharmonic partials that bloom and ring for seconds. */
  private gong(at: number, level = 0.35) {
    for (const [f, amp, ring] of [[72, 1, 3.2], [118, 0.6, 2.6], [173, 0.45, 2.2], [241, 0.3, 1.8], [366, 0.2, 1.2]] as const) {
      this.osc('sine', f * rnd(0.99, 1.01), this.env(this.out('sfx'), at, level * amp, 0.02, ring), at, ring);
    }
    this.noiseSrc(this.filter('bandpass', 900, 0.8, this.env(this.out('sfx'), at, level * 0.25, 0.005, 0.5)), at, 0.6);
  }

  /** A brassy note: a filtered sawtooth that opens up on the attack. */
  private brass(bus: Bus, at: number, freq: number, dur: number, level = 0.09) {
    const g = this.env(this.out(bus), at, level, 0.04, dur);
    const f = this.filter('lowpass', 700, 1.2, g);
    f.frequency.setValueAtTime(700, at); f.frequency.linearRampToValueAtTime(2400, at + 0.08); f.frequency.linearRampToValueAtTime(1400, at + dur);
    this.osc('sawtooth', freq, f, at, dur); this.osc('sawtooth', freq * 1.005, f, at, dur);
  }

  /** A rushing whoosh: noise swept through a narrow band. */
  private whoosh(at: number, from: number, to: number, dur: number, level = 0.4) {
    const f = this.filter('bandpass', from, 3, this.env(this.out('sfx'), at, level, dur * 0.4, dur * 0.6));
    f.frequency.setValueAtTime(from, at); f.frequency.exponentialRampToValueAtTime(to, at + dur);
    this.noiseSrc(f, at, dur);
  }

  /** Magic: a scatter of quick high pings. */
  private sparkle(at: number, count = 7, level = 0.11) {
    for (let i = 0; i < count; i++) {
      const t = at + i * rnd(0.035, 0.06);
      this.osc('sine', rnd(1800, 4200), this.env(this.out('sfx'), t, level, 0.003, 0.18), t, 0.2);
    }
  }

  /** Applause: many short claps scattered over a few seconds. */
  private applause(at: number, dur: number, level = 0.12) {
    const claps = Math.round(dur * 40);
    for (let i = 0; i < claps; i++) {
      const t = at + Math.random() * dur * (0.4 + 0.6 * Math.random());
      this.noiseSrc(this.filter('bandpass', rnd(900, 2200), 1.5, this.env(this.out('crowd'), t, level * rnd(0.4, 1), 0.002, 0.05)), t, 0.06);
    }
  }

  private duck(cue: Cue, at: number) {
    const d = DUCK[cue];
    if (!d) return;
    const g = this.crowdDuck.gain;
    g.cancelScheduledValues(at);
    g.setTargetAtTime(d.to, at, 0.03);
    g.setTargetAtTime(1, at + d.hold, 0.4);
  }

  /** Plays one cue now. Unknown or failing cues stay silent rather than break the page. */
  play(cue: Cue) {
    const at = this.ctx.currentTime + 0.01;
    this.duck(cue, at);
    const bus = CUE_BUS[cue];
    switch (cue) {
      case 'whistle-start': this.whistle(bus, at, 0.55); this.roar(at + 0.2, 0.12, 0.3, 1.2); break;
      case 'whistle-end': this.whistle(bus, at, 0.22); this.whistle(bus, at + 0.32, 0.22); this.whistle(bus, at + 0.64, 0.8); this.roar(at + 0.6, 0.16, 0.4, 2.2); break;
      case 'whistle': this.whistle(bus, at, 0.25, 0.18); break;
      case 'penalty': this.whistle(bus, at, 0.14); this.whistle(bus, at + 0.2, 0.3); this.groan(at + 0.3, 0.05, 0.8, 120); break;
      case 'breach': this.drum(bus, at, 0.55); this.drum(bus, at + 0.16, 0.45, 120); this.roar(at, 0.32, 0.12, 2.4); break;
      case 'aftershock': this.drum(bus, at, 0.3, 160); this.roar(at, 0.1, 0.1, 0.8, 900); break;
      case 'gate': this.bell(bus, at, 660 * rnd(0.97, 1.03), 0.13); this.roar(at + 0.15, 0.18, 0.15, 1.4); break;
      case 'interception': this.whoosh(at, 300, 3200, 0.35); this.roar(at + 0.2, 0.2, 0.15, 1.2); break;
      case 'knockout': this.drum(bus, at, 0.7, 95); this.noiseSrc(this.filter('highpass', 2500, 0.7, this.env(this.out(bus), at, 0.25, 0.001, 0.05)), at, 0.06); this.groan(at + 0.1, 0.07, 0.9, 170); break;
      case 'fumble': case 'miss': this.groan(at, 0.09, 1.1); break;
      case 'injury': this.groan(at, 0.06, 1.4, 120); break;
      case 'bigplay': this.roar(at, 0.2, 0.35, 1.3); break;
      case 'spark': this.sparkle(at); this.whoosh(at, 1200, 5000, 0.3, 0.08); break;
      case 'ultimate':
        this.gong(at, 0.4);
        // A heroic stab: root, fifth, octave and a tenth, opening up.
        for (const r of [1, 1.5, 2, 2.52]) this.brass(bus, at + 0.05, 110 * r, 1.4, 0.06);
        this.sparkle(at + 0.1, 12, 0.06);
        this.roar(at + 0.5, 0.42, 0.4, 2.8);
        break;
      case 'showcase': {
        const notes = [262, 392, 523, 659];
        notes.forEach((f, i) => this.brass(bus, at + i * 0.14, f, i === notes.length - 1 ? 1.1 : 0.22));
        this.drum('music', at, 0.35, 120); this.drum('music', at + 0.42, 0.4, 120);
        this.roar(at + 0.3, 0.14, 0.5, 2);
        break;
      }
      case 'trophy': {
        // A drum roll, then a fanfare, then the crowd.
        for (let i = 0; i < 14; i++) this.drum('music', at + i * 0.06, 0.12 + i * 0.012, 180);
        const t = at + 0.9;
        [[262, 0.18], [330, 0.18], [392, 0.18], [523, 0.5], [392, 0.18], [523, 1.4]].reduce((time, [f, d]) => { this.brass(bus, time, f, d, 0.08); this.brass(bus, time, f * 1.25, d, 0.04); return time + d * 0.9; }, t);
        this.bell('music', t + 1.6, 1046, 0.06, 2.4);
        this.roar(t, 0.4, 0.6, 3.4);
        this.applause(t + 0.4, 3.2);
        break;
      }
      case 'award': this.bell(bus, at, 784, 0.07, 1.4); this.bell(bus, at + 0.12, 1175, 0.05, 1.4); this.applause(at + 0.15, 2, 0.1); break;
      case 'tap': this.osc('sine', 880 * rnd(0.98, 1.02), this.env(this.out(bus), at, 0.05, 0.002, 0.04), at, 0.06); break;
    }
  }

  /** A low murmur of the stands while a match is on. */
  startCrowdBed() {
    if (this.bed) return;
    const at = this.ctx.currentTime;
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.0001, at); gain.gain.linearRampToValueAtTime(0.06, at + 1.5);
    gain.connect(this.out('crowd'));
    const f = this.filter('bandpass', 520, 0.5, gain);
    const src = this.ctx.createBufferSource(); src.buffer = this.noise; src.loop = true; src.connect(f); src.start(at);
    // A slow swell so the stands breathe instead of hissing.
    const lfo = this.ctx.createOscillator(); const depth = this.ctx.createGain();
    lfo.frequency.value = 0.17; depth.gain.value = 0.025; lfo.connect(depth); depth.connect(gain.gain); lfo.start(at);
    this.bed = { src, lfo, gain };
  }

  stopCrowdBed() {
    const bed = this.bed;
    if (!bed) return;
    this.bed = undefined;
    const at = this.ctx.currentTime;
    bed.gain.gain.cancelScheduledValues(at);
    bed.gain.gain.setTargetAtTime(0.0001, at, 0.3);
    bed.src.stop(at + 1.5); bed.lfo.stop(at + 1.5);
  }
}
