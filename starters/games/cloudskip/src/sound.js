// A tiny Web Audio instrument. Browsers first need a player gesture.
export class Sound {
  enabled = true;
  unlock() {
    if (!this.enabled || this.unavailable || !window.AudioContext) return;
    // A browser can expose Web Audio but refuse to create a context. Input
    // and the game clock must still work in that case.
    try {
      this.ctx ??= new AudioContext();
      if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
    } catch {
      this.ctx = null;
      this.unavailable = true;
    }
  }
  tone(hz, seconds, delay = 0, to = hz, volume = 0.085) {
    if (!this.ctx || !this.enabled) return;
    const ac = this.ctx,
      at = ac.currentTime + delay;
    const voice = ac.createOscillator(),
      envelope = ac.createGain();
    voice.frequency.setValueAtTime(hz, at);
    voice.frequency.exponentialRampToValueAtTime(to, at + seconds);
    envelope.gain.setValueAtTime(0.0001, at);
    envelope.gain.exponentialRampToValueAtTime(volume, at + 0.01);
    envelope.gain.exponentialRampToValueAtTime(0.0001, at + seconds);
    voice.connect(envelope).connect(ac.destination);
    voice.start(at);
    voice.stop(at + seconds + 0.02);
  }
  play(event, n = 0) {
    if (event === 'jump') this.tone(330, 0.24, 0, 850);
    if (event === 'star') {
      this.tone(988, 0.23);
      this.tone(1319, 0.34, 0.065);
    }
    if (event === 'fall') this.tone(349, 0.4, 0, 131);
    if (event === 'bell') {
      const base = [392, 494, 587][n - 1] || 440;
      [1, 2, 3.02, 4.14].forEach((p) => this.tone(base * p, 1.8, 0, base * p, 0.18 / p));
    }
    if (event === 'win')
      [523, 659, 784, 1046].forEach((hz, i) => this.tone(hz, 0.6, 0.18 + i * 0.095));
  }
}
