import { randomSource, tau } from './sculpt.js';

// Paint distant layers just once per resize. All motion happens on the 3D island.
export function paintSky(canvas, width, height, ratio) {
  const ctx = canvas.getContext('2d');
  const random = randomSource(41);
  canvas.width = width * ratio;
  canvas.height = height * ratio;
  ctx.scale(ratio, ratio);
  const unit = Math.min(width, height);
  function fill(paint) {
    ctx.fillStyle = paint;
    ctx.fillRect(0, 0, width, height);
  }
  function oval(x, y, w, h, color, angle = 0) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.ellipse(x, y, w, h, angle, 0, tau);
    ctx.fill();
  }
  function gradient(...colors) {
    const grad = ctx.createLinearGradient(0, 0, 0, height);
    colors.forEach((c, i) => grad.addColorStop(i / (colors.length - 1), c));
    return grad;
  }
  fill(gradient('#8ad9d0', '#d1eece', '#fff4cd', '#d5eabd'));
  const sun = ctx.createRadialGradient(width * 0.65, height * 0.2, 0,
    width * 0.65, height * 0.2, unit * 0.77);
  sun.addColorStop(0, '#fff9c4d9');
  sun.addColorStop(1, '#fffdc700');
  fill(sun);
  for (let i = 0; i < 10; i++) {
    const x = width * random(), w = random() * unit * 0.32;
    ctx.fillStyle = '#fffbd123';
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x + w, 0);
    ctx.lineTo(x + w - height * 0.55, height);
    ctx.lineTo(x - height * 0.55 - w, height);
    ctx.fill();
  }

  function cloud(x, y, size) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(size, size);
    for (let i = 0; i < 10; i++) {
      const t = i / 9, w = 0.10 + random() * 0.12;
      oval(t - 0.5, 0, w, w * Math.sin(t * Math.PI) + 0.011, '#fff9da');
    }
    oval(0, 0.012, 0.65, 0.049, '#fff9da');
    ctx.restore();
  }
  function ridge(y, radius, color) {
    for (let x = -radius; x < width + radius; x += radius * 0.5) {
      const h = (random() * 0.7 + Math.abs(x / width - 0.5)) * radius;
      oval(x, y, radius * 0.71, h + radius * 0.36, color);
      ctx.fillRect(x - radius * 0.7, y, radius * 1.4, height - y);
    }
  }
  ctx.globalAlpha = 0.74;
  for (let i = 0; i < 9; i++)
    cloud(width * random(), height * (0.07 + random() * 0.49), unit * (0.13 + random() * 0.31));
  ctx.globalAlpha = 1;
  ridge(height * 0.72, unit * 0.2, '#b9dfbf');
  ridge(height * 0.79, unit * 0.17, '#98d1b4');
  ridge(height * 0.91, unit * 0.13, '#76bba4');
  fill(gradient('#fffff400', '#faffec00', '#fff9cec4', '#d7ebbf46'));

  function distantGarden(x, y, r) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(r, r);
    ctx.fillStyle = '#78b7a7';
    ctx.beginPath();
    ctx.moveTo(-1, 0);
    for (let i = 0; i <= 12; i++) {
      const xx = i / 6 - 1;
      ctx.lineTo(xx, (1 - Math.abs(xx)) * (0.65 + random() * 0.58) + 0.06);
    }
    ctx.fill();
    for (let i = 0; i < 14; i++) {
      const xx = (random() - 0.5) * 1.57, h = random() * 0.6 * (1 - Math.abs(xx)) + 0.1;
      oval(xx, -h / 2, h * 0.32, h * 0.72, i % 2 ? '#78be9f' : '#92cda5');
    }
    oval(0, 0, 1, 0.1, '#a5d49e');
    for (let i = 0; i < 4; i++) oval(0.45 + i * 0.036, 0.65, 0.03, 0.65, '#e6fff0a3');
    ctx.restore();
  }
  ctx.globalAlpha = 0.54;
  distantGarden(width * 0.13, height * 0.46, unit * 0.09);
  distantGarden(width * 0.89, height * 0.36, unit * 0.061);
  ctx.globalAlpha = 0.58;
  cloud(width * 0.1, height * 0.57, unit * 0.34);
  cloud(width * 0.91, height * 0.43, unit * 0.22);
  ctx.globalAlpha = 1;

  for (let i = 0; i < 110; i++) {
    const x = random() * width, y = random() * height;
    const r = random() * unit * 0.004;
    oval(x, y, r, r, '#fffce0ba');
    if (i % 9 === 0) {
      oval(x, y, 0.7, 4 * r, '#fffce0');
      oval(x, y, 3 * r, 0.7, '#fffce0');
    }
  }
}
