// Coordinates use a 100 × 52 board. A larger mu makes a planet pull harder.
// The suggested shot is always tested against the same physics as live play.
export const routes = [
  {
    name: 'Apricot Run',
    from: { x: 9, y: 15 },
    gate: { x: 91, y: 17 },
    planets: [{ x: 49, y: 18, r: 9.35, mu: 6750, look: 'apricot' }],
    stamp: { x: 44, y: 33.7 },
    hint: { angle: 33, power: 40 },
    initial: { angle: 37, power: 40 },
  },
  {
    name: 'Twin Tides',
    from: { x: 9, y: 26 },
    gate: { x: 91, y: 23 },
    planets: [
      { x: 36, y: 35, r: 8.8, mu: 3550, look: 'blue' },
      { x: 65, y: 14, r: 8.75, mu: 4260, look: 'berry' },
    ],
    stamp: { x: 51, y: 27.5 },
    hint: { angle: -6, power: 95 },
    initial: { angle: 5, power: 78 },
  },
  {
    name: 'Umbra Bay',
    from: { x: 9, y: 32 },
    gate: { x: 91, y: 31 },
    planets: [
      { x: 26, y: 43, r: 5.7, mu: 1680, look: 'mint' },
      { x: 57, y: 29, r: 11.6, mu: 6650, look: 'berry' },
    ],
    stamp: { x: 44, y: 13.8 },
    hint: { angle: -37, power: 35 },
    initial: { angle: -25, power: 46 },
  },
  {
    name: 'Sunward Bend',
    from: { x: 9, y: 13 },
    gate: { x: 91, y: 15 },
    planets: [
      { x: 31, y: 15, r: 7.3, mu: 4410, look: 'berry' },
      { x: 67, y: 14, r: 9, mu: 5980, look: 'apricot' },
    ],
    stamp: { x: 51, y: 31 },
    hint: { angle: 42, power: 58 },
    initial: { angle: 33, power: 54 },
  },
  {
    name: 'Last Light',
    from: { x: 9, y: 14 },
    gate: { x: 91, y: 39 },
    planets: [
      { x: 31, y: 11, r: 7.75, mu: 3610, look: 'apricot' },
      { x: 52, y: 40, r: 7, mu: 3150, look: 'blue' },
      { x: 72, y: 15, r: 8, mu: 4120, look: 'mint' },
    ],
    stamp: { x: 56, y: 29.5 },
    hint: { angle: 29, power: 70 },
    initial: { angle: 21, power: 66 },
  },
];
