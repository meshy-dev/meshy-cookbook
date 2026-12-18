// Create a clean keepsake of the actual scene with the player's chosen GLB.
// Leave out the controls, file name and score so the picture is safe to share.
export function snapshot({ sky, world, fx, render, layout, lines }) {
  const photo = document.createElement('canvas');
  photo.width = world.width;
  photo.height = world.height;
  const c = photo.getContext('2d');
  c.drawImage(sky, 0, 0, photo.width, photo.height);
  // Read the WebGL frame immediately, without preserving the drawing buffer.
  render();
  c.drawImage(world, 0, 0, photo.width, photo.height);
  c.drawImage(fx, 0, 0, photo.width, photo.height);
  const w = photo.width,
    h = photo.height;
  const size = Math.min(w * 0.079, h * 0.058);
  c.save();
  c.translate(layout.wide ? w * 0.105 : w * 0.5, layout.wide ? h * 0.082 : h * 0.091);
  c.rotate(-0.085);
  c.transform(1, 0, -0.11, 1, 0, 0);
  c.lineJoin = 'round';
  c.lineCap = 'round';
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  function word(s, y, sz, colors) {
    c.font = sz + 'px Lilita, sans-serif';
    c.lineWidth = sz * 0.169;
    c.strokeStyle = '#121135';
    const max = layout.wide ? Math.min(4.3 * size, w * 0.188) : w * 0.78;
    c.strokeText(s, 0, y + 0.063 * sz, max);
    c.strokeText(s, 0, y, max);
    c.fillStyle = colors[2];
    c.fillText(s, 0, y + 0.06 * sz, max);
    const g = c.createLinearGradient(0, y - 0.39 * sz, 0, y + 0.34 * sz);
    g.addColorStop(0, colors[0]);
    g.addColorStop(1, colors[1]);
    c.fillStyle = g;
    c.fillText(s, 0, y, max);
  }
  const [top, bottom] = lines;
  if (top) word(top, -size * 0.43, size * 0.86, ['#fffdf2', '#d6eaff', '#6194cc']);
  word(bottom, top ? size * 0.36 : 0, size, ['#fff88d', '#ffac23', '#c65b28']);
  c.restore();
  return new Promise((resolve, reject) => {
    photo.toBlob((blob) => {
      if (!blob) return reject(Error('Could not encode image'));
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      const slug = document.title
        .toLowerCase()
        .replace(/['’]/g, '')
        .replace(/[^a-z0-9]+/g, '-');
      a.download = (slug.replace(/^-|-$/g, '') || 'game') + '.png';
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 15000);
      resolve();
    }, 'image/png');
  });
}
