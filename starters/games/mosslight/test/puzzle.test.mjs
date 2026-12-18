import test from 'node:test';
import assert from 'node:assert/strict';
import { gardens } from '../src/gardens.js';
import { flowers, readGarden, route, step } from '../src/puzzle.js';

for (const garden of gardens) {
  test(garden.name + ' has a playable solution', () => {
    const board = readGarden(garden.rows);
    const solution = route(board, board.start);
    assert.ok(solution?.length, 'A seed cannot reach the soil.');
    let state = board.start;
    for (const direction of solution) {
      assert.ok(flowers(board, state) < board.soil.length);
      state = step(board, state, direction);
      assert.ok(state);
    }
    assert.equal(flowers(board, state), board.soil.length);
    assert.deepEqual(route(board, state), []);
    assert.equal(flowers(board, board.start), 0);
  });
}

test('no wrapping into another row, jumping into the sky or walking through stone', () => {
  const board = readGarden([' #.', '.@.', 'o.+']);
  const left = step(board, board.start, 'left');
  assert.equal(step(board, left, 'left'), null);
  assert.equal(step(board, left, 'up'), null);
  assert.equal(step(board, board.start, 'up'), null);
});

test('pushing one seed changes a copy, and a planted flower cannot move', () => {
  const board = readGarden(['@o+.']);
  const previous = structuredClone(board.start);
  const planted = step(board, board.start, 'right');
  assert.deepEqual(board.start, previous);
  assert.deepEqual(planted, { player: 1, seeds: [2] });
  assert.equal(step(board, planted, 'right'), null);
});

test('two touching seeds cannot be pushed as a chain', () => {
  const board = readGarden(['@oo++']);
  assert.equal(step(board, board.start, 'right'), null);
  assert.equal(route(board, board.start), null);
});

test('walking to a tapped tile takes the shortest path without pushing', () => {
  const board = readGarden(['@o+', '...']);
  assert.deepEqual(route(board, board.start, 2), ['down', 'right', 'right', 'up']);
  assert.deepEqual(route(board, board.start), ['right']);
  assert.equal(route(board, board.start, 1), null);
});

test('a stranded seed ends the search without a false hint', () => {
  const board = readGarden(['..+', '.o@', '...']);
  const corner = step(board, board.start, 'left');
  assert.equal(route(board, corner), null);
});

test('a broken jam level explains how to fix its map', () => {
  assert.throws(() => readGarden(['@o', '+']), /width/);
  assert.throws(() => readGarden(['@o?+']), /Unknown/);
  for (const row of ['@oo+', '@@o+', '@..', '.+o']) assert.throws(() => readGarden([row]), /gardener/);
});
