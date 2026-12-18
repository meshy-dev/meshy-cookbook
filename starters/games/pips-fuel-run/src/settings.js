// Physics and scoring. The game title comes from <title> in shell.html.
export const settings = {
  pilot: 'Pip',
  speed: 3.45, // distance per second, measured in island radii
  boostMultiplier: 2.2,
  boostSeconds: 0.5,
  rechargeSeconds: 2.3, // picking up a cell also refills the boost
  goldTime: 6.5, // seconds from the first move to docking
  silverTime: 10,
};

// Keep a two-line arcade title. Prefer a word break slightly above center.
export function titleLines(name) {
  const title = name.toUpperCase();
  const words = title.split(' ');
  if (words.length === 1) return ['', title];
  let lines,
    shortest = Infinity;
  for (let i = 1; i < words.length; i++) {
    const a = words.slice(0, i).join(' '),
      b = words.slice(i).join(' ');
    const width = Math.max(a.length * 1.08, b.length);
    if (width < shortest) {
      shortest = width;
      lines = [a, b];
    }
  }
  return lines;
}
