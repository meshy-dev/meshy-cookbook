// All cues are synthesized on user input. No downloaded audio or autoplay.
export function createAudio() {
  let ctx, master, engine, hum;

  function unlock() {
    try {
      if (!ctx) {
        ctx = new AudioContext();
        master = ctx.createGain();
        master.connect(ctx.destination);
        hum = ctx.createGain();
        hum.gain.value = 0;
        hum.connect(master);
        engine = ctx.createOscillator();
        engine.type = 'triangle';
        engine.connect(hum);
        engine.start();
      }
      if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    } catch {
      // Some browsers restrict audio. Steering and scoring still work.
    }
  }

  function play(event, streak = 0) {
    if (!master) return;
    const notes = {
      start: [330, 494, 660],
      hit: [106, 64, 49],
      boost: [440, 659, 988 + 22 * streak],
      finish: [330, 440, 554, 659, 880],
      retry: [330, 294, 262],
    };
    notes[event]?.forEach((frequency, i) => {
      const at = ctx.currentTime + i * (event === 'finish' ? 0.115 : 0.06);
      const tone = ctx.createOscillator();
      const envelope = ctx.createGain();
      tone.type = event === 'hit' ? 'sawtooth' : 'triangle';
      tone.frequency.value = frequency;
      envelope.gain.setValueAtTime(0.001, at);
      envelope.gain.exponentialRampToValueAtTime(0.13, at + 0.014);
      envelope.gain.exponentialRampToValueAtTime(0.001, at + 0.3);
      tone.connect(envelope).connect(master);
      tone.start(at);
      tone.stop(at + 0.32);
    });
  }

  function update(race, enabled) {
    if (!master) return;
    master.gain.setTargetAtTime(enabled ? 1 : 0, ctx.currentTime, 0.02);
    hum.gain.setTargetAtTime(race.phase === 'racing' ? 0.045 : 0, ctx.currentTime, 0.05);
    engine.frequency.setTargetAtTime(42 + race.speed * 1.8, ctx.currentTime, 0.1);
  }
  return { unlock, play, update };
}
