// A deterministic painted sky. Draw the expensive clouds and planets once
// per resize, leaving only the twinkles and moving dust for the effects layer.
export function randomStream(seed) {
  return () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
}
export const TAU = Math.PI * 2;
const noiseLut = Float32Array.from({ length: 65536 }, randomStream(1833));
function noise(x, y) {
  let a = Math.floor(x),
    b = Math.floor(y),
    s = x - a,
    t = y - b;
  s = s * s * (3 - 2 * s);
  t = t * t * (3 - 2 * t);
  const at = (u, v) => noiseLut[(u & 255) + ((v & 255) << 8)];
  return (
    (at(a, b) * (1 - s) + at(a + 1, b) * s) * (1 - t) +
    (at(a, b + 1) * (1 - s) + at(a + 1, b + 1) * s) * t
  );
}
function cloud(x, y) {
  return (
    0.52 * noise(x, y) +
    0.255 * noise(2.14 * x, 2.14 * y) +
    0.13 * noise(4.34 * x, 4.34 * y) +
    0.065 * noise(8.8 * x, 8.8 * y) +
    0.03 * noise(17.3 * x, 17.3 * y)
  );
}
export function glow(ctx, x, y, radius, color, opacity = 1) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, radius);
  g.addColorStop(0, color);
  g.addColorStop(1, 'transparent');
  ctx.save();
  ctx.globalAlpha *= opacity;
  ctx.fillStyle = g;
  ctx.fillRect(x - radius, y - radius, 2 * radius, 2 * radius);
  ctx.restore();
}
export function star(ctx, x, y, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x, y - r);
  for (let i = 1; i <= 4; i++) {
    const a = (i * Math.PI) / 2;
    ctx.quadraticCurveTo(x, y, x + 0.81 * r * Math.sin(a), y - r * Math.cos(a));
  }
  ctx.fill();
}
function nebula(ctx, w, h) {
  const field = document.createElement('canvas');
  const W = (field.width = Math.min(940, Math.ceil(w * 0.68))),
    H = (field.height = Math.min(840, Math.ceil(h * 0.68)));
  const fog = field.getContext('2d'),
    img = fog.createImageData(W, H);
  const sq = (x) => x * x;
  for (let i = 0; i < W; i++)
    for (let j = 0; j < H; j++) {
      const x = i / W,
        y = j / H,
        u = x * (w / h) * 3.2,
        v = y * 3.2,
        n = cloud(u + 42, v + 7);
      const f = cloud(u * 2.7 + n * 1.6, v * 2.7 - n * 2.6);
      const band = y - 0.94 + 0.61 * x - 0.25 * Math.sin(x * 4 + 2.3) + 0.54 * (n - 0.51);
      const mist = Math.exp(-sq(band) * 13) * (0.16 + 1.45 * sq(f));
      const line = Math.exp(-sq(band + 0.22 * (f - 0.6)) * 88) * f;
      const violet = Math.exp(-3 * sq(x - 0.68) - 8 * sq(y - 0.74));
      const blue = Math.exp(-7 * sq(x - 0.12) - 6 * sq(y - 0.41));
      const edge = Math.max(0, 1 - 1.16 * sq(x - 0.5) - 0.63 * sq(y - 0.5));
      const scan = (i + j * W) * 4;
      const dust = (n - 0.53) * 25 + (f - 0.4) * 7;
      img.data[scan] = 7 + 13 * edge + 27 * violet + mist * (33 + 57 * x) + 20 * line + dust;
      img.data[scan + 1] = 11 + 18 * edge + 20 * blue + mist * (58 - 28 * x) + 23 * line + dust;
      img.data[scan + 2] =
        43 + 39 * edge + 31 * violet + 33 * blue + mist * 104 + 35 * line + dust * 1.8;
      img.data[scan + 3] = 255;
    }
  fog.putImageData(img, 0, 0);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(field, 0, 0, w, h);
}
function planet(ctx, x, y, r, angle, scheme, ring = true) {
  const rng = randomStream(1887);
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(r, r);
  ctx.globalCompositeOperation = 'lighter';
  glow(ctx, 0, 0, 1.65, scheme[1], 0.33);
  ctx.globalCompositeOperation = 'source-over';
  function bands(front) {
    const start = front ? 0 : Math.PI;
    for (const [radius, line, op] of [
      [1.37, 0.02, 0.35],
      [1.55, 0.205, 0.58],
      [1.71, 0.045, 0.73],
      [1.82, 0.1, 0.75],
      [1.91, 0.017, 0.8],
      [2.1, 0.011, 0.35],
    ]) {
      ctx.save();
      ctx.beginPath();
      ctx.ellipse(0, 0, radius, 0.235 * radius, 0, start, start + Math.PI);
      ctx.strokeStyle = scheme[4];
      ctx.lineWidth = line;
      ctx.globalAlpha = op;
      ctx.stroke();
      ctx.restore();
    }
  }
  if (ring) bands(false);
  ctx.save();
  ctx.beginPath();
  ctx.arc(0, 0, 1, 0, TAU);
  ctx.clip();
  const g = ctx.createRadialGradient(0.1, -0.86, 0.04, -0.04, -0.2, 1.26);
  for (const [d, c] of [
    [0, scheme[0]],
    [0.34, scheme[1]],
    [0.62, scheme[2]],
    [0.92, scheme[3]],
    [1, scheme[1]],
  ])
    g.addColorStop(d, c);
  ctx.fillStyle = g;
  ctx.fillRect(-1, -1, 2, 2);
  for (let i = 0; i < 33; i++) {
    const y = -1 + 2 * rng();
    ctx.beginPath();
    ctx.moveTo(-1.06, y);
    ctx.bezierCurveTo(-0.58, y + 0.25, 0.64, y + 0.23, 1.05, y);
    ctx.lineWidth = 0.006 + rng() ** 3 * 0.108;
    ctx.strokeStyle = i % 3 === 0 ? '#ffeecc' : '#291d71';
    ctx.globalAlpha = 0.03 + rng() * 0.2;
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  const g2 = ctx.createRadialGradient(0.3, -0.5, 0.33, -0.1, -0.3, 1.3);
  g2.addColorStop(0, '#13175100');
  g2.addColorStop(0.8, '#17145587');
  g2.addColorStop(0.97, '#2d217983');
  g2.addColorStop(1, '#c2d5ff77');
  ctx.fillStyle = g2;
  ctx.fillRect(-1, -1, 2, 2);
  if (ring) {
    ctx.beginPath();
    ctx.ellipse(0, 0.085, 1.5, 0.47, 0, 0, Math.PI);
    ctx.strokeStyle = '#1a134b42';
    ctx.lineWidth = 0.096;
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.arc(0, 0, 0.995, -2.72, -0.23);
  ctx.strokeStyle = scheme[4];
  ctx.lineWidth = 0.021;
  ctx.globalAlpha = 0.55;
  ctx.stroke();
  ctx.restore();
  if (ring) bands(true);
  ctx.restore();
}
const rose = ['#ffcf99', '#fc9697', '#be5bae', '#743db4', '#ffd1be'];
const azure = ['#8ff3ff', '#41b6e7', '#315cc7', '#41389d', '#95f9ff'];
export function paintSky(canvas, layout, ratio) {
  const { width: w, height: h, wide, unit: u } = layout;
  canvas.width = Math.round(w * ratio);
  canvas.height = Math.round(h * ratio);
  const ctx = canvas.getContext('2d', { alpha: false });
  ctx.scale(ratio, ratio);
  const rng = randomStream(339);
  nebula(ctx, w, h);
  for (let i = 0; i < (w * h) / 540; i++) {
    const x = w * rng(),
      y = h * rng(),
      r = 0.22 + rng() ** 6 * 1.2;
    ctx.fillStyle = ['#ffe1d7', '#63e8ff', '#c5c4ff', '#fff', '#fff'][i % 5];
    ctx.globalAlpha = 0.25 + 0.65 * rng();
    ctx.beginPath();
    ctx.arc(x, y, r, 0, TAU);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  const sparkles = [];
  for (let j = 0; j < Math.max(14, (w * h) / 27600); j++) {
    const x = w * rng(),
      y = h * rng(),
      r = 2 + 5 * rng() ** 3;
    const color = ['#f7efff', '#ffdf9d', '#9ae9ff', '#b5c9ff'][j % 4];
    glow(ctx, x, y, r * 2.1, color, 0.2);
    star(ctx, x, y, r * 0.64, color);
    sparkles.push({ x, y, r, color, phase: rng() * TAU });
  }
  if (wide) {
    planet(ctx, w * 0.103, h * 0.773, Math.min(h * 0.092, w * 0.078), -0.33, rose);
    planet(ctx, w * 0.699, h * 0.19, u * 0.54, 0.4, azure, false);
    planet(ctx, w * 1.065, h * 1.233, Math.min(w * 0.31, h * 0.458), 0.35, azure, false);
  } else {
    planet(ctx, w * 0.915, h * 0.444, w * 0.098, -0.48, rose);
    planet(ctx, w * 0.16, h * 0.627, u * 0.42, 0.2, azure, false);
    planet(ctx, w * 0.99, h * 1.149, Math.min(w * 0.56, h * 0.295), -0.42, azure, false);
  }
  const shade = ctx.createLinearGradient(0, 0, 0, h);
  shade.addColorStop(0, '#070b2e80');
  shade.addColorStop(0.21, '#08083000');
  shade.addColorStop(0.8, '#08082e00');
  shade.addColorStop(1, '#070b2f82');
  ctx.fillStyle = shade;
  ctx.fillRect(0, 0, w, h);
  return sparkles;
}
