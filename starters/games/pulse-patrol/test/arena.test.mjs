import test from 'node:test';
import assert from 'node:assert/strict';
import { Patrol, deckFor } from '../src/arena.js';
import { pilot, waves, upgrades, strike } from '../src/settings.js';

const tick = 1 / 90;
function run(game, seconds, x = 0, z = 0) {
  for (let i = 0; i < Math.round(seconds / tick); i++) game.step(tick, x, z);
}

// Stable test formations let a builder change the playable waves without
// losing coverage of pulse timing, enemy entry, damage and strike warnings.
const formation = {
  count: 14, opening: 5, interval: 0.9, pace: 1, strikeEvery: 0, pattern: ['chaser'],
};
function seeded(aspect = 1.9, plan = [formation]) {
  let seed = 6;
  return new Patrol(deckFor(aspect), () => (seed = (seed * 16807) % 2147483647) / 2147483647, plan);
}

test('a fresh patrol waits for movement or a pulse, and pause blocks every action', () => {
  const game = seeded();
  run(game, 20);
  assert.equal(game.time, 0);
  assert.equal(game.phase, 'ready');
  game.pause();
  game.pulse();
  run(game, 1, 1, -1);
  assert.equal(game.bot.x, 0);
  assert.equal(game.bot.chargeIn, 0);
  game.pause();
  assert.equal(game.phase, 'ready');
  game.step(tick, 0, 1);
  assert.equal(game.phase, 'running');
  assert.equal(game.bolts.length, 1);
  game.pause();
  run(game, 30);
  assert.equal(game.time, tick);
  game.pause();
  assert.equal(game.phase, 'running');

  const second = seeded();
  second.pulse();
  assert.equal(second.phase, 'running');
});

test('diagonal speed is normalized and cropped corners contain the player', () => {
  const game = seeded();
  run(game, 0.5, 1, 1);
  assert.ok(Math.abs(Math.hypot(game.bot.x, game.bot.z) - pilot.speed * 0.5) < 1e-7);
  run(game, 3, 1, 1);
  const { width, depth, cut } = game.deck;
  assert.ok(game.bot.x + game.bot.z < (width + depth) / 2 - cut);
  const t = game.time;
  game.resize(deckFor(0.48));
  assert.equal(game.time, t);
  assert.ok(Math.abs(game.deck.width * game.deck.depth - width * depth) < 1e-7);
  for (const body of [game.bot, ...game.enemies]) {
    assert.ok(Math.abs(body.x) <= game.deck.width / 2 - body.radius + 1e-7);
    assert.ok(Math.abs(body.z) <= game.deck.depth / 2 - body.radius + 1e-7);
  }
});

test('a pulse breaks nearby drones, pays a group bonus and cannot fire again until charged', () => {
  const game = seeded();
  for (const [i, drone] of game.enemies.entries()) {
    drone.x = i < 2 ? 3 : 8;
    drone.z = 0;
  }
  game.pulse();
  assert.equal(game.cleared, 2);
  assert.equal(game.score, 300);
  assert.equal(game.bot.chargeIn, pilot.pulseDelay);
  game.enemies[0].x = 2;
  game.pulse();
  assert.equal(game.cleared, 2);
  run(game, pilot.pulseDelay + 0.05);
  assert.equal(game.bot.chargeIn, 0);
  game.pulse();
  assert.equal(game.bot.chargeIn, pilot.pulseDelay);
});

test('clearing the opening formation waits for reinforcements before offering upgrades', () => {
  const game = seeded();
  for (const drone of game.enemies) drone.x = drone.z = 0;
  game.pulse();
  assert.equal(game.enemies.length, 0);
  assert.equal(game.left, game.wave.count - game.wave.opening);
  assert.equal(game.phase, 'running');
  run(game, game.wave.interval + tick);
  assert.equal(game.enemies.length, 1);
  assert.ok(game.enemies[0].entry > 0);
  game.choose(2);
  assert.equal(game.bot.maxHull, pilot.hull);
});

test('one collision starts a grace period even when several drones overlap', () => {
  const game = seeded();
  game.start();
  for (const drone of game.enemies) {
    drone.x = 0.18;
    drone.z = 0;
  }
  run(game, 0.5);
  assert.equal(game.bot.hull, pilot.hull - 1);
  assert.ok(game.bot.grace > 0);
});

test('upgrade effects stack on the pilot and leave the original settings intact', () => {
  const game = seeded();
  const bot = game.bot;
  bot.hull = 1;
  for (const upgrade of upgrades) upgrade.apply(bot);
  assert.equal(bot.maxHull, pilot.hull + 1);
  assert.equal(bot.hull, bot.maxHull);
  assert.ok(bot.pulseRadius > pilot.pulseRadius);
  assert.ok(bot.pulseDelay < pilot.pulseDelay);
  assert.ok(bot.shotDelay < pilot.shotDelay);
  const next = seeded();
  assert.equal(next.bot.hull, pilot.hull);
  assert.equal(next.bot.shotDelay, pilot.shotDelay);
});

test('a warning stays still and gives the pilot time to leave before the strike', () => {
  for (const evading of [false, true]) {
    const game = seeded(1.9, [{ ...formation, strikeEvery: 5 }]);
    game.setWave();
    game.enemies = [];
    game.spawned = game.wave.count;
    game.strikeIn = 0;
    game.step(tick);
    assert.equal(game.danger.x, 0);
    run(game, strike.warning / 2, Number(evading));
    assert.equal(game.danger.x, 0);
    assert.equal(game.bot.hull, pilot.hull);
    run(game, strike.warning / 2 + tick);
    assert.equal(game.danger, null);
    assert.equal(game.bot.hull, pilot.hull - Number(!evading));
  }
});

// Play actual rounds with only movement, pulse and upgrade inputs.
for (const aspect of [1.86, 0.56]) {
  test('a moving pilot can clear every wave at aspect ' + aspect, () => {
    const game = seeded(aspect, waves);
    const seen = new Set();
    for (let i = 0; i < 90 / tick; i++) {
      if (game.phase === 'won' || game.phase === 'lost') break;
      if (game.phase === 'upgrade') {
        const t = game.time;
        run(game, 1, 1, 1);
        assert.equal(game.time, t);
        game.choose(1);
      }
      const bot = game.bot;
      const nearby = game.enemies.filter(drone =>
        !drone.entry && Math.hypot(drone.x - bot.x, drone.z - bot.z) < bot.pulseRadius);
      if (!bot.chargeIn && nearby.length >= 2) game.pulse();
      for (const enemy of game.enemies) seen.add(enemy.type);
      game.step(tick, game.time % 3 < 1.5 ? 1 : -1, 0);
    }
    assert.equal(game.phase, 'won');
    assert.equal(game.destroyed, waves.reduce((sum, wave) => sum + wave.count, 0));
    const expected = waves.flatMap(wave => wave.pattern.slice(0, wave.count));
    assert.deepEqual(seen, new Set(expected));
    const score = game.score;
    game.pulse();
    run(game, 5);
    assert.equal(game.score, score);
  });
}

test('inaction can cost all hull slots and a new patrol resets the score', () => {
  const game = seeded(1.9, [{ ...formation, count: 40, strikeEvery: 3 }]);
  game.start();
  run(game, 80);
  assert.equal(game.phase, 'lost');
  assert.equal(game.bot.hull, 0);
  assert.ok(game.score > 0);
  const fresh = new Patrol(game.deck);
  assert.equal(fresh.score, 0);
  assert.equal(fresh.bot.hull, pilot.hull);
  assert.equal(fresh.round, 0);
});
