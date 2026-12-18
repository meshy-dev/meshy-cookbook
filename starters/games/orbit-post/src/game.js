import { launch, advance, config, predict } from './physics.js';
import { routes } from './routes.js';

export function start() {
  const game = { round: 0, shots: 0, stamps: 0, awarded: false };
  aim(game, routes[0].initial);
  return game;
}

function clamp(n, lo, hi) {
  return Math.min(hi, Math.max(lo, Math.round(n)));
}

export function aim(game, shot) {
  if (game.mode === 'flying') return;
  game.angle = clamp(shot.angle, config.minAngle, config.maxAngle);
  game.power = clamp(shot.power, config.minPower, config.maxPower);
  game.mode = 'aim';
  game.ship = null;
  game.preview = predict(routes[game.round], game);
}

export function fire(game) {
  if (game.mode !== 'aim') return;
  game.mode = 'flying';
  game.ship = launch(routes[game.round], game);
  game.shots++;
}

export function tick(game) {
  if (game.mode !== 'flying') return;
  const ship = game.ship;
  const before = ship.stamp;
  advance(routes[game.round], ship);
  if (ship.status === 'delivered') {
    game.mode = 'delivered';
    if (ship.stamp) game.stamps++;
    game.awarded = ship.stamp;
    return 'delivered';
  }
  if (ship.status !== 'flying') {
    game.mode = 'miss';
    return ship.status;
  }
  if (!before && ship.stamp) return 'stamp';
}

export function retry(game) {
  if (game.mode === 'delivered' && game.awarded) game.stamps--;
  game.awarded = false;
  game.mode = 'aim';
  aim(game, game);
}

export function next(game) {
  if (game.mode !== 'delivered') return;
  if (game.round === routes.length - 1) return Object.assign(game, start());
  game.round++;
  game.awarded = false;
  aim(game, routes[game.round].initial);
}
