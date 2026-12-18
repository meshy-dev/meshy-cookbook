// World units are independent of the viewport. The x axis always runs from
// sender to receiver, even when the board rotates upright on a phone.
export const config = {
  width: 100,
  height: 52,
  step: 1 / 120,
  timeLimit: 7,
  radius: 1.04,
  stampRadius: 3.3,
  gateRadius: 4.25,
  minAngle: -55,
  maxAngle: 55,
  minPower: 20,
  maxPower: 100,
};

export function launch(route, aim) {
  const theta = (aim.angle * Math.PI) / 180;
  const speed = 13 + 0.34 * aim.power;
  return {
    ...route.from,
    vx: speed * Math.cos(theta),
    vy: speed * Math.sin(theta),
    time: 0,
    stamp: false,
    status: 'flying',
  };
}

const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

// One semi-implicit Euler step. A planet's pull is mu / distance².
// The same function drives live flight, preview dots, hints and tests.
export function advance(route, ship) {
  if (ship.status !== 'flying') return;
  const dt = config.step;
  for (const p of route.planets) {
    const dx = p.x - ship.x,
      dy = p.y - ship.y;
    const factor = p.mu / Math.max(1, dx * dx + dy * dy) ** 1.5;
    ship.vx += dx * factor * dt;
    ship.vy += dy * factor * dt;
  }
  ship.x += ship.vx * dt;
  ship.y += ship.vy * dt;
  ship.time += dt;
  if (route.stamp && distance(ship, route.stamp) < config.stampRadius) ship.stamp = true;
  if (distance(ship, route.gate) < config.gateRadius) ship.status = 'delivered';
  else if (route.planets.some((p) => distance(ship, p) < p.r + config.radius)) ship.status = 'bumped';
  else if (ship.x < 0 || ship.y < 0 || ship.x > config.width || ship.y > config.height)
    ship.status = 'lost';
  else if (ship.time >= config.timeLimit) ship.status = 'timeout';
}

// Sample an arc at a regular distance for easy-to-read dots, even near a planet.
export function predict(route, aim) {
  const ship = launch(route, aim),
    points = [{ x: ship.x, y: ship.y }];
  while (ship.status === 'flying') {
    advance(route, ship);
    if (distance(ship, points.at(-1)) >= 1.45) points.push({ x: ship.x, y: ship.y });
  }
  return { points, ship };
}
