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
  note(hz, seconds, delay = 0, to = hz) {
    if (!this.ctx || !this.enabled) return;
    const ac = this.ctx,
      at = ac.currentTime + delay;
    const voice = ac.createOscillator(),
      g = ac.createGain();
    voice.type = 'triangle';
    voice.frequency.setValueAtTime(hz, at);
    voice.frequency.exponentialRampToValueAtTime(to, at + seconds);
    g.gain.setValueAtTime(0.0001, at);
    g.gain.exponentialRampToValueAtTime(0.09, at + 0.022);
    g.gain.exponentialRampToValueAtTime(0.0001, at + seconds);
    voice.connect(g).connect(ac.destination);
    voice.start(at);
    voice.stop(at + seconds + 0.025);
  }
  play(event) {
    if (event === 'launch') this.note(100, 0.48, 0, 690);
    else if (event === 'stamp') {
      this.note(988, 0.23);
      this.note(1175, 0.34, 0.065);
    } else if (event === 'delivered')
      [523, 659, 880, 1047].forEach((hz, i) => this.note(hz, 0.54, i * 0.085));
    else this.note(292, 0.34, 0, 112);
  }
}
