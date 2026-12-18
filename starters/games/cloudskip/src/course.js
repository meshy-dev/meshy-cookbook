// World coordinates are in island units. Positive Y points up. Heights are
// the walkable tops. Use a lift to move an entire island and its passengers.
export const tuning = {
  step: 1 / 120,
  speed: 4.8,
  acceleration: 44,
  gravity: 24,
  jump: 10.7,
  coyote: 0.115, // Jump just after leaving an edge.
  buffer: 0.14, // A press just before landing still counts.
  edge: 0.16, // Width of the player's feet on either side.
  fallLimit: -4,
  spawn: 0,
};

export const islands = [
  { left: -4, right: 2.6, top: 0, mill: true },
  { left: 4.3, right: 7.1, top: 0.55 },
  { left: 8.95, right: 13.85, top: 1.05, bell: 11.35 },
  { left: 16.15, right: 19.15, top: 0.15 },
  { left: 21.05, right: 23.8, top: 0.5, lift: 0.55 },
  { left: 25.8, right: 28.1, top: 1.45 },
  { left: 30.8, right: 36.5, top: 0.45, bell: 33.15, mill: true },
  { left: 38.8, right: 41.35, top: 0.75, lift: 0.5 },
  { left: 43.3, right: 45.8, top: 1.15 },
  { left: 48.2, right: 51, top: 0.15, lift: 0.55 },
  { left: 53, right: 58.35, top: 1.05, bell: 55.7 },
];

export const bells = islands.filter((p) => p.bell !== undefined);
// Place stars above gaps and at the centers of the little stepping stones.
export const stars = islands.slice(1).flatMap((p, i) => {
  const previous = islands[i];
  const gap = { x: (previous.right + p.left) / 2, y: Math.max(p.top, previous.top) + 1.85 };
  return p.bell !== undefined ? [gap] : [gap, { x: (p.left + p.right) / 2, y: p.top + 0.85 }];
});

export function height(p, seconds) {
  return p.top + (p.lift || 0) * Math.sin(seconds * 2 + p.left);
}
