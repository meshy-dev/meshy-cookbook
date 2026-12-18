// Browser-free game rules. The renderer and tests share this exact simulation.
import { gates, barriers, bend, tuning as t } from './course.js';

const clamp = (x, min, max) => Math.max(min, Math.min(max, x));
const objects = [
  ...gates.map(([d, lane], i) => ({ type: 'gate', d, x: lane * t.lane, i })),
  ...barriers.map(([d, lane], i) => ({ type: 'barrier', d, x: lane * t.lane, i })),
].sort((a, b) => a.d - b.d);

export function newRace() {
  return {
    phase: 'ready', time: 0, distance: 0, speed: 0, x: 0, sideSpeed: 0,
    boost: 0, streak: 0, longest: 0, gates: 0, collisions: 0, next: 0,
  };
}

export function result(race) {
  if (race.gates === gates.length) return 'Perfect sweep';
  if (race.gates >= t.target) return 'Race won';
  return 'Try again';
}

export function formatTime(seconds) {
  const ticks = Math.round(100 * seconds);
  const pad = n => String(n).padStart(2, '0');
  return Math.floor(ticks / 6000) + ':' + pad(Math.floor(ticks / 100) % 60) + '.' + pad(ticks % 100);
}

function cross(race, item, emit) {
  const error = Math.abs(race.x - item.x);
  if (item.type === 'gate') {
    if (error > t.gateRadius) {
      race.streak = 0;
      emit('miss', item.i);
      return;
    }
    race.gates++;
    race.streak++;
    race.longest = Math.max(race.longest, race.streak);
    race.boost = t.boostTime;
    race.speed = Math.min(t.topSpeed, race.speed + 12);
    emit('boost', item.i);
  } else if (error <= t.barrierRadius) {
    // A hit costs time, but never stops the run or traps the player.
    race.collisions++;
    race.boost = 0;
    race.streak = 0;
    race.speed *= 0.48;
    emit('hit', item.i);
  }
}

// Steering is continuous, from -1 (left) to +1 (right). Slice long frames
// so an object cannot be skipped or scored twice, even on a slow laptop.
export function advance(race, seconds, input, emit = () => {}) {
  if (race.phase !== 'racing') return;
  while (seconds > 0) {
    const dt = Math.min(seconds, 1 / 120);
    seconds -= dt;
    const target = race.boost > 0 ? t.topSpeed : t.speed;
    const delta = target - race.speed;
    race.speed += clamp(delta, -dt * 16, dt * (race.boost > 0 ? 30 : t.acceleration));
    race.boost = Math.max(0, race.boost - dt);

    // Assist with following the road. Tight bends still pull the racer outward.
    const slip = bend(race.distance) * race.speed * t.drift;
    const steer = clamp(input.steer, -1, 1) * t.sideSpeed;
    race.sideSpeed += (steer - slip - race.sideSpeed) * (1 - Math.exp(-13 * dt));
    const edge = t.halfRoad - 1.05;
    race.x = clamp(race.x + race.sideSpeed * dt, -edge, edge);
    if (Math.abs(race.x) === edge) race.sideSpeed = 0;

    const step = race.speed * dt;
    const travel = Math.min(step, t.length - race.distance);
    race.distance += travel;
    race.time += step > 0 ? dt * travel / step : dt;
    while (objects[race.next]?.d <= race.distance) cross(race, objects[race.next++], emit);
    if (race.distance >= t.length) {
      race.phase = 'finished';
      race.boost = 0;
      emit('finish');
      return;
    }
  }
}
