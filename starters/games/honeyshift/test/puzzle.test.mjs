import test from 'node:test';
import assert from 'node:assert/strict';
import { hives } from '../src/gardens.js';
import { filled, readHive, route, step } from '../src/puzzle.js';

for (const hive of hives) {
  test(hive.name + ' has a playable solution', () => {
    const board = readHive(hive.rows);
    const solution = route(board, board.start);
    assert.ok(solution?.length, 'A drop cannot reach a cell.');
    let state = board.start;
    for (const direction of solution) {
      assert.ok(filled(board, state) < board.cells.length);
      state = step(board, state, direction);
      assert.ok(state);
    }
    assert.equal(filled(board, state), board.cells.length);
    assert.deepEqual(route(board, state), []);
    assert.equal(filled(board, board.start), 0);
  });
}

test('Clover Hollow can be solved in ten moves by flying over a sealed cell', () => {
  const board = readHive(hives[0].rows);
  const path = 'se se down sw up up down down nw nw'.split(' ');
  assert.equal(route(board, board.start).length, path.length);
  let state = board.start;
  let crossed = false;
  for (const direction of path) {
    state = step(board, state, direction);
    assert.ok(state);
    if (state.drops.includes(state.player)) crossed = true;
  }
  assert.ok(crossed);
  assert.equal(filled(board, state), 3);
});

test('a cell has six neighbors, with no wrapping or flight into flowers or air', () => {
  const board = readHive(['.#.', '.@.', 'o +']);
  const left = step(board, board.start, 'nw');
  assert.equal(step(board, left, 'nw'), null);
  assert.equal(step(board, board.start, 'down'), null);
  assert.equal(step(board, board.start, 'up'), null);
  const open = readHive(['...', '.@.', 'o.+']);
  assert.equal(Object.keys(open.tiles[open.start.player].neighbors).length, 6);
});

test('sealing a cell preserves the previous state and opens a path over it', () => {
  const board = readHive(['@o+.']);
  const previous = structuredClone(board.start);
  const sealed = step(board, board.start, 'se');
  assert.deepEqual(board.start, previous);
  assert.deepEqual(sealed, { player: 1, drops: [2] });
  assert.deepEqual(step(board, sealed, 'se'), {player: 2, drops: [2]});
  assert.deepEqual(route(board, sealed, 3), ['se', 'se']);
});

test('loose and sealed drops both block the next push', () => {
  const board = readHive(['@oo++']);
  assert.equal(step(board, board.start, 'se'), null);
  assert.equal(route(board, board.start), null);
  assert.equal(step(board, {player: 1, drops: [2,3]}, 'se'), null);
});

test('tapping never pushes, and a stranded drop never gives a false hint', () => {
  const board = readHive(['@o+', '...']);
  assert.equal(route(board, board.start, 2).length, 3);
  assert.deepEqual(route(board, board.start), ['se']);
  assert.equal(route(board, board.start, 1), null);
  assert.equal(route(board, { player: 1, drops: [0] }), null);
});

test('invalid maps give readable errors', () => {
  assert.throws(() => readHive(['@o', '+']), /width/);
  assert.throws(() => readHive(['@o?+']), /Unknown/);
  for (const row of ['@oo+', '@@o+', '@..', '.+o']) assert.throws(() => readHive([row]), /beekeeper/);
});
