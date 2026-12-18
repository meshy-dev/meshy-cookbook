// Short synthesized cues, with no external audio files or autoplay.
export class Audio {
  enabled = true;

  wake() {
    if (!this.enabled || this.unavailable || !window.AudioContext) return;
    // A browser can expose Web Audio but refuse to create a context. Input
    // and the game clock must still work in that case.
    try {
      this.context ??= new AudioContext();
      if (this.context.state === 'suspended') this.context.resume().catch(() => {});
    } catch {
      this.context = null;
      this.unavailable = true;
    }
  }

  toggle() {
    this.enabled = !this.enabled;
    if (this.enabled) {
      this.wake();
      this.play('wave');
    } else {
      this.context?.suspend().catch(() => {});
    }
  }

  note(from, to, duration, gain, wave, delay = 0) {
    const ctx = this.context;
    const at = ctx.currentTime + delay;
    const oscillator = ctx.createOscillator();
    const level = ctx.createGain();
    oscillator.type = wave;
    oscillator.frequency.setValueAtTime(from, at);
    oscillator.frequency.exponentialRampToValueAtTime(to, at + duration);
    level.gain.setValueAtTime(0.0001, at);
    level.gain.exponentialRampToValueAtTime(gain, at + 0.012);
    level.gain.exponentialRampToValueAtTime(0.0001, at + duration);
    oscillator.connect(level).connect(ctx.destination);
    oscillator.start(at);
    oscillator.stop(at + duration);
  }

  play(type) {
    if (!this.enabled || !this.context) return;
    if (type === 'shot') this.note(990, 240, 0.13, 0.035, 'triangle');
    if (type === 'break') this.note(410, 75, 0.14, 0.045, 'triangle');
    if (type === 'damage') this.note(155, 40, 0.35, 0.07, 'sawtooth');
    if (type === 'warning') this.note(320, 660, 0.22, 0.055, 'sine');
    if (type === 'strike') this.note(280, 37, 0.3, 0.095, 'triangle');
    if (type === 'pulse') {
      this.note(300, 34, 0.47, 0.23, 'sine');
      this.note(560, 1090, 0.36, 0.05, 'triangle');
    }
    const chords = {
      wave: [440, 660], upgrade: [330, 440, 660],
      won: [330, 440, 554, 660, 880, 1108], lost: [392, 330, 247, 165],
    };
    chords[type]?.forEach((pitch, i) => this.note(pitch, pitch, 0.4, 0.08, 'triangle', i * 0.1));
  }
}
