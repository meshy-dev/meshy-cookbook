// A paper-cut sky, drawn in layers. Only the small decorations move each frame.
// Coordinates here are screen pixels, independent of the platforming rules.
const tau = 2 * Math.PI;
const wrap = (v, m) => ((v % m) + m) % m;

function circle(c, x, y, r, color) {
  c.fillStyle = color;
  c.beginPath();
  c.arc(x, y, r, 0, tau);
  c.fill();
}

function cloud(c, x, y, size, color) {
  c.save();
  c.translate(x, y);
  c.scale(size, size);
  c.fillStyle = color;
  c.beginPath();
  c.moveTo(-87, 1);
  c.bezierCurveTo(-88, -10, -78, -22, -53, -20);
  c.bezierCurveTo(-48, -39, -29, -42, -18, -33);
  c.bezierCurveTo(-3, -75, 51, -56, 46, -22);
  c.bezierCurveTo(69, -34, 82, -12, 77, -7);
  c.bezierCurveTo(99, -11, 100, 0, 101, 2);
  c.bezierCurveTo(55, 5, -48, 6, -87, 1);
  c.fill();
  c.restore();
}

function balloon(c, x, y, size, stripe) {
  c.save();
  c.translate(x, y);
  c.scale(size, size);
  c.strokeStyle = '#825067';
  c.lineWidth = 1.3;
  c.beginPath();
  c.moveTo(-14, 45);
  c.lineTo(-8, 66);
  c.lineTo(8, 66);
  c.lineTo(14, 45);
  c.stroke();
  c.fillStyle = '#a65043';
  c.fillRect(-9, 63, 18, 12);
  c.fillStyle = '#ffc575';
  c.fillRect(-10, 62, 20, 4);
  const body = new Path2D(
    'M-12 50 C-24 27 -47 10 -47 -18 C-47 -78 47 -78 47 -18 C47 10 24 27 12 50Z',
  );
  c.fillStyle = stripe;
  c.fill(body);
  c.fillStyle = '#fff7da';
  for (const dir of [-1, 1]) {
    c.save();
    c.scale(dir, 1);
    c.fill(new Path2D('M3 -63 C23 -55 25 -20 4 50 L10 50 C46 -6 41 -57 3 -63Z'));
    c.restore();
  }
  const shade = c.createRadialGradient(-17, -32, 1, -17, -32, 81);
  shade.addColorStop(0, '#fff7bd6b');
  shade.addColorStop(0.48, '#fffad800');
  shade.addColorStop(1, '#7227657d');
  c.fillStyle = shade;
  c.fill(body);
  c.fillStyle = '#f4aa54';
  c.fillRect(-13, 47, 26, 6);
  c.restore();
}

function horizon(c, width, height) {
  const gradient = c.createLinearGradient(0, 0, 0, height);
  for (const [t, color] of [
    [0, '#298ed8'],
    [0.34, '#68d4f3'],
    [0.65, '#b9eff6'],
    [0.87, '#ffedce'],
    [1, '#ffb686'],
  ]) {
    gradient.addColorStop(t, color);
  }
  c.fillStyle = gradient;
  c.fillRect(0, 0, width, height);
  const x = width * 0.78,
    y = height * 0.24;
  const halo = c.createRadialGradient(x, y, 0, x, y, height * 0.44);
  halo.addColorStop(0, '#fffecf');
  halo.addColorStop(0.22, '#fff4b68f');
  halo.addColorStop(1, '#ffdad000');
  c.fillStyle = halo;
  c.fillRect(0, 0, width, height);
  circle(c, x, y, height * 0.067, '#fffee2');
  circle(c, x, y, height * 0.075, '#fffedf55');
  // The cloud sea below the islands.
  for (let j = 0; j < 4; j++) {
    const colors = ['#e0fbff', '#fffcf2', '#ffe8cf', '#fff8e6'];
    const r = height * 0.14;
    for (let i = -2; i * r < width + 2 * r; i++) {
      circle(
        c,
        i * r * 0.98,
        height * (0.84 + j * 0.095 + 0.045 * Math.sin(i * 2 + j * 6)),
        r * (1.03 + 0.32 * Math.cos(i * 0.7 + j)),
        colors[j],
      );
    }
    c.fillStyle = colors[j];
    c.fillRect(0, height * (0.86 + j * 0.095), width, height * 0.2);
  }
}

export class Sky {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d', { alpha: false });
    this.background = document.createElement('canvas');
  }
  resize(w, h, dpr) {
    this.w = w;
    this.h = h;
    this.canvas.width = this.background.width = Math.round(w * dpr);
    this.canvas.height = this.background.height = Math.round(h * dpr);
    const c = this.background.getContext('2d');
    c.scale(dpr, dpr);
    horizon(c, w, h);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  draw(x, time) {
    const c = this.ctx,
      w = this.w,
      h = this.h,
      unit = Math.min(w * 1.3, h) / 780;
    c.drawImage(this.background, 0, 0, w, h);
    // Distant hills, high clouds and the nearest peaks drift at different rates.
    for (let j = 0; j < 2; j++) {
      const gap = h * 0.24;
      for (let i = -2; i * gap < w + 2 * gap; i++) {
        const n = i + Math.floor(x * (j + 1) * 0.07);
        const cx = (i - wrap(x * (j + 1) * 0.07, 1)) * gap;
        const base = h * (0.78 + j * 0.065);
        const top = h * (0.41 + j * 0.12 + 0.105 * Math.sin(n * 4.12 + j));
        const r = gap * (1.25 + 0.35 * Math.cos(n * 2));
        const grad = c.createLinearGradient(0, top, 0, base);
        grad.addColorStop(0, j ? '#6dbcc3' : '#88cbea');
        grad.addColorStop(0.72, j ? '#b5e4dc' : '#c1edf5');
        grad.addColorStop(1, '#e9f9f900');
        c.fillStyle = grad;
        c.beginPath();
        c.moveTo(cx - r, base);
        c.bezierCurveTo(cx - r * 0.39, base - h * 0.12, cx - r * 0.38, top, cx, top);
        c.bezierCurveTo(cx + r * 0.32, top, cx + r * 0.38, base - h * 0.16, cx + r, base);
        c.fill();
      }
    }
    for (let i = 0; i < 14; i++) {
      const drift = (x * 12 + time * 3) * (1 + (i % 4) * 0.45) * unit;
      const cx = wrap(i * 353 * unit - drift + 160 * unit, w + 320 * unit) - 160 * unit;
      const cy = (0.18 + 0.53 * wrap(i * 0.677 + 0.27, 1)) * h;
      cloud(c, cx, cy, (0.45 + (i % 6) * 0.24) * unit, i % 3 ? '#fffef6a8' : '#fffcf2ef');
    }
    for (let i = 0; i < 3; i++) {
      const cx =
        wrap((0.42 + i * 0.39) * w - x * 16 * unit + 100 * unit, w + 200 * unit) - 100 * unit;
      const cy = h * (0.265 + 0.09 * Math.sin(i * 4.7)) + Math.cos(0.55 * time + i) * 8 * unit;
      balloon(c, cx, cy, [0.82, 0.42, 0.59][i] * unit, ['#fb6d48', '#5485d3', '#f4ab22'][i]);
    }
    for (let i = 0; i < 4; i++) {
      const cx = wrap(w * 0.53 + i * 25 * unit + (time * 9 - x * 9) * unit, w);
      const cy = h * 0.28 + (i % 3) * 13 * unit;
      const dy = 6 * unit * (0.85 + Math.cos(2 * time + i) * 0.25);
      c.strokeStyle = '#367da1';
      c.lineWidth = 2.6 * unit;
      c.lineCap = 'round';
      c.beginPath();
      c.moveTo(cx - 8 * unit, cy - dy);
      c.quadraticCurveTo(cx - 2 * unit, cy - dy, cx, cy);
      c.quadraticCurveTo(cx + 3 * unit, cy - dy, cx + 9 * unit, cy - dy);
      c.stroke();
    }
  }
}
