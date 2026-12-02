// Áudio 100% sintetizado com Web Audio API (efeitos e trilha originais,
// gerados em tempo real — nenhum arquivo de som de terceiros).

export type SfxName =
  | 'click'
  | 'step'
  | 'bell'
  | 'register'
  | 'error'
  | 'success'
  | 'pickup'
  | 'mop'
  | 'breaker'
  | 'powerdown'
  | 'powerup'
  | 'phone'
  | 'scare'
  | 'crash'
  | 'fridge'
  | 'freeze'
  | 'squeak'
  | 'whisper'
  | 'lock'
  | 'thunder'
  | 'win'
  | 'lose';

interface Volumes {
  master: number;
  music: number;
  sfx: number;
  muted: boolean;
  gentle: boolean;
}

class AudioService {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private musicBus: GainNode | null = null;
  private sfxBus: GainNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private vol: Volumes = { master: 0.8, music: 0.6, sfx: 0.8, muted: false, gentle: false };
  private loops = new Map<string, { stop: () => void }>();
  private musicTimer: number | null = null;
  private tension = 0;
  private musicStep = 0;

  /** Precisa ser chamado após um gesto do usuário (política dos navegadores). */
  unlock(): void {
    if (typeof window === 'undefined') return;
    try {
      if (!this.ctx) {
        const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (!Ctor) return;
        this.ctx = new Ctor();
        this.master = this.ctx.createGain();
        this.musicBus = this.ctx.createGain();
        this.sfxBus = this.ctx.createGain();
        this.musicBus.connect(this.master);
        this.sfxBus.connect(this.master);
        this.master.connect(this.ctx.destination);
        const len = this.ctx.sampleRate * 2;
        this.noiseBuffer = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
        const data = this.noiseBuffer.getChannelData(0);
        for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
        this.applyVolumes();
      }
      if (this.ctx.state === 'suspended') void this.ctx.resume();
    } catch {
      this.ctx = null;
    }
  }

  setVolumes(v: Volumes): void {
    this.vol = v;
    this.applyVolumes();
  }

  private applyVolumes(): void {
    if (!this.ctx || !this.master || !this.musicBus || !this.sfxBus) return;
    const t = this.ctx.currentTime;
    this.master.gain.setTargetAtTime(this.vol.muted ? 0 : this.vol.master, t, 0.05);
    this.musicBus.gain.setTargetAtTime(this.vol.music * 0.5, t, 0.05);
    this.sfxBus.gain.setTargetAtTime(this.vol.sfx, t, 0.05);
  }

  private tone(freq: number, dur: number, type: OscillatorType = 'square', gain = 0.15, when = 0, slideTo?: number, bus = this.sfxBus) {
    if (!this.ctx || !bus) return;
    const t = this.ctx.currentTime + when;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(gain, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(g).connect(bus);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  }

  private noise(dur: number, gain = 0.2, filter: BiquadFilterType = 'lowpass', freq = 1200, when = 0) {
    if (!this.ctx || !this.sfxBus || !this.noiseBuffer) return;
    const t = this.ctx.currentTime + when;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const f = this.ctx.createBiquadFilter();
    f.type = filter;
    f.frequency.value = freq;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(gain, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(f).connect(g).connect(this.sfxBus);
    src.start(t);
    src.stop(t + dur + 0.05);
  }

  play(name: SfxName): void {
    if (!this.ctx) return;
    const scare = this.vol.gentle ? 0.35 : 1;
    switch (name) {
      case 'click':
        this.tone(880, 0.05, 'square', 0.05);
        break;
      case 'step':
        this.noise(0.05, 0.04, 'lowpass', 500);
        break;
      case 'bell':
        this.tone(1318, 0.5, 'sine', 0.18);
        this.tone(1046, 0.7, 'sine', 0.16, 0.25);
        break;
      case 'register':
        this.tone(1568, 0.08, 'square', 0.08);
        this.tone(2093, 0.25, 'triangle', 0.12, 0.08);
        this.noise(0.12, 0.08, 'highpass', 4000, 0.05);
        break;
      case 'error':
        this.tone(140, 0.25, 'sawtooth', 0.12);
        this.tone(110, 0.3, 'sawtooth', 0.1, 0.12);
        break;
      case 'success':
        [523, 659, 784, 1046].forEach((f, i) => this.tone(f, 0.14, 'square', 0.07, i * 0.07));
        break;
      case 'pickup':
        this.tone(440, 0.08, 'triangle', 0.1, 0, 880);
        break;
      case 'mop':
        this.noise(0.18, 0.12, 'bandpass', 900);
        break;
      case 'breaker':
        this.noise(0.06, 0.25, 'lowpass', 300);
        this.tone(90, 0.12, 'square', 0.12);
        break;
      case 'powerdown':
        this.tone(440, 1.1, 'sawtooth', 0.12, 0, 40);
        this.noise(0.4, 0.15, 'lowpass', 200);
        break;
      case 'powerup':
        this.tone(60, 0.9, 'sawtooth', 0.08, 0, 480);
        this.tone(120, 0.4, 'sine', 0.06, 0.5);
        break;
      case 'phone':
        for (let i = 0; i < 2; i++) {
          this.tone(1200, 0.35, 'square', 0.05, i * 0.45);
          this.tone(1450, 0.35, 'square', 0.04, i * 0.45 + 0.02);
        }
        break;
      case 'scare':
        this.tone(97, 0.9, 'sawtooth', 0.18 * scare);
        this.tone(103, 0.9, 'sawtooth', 0.18 * scare);
        this.tone(1480, 0.5, 'square', 0.05 * scare, 0, 1100);
        this.noise(0.5, 0.18 * scare, 'highpass', 2000);
        break;
      case 'crash':
        this.noise(0.45, 0.3, 'lowpass', 2500);
        this.tone(220, 0.2, 'triangle', 0.08, 0.05, 90);
        break;
      case 'fridge':
        this.tone(180, 0.6, 'sawtooth', 0.05, 0, 120);
        this.noise(0.8, 0.12, 'bandpass', 2500);
        break;
      case 'freeze':
        [2637, 3136, 2349].forEach((f, i) => this.tone(f, 0.3, 'sine', 0.05, i * 0.06));
        break;
      case 'squeak':
        this.tone(700, 0.18, 'sine', 0.09, 0, 1300);
        this.tone(1300, 0.15, 'sine', 0.06, 0.18, 500);
        break;
      case 'whisper':
        this.noise(1.2, 0.07 * scare, 'bandpass', 3000);
        break;
      case 'lock':
        this.noise(0.04, 0.3, 'highpass', 3000);
        this.tone(320, 0.08, 'square', 0.08, 0.06);
        break;
      case 'thunder':
        this.noise(1.6, 0.35 * scare, 'lowpass', 160);
        break;
      case 'win':
        [523, 659, 784, 659, 784, 1046].forEach((f, i) => this.tone(f, 0.22, 'square', 0.08, i * 0.13));
        break;
      case 'lose':
        [392, 370, 349, 262].forEach((f, i) => this.tone(f, 0.45, 'triangle', 0.12, i * 0.32, f * 0.97));
        break;
    }
  }

  /** Som contínuo (chuva, zumbido das geladeiras, rádio). */
  setLoop(name: 'rain' | 'hum' | 'radio', on: boolean): void {
    if (!this.ctx || !this.sfxBus || !this.noiseBuffer) return;
    const existing = this.loops.get(name);
    if (!on) {
      existing?.stop();
      this.loops.delete(name);
      return;
    }
    if (existing) return;
    const ctx = this.ctx;
    const g = ctx.createGain();
    g.connect(this.sfxBus);
    if (name === 'rain') {
      const src = ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      src.loop = true;
      const f = ctx.createBiquadFilter();
      f.type = 'bandpass';
      f.frequency.value = 1600;
      f.Q.value = 0.4;
      g.gain.value = 0.07;
      src.connect(f).connect(g);
      src.start();
      this.loops.set(name, { stop: () => { src.stop(); g.disconnect(); } });
    } else if (name === 'hum') {
      const osc = ctx.createOscillator();
      osc.frequency.value = 60; // rede elétrica brasileira: 60 Hz
      osc.type = 'sine';
      g.gain.value = 0.025;
      osc.connect(g);
      osc.start();
      this.loops.set(name, { stop: () => { osc.stop(); g.disconnect(); } });
    } else {
      // "Forró ao contrário": notas com ataque lento e corte seco.
      const notes = [392, 440, 523, 440, 392, 349, 330, 349];
      let i = 0;
      const id = window.setInterval(() => {
        if (!this.ctx) return;
        const t = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const ng = this.ctx.createGain();
        osc.type = 'square';
        osc.frequency.value = notes[i++ % notes.length];
        ng.gain.setValueAtTime(0.0001, t);
        ng.gain.exponentialRampToValueAtTime(0.05, t + 0.2);
        ng.gain.setValueAtTime(0.0001, t + 0.22);
        osc.connect(ng).connect(g);
        osc.start(t);
        osc.stop(t + 0.25);
      }, 240);
      g.gain.value = 1;
      this.loops.set(name, { stop: () => { window.clearInterval(id); g.disconnect(); } });
    }
  }

  /** Trilha ambiente procedural: drone + "musiquinha de mercado" que desafina com o caos. */
  startMusic(): void {
    if (!this.ctx || this.musicTimer !== null) return;
    const scale = [262, 330, 392, 494, 523, 494, 392, 330];
    this.musicTimer = window.setInterval(() => {
      if (!this.ctx || !this.musicBus) return;
      const step = this.musicStep++;
      const base = scale[step % scale.length];
      const detune = this.tension >= 2 ? 1 + (Math.random() - 0.5) * 0.06 * this.tension : 1;
      if (step % 2 === 0) this.tone(base * detune, 0.5, 'triangle', 0.05, 0, undefined, this.musicBus);
      if (step % 8 === 0) this.tone(65.4, 3.2, 'sine', 0.08, 0, undefined, this.musicBus);
      if (this.tension >= 3 && step % 4 === 1) this.tone(base * 1.414, 0.4, 'sawtooth', 0.025, 0, undefined, this.musicBus);
    }, 420);
  }

  stopMusic(): void {
    if (this.musicTimer !== null) window.clearInterval(this.musicTimer);
    this.musicTimer = null;
  }

  setTension(tier: number): void {
    this.tension = tier;
  }

  stopAll(): void {
    this.stopMusic();
    for (const [, l] of this.loops) l.stop();
    this.loops.clear();
  }
}

export const audio = new AudioService();
