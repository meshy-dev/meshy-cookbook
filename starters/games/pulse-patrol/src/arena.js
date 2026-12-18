// Game rules only. The browser supplies movement, plays events and draws the state.
import { pilot, drones, waves, upgrades, strike } from './settings.js';

const TAU = Math.PI * 2;
const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
const distance = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);

// Keep the same playing area on phones and laptops, including the clipped corners.
export function deckFor(aspect) {
  const width = Math.sqrt(304 * clamp(aspect, 0.56, 2.45));
  return { width, depth: 304 / width, cut: 2.5 };
}

function stayOnDeck(body, deck) {
  const xLimit = deck.width / 2 - body.radius;
  const zLimit = deck.depth / 2 - body.radius;
  body.x = clamp(body.x, -xLimit, xLimit);
  body.z = clamp(body.z, -zLimit, zLimit);
  const over = Math.abs(body.x) + Math.abs(body.z) - (xLimit + zLimit - deck.cut + 0.586 * body.radius);
  if (over > 0) {
    body.x -= Math.sign(body.x) * over / 2;
    body.z -= Math.sign(body.z) * over / 2;
  }
}

export class Patrol {
  constructor(deck = deckFor(1.6), random = Math.random, plan = waves) {
    this.deck = deck;
    this.random = random;
    this.plan = plan;
    this.events = [];
    this.score = this.time = this.round = this.destroyed = 0;
    this.bot = { ...pilot, maxHull: pilot.hull };
    this.setWave();
    this.phase = 'ready';
  }

  get wave() { return this.plan[this.round]; }
  get left() { return this.wave.count - this.cleared; }

  resize(deck) {
    const bodies = [this.bot, ...this.enemies, ...this.bolts];
    if (this.danger) bodies.push(this.danger);
    for (const body of bodies) {
      body.x *= deck.width / this.deck.width;
      body.z *= deck.depth / this.deck.depth;
      if (body.radius) stayOnDeck(body, deck);
    }
    this.deck = deck;
  }

  destination(point) {
    const target = { ...point, radius: this.bot.radius };
    stayOnDeck(target, this.deck);
    return target;
  }

  setWave() {
    this.phase = 'running';
    this.cleared = this.spawned = 0;
    this.spawnIn = this.wave.interval;
    this.danger = null;
    this.strikeIn = 1.6;
    this.enemies = [];
    this.bolts = [];
    Object.assign(this.bot, { x: 0, z: 0, fireIn: 0, chargeIn: 0, grace: 0 });
    for (let i = 0; i < this.wave.opening; i++) this.spawn(true);
  }

  spawn(opening) {
    const { width, depth } = this.deck;
    const { pattern } = this.wave;
    const type = pattern[this.spawned % pattern.length];
    const enemy = { ...drones[type], type, dash: 0, lock: 0, wait: 1, hit: 0, entry: 0 };
    if (opening) {
      // Keep a gap around the pilot and vary the formation each wave.
      const angle = TAU * this.spawned / this.wave.opening + (width < depth ? 0.33 : 0.54) + this.round;
      const scale = this.spawned % 2 ? 0.35 : 0.29;
      enemy.x = Math.cos(angle) * width * scale;
      enemy.z = Math.sin(angle) * depth * scale;
    } else {
      const angle = TAU * this.random();
      enemy.x = Math.cos(angle) * width;
      enemy.z = Math.sin(angle) * depth;
      // Never drop a new drone on top of the player.
      stayOnDeck(enemy, this.deck);
      if (distance(this.bot, enemy) < 4) {
        enemy.x *= -1;
        enemy.z *= -1;
      }
      enemy.entry = 0.72;
    }
    this.spawned++;
    this.enemies.push(enemy);
  }

  start() {
    if (this.phase === 'ready') this.phase = 'running';
  }

  pause() {
    if (this.phase === 'running' || this.phase === 'ready') {
      this.resumePhase = this.phase;
      this.phase = 'paused';
    } else if (this.phase === 'paused') this.phase = this.resumePhase;
  }

  choose(index) {
    if (this.phase !== 'upgrade' || !upgrades[index]) return;
    upgrades[index].apply(this.bot);
    this.round++;
    this.setWave();
    this.events.push({ type: 'wave' });
  }

  hit(enemy, damage) {
    enemy.hp -= damage;
    enemy.hit = 0.12;
    if (enemy.hp > 0) return;
    this.cleared++;
    this.destroyed++;
    this.score += enemy.points;
    this.events.push({ type: 'break', x: enemy.x, z: enemy.z, tint: enemy.tint });
  }

  pulse() {
    const bot = this.bot;
    this.start();
    if (this.phase !== 'running' || bot.chargeIn > 0) return;
    bot.chargeIn = bot.pulseDelay;
    this.events.push({ type: 'pulse', x: bot.x, z: bot.z, radius: bot.pulseRadius });
    let kills = 0;
    for (const drone of this.enemies) {
      if (drone.entry > 0 || distance(bot, drone) > bot.pulseRadius + drone.radius) continue;
      this.hit(drone, bot.pulsePower);
      if (drone.hp <= 0) kills++;
    }
    if (kills >= 2) {
      const bonus = kills * 50;
      this.score += bonus;
      this.events.push({ type: 'combo', kills, bonus });
    }
    this.finishStep();
  }

  // Bolts home in on a single target. Ignore drones already covered by shots in flight.
  shoot(dt) {
    const bot = this.bot;
    bot.fireIn = Math.max(0, bot.fireIn - dt);
    if (!bot.fireIn) {
      let nearest, best = Infinity;
      for (const drone of this.enemies) {
        const d = distance(bot, drone);
        if (drone.entry || d >= best) continue;
        const pending = this.bolts.filter(bolt => bolt.target === drone).length;
        if (pending >= drone.hp) continue;
        nearest = drone;
        best = d;
      }
      if (nearest) {
        bot.fireIn = bot.shotDelay;
        this.bolts.push({ x: bot.x, z: bot.z, target: nearest });
        this.events.push({ type: 'shot' });
      }
    }
    this.bolts = this.bolts.filter(bolt => {
      const drone = bolt.target;
      if (drone.hp <= 0) return false;
      const d = distance(bolt, drone);
      const step = bot.shotSpeed * dt;
      if (d < drone.radius + step) {
        this.hit(drone, 1);
        return false;
      }
      bolt.x += (drone.x - bolt.x) / d * step;
      bolt.z += (drone.z - bolt.z) / d * step;
      return true;
    });
  }

  pursue(enemy, dt) {
    if (enemy.entry > 0) {
      enemy.entry = Math.max(0, enemy.entry - dt);
      return;
    }
    const bot = this.bot;
    const distanceToBot = distance(bot, enemy) || 0.01;
    enemy.hit = Math.max(0, enemy.hit - dt);
    enemy.wait -= dt;
    if (enemy.lock > 0) {
      enemy.lock = Math.max(0, enemy.lock - dt);
      if (!enemy.lock) enemy.dash = 0.48;
    } else if (enemy.dash > 0) {
      enemy.dash -= dt;
      enemy.x += enemy.dx * 15 * dt;
      enemy.z += enemy.dz * 15 * dt;
    } else {
      enemy.dx = (bot.x - enemy.x) / distanceToBot;
      enemy.dz = (bot.z - enemy.z) / distanceToBot;
      if (enemy.type === 'lancer' && enemy.wait <= 0 && distanceToBot < 6.8) {
        enemy.lock = 0.75; // Hold aim still long enough for the player to dodge.
        enemy.wait = 3.2;
      }
      enemy.x += enemy.dx * enemy.speed * this.wave.pace * dt;
      enemy.z += enemy.dz * enemy.speed * this.wave.pace * dt;
    }
    // A soft collision keeps adjacent drones separate and readable.
    for (const other of this.enemies) {
      if (other === enemy || other.hp <= 0 || other.entry) continue;
      const d = distance(enemy, other);
      const overlap = enemy.radius + other.radius + 0.12 - d;
      if (overlap > 0 && d > 0) {
        enemy.x += (enemy.x - other.x) / d * overlap * 8 * dt;
        enemy.z += (enemy.z - other.z) / d * overlap * 8 * dt;
      }
    }
    stayOnDeck(enemy, this.deck);
    if (bot.grace || distance(enemy, bot) > enemy.radius + bot.radius) return;
    this.loseHull();
    // Push the attacker away so a single contact never costs two hull slots.
    enemy.x -= enemy.dx * 3;
    enemy.z -= enemy.dz * 3;
    enemy.dash = enemy.lock = 0;
    stayOnDeck(enemy, this.deck);
  }

  loseHull() {
    const bot = this.bot;
    if (bot.grace > 0) return;
    bot.hull--;
    bot.grace = bot.hitGrace;
    this.events.push({ type: 'damage', x: bot.x, z: bot.z });
  }

  // A strike marks where the player was, never chasing them after the warning.
  strikes(dt) {
    if (!this.wave.strikeEvery) return;
    this.strikeIn -= dt;
    if (!this.danger && this.strikeIn <= 0) {
      this.danger = { x: this.bot.x, z: this.bot.z, remaining: strike.warning };
      this.strikeIn = this.wave.strikeEvery;
      this.events.push({ type: 'warning' });
    }
    if (!this.danger) return;
    this.danger.remaining -= dt;
    if (this.danger.remaining <= 0) {
      const { x, z } = this.danger;
      if (distance(this.bot, this.danger) <= strike.radius) this.loseHull();
      this.events.push({ type: 'strike', x, z, tint: 0xff8840 });
      this.danger = null;
    }
  }

  step(dt, moveX = 0, moveZ = 0) {
    if (moveX || moveZ) this.start();
    if (this.phase !== 'running') return;
    this.time += dt;
    const bot = this.bot;
    const step = bot.speed * dt / Math.max(1, Math.hypot(moveX, moveZ));
    bot.x += step * moveX;
    bot.z += step * moveZ;
    stayOnDeck(bot, this.deck);
    bot.grace = Math.max(0, bot.grace - dt);
    bot.chargeIn = Math.max(0, bot.chargeIn - dt);
    this.spawnIn -= dt;
    if (this.spawnIn <= 0 && this.spawned < this.wave.count) {
      this.spawnIn += this.wave.interval;
      this.spawn(false);
    }
    this.strikes(dt);
    this.shoot(dt);
    for (const drone of this.enemies) if (drone.hp > 0) this.pursue(drone, dt);
    this.finishStep();
  }

  finishStep() {
    this.enemies = this.enemies.filter(drone => drone.hp > 0);
    this.bolts = this.bolts.filter(bolt => bolt.target.hp > 0);
    if (this.bot.hull <= 0) this.phase = 'lost';
    else if (!this.left) {
      this.score += this.bot.hull * 100;
      this.phase = this.round + 1 === this.plan.length ? 'won' : 'upgrade';
    }
  }
}
