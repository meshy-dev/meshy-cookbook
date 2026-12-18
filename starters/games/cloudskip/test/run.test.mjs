import test from 'node:test';
import assert from 'node:assert/strict';
import { jump, start, step } from '../src/run.js';
import { bells, islands, stars } from '../src/course.js';

test('idle time does not count and releasing a key brakes', () => {
  const g = start();
  for (let i = 0; i < 60; i++) step(g);
  assert.equal(g.time, 0);
  for (let i = 0; i < 30; i++) step(g, 1);
  for (let i = 0; i < 22; i++) step(g);
  assert.equal(g.vx, 0);
  assert.ok(g.x > 1);
});

test('edge forgiveness permits one late jump and no flying', () => {
  const g = start();
  while (g.floor === 0) step(g, 1);
  for (let n = 0; n < 5; n++) step(g, 1);
  jump(g);
  assert.ok(step(g, 1).includes('jump'));
  jump(g);
  assert.ok(!step(g, 1).includes('jump'));
});

test('a buffered press triggers as soon as the player lands', () => {
  const g = start();
  jump(g);
  step(g);
  while (g.y > 0.5 || g.vy > 0) step(g);
  jump(g);
  const events = [];
  for (let i = 0; i < 14; i++) events.push(...step(g));
  assert.deepEqual(events, ['land', 'jump']);
});

test('a continuous run can reach all bells with real movement and jumps', () => {
  const g = start();
  for (let i = 0; i < 2000 && g.state !== 'won'; i++) {
    if (g.floor >= 0 && g.x > islands[g.floor].right - 0.66) jump(g);
    step(g, 1);
  }
  assert.equal(g.state, 'won');
  assert.equal(g.rung, bells.length);
  assert.equal(g.falls, 0);
  assert.ok(g.collected.size >= stars.length / 2);
  const finalTime = g.time;
  step(g, -1);
  assert.equal(g.time, finalTime);
  assert.equal(start().collected.size, 0);
});

test('falling restores the latest bell and never grants duplicate stars', () => {
  const g = start();
  for (let i = 0; i < 700 && !g.falls; i++) {
    if (!g.rung && g.floor >= 0 && g.x > islands[g.floor].right - 0.66) jump(g);
    step(g, 1);
  }
  assert.equal(g.rung, 1);
  assert.equal(g.falls, 1);
  assert.equal(g.x, bells[0].bell);
  assert.ok(g.collected.size);
  const count = g.collected.size;
  for (let i = 0; i < 45; i++) step(g);
  assert.equal(g.collected.size, count);
});
