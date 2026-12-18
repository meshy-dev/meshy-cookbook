import { createWorld } from './world.js';
import { newRace, advance, formatTime, result } from './race.js';
import { tuning, gates } from './course.js';
import { createEffects } from './effects.js';
import { createAudio } from './audio.js';

const $ = id => document.getElementById(id);
const game = $('game');
const stage = $('stage');
const audio = createAudio();
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const effects = createEffects($('effects'), reduced);
const prefix = document.title + '.' + tuning.length + '.' + tuning.target + '.';
const read = key => { try { return localStorage.getItem(prefix + key); } catch { return null; } };
const save = (key, value) => { try { localStorage.setItem(prefix + key, value); } catch {} };

let race = newRace();
let world, last, frameId, clock = 0;
let impactUntil = 0, noticeUntil = 0;
let sound = read('sound') !== 'off';
let best = Number(read('time')) || Infinity;
const keys = new Set();
const touches = new Map();
let drag;
const slots = gates.map(() => $('scoreboard').appendChild(document.createElement('i')));
document.querySelectorAll('.target').forEach(node => node.textContent = tuning.target);

function showSound() {
  const label = sound ? 'Mute sound' : 'Unmute sound';
  $('sound').title = label;
  $('sound').setAttribute('aria-label', label);
  $('sound').querySelector('use').setAttribute('href', sound ? '#volume' : '#mute');
  audio.update(race, sound);
}

function clearInput() {
  keys.clear();
  touches.clear();
  drag = null;
  for (const id of ['left', 'right']) $(id).classList.remove('pressed');
}

function setPhase(phase) {
  clearInput();
  race.phase = phase;
  game.dataset.phase = phase;
  const finished = phase === 'finished';
  const modal = phase === 'paused' || finished;
  $('start').hidden = phase !== 'ready';
  $('hud').hidden = $('pause').hidden = phase !== 'racing';
  $('sound').hidden = modal;
  $('overlay').hidden = !modal;
  audio.update(race, sound);
  if (modal) {
    $('headline').textContent = finished ? result(race) : 'Paused';
    $('summary').textContent = finished
      ? race.gates + ' of ' + gates.length + ' gates · ' + formatTime(race.time)
        + '\n' + (race.gates >= tuning.target ? 'Best streak · ' + race.longest : 'Hit ' + tuning.target + ' teal gates to win.')
      : 'Steer with ← →, A D or a sideways drag.\nTeal gates boost you. Red barriers slow you.';
    $('best').hidden = !finished || !Number.isFinite(best);
    $('best').textContent = 'Best winning time · ' + formatTime(best);
    $('resume').querySelector('span').textContent = finished ? 'Race again' : 'Resume';
    $('again').hidden = finished;
    $('resume').focus({ preventScroll: true });
  } else {
    stage.focus({ preventScroll: true });
  }
  last = undefined;
  redraw();
}

function start() {
  if (!world) return;
  if (sound) audio.unlock();
  impactUntil = noticeUntil = clock = 0;
  race = newRace();
  for (const slot of slots) slot.className = '';
  $('goal').textContent = ' / ' + tuning.target + ' gates';
  effects.burst('boost', -1);
  setPhase('racing');
  if (sound) audio.play('start');
}

function resume() {
  if (race.phase === 'paused') setPhase('racing');
  else if (race.phase === 'finished') start();
}

function pause() {
  if (race.phase === 'racing') setPhase('paused');
}

function event(name, index) {
  if (name === 'finish') {
    const won = race.gates >= tuning.target;
    if (won && race.time < best) {
      best = race.time;
      save('time', String(best));
    }
    if (sound) audio.play(won ? 'finish' : 'retry');
    setPhase('finished');
    return;
  }
  if (name === 'boost' || name === 'hit') effects.burst(name, race.time);
  if (name === 'boost' || name === 'miss') slots[index].className = name === 'boost' ? 'pass' : 'miss';
  if (race.gates >= tuning.target) $('goal').textContent = ' gates ✓';
  if (name === 'hit') impactUntil = clock + 0.33;
  if (sound) audio.play(name, race.streak);
  noticeUntil = clock + 0.95;
  $('feedback').classList.toggle('warn', name !== 'boost');
  $('feedback').textContent = name === 'hit' ? 'Barrier! Slowdown'
    : name === 'miss' ? 'Gate missed'
    : race.gates === tuning.target ? 'Target met!'
    : race.streak > 1 ? 'Streak × ' + race.streak : 'Boost!';
}

function updateHUD() {
  $('time').textContent = formatTime(race.time);
  $('speed').textContent = Math.round(race.speed * 3.6);
  $('count').textContent = race.gates;
  $('needle').style.transform = 'scaleX(' + race.speed / tuning.topSpeed + ')';
  $('distance').style.transform = 'scaleX(' + race.distance / tuning.length + ')';
  $('feedback').hidden = clock >= noticeUntil;
  game.classList.toggle('boost', race.boost > 0);
  game.classList.toggle('impact', clock < impactUntil);
  game.classList.toggle('qualified', race.gates >= tuning.target);
}

function steering() {
  if (drag) return Math.max(-1, Math.min(1, (drag.target - race.x) * 0.8));
  const left = keys.has('KeyA') || keys.has('ArrowLeft') || [...touches.values()].includes('left');
  const right = keys.has('KeyD') || keys.has('ArrowRight') || [...touches.values()].includes('right');
  return Number(right) - Number(left);
}

function redraw() {
  if (!frameId && world) frameId = requestAnimationFrame(frame);
}

function frame(stamp) {
  frameId = 0;
  const dt = last === undefined ? 0 : Math.min(0.12, (stamp - last) / 1000);
  last = stamp;
  if (race.phase === 'ready' || race.phase === 'racing') clock += dt;
  if (race.phase === 'racing') {
    advance(race, dt, { steer: steering() }, event);
    updateHUD();
    audio.update(race, sound);
  }
  world.draw(race, clock);
  effects.draw(race);
  if (race.phase === 'racing' || (race.phase === 'ready' && !reduced)) redraw();
}

$('go').onclick = $('again').onclick = start;
$('resume').onclick = resume;
$('pause').onclick = pause;
$('sound').onclick = () => {
  sound = !sound;
  save('sound', sound ? 'on' : 'off');
  if (sound) audio.unlock();
  showSound();
  if (race.phase === 'racing') stage.focus({ preventScroll: true });
};
window.addEventListener('blur', pause);
document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });
window.addEventListener('resize', () => { world?.resize(); redraw(); });
window.addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  if (['ArrowLeft', 'ArrowRight', 'KeyA', 'KeyD'].includes(e.code)) {
    e.preventDefault();
    if (race.phase === 'ready' && !e.repeat) start();
    if (race.phase === 'racing') keys.add(e.code);
  }
  if (e.repeat) return;
  if (e.code === 'Escape' || e.code === 'KeyP') {
    if (race.phase === 'paused') resume();
    else pause();
  }
  if ((e.code === 'Space' || e.code === 'Enter') && e.target.tagName !== 'BUTTON') {
    e.preventDefault();
    if (race.phase === 'ready') start();
    else resume();
  }
});
window.addEventListener('keyup', e => keys.delete(e.code));

for (const id of ['left', 'right']) {
  const button = $(id);
  button.onpointerdown = e => {
    if (race.phase !== 'racing') return;
    button.setPointerCapture(e.pointerId);
    touches.set(e.pointerId, id);
    button.classList.add('pressed');
  };
  button.onlostpointercapture = e => {
    touches.delete(e.pointerId);
    if (![...touches.values()].includes(id)) button.classList.remove('pressed');
  };
}

stage.onpointerdown = e => {
  if (race.phase !== 'racing' || drag) return;
  stage.setPointerCapture(e.pointerId);
  drag = { id: e.pointerId, start: e.clientX, from: race.x, target: race.x };
};
stage.onpointermove = e => {
  if (drag?.id !== e.pointerId) return;
  drag.target = drag.from + (e.clientX - drag.start) * 2 * tuning.lane / Math.min(420, innerWidth * 0.63);
};
stage.onlostpointercapture = e => { if (e.pointerId === drag?.id) drag = null; };

function fail(message) {
  $('start').hidden = true;
  $('error').hidden = false;
  $('error').textContent = message;
  race.phase = 'error';
  clearInput();
  if (frameId) cancelAnimationFrame(frameId);
  frameId = 0;
  world = null;
  audio.update(race, false);
  for (const id of ['sound', 'pause', 'hud', 'overlay']) $(id).hidden = true;
}

stage.addEventListener('webglcontextlost', () => {
  fail('Graphics were interrupted. Reload the page to race again.');
});

showSound();
createWorld(stage, $('sky'), reduced).then(view => {
  world = view;
  $('go').disabled = false;
  $('go').querySelector('span').textContent = 'Start race';
  redraw();
}).catch(error => {
  console.error(error);
  fail('Open Play.html in a browser with WebGL 2 and hardware acceleration enabled. If you replaced the model, check assets/hero.glb and rebuild.');
});
