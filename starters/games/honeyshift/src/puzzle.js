// Axial hex coordinates (q, r). A flat-topped cell has six neighbors.
export const directions = {
  up: [0, -1], ne: [1, -1], se: [1, 0], down: [0, 1], sw: [-1, 1], nw: [-1, 0],
};
const spacing = Math.sqrt(3) / 2;
export function readHive(rows) {
  const width = rows[0]?.length;
  if (!width || rows.some(row => row.length !== width)) throw Error('Check the row widths.');
  const map = rows.join('');
  if (/[^@o+. #]/.test(map)) throw Error('Unknown tile. Check the key in gardens.js.');
  const positions = symbol => [...map].flatMap((cell, i) => cell === symbol ? [i] : []);
  const players = positions('@'), cells = positions('+'), drops = positions('o');
  if (players.length !== 1 || !drops.length || drops.length !== cells.length)
    throw Error('Use one beekeeper and an equal, nonzero number of nectar drops and empty cells.');
  const tiles = [...map].map((symbol, index) => {
    const q = index % width, r = Math.floor(index / width);
    const neighbors = {};
    for (const [direction, [dq, dr]] of Object.entries(directions)) {
      const nq = q + dq, nr = r + dr, next = nr * width + nq;
      if (nq >= 0 && nq < width && nr >= 0 && nr < rows.length && '.@o+'.includes(map[next]))
        neighbors[direction] = next;
    }
    return { q, r, x: q * spacing, z: r + q / 2, symbol, neighbors };
  });
  return { width, height: rows.length, tiles, cells, start: { player: players[0], drops } };
}

export function filled(board, state) {
  return state.drops.filter(tile => board.cells.includes(tile)).length;
}

// Nectar seals a cell. The beekeeper can fly across its cap, but a second drop cannot.
export function step(board, state, direction) {
  const target = board.tiles[state.player].neighbors[direction];
  if (target === undefined) return null;
  const drop = state.drops.indexOf(target);
  if (drop < 0 || board.cells.includes(target)) return { player: target, drops: state.drops };
  const beyond = board.tiles[target].neighbors[direction];
  if (beyond === undefined || state.drops.includes(beyond)) return null;
  const drops = state.drops.slice();
  drops[drop] = beyond;
  return { player: target, drops };
}

// Both tap-to-fly and shortest hints follow the same six-direction transition.
// A tap may cross a cap, but must never accidentally push a loose drop.
export function route(board, state, destination) {
  const solving = destination === undefined;
  const key = ({ player, drops }) => player + '/' + drops.slice().sort().join(',');
  const queue = [{ state, moves: [] }];
  const seen = new Set([key(state)]);
  for (let head = 0; head < queue.length; head++) {
    const { state, moves } = queue[head];
    if (solving ? filled(board, state) === board.cells.length : state.player === destination)
      return moves;
    for (const direction of Object.keys(directions)) {
      const next = step(board, state, direction);
      if (!next || (!solving && next.drops !== state.drops)) continue;
      const id = key(next);
      if (seen.has(id)) continue;
      seen.add(id);
      queue.push({ state: next, moves: [...moves, direction] });
    }
  }
  return null;
}
