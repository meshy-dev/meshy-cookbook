import { Flight, FlightKeys, course, formatTime, missionText, rating } from './flight.js';
import { World } from './world.js';
import { paintSky } from './sky.js';
import { Effects } from './effects.js';
import { Sound } from './sound.js';
import { snapshot } from './postcard.js';
import { settings, titleLines } from './settings.js';

const title = document.title;
const lines = titleLines(title);
const $ = (id) => document.getElementById(id);
const game = $('game'),
  canvas = $('world'),
  overlay = $('overlay');
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const keys = new FlightKeys(),
  directions = ['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowRight', 'ArrowLeft', 'ArrowUp', 'ArrowDown'];
// A new game's score and sound preference are independent of this example.
const storagePrefix = title === 'Pip’s Fuel Run' ? 'pfr.1.' : 'game.' + title + '.';
const store = {
  read(key) {
    try {
      return localStorage.getItem(storagePrefix + key);
    } catch {
      return null;
    }
  },
  save(key, value) {
    try {
      localStorage.setItem(storagePrefix + key, String(value));
    } catch {}
  },
};
const sound = new Sound(store.read('sound') !== 'off');
const fx = new Effects($('fx'), reduced);
let world,
  run,
  ready = false,
  clock = 0,
  last = 0,
  frameID = 0,
  screen = '',
  pilotFrom = '',
  fileBusy = false;
let selected = '',
  pointer = null,
  noticeUntil = 0,
  prevDigit = '',
  shownTime = '',
  customLabel = '';
// Retain personal bests from the original course when speeds match.
const recordKey = [
  'best.classic',
  settings.speed,
  settings.boostMultiplier,
  settings.boostSeconds,
  settings.rechargeSeconds,
].join('.');
let best = Number(store.read(recordKey)) || Infinity;
const focusGame = () => canvas.focus({ preventScroll: true });
const track = (node, x, y) => {
  node.style.left = x + 'px';
  node.style.top = y + 'px';
};
const icon = (node, id) => node.querySelector('use').setAttribute('href', '#i-' + id);
const show = (id, on) => {
  const el = $(id),
    hidden = !on;
  if (el.hidden !== hidden) el.hidden = hidden;
};
const label = (node, value) => {
  if (node.textContent !== value) node.textContent = value;
};

function updateTitle() {
  const logo = document.querySelector('.logo');
  const measure = document.createElement('canvas').getContext('2d');
  measure.font = '100px Lilita, sans-serif';
  logo.querySelectorAll('span').forEach((line, i) => {
    const text = lines[i];
    line.textContent = line.dataset.type = text;
    line.hidden = !text;
    const limit = i === 0 ? 440 : 430;
    line.style.setProperty('--fit', Math.min(1, limit / measure.measureText(text).width));
  });
  logo.setAttribute('aria-label', title);
  game.setAttribute('aria-label', title);
}

function showSound() {
  const title = sound.on ? 'Mute sound' : 'Unmute sound';
  $('audio').title = title;
  $('audio').setAttribute('aria-label', title);
  icon($('audio'), sound.on ? 'sound' : 'muted');
}
function toast(message, duration = 1.7) {
  $('message').textContent = message;
  show('message', true);
  noticeUntil = clock + duration;
}
function updateMission() {
  $('count').textContent = run.count;
  $('fuel').setAttribute('aria-label', run.count + ' of 3 fuel cells');
  [...$('cells').children].forEach((n, i) => n.classList.toggle('full', i < run.count));
  $('goal').textContent = missionText(run.count);
  $('goal').classList.toggle('ready', run.count === 3);
}
function event(name, index) {
  sound.play(name, run.count);
  if (name === 'cell') {
    updateMission();
    show('message', false);
    const { x, y } = run.layout.cells[index];
    fx.burst(x, y, run.layout.unit);
  } else if (name === 'boost') {
    fx.burst(run.position.x, run.position.y, run.layout.unit * 0.62, true);
  } else if (name === 'empty') {
    const n = 3 - run.count;
    toast('Find ' + n + ' more fuel cell' + (n === 1 ? '' : 's') + ' first');
  } else if (name === 'dock') {
    game.classList.add('launch');
    show('message', false);
    keys.clear();
    pointer = null;
    const record = Math.round(run.time * 100) < Math.round(best * 100);
    if (record) {
      best = run.time;
      store.save(recordKey, best);
    }
    const stars = rating(run.time, settings);
    $('finish').textContent = formatTime(run.time);
    $('record').textContent = record ? 'New personal best!' : 'Personal best  ' + formatTime(best);
    $('medal').textContent =
      stars === 3
        ? 'Three stars! All three cells delivered.'
        : 'Finish in ' +
          (stars === 2 ? settings.goldTime : settings.silverTime) +
          's for ' +
          (stars + 1) +
          ' stars. Each cell recharges Boost.';
    [...$('podium').children].forEach((s, i) => s.classList.toggle('earned', i < stars));
  } else if (name === 'won') {
    showPanel('win');
  }
}

function showPanel(next) {
  if (fileBusy) return;
  keys.clear();
  pointer = null;
  if (next === 'pause') $('photo').textContent = 'Save snapshot';
  if (next === 'pilot') {
    pilotFrom = screen;
    customLabel = '';
    show('fileError', false);
    updatePilot();
  }
  screen = next;
  if (!next) {
    if (overlay.open) overlay.close();
    last = performance.now();
    focusGame();
    requestRender();
    return;
  }
  show('winPanel', next === 'win');
  show('pilotPanel', next === 'pilot');
  show('pausePanel', next === 'pause');
  show('podium', next === 'win');
  show('close', next !== 'win');
  $('panelTitle').textContent = {
    pause: 'Flight paused',
    pilot: 'Change pilot',
    win: 'Liftoff!',
  }[next];
  $('caption').textContent = next === 'win' ? rating(run.time, settings) + ' OF 3 STARS' : title;
  $('pauseMission').textContent = missionText(run.count) + (run.count === 0 ? '.' : '');
  overlay.classList.toggle('victory', next === 'win');
  if (!overlay.open) overlay.showModal();
  overlay.scrollTop = 0;
  $({ pause: 'resume', pilot: 'openFile', win: 'replay' }[next]).focus({
    preventScroll: true,
  });
}
function leave() {
  if (fileBusy) return;
  if (screen === 'pilot') showPanel(pilotFrom);
  else if (screen === 'pause') showPanel('');
}
function canDrive() {
  return ready && !screen && (run.status === 'ready' || run.status === 'flying');
}
function reset() {
  run.reset();
  fx.reset();
  prevDigit = '';
  noticeUntil = 0;
  game.classList.remove('launch');
  show('countdown', false);
  show('message', false);
  show('ping', false);
  updateMission();
  showPanel('');
}
function pause() {
  if (canDrive()) showPanel('pause');
}
function updatePilot() {
  const active = !!selected;
  $('filename').textContent = selected || settings.pilot;
  $('fileState').textContent = active ? 'Your robot is loaded' : 'Sample robot';
  $('fileInfo').classList.toggle('active', active);
  $('pilot').classList.toggle('custom', active);
  icon($('fileInfo'), active ? 'check' : 'robot');
  $('pilot').title = active ? 'Change pilot · ' + selected : 'Change pilot';
  $('pilotLabel').textContent = active ? 'My robot' : 'Change pilot';
  $('defaultPilot').textContent = 'Use ' + settings.pilot;
  $('fly').textContent = pilotFrom === 'pause' ? 'Back to pause' : 'Back to game';
  show('defaultPilot', active);
}
async function swap(file) {
  if (fileBusy) return;
  fileBusy = true;
  for (const id of ['close', 'openFile', 'defaultPilot', 'fly']) $(id).disabled = true;
  show('fileError', false);
  $('fileState').textContent = 'Opening…';
  $('fileInfo').classList.remove('active');
  icon($('fileInfo'), 'robot');
  try {
    if (file && (!/\.glb$/i.test(file.name) || file.size > 40 * 1024 * 1024))
      throw Error('File type or size');
    await world.setPilot(file);
    selected = file ? file.name : '';
    customLabel = selected ? 'Pilot loaded · ' + selected : 'Flying with ' + settings.pilot;
    paint();
  } catch {
    $('fileError').textContent =
      'Couldn’t open that file. Choose a self-contained .glb up to 40 MB. Your previous pilot is still here.';
    show('fileError', true);
    customLabel = '';
  } finally {
    updatePilot();
    fileBusy = false;
    for (const id of ['close', 'openFile', 'defaultPilot', 'fly']) $(id).disabled = false;
    if (!$('fileError').hidden) {
      $('fileState').textContent = 'Still using';
      $('fileInfo').classList.remove('active');
      icon($('fileInfo'), 'robot');
      $('openFile').focus();
    } else $('fly').focus();
  }
}

for (const id of ['pilot', 'pilotPause']) $(id).onclick = () => showPanel('pilot');
$('openFile').onclick = () => $('file').click();
$('file').onchange = () => {
  const file = $('file').files[0];
  $('file').value = '';
  if (file) swap(file);
};
$('defaultPilot').onclick = () => swap(null);
$('fly').onclick = () => {
  leave();
  if (customLabel && !screen) toast(customLabel);
  customLabel = '';
};
$('close').onclick = leave;
overlay.oncancel = (e) => {
  e.preventDefault();
  leave();
};
$('resume').onclick = leave;
$('pause').onclick = pause;
$('replay').onclick = reset;
$('again').onclick = reset;
$('retry').onclick = () => location.reload();
$('photo').onclick = async () => {
  const b = $('photo');
  b.disabled = true;
  try {
    await snapshot({
      sky: $('sky'),
      world: canvas,
      fx: $('fx'),
      render: paint,
      layout: run.layout,
      lines,
    });
    b.textContent = 'Snapshot saved';
  } catch {
    b.textContent = 'Couldn’t save. Try again.';
  } finally {
    b.disabled = false;
  }
};
$('audio').onclick = () => {
  sound.set(!sound.on);
  showSound();
  store.save('sound', sound.on ? 'on' : 'off');
  focusGame();
};
function boost() {
  if (!canDrive()) return;
  sound.unlock();
  run.boost();
  focusGame();
}
$('boost').onclick = boost;
canvas.addEventListener('pointerdown', (e) => {
  if (!e.isPrimary || e.button !== 0 || !canDrive()) return;
  e.preventDefault();
  sound.unlock();
  focusGame();
  pointer = e.pointerId;
  canvas.setPointerCapture(pointer);
  keys.clear();
  run.flyTo(e.clientX, e.clientY);
});
canvas.addEventListener('pointermove', (e) => {
  if (e.pointerId === pointer && canDrive()) run.flyTo(e.clientX, e.clientY);
});
canvas.addEventListener('lostpointercapture', () => {
  pointer = null;
});
canvas.addEventListener('pointercancel', () => {
  pointer = null;
  if (run) run.stop();
});
window.addEventListener('keydown', (e) => {
  if (e.metaKey || e.ctrlKey || e.altKey || !ready) return;
  if (screen) {
    if (e.code === 'KeyP' && screen === 'pause' && !e.repeat) leave();
    return;
  }
  if (!canDrive()) return;
  if (e.code === 'Escape' || e.code === 'KeyP') {
    e.preventDefault();
    if (!e.repeat) pause();
    return;
  }
  if (e.code === 'Space' && e.target.tagName !== 'BUTTON') {
    e.preventDefault();
    if (!e.repeat) boost();
    return;
  }
  if (!directions.includes(e.code)) return;
  e.preventDefault();
  sound.unlock();
  pointer = null;
  keys.press(e.code);
  focusGame();
});
window.addEventListener('keyup', (e) => keys.release(e.code));
window.addEventListener('blur', () => {
  keys.clear();
  pointer = null;
});
document.addEventListener('visibilitychange', () => {
  if (document.hidden && run?.status === 'flying') pause();
  last = performance.now();
});

function resize() {
  const l = course(game.clientWidth, game.clientHeight);
  const ratio = Math.min(
    2,
    window.devicePixelRatio || 1,
    Math.sqrt(4000000 / (l.width * l.height)),
  );
  if (run) run.resize(l);
  else run = new Flight(l, settings, event);
  const sparks = paintSky($('sky'), l, ratio);
  fx.resize(l, ratio, sparks);
  world.resize(l, ratio);
  if (ready) paint();
}

function paint() {
  const pose = world.render(run, clock, reduced);
  fx.draw(run, pose, clock);
  const l = run.layout;
  const start = run.status === 'ready',
    home = run.count === 3 && run.status === 'flying';
  show('guide', start || home);
  if (start || home) {
    label($('guide'), start ? 'YOU' : 'DOCK');
    $('guide').classList.toggle('home', home);
    const X = start ? pose.px : l.ship.x,
      Y = start ? pose.py - l.unit * pose.size * 0.61 : l.ship.y - l.unit * 1.26 * pose.big;
    track($('guide'), X, Y);
  }
  const movingTo = run.target && run.status === 'flying';
  show('ping', !!movingTo);
  if (movingTo) track($('ping'), run.target.x, run.target.y);
  if (clock >= noticeUntil) show('message', false);
  const time = formatTime(run.time);
  if (shownTime !== time) {
    $('timer').textContent = time;
    shownTime = time;
  }
  const progress = run.cooldown / Math.max(settings.rechargeSeconds, settings.boostSeconds);
  $('boost').querySelector('.charge').style.transform = 'scaleX(' + progress + ')';
  $('boost').classList.toggle('armed', run.boostQueued);
  label(
    $('boost').querySelector('span'),
    run.boostQueued
      ? 'Ready'
      : progress > 0
        ? Math.max(0.1, run.cooldown).toFixed(1) + 's'
        : 'Boost',
  );
  if (run.status === 'launching') {
    const t = run.launchTime;
    const digit =
      t < 0.42 ? '' : t < 0.92 ? '3' : t < 1.42 ? '2' : t < 1.92 ? '1' : t < 2.56 ? 'GO!' : '';
    if (digit !== prevDigit) {
      show('countdown', !!digit);
      $('countdown').textContent = digit;
      if (digit) sound.play(digit === 'GO!' ? 'launch' : 'tick');
      prevDigit = digit;
    }
  }
}

function requestRender() {
  if (!frameID) frameID = requestAnimationFrame(frame);
}
function frame(now) {
  frameID = 0;
  if (screen || !ready) return;
  const delta = Math.max(0, Math.min(0.1, (now - last) * 0.001));
  last = now;
  clock += delta;
  // Short physics steps prevent tunnelling through pickups during a boost.
  for (let left = delta; left > 1e-8; left -= 1 / 120) {
    const dt = Math.min(left, 1 / 120);
    const [x, y] = keys.step(dt);
    run.step(dt, x, y);
  }
  paint();
  if (!screen) requestRender();
}
function fail(error) {
  ready = false;
  if (overlay.open) overlay.close();
  show('splash', true);
  show('retry', true);
  $('splash').querySelector('.spinner').hidden = true;
  $('loadMessage').textContent =
    'The 3D scene could not start. Open Play.html in a browser with WebGL 2 and hardware acceleration enabled.';
  console.error(error);
}
async function start() {
  updateTitle();
  document.fonts.ready.then(updateTitle);
  showSound();
  world = new World(canvas);
  canvas.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
    fail('WebGL context lost');
  });
  await world.init();
  resize();
  window.addEventListener('resize', () => {
    if (ready) resize();
  });
  updateMission();
  ready = true;
  last = performance.now();
  paint();
  show('splash', false);
  requestRender();
}
start().catch(fail);
