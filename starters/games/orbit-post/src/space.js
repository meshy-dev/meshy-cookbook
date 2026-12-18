// Build canvases once. The subtle grain, gas bands and craters need no
// external images. Replace one palette to change a whole world's mood.
const palettes = {
  apricot: ['#a43054', '#ef5241', '#ff7944', '#ffa151', '#ffcc74', '#ffe6af'],
  blue: ['#263577', '#3859aa', '#3e84cc', '#5cace1', '#92ddf2', '#c7f6f6'],
  berry: ['#572b72', '#8345a6', '#c065c8', '#e68eba', '#ffaabf', '#ffdaae'],
  mint: ['#114365', '#11617b', '#218e92', '#32b996', '#95d99e', '#e9f6a9'],
};
const tau = 2 * Math.PI;
export function glow(c, x, y, r, color) {
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color);
  g.addColorStop(1, color.slice(0, 7) + '00');
  c.fillStyle = g;
  c.fillRect(x - r, y - r, r * 2, r * 2);
}
export function disc(c, x, y, r, color) {
  c.fillStyle = color;
  c.beginPath();
  c.arc(x, y, r, 0, tau);
  c.fill();
}

function seedRandom(seed) {
  return () => (seed = (seed * 16807) % 2147483647) / 2147483647;
}

export function makeSky(width, height) {
  const image = document.createElement('canvas');
  image.width = width;
  image.height = height;
  const c = image.getContext('2d', { alpha: false });
  const r = seedRandom(1387);
  const space = c.createLinearGradient(0, 0, width, height);
  space.addColorStop(0, '#06192b');
  space.addColorStop(0.55, '#0b2440');
  space.addColorStop(1, '#161733');
  c.fillStyle = space;
  c.fillRect(0, 0, width, height);
  const size = Math.max(width, height);
  glow(c, width * 0.75, height * 0.48, size * 0.56, '#2c949d36');
  glow(c, width * 0.24, height * 0.68, size * 0.46, '#884caa4c');
  for (let j = 0; j < 110; j++) {
    const t = r();
    const x = (t * 1.4 - 0.22) * width;
    const y = (0.96 - 0.91 * t + 0.12 * Math.sin(t * 5) + r() * 0.21) * height;
    glow(c, x, y, (0.025 + 0.12 * r()) * size, j % 3 ? '#e267b00a' : '#428dce13');
  }
  for (let j = 0; j < (width * height) / 1050; j++) {
    const x = r() * width,
      y = r() * height;
    const a = r(),
      radius = 0.15 + Math.pow(a, 5) * 1.12;
    const color = r() > 0.66 ? '#fff2d0' : '#beedff';
    c.globalAlpha = 0.24 + r() * 0.7;
    if (a > 0.987) {
      glow(c, x, y, radius * 8, '#64cbff7b');
      c.fillStyle = color;
      c.beginPath();
      for (let n = 0; n < 8; n++) {
        const d = n % 2 ? radius * 0.8 : radius * 4;
        c.lineTo(x + Math.cos((n * tau) / 8) * d, y + Math.sin((n * tau) / 8) * d * 1.4);
      }
      c.fill();
    } else disc(c, x, y, radius, color);
  }
  c.globalAlpha = 1;
  // A few distant orbital tracks.
  c.strokeStyle = '#91e0f516';
  c.lineWidth = 1;
  for (const rad of [0.32, 0.36, 0.59, 0.91]) {
    c.beginPath();
    c.ellipse(width * 0.38, height * 0.67, size * rad * 1.64, size * rad, -0.48, 0, tau);
    c.stroke();
  }
  return image;
}

// Sample a sphere once, with a directional light, rim light and gently
// distorted bands in spherical coordinates. The body stays perfectly round.
function gasGiant(look) {
  const texture = document.createElement('canvas');
  const n = (texture.width = texture.height = 512);
  const c = texture.getContext('2d');
  const colors = palettes[look].map((hex) =>
    hex
      .slice(1)
      .match(/../g)
      .map((v) => parseInt(v, 16)),
  );
  const pixels = c.createImageData(n, n),
    r = seedRandom(2135);
  for (let j = 0; j < n; j++)
    for (let i = 0; i < n; i++) {
      const x = ((i + 0.5) / n) * 2 - 1,
        y = ((j + 0.5) / n) * 2 - 1;
      const zz = 1 - x * x - y * y;
      if (zz < 0) continue;
      const z = Math.sqrt(zz);
      const latitude = Math.asin(y) + 0.15 * z;
      const longitude = Math.atan2(x, z);
      const warp =
        latitude +
        0.021 * Math.sin(longitude * 4 - latitude * 4) +
        0.015 * Math.sin(11 * latitude + longitude * 3);
      const waves =
        Math.sin(warp * 16) +
        0.55 * Math.cos(warp * 39) +
        0.27 * Math.sin(warp * 83 + longitude * 4) +
        0.08 * Math.sin(warp * 190 + longitude * 3);
      const value = Math.max(0, Math.min(4.999, 2.6 + 1.43 * waves - 0.91 * latitude));
      const band = Math.floor(value);
      const lit = 0.41 + 0.71 * Math.max(0, -0.48 * x - 0.55 * y + 0.69 * z);
      const glow = (1 - z) ** 3 * 0.44;
      const noise = (r() - 0.5) * 10;
      const offset = (j * n + i) * 4;
      for (let k = 0; k < 3; k++) {
        const base = colors[band][k] + (value - band) * (colors[band + 1][k] - colors[band][k]);
        pixels.data[offset + k] =
          base * lit + noise + glow * [230, 178, 155][k] + (1 - lit) * [9, 10, 44][k];
      }
      pixels.data[offset + 3] = 255;
    }
  c.putImageData(pixels, 0, 0);
  return texture;
}

const textures = new Map();
export function drawPlanet(c, p) {
  if (!textures.has(p.look)) textures.set(p.look, gasGiant(p.look));
  const colors = palettes[p.look];
  const ringed = p.look === 'apricot' || p.look === 'blue';
  c.save();
  c.translate(p.x, p.y);
  c.scale(p.r, p.r);
  c.rotate(p.look === 'blue' ? 0.38 : -0.3);
  const bands = (a, b) => {
    for (const [radius, width, color] of [
      [1.16, 0.048, colors[2] + 'aa'],
      [1.25, 0.1, colors[3] + 'dd'],
      [1.42, 0.16, colors[5]],
      [1.54, 0.035, colors[3]],
      [1.63, 0.015, colors[5]],
      [1.72, 0.009, colors[5] + 'cc'],
    ]) {
      c.beginPath();
      c.ellipse(0, 0, radius, radius * 0.23, 0, a, b);
      c.strokeStyle = color;
      c.lineWidth = width * 0.57;
      c.stroke();
    }
  };
  glow(c, 0, 0, 1.45, colors[2] + '8e');
  if (ringed) bands(Math.PI, tau);
  c.drawImage(textures.get(p.look), -1, -1, 2, 2);
  c.strokeStyle = colors[5] + 'bb';
  c.lineWidth = 0.011;
  c.beginPath();
  c.arc(0, 0, 1, -Math.PI * 1.07, -Math.PI * 0.05);
  c.stroke();
  if (ringed) bands(0, Math.PI);
  c.restore();
}
