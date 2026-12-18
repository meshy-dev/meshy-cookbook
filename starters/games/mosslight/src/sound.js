// A few soft tuned notes. The audio context starts on a player gesture.
export function chime() {
  let context;
  let enabled = true;
  function play(...notes) {
    if (!enabled || !window.AudioContext) return;
    try {
      context ??= new AudioContext();
      if (context.state === 'suspended') context.resume().catch(() => {});
      notes.forEach((frequency, i) => {
        const wave = context.createOscillator(), gain = context.createGain();
        const start = context.currentTime + i * 0.084;
        wave.frequency.value = frequency;
        gain.gain.setValueAtTime(0, start);
        gain.gain.linearRampToValueAtTime(0.056, start + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.37);
        wave.connect(gain).connect(context.destination);
        wave.start(start);
        wave.stop(start + 0.4);
      });
    } catch {
      // The puzzle also works when the browser blocks audio.
    }
  }
  return {
    play,
    toggle() {
      enabled = !enabled;
      if (enabled) play(523, 784);
      else context?.suspend().catch(() => {});
      return enabled;
    },
  };
}
