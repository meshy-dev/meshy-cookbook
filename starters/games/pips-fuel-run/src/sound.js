// All sound is made on demand after a gesture. No streaming or audio files.
export class Sound {
  constructor(on) {
    this.on = on;
  }
  unlock() {
    if (!this.on || !window.AudioContext) return;
    try {
      if (!this.context) {
        const ac = (this.context = new AudioContext());
        this.out = ac.createGain();
        this.out.gain.value = 0.45;
        this.out.connect(ac.destination);
      }
      if (this.context.state === 'suspended') this.context.resume().catch(() => {});
    } catch {
      this.on = false;
    }
  }
  set(on) {
    this.on = on;
    if (this.out) this.out.gain.value = on ? 0.45 : 0;
    if (on) {
      this.unlock();
      this.note(740, 0.14);
    }
  }
  note(hz, duration, delay = 0, end = hz, shape = 'sine', gain = 0.13) {
    const ac = this.context;
    if (!ac || !this.on) return;
    const at = ac.currentTime + delay;
    const o = ac.createOscillator(),
      g = ac.createGain();
    o.type = shape;
    o.frequency.setValueAtTime(hz, at);
    o.frequency.exponentialRampToValueAtTime(end, at + duration);
    g.gain.setValueAtTime(0.0001, at);
    g.gain.exponentialRampToValueAtTime(gain, at + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, at + duration);
    o.connect(g);
    g.connect(this.out);
    o.start(at);
    o.stop(at + duration + 0.03);
  }
  play(event, n = 0) {
    if (event === 'cell') {
      const f = [0, 523, 659, 784][n];
      this.note(f, 0.22);
      this.note(f * 1.5, 0.36, 0.088);
      this.note(f * 2, 0.36, 0.146, f * 2, 'sine', 0.046);
    }
    if (event === 'boost') this.note(147, 0.39, 0, 1010, 'triangle', 0.09);
    if (event === 'tick') this.note(523, 0.14);
    if (event === 'dock') {
      this.note(660, 0.18);
      this.note(880, 0.32, 0.12);
    }
    if (event === 'empty') this.note(240, 0.23, 0, 168);
    if (event === 'won')
      [523, 659, 784, 1046].forEach((f, i) => this.note(f, 0.53 + i * 0.05, 0.11 * i));
    if (event === 'launch') {
      this.note(134, 0.94, 0, 650, 'triangle', 0.13);
      const ac = this.context;
      if (!this.on || !ac) return;
      const noise = ac.createBuffer(1, Math.ceil(ac.sampleRate * 1.75), ac.sampleRate);
      const samples = noise.getChannelData(0);
      for (let i = 0; i < samples.length; i++)
        samples[i] = (Math.random() * 2 - 1) * Math.sin((i / samples.length) * Math.PI);
      const node = ac.createBufferSource(),
        low = ac.createBiquadFilter(),
        gain = ac.createGain();
      low.type = 'lowpass';
      low.frequency.value = 570;
      gain.gain.value = 0.38;
      node.buffer = noise;
      node.connect(low);
      low.connect(gain);
      gain.connect(this.out);
      node.start();
    }
  }
}
