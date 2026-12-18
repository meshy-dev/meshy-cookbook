import { test } from 'node:test';
import assert from 'node:assert/strict';
import { start, aim, fire, tick, next, retry } from '../src/game.js';
import { advance, launch, config } from '../src/physics.js';
import { routes } from '../src/routes.js';

function flight(game) {
  fire(game);
  for (let i = 0; i <= config.timeLimit / config.step + 1 && game.mode === 'flying'; i++) tick(game);
  assert.notEqual(game.mode, 'flying');
}
test('every route has a legal shot that delivers a stamp, including after replay', () => {
  const g = start();
  for (const [i, route] of routes.entries()) {
    assert.equal(g.round, i);
    assert.equal(g.mode, 'aim');
    aim(g, route.hint);
    flight(g);
    assert.equal(g.mode, 'delivered', route.name);
    assert.equal(g.stamps, i + 1, route.name);
    assert.equal(g.shots, i + 1);
    next(g);
  }
  assert.deepEqual(g, start());
});

test('prediction and real flight agree on both hits and misses', () => {
  const g = start();
  for (const [i, route] of routes.entries()) {
    g.round = i;
    for (const angle of [-55, -32, -10, 0, 20, 35, 55, route.hint.angle]) {
      aim(g, { angle, power: route.hint.power });
      const preview = g.preview;
      flight(g);
      assert.deepEqual(g.ship, preview.ship);
      assert.ok(preview.points.length > 0);
      retry(g);
    }
  }
});

test('a miss keeps the settings and only a delivery banks a stamp', () => {
  const g = start();
  aim(g, { angle: 0, power: 43 });
  flight(g);
  assert.equal(g.mode, 'miss');
  assert.equal(g.ship.status, 'bumped');
  assert.equal(g.stamps, 0);
  next(g);
  assert.equal(g.round, 0);
  retry(g);
  assert.equal(g.power, 43);
  assert.equal(g.angle, 0);
  aim(g, routes[0].hint);
  flight(g);
  retry(g);
  flight(g);
  assert.equal(g.stamps, 1);
  assert.equal(g.shots, 3);
});

test('a launch locks out accidental second taps', () => {
  const g = start();
  aim(g, { angle: 92, power: 2 });
  assert.equal(g.angle, config.maxAngle);
  assert.equal(g.power, config.minPower);
  fire(g);
  aim(g, routes[0].hint);
  fire(g);
  assert.equal(g.shots, 1);
  assert.equal(g.angle, config.maxAngle);
});

test('an empty stage has constant velocity and a miss at the edge', () => {
  const route = { from: { x: 8, y: 10 }, gate: { x: 86, y: 42 }, planets: [] };
  const ship = launch(route, { angle: 0, power: 50 });
  for (let i = 0; i < 120; i++) advance(route, ship);
  assert.ok(Math.abs(ship.x - 38) < 0.001);
  assert.equal(ship.y, 10);
  for (let i = 0; i < 300; i++) advance(route, ship);
  assert.equal(ship.status, 'lost');
});
