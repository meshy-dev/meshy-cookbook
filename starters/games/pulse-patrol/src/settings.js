// Distances are in deck units, times in seconds. Start a remix here.
export const pilot = {
  hull: 5,
  speed: 7,
  radius: 0.52,
  hitGrace: 1.45,
  shotDelay: 0.40,
  shotSpeed: 23,
  pulseDelay: 5,
  pulseRadius: 5.2,
  pulsePower: 3,
};

// The visual size and tilt can change without altering the collision radius.
export const look = {
  pilotSize: 2.48,
  pilotTilt: -0.84,
  // Jet origins from the model center, in fractions of its longest side.
  // For a character with no thrusters, use nozzles: [].
  nozzles: [[-0.37, -0.25, 0.015], [0.37, -0.25, 0.015]],
};

// A chaser steers directly at you, a lancer lines up a dash, a tank can take a pulse.
export const drones = {
  chaser: { tint: 0xff368e, hp: 2, speed: 2.2, radius: 0.45, points: 100 },
  lancer: { tint: 0xffac3e, hp: 2, speed: 2.5, radius: 0.48, points: 150 },
  tank:   { tint: 0xb279ff, hp: 5, speed: 1.6, radius: 0.70, points: 250 },
};

// Repeat the pattern until 'count' drones have entered. 'opening' start on deck.
// strikeEvery = 0 disables the orange danger zones on that wave.
export const strike = { warning: 1.9, radius: 1.85 };
export const waves = [
  { count: 14, opening: 5, interval: 0.90, pace: 1, strikeEvery: 0, pattern: ['chaser'] },
  { count: 21, opening: 6, interval: 0.63, pace: 1.12, strikeEvery: 5.2, pattern: ['lancer', 'chaser', 'chaser'] },
  { count: 28, opening: 7, interval: 0.48, pace: 1.23, strikeEvery: 3.8, pattern: ['tank', 'chaser', 'lancer', 'chaser'] },
];

// Upgrade cards are generated from this list. Each effect lasts for the rest of the run.
export const upgrades = [
  {
    icon: 'bolt', name: 'Rapid fire', detail: 'Fire 40% more shots per second.',
    apply(bot) { bot.shotDelay /= 1.4; },
  },
  {
    icon: 'nova', name: 'Supernova', detail: 'Pulse 30% farther and recharge 30% sooner.',
    apply(bot) { bot.pulseRadius *= 1.3; bot.pulseDelay *= 0.7; },
  },
  {
    icon: 'heart', name: 'Rebuild', detail: 'Add one hull slot and repair all damage.',
    apply(bot) { bot.hull = ++bot.maxHull; },
  },
];
