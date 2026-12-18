// Paint once on resize, then pan the whole backdrop as the camera turns.
// Drawing in screen space keeps the sun and coastline sharp on small screens.
export function paintSky(canvas, width, height, horizon) {
  const margin = Math.ceil(height * 0.22);
  const w = width + 2 * margin;
  const h = height;
  const scale = Math.min(2, devicePixelRatio || 1, 4000 / w);
  canvas.width = Math.round(w * scale);
  canvas.height = Math.round(h * scale);
  canvas.style.width = w + 'px';
  canvas.style.left = -margin + 'px';
  const ctx = canvas.getContext('2d');
  ctx.scale(scale, scale);

  let seed = 8543;
  const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  function gradient(y1, y2, stops) {
    const g = ctx.createLinearGradient(0, y1, 0, y2);
    for (const [p, color] of stops) g.addColorStop(p, color);
    return g;
  }
  function polygon(color, points) {
    ctx.fillStyle = color;
    ctx.beginPath();
    for (const [x, y] of points) ctx.lineTo(x, y);
    ctx.closePath();
    ctx.fill();
  }

  ctx.fillStyle = gradient(0, horizon, [
    [0, '#5a388e'], [0.38, '#e76b97'], [0.71, '#ff936b'], [1, '#ffe28e'],
  ]);
  ctx.fillRect(0, 0, w, horizon + 1);
  for (let i = 0; i < w / 9; i++) {
    ctx.fillStyle = 'rgba(255,242,209,' + 0.65 * random() + ')';
    ctx.fillRect(random() * w, random() ** 2 * horizon * 0.67, 1.5, 1.5);
  }

  // Long, flat cloud banks with sunlit rims.
  for (let i = 0; i < 32; i++) {
    const x = w * random();
    const y = horizon * (0.08 + random() * 0.8);
    const size = h * (0.045 + random() * 0.26);
    const a = size * (0.018 + 0.075 * random());
    polygon('#ffb98d4f', [[x, y], [x + size * 0.32, y - a * 0.35],
      [x + size * 0.48, y - a], [x + size * 0.72, y - a * 0.82],
      [x + size * 0.8, y - a * 0.23], [x + size, y]]);
    ctx.fillStyle = '#ffcf9f6e';
    ctx.fillRect(x + size * 0.13, y, size, 1.2);
  }

  const sunX = w / 2 + Math.min(width * 0.187, h * 0.31);
  const r = Math.min(h * 0.144, width * 0.214);
  const sunY = horizon - r * 0.89;
  const glow = ctx.createRadialGradient(sunX, sunY, r * 0.8, sunX, sunY, r * 2.9);
  glow.addColorStop(0, '#ffdb78c9');
  glow.addColorStop(1, '#ff864700');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, w, horizon);
  ctx.save();
  ctx.beginPath();
  ctx.arc(sunX, sunY, r, 0, 2 * Math.PI);
  ctx.clip();
  ctx.fillStyle = gradient(sunY - r, sunY + r, [
    [0, '#ffffef'], [0.53, '#ffed86'], [1, '#ffa52a'],
  ]);
  ctx.fillRect(sunX - r, sunY - r, r * 2, r * 1.03);
  for (let i = 0; i < 7; i++) {
    ctx.fillRect(sunX - r, sunY + r * (0.05 + i * 0.14), 2 * r, r * (0.114 - i * 0.01));
  }
  ctx.restore();

  // Two ridgelines with tangram-like facets. Keep the horizon low around the sun.
  for (let layer = 0; layer < 2; layer++) {
    let last = [0, horizon + 1];
    for (let x = h * -0.2; x < w + h * 0.2; x += h * (0.06 + random() * 0.1)) {
      const rise = Math.min(1, Math.abs(x - sunX) / (r * 3.3));
      const high = h * (0.025 + rise * (0.049 + random() * 0.065)) * (layer ? 0.62 : 1);
      const peak = [x, horizon - high * (0.45 + random() * 0.6)];
      const base = [x + high * 0.58, horizon + 1];
      polygon(layer ? '#955488' : '#d57391', [last, peak, base, [last[0], horizon + 1]]);
      polygon(layer ? '#c7698b' : '#e98a8d', [last, peak, [x - high * 0.52, horizon + 1]]);
      last = peak;
    }
  }

  ctx.fillStyle = gradient(horizon, h, [
    [0, '#ffbe9f'], [0.045, '#e784aa'], [0.14, '#904baa'],
    [0.43, '#43338e'], [1, '#171847'],
  ]);
  ctx.fillRect(0, horizon, w, h);
  // A sparkling path across the water.
  for (let i = 0; i < w * 1.15; i++) {
    const depth = random() ** 2;
    const y = horizon + h * (depth * 0.62);
    const x = w * random();
    const lit = Math.abs(x - sunX) < r * (0.1 + 0.92 * random() + depth * 1.9);
    ctx.fillStyle = lit ? (depth < 0.2 ? '#fff19fbf' : '#eb7db88a') : '#fab4d44a';
    ctx.fillRect(x, y, (1 + random() * 39) * (0.53 + depth * 2), 0.6 + depth * 3);
  }

  // Offshore islands, then a small flock in silhouette.
  for (const side of [-1, 1]) {
    const x = w / 2 + side * (width * 0.38 + h * 0.065);
    const sx = (n) => x + n * side * h;
    const sy = (n) => horizon + n * h;
    polygon('#623578', [[sx(-0.1), sy(0.03)], [sx(-0.01), sy(-0.035)],
      [sx(0.022), sy(-0.04)], [sx(0.14), sy(-0.115)], [sx(0.39), sy(0.03)]]);
    polygon('#9b4e91', [[sx(-0.1), sy(0.03)], [sx(-0.01), sy(-0.035)],
      [sx(0.022), sy(-0.04)], [sx(-0.02), sy(0.03)]]);
  }
  for (const [u, v, size] of [[0.27, 0.55, 0.012], [0.325, 0.41, 0.018], [0.363, 0.51, 0.01]]) {
    const x = margin + width * u, y = horizon * v, a = h * size;
    polygon('#743863', [[x - a, y - a * 0.37], [x - a * 0.52, y - a * 0.33], [x, y],
      [x + a * 0.56, y - a * 0.4], [x + a, y - a * 0.4],
      [x + a * 0.45, y - a * 0.27], [x, y + a * 0.19], [x - a * 0.5, y - a * 0.2]]);
  }
}
