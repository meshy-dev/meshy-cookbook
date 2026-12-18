// Distances in metres. Speeds in metres per second. Edit these before changing the renderer.
export const tuning = {
  length: 1600,
  lane: 4.15,
  halfRoad: 6.8,
  speed: 41,
  topSpeed: 61,
  boostTime: 1.55,
  acceleration: 15,
  sideSpeed: 11.2,
  drift: 3.5,
  gateRadius: 2.08,
  barrierRadius: 1.98,
  target: 8,
};

// Each pair is [distance, lane]. Left is -1, middle 0, right +1.
export const gates = [
  [17, 0], [122, -1], [242, 0], [356, 1],
  [464, 1], [568, -1], [670, 0], [771, -1],
  [878, 0], [992, 1], [1102, -1], [1215, 1],
  [1330, 0], [1447, -1], [1556, 0],
];

export const barriers = [
  [17, 1], [122, 1], [206, -1], [297, -1],
  [386, 0], [464, -1], [556, 1], [660, -1],
  [714, 1], [780, 0], [872, -1], [940, -1],
  [993, 0], [1096, 1], [1140, 1], [1215, -1],
  [1324, 1], [1394, 1], [1447, 0], [1538, -1],
];

// Join each [distance, horizontal offset] pair with a smooth half cosine.
// A long span gives a gentler bend. Repeat an offset for a straight.
const turns = [
  [0, 0], [10, 0], [100, -27], [219, 12], [329, -18],
  [410, -2], [525, 32], [651, -5], [740, 15], [853, -20],
  [964, -4], [1082, -42], [1180, -15], [1274, 4],
  [1352, -14], [1470, 20], [1560, 0],
];

export function roadX(distance) {
  if (distance <= 0) return turns[0][1];
  for (let i = 1; i < turns.length; i++) {
    const [end, right] = turns[i];
    if (distance > end) continue;
    const [start, left] = turns[i - 1];
    const progress = (distance - start) / (end - start);
    return left + (right - left) * (1 - Math.cos(progress * Math.PI)) / 2;
  }
  return turns.at(-1)[1];
}

export const heading = d => (roadX(d + 5) - roadX(d - 5)) / 10;
export const bend = d => (heading(d + 12) - heading(d - 12)) / 24;
