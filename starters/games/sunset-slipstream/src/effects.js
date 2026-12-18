// Short-lived screen-space cues. They never drive collision detection.
export function createEffects(canvas, reduced) {
  const ctx = canvas.getContext('2d');
  let burstTime = -1;
  let color, dirty = false;

  function burst(name, time) {
    burstTime = time;
    color = name === 'boost' ? '#90ffff' : '#ffab59';
  }

  function draw(race) {
    if (reduced) return;
    const age = race.time - burstTime;
    const burst = age >= 0 && age < 0.48;
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    if (dirty) ctx.clearRect(0, 0, w, h);
    dirty = false;
    if (!race.boost && !burst) return;
    dirty = true;
    if (race.boost) {
      // Rush lines originate near the vanishing point.
      ctx.strokeStyle = '#acfdfc';
      for (let i = 0; i < 36; i++) {
        const phase = (race.time * 2.8 + i * 0.1783) % 1;
        const angle = 0.22 + (i * 2.4 % 2.7);
        const x = w * 0.68 * Math.cos(angle);
        const y = h * 0.82 * Math.sin(angle);
        const r = 0.48 + 0.64 * phase;
        ctx.globalAlpha = Math.sin(phase * Math.PI) * Math.min(0.52, race.boost * 2);
        ctx.lineWidth = 1 + phase * 2;
        ctx.beginPath();
        ctx.moveTo(w / 2 + x * r, h * 0.37 + y * r);
        ctx.lineTo(w / 2 + x * (r + 0.08), h * 0.37 + y * (r + 0.08));
        ctx.stroke();
      }
    }
    if (burst) {
      ctx.fillStyle = color;
      ctx.globalAlpha = 1 - age / 0.48;
      for (let i = 0; i < 28; i++) {
        const angle = 2.4 * i;
        const radius = h * (0.085 + age * (0.56 + i % 7 * 0.1));
        ctx.save();
        ctx.translate(w * 0.5 + Math.cos(angle) * radius, h * (0.6 + age * age) + Math.sin(angle) * radius);
        ctx.rotate(angle);
        ctx.fillRect(-3, -1.5, 6 + i % 4 * 2, 3 + i % 3);
        ctx.restore();
      }
    }
  }

  return { burst, draw };
}
