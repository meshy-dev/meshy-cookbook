// Pure, fixed-step rules. The renderer never decides whether a jump landed.
import { tuning as t, islands, bells, stars, height } from './course.js';

export function start() {
  return {
    state: 'ready',
    time: 0,
    x: t.spawn,
    y: islands[0].top,
    vx: 0,
    vy: 0,
    facing: 1,
    floor: 0,
    coyote: t.coyote,
    buffer: 0,
    collected: new Set(),
    rung: 0,
    falls: 0,
    respawn: 0,
  };
}

export function jump(game) {
  game.buffer = t.buffer;
}

function resetToBell(game) {
  const checkpoint = bells[game.rung - 1] || islands[0];
  Object.assign(game, {
    x: checkpoint.bell ?? t.spawn,
    y: height(checkpoint, game.time),
    vx: 0,
    vy: 0,
    facing: 1,
    floor: islands.indexOf(checkpoint),
    coyote: t.coyote,
    buffer: 0,
    respawn: 0.28,
  });
  game.falls++;
}

// Pass -1, 0 or 1 for direction. Effects are returned to the view as events.
export function step(game, direction = 0) {
  if (game.state === 'won' || (game.state === 'ready' && !direction && !game.buffer)) return [];
  const dt = t.step;
  game.state = 'running';
  game.time += dt;
  if (game.respawn > 0) {
    game.respawn = Math.max(0, game.respawn - dt);
    return [];
  }
  const events = [];
  if (direction) game.facing = Math.sign(direction);
  const change = t.acceleration * dt;
  game.vx += Math.max(-change, Math.min(change, direction * t.speed - game.vx));
  const grounded = game.floor >= 0;
  game.coyote = grounded ? t.coyote : Math.max(0, game.coyote - dt);
  const previousY = game.y;
  if (grounded) game.y = height(islands[game.floor], game.time);
  if (game.buffer > 0 && game.coyote > 0) {
    game.vy = t.jump;
    game.coyote = game.buffer = 0;
    events.push('jump');
  }
  game.buffer = Math.max(0, game.buffer - dt);
  game.x = Math.max(islands[0].left + 0.5, game.x + game.vx * dt);
  game.vy -= t.gravity * dt;
  game.y += game.vy * dt;
  game.floor = -1;
  // One-way platforms. Compare against the old and new surfaces of each lift.
  if (game.vy <= 0) {
    for (const [i, p] of islands.entries()) {
      if (game.x < p.left - t.edge || game.x > p.right + t.edge) continue;
      const top = height(p, game.time);
      if (previousY >= height(p, game.time - dt) - 0.001 && game.y <= top + 0.001) {
        if (!grounded) events.push('land');
        game.y = top;
        game.floor = i;
        game.vy = 0;
        break;
      }
    }
  }

  if (game.y < t.fallLimit) {
    resetToBell(game);
    return ['fall'];
  }
  stars.forEach(({ x, y }, i) => {
    if (!game.collected.has(i) && Math.hypot(x - game.x, y - game.y - 0.72) < 0.84) {
      game.collected.add(i);
      events.push('star');
    }
  });
  const target = bells[game.rung];
  if (game.x >= target.bell - 0.5 && game.x <= target.right && game.y >= target.top - 0.01) {
    game.rung++;
    events.push('bell');
    if (game.rung === bells.length) {
      game.state = 'won';
      events.push('win');
    }
  }
  return events;
}
