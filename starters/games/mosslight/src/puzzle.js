// The puzzle knows nothing about Three.js. Each tile has a row-major number.
// A state is just the gardener's tile and a list of seed tiles. Keep old states for undo.
export const directions = {
  up: [0, -1], right: [1, 0], down: [0, 1], left: [-1, 0],
};

export function readGarden(rows) {
  const width = rows[0]?.length;
  if (!width || rows.some(row => row.length !== width)) throw Error('Check the row widths.');
  const map = rows.join('');
  if (/[^@o+. #]/.test(map)) throw Error('Unknown tile. Check the key in gardens.js.');
  const positions = symbol => [...map].flatMap((cell, i) => cell === symbol ? [i] : []);
  const players = positions('@'), soil = positions('+'), seeds = positions('o');
  if (players.length !== 1 || !seeds.length || seeds.length !== soil.length)
    throw Error('Use one gardener and an equal, nonzero number of seeds and soil rings.');

  const tiles = [...map].map((symbol, index) => {
    const x = index % width, z = Math.floor(index / width);
    const neighbors = {};
    for (const [direction, [dx, dz]] of Object.entries(directions)) {
      const nx = x + dx, nz = z + dz, next = nz * width + nx;
      if (nx >= 0 && nx < width && nz >= 0 && nz < rows.length && '.@o+'.includes(map[next]))
        neighbors[direction] = next;
    }
    return { x, z, symbol, neighbors };
  });
  return { width, height: rows.length, tiles, soil, start: { player: players[0], seeds } };
}

export function flowers(board, state) {
  return state.seeds.filter(tile => board.soil.includes(tile)).length;
}

// Push at most one seed. When planted, a flower stays in place.
export function step(board, state, direction) {
  const target = board.tiles[state.player].neighbors[direction];
  if (target === undefined) return null;
  const seed = state.seeds.indexOf(target);
  if (seed < 0) return { player: target, seeds: state.seeds };
  const beyond = board.tiles[target].neighbors[direction];
  if (board.soil.includes(target) || beyond === undefined || state.seeds.includes(beyond)) return null;
  const seeds = state.seeds.slice();
  seeds[seed] = beyond;
  return { player: target, seeds };
}

// Breadth-first search returns a shortest sequence. Tap-to-walk never pushes.
// A hint may push and treats identical seeds as interchangeable to save work.
export function route(board, state, destination) {
  const solving = destination === undefined;
  const key = ({ player, seeds }) => player + '/' + seeds.slice().sort().join(',');
  const queue = [{ state, moves: [] }];
  const seen = new Set([key(state)]);
  for (let head = 0; head < queue.length; head++) {
    const { state, moves } = queue[head];
    if (solving ? flowers(board, state) === board.soil.length : state.player === destination)
      return moves;
    for (const direction of Object.keys(directions)) {
      const next = step(board, state, direction);
      if (!next || (!solving && next.seeds !== state.seeds)) continue;
      const id = key(next);
      if (seen.has(id)) continue;
      seen.add(id);
      queue.push({ state: next, moves: [...moves, direction] });
    }
  }
  return null;
}
