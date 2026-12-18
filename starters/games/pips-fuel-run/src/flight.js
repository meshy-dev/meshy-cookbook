// All flight rules live here. Coordinates are CSS pixels from the top left.
// The three-dimensional scene projects onto exactly this plane.
export const clamp = (n, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, n));
export const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
export const missionText = (n) =>
  n === 3
    ? 'Return to the rocket!'
    : n === 2
      ? 'One fuel cell left!'
      : n === 1
        ? 'Two fuel cells left'
        : 'Collect 3 fuel cells, then return to the rocket';
export const formatTime = (t) => {
  const v = Math.max(0, Math.round(t * 100));
  const pad = (n) => String(n).padStart(2, '0');
  return pad(Math.floor(v / 6000)) + ':' + pad(Math.floor(v / 100) % 60) + '.' + pad(v % 100);
};
export function rating(seconds, settings) {
  const shown = Math.round(seconds * 100) / 100;
  return shown <= settings.goldTime ? 3 : shown <= settings.silverTime ? 2 : 1;
}

// Reserve room for the HUD. Rotate the composition in portrait instead of
// shrinking the wide scene until the player and cells are hard to see.
export function course(width, height) {
  const wide = width / height >= 1.12;
  const short = height <= 550 && wide;
  const top = short ? 67 : width <= 575 ? 134 : width <= 730 ? 88 : 112;
  const bottom = height - (short ? 46 : width < 660 ? 76 : 84);
  const span = Math.max(120, bottom - top);
  const unit = wide ? Math.min(width / 15.35, span / 7.55) : Math.min(width / 7.5, span / 10.75);
  const zone = Math.min(width, unit * (wide ? 19 : 10.6));
  const pos = (x, y) => ({ x: width / 2 + (x - 0.5) * zone, y: top + y * span });
  const cells = wide
    ? [pos(0.17, 0.348), pos(0.47, 0.169), pos(0.55, 0.738)]
    : [pos(0.208, 0.144), pos(0.75, 0.557), pos(0.257, 0.788)];
  const ship = wide ? pos(0.815, 0.409) : pos(0.73, 0.198);
  const start = wide ? pos(0.338, 0.6) : pos(0.29, 0.464);
  return {
    width,
    height,
    wide,
    short,
    top,
    bottom,
    unit,
    cells,
    ship,
    start,
    // The navigation envelope is wider than the route, including every target.
    left: unit * 0.65,
    right: width - unit * 0.65,
    up: top + unit * 0.14,
    down: bottom - unit * 0.15,
  };
}

// Keep the first 75 ms of a press so even a tap entirely between two frames
// moves Pip. Longer presses continue until released, including diagonals.
export class FlightKeys {
  constructor() {
    this.down = new Set();
    this.taps = new Map();
  }
  press(key) {
    if (!this.down.has(key)) this.taps.set(key, 0.075);
    this.down.add(key);
  }
  release(key) {
    this.down.delete(key);
  }
  clear() {
    this.down.clear();
    this.taps.clear();
  }
  step(dt) {
    const held = (a, b) =>
      Number(this.down.has(a) || this.down.has(b) || this.taps.has(a) || this.taps.has(b));
    const x = held('KeyD', 'ArrowRight') - held('KeyA', 'ArrowLeft');
    const y = held('KeyS', 'ArrowDown') - held('KeyW', 'ArrowUp');
    for (const [k, t] of this.taps)
      if (t <= dt + 1e-8) this.taps.delete(k);
      else this.taps.set(k, t - dt);
    return [x, y];
  }
}

export class Flight {
  constructor(layout, settings, notify = () => {}) {
    this.settings = settings;
    this.layout = layout;
    this.notify = notify;
    this.reset();
  }
  reset() {
    this.status = 'ready';
    this.time = 0;
    this.launchTime = 0;
    this.position = { ...this.layout.start };
    this.velocity = { x: 0, y: 0 };
    this.target = null;
    this.taken = this.layout.cells.map(() => false);
    this.count = 0;
    this.dash = 0;
    this.cooldown = 0;
    this.boostQueued = false;
    this.nearShip = false;
  }
  resize(next) {
    const old = this.layout;
    this.layout = next;
    if (this.status === 'ready') this.position = { ...next.start };
    else {
      this.position.x = clamp((this.position.x / old.width) * next.width, next.left, next.right);
      this.position.y = clamp((this.position.y / old.height) * next.height, next.up, next.down);
    }
    this.stop();
  }
  stop() {
    this.target = null;
    this.velocity.x = this.velocity.y = 0;
    this.boostQueued = false;
  }
  // Touching a rock directly under a cell should feel like touching its cell.
  flyTo(x, y) {
    if (this.status !== 'ready' && this.status !== 'flying') return;
    const l = this.layout,
      u = l.unit;
    let target = { x, y };
    for (const [i, c] of l.cells.entries()) {
      if (this.taken[i]) continue;
      if (Math.hypot((x - c.x) / 0.98, (y - c.y - u * 0.49) / 1.16) < u) {
        target = { ...c };
        break;
      }
    }
    if (Math.hypot((x - l.ship.x) / 1.42, (y - l.ship.y - u * 0.35) / 1.59) < u)
      target = { ...l.ship };
    this.target = { x: clamp(target.x, l.left, l.right), y: clamp(target.y, l.up, l.down) };
  }
  boost() {
    if (this.cooldown > 0 || this.dash > 0 || !['ready', 'flying'].includes(this.status)) return;
    this.boostQueued = true;
  }
  step(dt, dx, dy) {
    if (this.status === 'won') return;
    if (this.status === 'launching') {
      this.launchTime += dt;
      if (this.launchTime >= 3.65) {
        this.status = 'won';
        this.notify('won');
      }
      return;
    }
    const l = this.layout,
      u = l.unit,
      v = this.velocity,
      p = this.position,
      f = this.settings;
    const keys = !!(dx || dy);
    if (keys) this.target = null;
    const goal = this.target;
    if (goal) {
      dx = goal.x - p.x;
      dy = goal.y - p.y;
    }
    const length = Math.hypot(dx, dy);
    if (this.status === 'ready') {
      if (!keys && (!goal || length < 0.045 * u)) {
        this.target = null;
        return;
      }
      this.status = 'flying';
      this.notify('start');
    }
    this.time += dt;
    this.cooldown = Math.max(0, this.cooldown - dt);
    this.dash = Math.max(0, this.dash - dt);
    if (this.boostQueued && length > 0) {
      this.boostQueued = false;
      this.dash = f.boostSeconds;
      this.cooldown = Math.max(f.rechargeSeconds, this.dash);
      this.notify('boost');
    }
    const max = u * f.speed * (this.dash > 0 ? f.boostMultiplier : 1);
    // Exponential steering is stable at any refresh rate. Brake into a click
    // target and catch the last few pixels so taps never produce an orbit.
    const speed = goal ? Math.min(max, length * 13) : max;
    const a = 1 - Math.exp(-dt * (length ? (this.dash > 0 ? 22 : 15) : 19));
    v.x += ((length ? (dx / length) * speed : 0) - v.x) * a;
    v.y += ((length ? (dy / length) * speed : 0) - v.y) * a;
    if (goal && length < Math.max(1.8, 0.028 * u, Math.hypot(v.x, v.y) * dt)) {
      p.x = goal.x;
      p.y = goal.y;
      v.x = v.y = 0;
      this.target = null;
    } else {
      p.x = clamp(p.x + v.x * dt, l.left, l.right);
      p.y = clamp(p.y + v.y * dt, l.up, l.down);
    }
    for (const [i, c] of l.cells.entries()) {
      if (!this.taken[i] && distance(p, c) <= u * 0.84) {
        this.taken[i] = true;
        this.count++;
        this.cooldown = 0;
        this.dash = 0;
        this.notify('cell', i);
      }
    }
    const range = distance(p, l.ship) / u;
    if (range <= 1.1) {
      if (this.count === 3) {
        this.status = 'launching';
        this.dash = 0;
        this.cooldown = 0;
        this.stop();
        this.notify('dock');
      } else if (!this.nearShip) {
        this.nearShip = true;
        this.notify('empty');
      }
    } else if (range > 1.55) this.nearShip = false;
  }
}
