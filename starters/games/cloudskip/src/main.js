import { start, jump, step } from './run.js';
import { tuning, stars, bells } from './course.js';
import { World } from './world.js';
import { Sound } from './sound.js';

const byId = (id) => document.getElementById(id);
const sound = new Sound();
const menu = byId('menu');
const hint = byId('hint');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const inputs = new Map();
let world, game, hintTime, previous, elapsed;
const held = (action) => [...inputs.values()].includes(action);

function showHint(text, duration = Infinity) {
  hint.hidden = false;
  hint.textContent = text;
  hintTime = duration;
}
function counters() {
  byId('bells').textContent = game.rung + ' / ' + bells.length;
  byId('stars').textContent = game.collected.size + ' / ' + stars.length;
}
function reset() {
  game = start();
  world.reset();
  counters();
  showHint('Jump right to ring all ' + bells.length + ' bells →');
  elapsed = 0;
  previous = performance.now();
}
function setInput(id, action) {
  if (action) {
    if (!game || menu.open || game.state === 'won') return;
    sound.unlock();
    if (action === 'jump' && !held('jump')) jump(game);
    inputs.set(id, action);
    if (game.state === 'ready') hint.hidden = true;
  } else inputs.delete(id);
  for (const name of ['left', 'right', 'jump']) byId(name).classList.toggle('pressed', held(name));
}
function openMenu(won = false) {
  if (!game || menu.open) return;
  inputs.clear();
  setInput(null, null);
  menu.classList.toggle('won', won);
  byId('title').textContent = won ? 'Bells away!' : 'Paused';
  const controls = matchMedia('(pointer: coarse)').matches
    ? 'Hold ← or → to move. Tap ↑ with your other thumb to jump.'
    : 'Move with ← → or A D. Jump with Space or ↑.';
  byId('message').textContent = won
    ? `All ${bells.length} bells in ${game.time.toFixed(1)} seconds.\n` +
      `${game.collected.size} of ${stars.length} stars · ${game.falls} ${game.falls === 1 ? 'fall' : 'falls'}`
    : controls + ' Ring each bell to save your place. Stars are a bonus.';
  byId('resume').hidden = won;
  byId('restart').textContent = won ? 'Play again' : 'Restart';
  menu.returnValue = '';
  menu.showModal();
  byId(won ? 'restart' : 'resume').focus();
}
menu.addEventListener('cancel', (e) => {
  if (game.state === 'won') e.preventDefault();
});
menu.addEventListener('close', () => {
  if (menu.returnValue === 'restart') reset();
  previous = performance.now();
  byId('game').focus();
});
byId('pause').onclick = () => openMenu();
function toggleSound() {
  sound.enabled = !sound.enabled;
  byId('audio').setAttribute('aria-pressed', String(sound.enabled));
  sound.unlock();
  sound.tone(790, 0.2);
}
byId('audio').onclick = (event) => {
  toggleSound();
  if (event.detail > 0) byId('game').focus();
};

const bindings = {
  ArrowLeft: 'left',
  KeyA: 'left',
  ArrowRight: 'right',
  KeyD: 'right',
  Space: 'jump',
  ArrowUp: 'jump',
  KeyW: 'jump',
};
window.addEventListener('keydown', (e) => {
  if (!game || e.altKey || e.ctrlKey || e.metaKey) return;
  if (e.code === 'KeyM' && !e.repeat) toggleSound();
  if (menu.open) return;
  if (e.code === 'Escape' || e.code === 'KeyP') {
    e.preventDefault();
    openMenu();
    return;
  }
  if (e.code === 'KeyR' && !e.repeat) {
    inputs.clear();
    setInput(null, null);
    reset();
    return;
  }
  if (!bindings[e.code] || (e.code === 'Space' && e.target.matches('button:focus-visible'))) return;
  e.preventDefault();
  if (!e.repeat) {
    byId('game').focus();
    setInput(e.code, bindings[e.code]);
  }
});
window.addEventListener('keyup', (e) => setInput(e.code, null));
for (const action of ['left', 'right', 'jump']) {
  const button = byId(action);
  button.addEventListener('pointerdown', (event) => {
    if (!game || event.button !== 0) return;
    event.preventDefault();
    button.setPointerCapture(event.pointerId);
    setInput(event.pointerId, action);
  });
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
    button.addEventListener(type, (event) => setInput(event.pointerId, null));
  }
  button.addEventListener('contextmenu', (event) => event.preventDefault());
  button.addEventListener('click', (event) => {
    if (game && event.detail === 0) {
      const id = Symbol(action);
      setInput(id, action);
      setTimeout(() => setInput(id, null), 170);
    }
  });
}
window.addEventListener('resize', () => {
  world?.resize();
  if (game && menu.open) world.draw(game, 0);
});
window.addEventListener('blur', () => {
  inputs.clear();
  if (game?.state === 'running') openMenu();
});

function onEvent(event) {
  sound.play(event, game.rung);
  world.event(event, game);
  if (event === 'star' || event === 'bell') counters();
  if (event === 'bell') showHint('Bell ' + game.rung + ' · Checkpoint saved', 1.4);
  if (event === 'fall')
    showHint(game.rung ? 'Back at bell ' + game.rung : 'Jump before the edge!', 1.1);
  if (event === 'win') {
    hint.hidden = true;
    openMenu(true);
  }
}

function frame(now) {
  const dt = Math.max(0, Math.min(0.09, (now - previous) / 1000));
  previous = now;
  if (!menu.open) {
    hintTime -= dt;
    if (hintTime <= 0) hint.hidden = true;
    elapsed += dt;
    const direction = Number(held('right')) - Number(held('left'));
    while (elapsed >= tuning.step) {
      step(game, direction).forEach(onEvent);
      elapsed -= tuning.step;
    }
    world.draw(game, reduced.matches && game.state === 'ready' ? 0 : dt);
  }
  requestAnimationFrame(frame);
}

async function boot() {
  world = new World(byId('world'), byId('sky'));
  await world.init();
  reset();
  requestAnimationFrame(frame);
}
boot().catch((error) => {
  console.error(error);
  byId('game').hidden = true;
  byId('error').hidden = false;
  byId('error').textContent =
    'The sky could not load. Open Play.html in a browser with WebGL 2 enabled. If you changed the model, check assets/hero.glb and rebuild.';
});
