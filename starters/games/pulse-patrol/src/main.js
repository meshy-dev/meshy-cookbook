import { Patrol } from './arena.js';
import { waves, upgrades } from './settings.js';
import { World } from './world.js';
import { Audio } from './audio.js';

const $ = id => document.getElementById(id);
const canvas = $('world');
const panel = $('panel');
const sound = new Audio();
let game, world, phase, best = 0, announceFor = 0, resized = false;
const recordKey = 'pulse-patrol.best';
try { best = Number(localStorage.getItem(recordKey)) || 0; } catch { /* Storage is optional. */ }

const held = new Set();
const movement = { x: 0, z: 0 };
const moves = ['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowLeft', 'ArrowDown', 'ArrowRight'];
let pointer, target;

function stopMoving() {
  held.clear();
  movement.x = movement.z = 0;
  pointer = target = null;
}

function steer() {
  if (target) {
    const dx = target.x - game.bot.x;
    const dz = target.z - game.bot.z;
    const distance = Math.hypot(dx, dz);
    if (distance > 0.09) {
      movement.x = dx / distance;
      movement.z = dz / distance;
      return;
    }
    if (pointer == null) target = null;
  }
  const down = (key, arrow) => Number(held.has(key) || held.has(arrow));
  movement.x = down('KeyD', 'ArrowRight') - down('KeyA', 'ArrowLeft');
  movement.z = down('KeyS', 'ArrowDown') - down('KeyW', 'ArrowUp');
}

function controls() {
  window.addEventListener('keydown', event => {
    if (event.altKey || event.metaKey || event.ctrlKey) return;
    const key = event.code;
    if (key === 'Escape' || key === 'KeyP') {
      event.preventDefault();
      if (!event.repeat) game.pause();
    } else if (game.phase === 'upgrade' && /^Digit[1-3]$/.test(key)) {
      if (!event.repeat) game.choose(Number(key.at(-1)) - 1);
    } else if (!panel.open && moves.includes(key)) {
      event.preventDefault();
      held.add(key);
      target = null;
      canvas.focus();
      sound.wake();
    } else if (!panel.open && key === 'Space' && event.target.tagName !== 'BUTTON') {
      event.preventDefault();
      if (!event.repeat) activatePulse();
    }
  });
  window.addEventListener('keyup', event => held.delete(event.code));
  canvas.addEventListener('pointerdown', event => {
    if (pointer != null || event.button !== 0) return;
    sound.wake();
    canvas.focus();
    canvas.setPointerCapture(event.pointerId);
    pointer = event.pointerId;
    target = game.destination(world.groundPoint(event.clientX, event.clientY));
    game.start();
  });
  canvas.addEventListener('pointermove', event => {
    if (pointer === event.pointerId) target = game.destination(world.groundPoint(event.clientX, event.clientY));
  });
  canvas.addEventListener('pointerup', event => {
    if (pointer === event.pointerId) pointer = null;
  });
  canvas.addEventListener('pointercancel', stopMoving);
  $('pauseGame').onclick = $('resume').onclick = () => game.pause();
  $('restart').onclick = $('replay').onclick = () => {
    world.reset();
    game = new Patrol(game.deck);
    announceFor = 0;
  };
  $('pulse').onclick = activatePulse;
  $('audio').onclick = () => {
    sound.toggle();
    const button = $('audio');
    button.title = sound.enabled ? 'Mute sound' : 'Enable sound';
    button.setAttribute('aria-label', button.title);
    button.setAttribute('aria-pressed', sound.enabled);
    button.querySelector('use').setAttribute('href', sound.enabled ? '#sound' : '#mute');
  };
  panel.addEventListener('cancel', event => event.preventDefault());
  function blur() {
    stopMoving();
    if (game.phase === 'running') game.pause();
  }
  window.addEventListener('blur', blur);
  document.addEventListener('visibilitychange', () => { if (document.hidden) blur(); });
}

function activatePulse() {
  sound.wake();
  game.pulse();
}

function text(id, value) {
  const node = $(id);
  if (node.textContent !== String(value)) node.textContent = value;
}

function score(value) {
  return String(value).padStart(6, '0');
}

function showPanel() {
  if (phase === game.phase) return;
  phase = game.phase;
  $('callout').hidden = phase !== 'ready';
  if (phase === 'ready' || phase === 'running') {
    if (panel.open) {
      panel.close();
      canvas.focus();
    }
    return;
  }
  stopMoving();
  sound.play(phase);
  $('pauseView').hidden = phase !== 'paused';
  $('finishView').hidden = phase !== 'won' && phase !== 'lost';
  $('choices').hidden = phase !== 'upgrade';
  if (phase === 'paused') {
    text('eyebrow', 'Wave ' + (game.round + 1) + ' / ' + waves.length);
    text('title', 'Patrol paused');
    text('summary', waves.length === 1 ? 'Clear the wave to win.' : 'Clear all ' + waves.length + ' waves to win.');
  } else if (phase === 'upgrade') {
    text('eyebrow', 'Wave ' + (game.round + 1) + ' clear');
    text('title', 'Power up');
    text('summary', 'Pick an upgrade to start wave ' + (game.round + 2) + '.');
  } else {
    text('eyebrow', 'Score ' + score(game.score));
    text('title', phase === 'won' ? 'Sector safe' : 'Hull breached');
    text('summary', phase === 'won' ? (waves.length === 1 ? 'You cleared the wave!' : 'You cleared all ' + waves.length + ' waves!') :
      'You reached wave ' + (game.round + 1) + '. Try pulsing when drones cluster.');
    if (game.score > best) {
      best = game.score;
      try { localStorage.setItem(recordKey, String(best)); } catch { /* Session best still works. */ }
    }
    text('record', game.destroyed + ' drones  ·  ' + game.time.toFixed(1) + 's  ·  Best ' + score(best));
  }
  if (!panel.open) panel.showModal();
  if (phase === 'paused') $('resume').focus();
  else if (phase === 'upgrade') $('choices').firstElementChild.focus();
  else $('replay').focus();
}

function hud() {
  const bot = game.bot;
  const slots = $('slots');
  if (slots.childElementCount !== bot.maxHull) {
    slots.replaceChildren(...Array.from({ length: bot.maxHull }, () => document.createElement('i')));
    $('hull').setAttribute('aria-valuemax', bot.maxHull);
  }
  $('hull').setAttribute('aria-valuenow', bot.hull);
  for (let i = 0; i < slots.children.length; i++) slots.children[i].classList.toggle('full', i < bot.hull);
  text('round', String(game.round + 1).padStart(2, '0'));
  text('rounds', String(waves.length).padStart(2, '0'));
  text('left', game.left);
  text('score', score(game.score));
  $('bar').style.transform = 'scaleX(' + game.left / game.wave.count + ')';
  $('damage').hidden = bot.grace < bot.hitGrace - 0.25;
  $('message').hidden = announceFor <= 0;
  $('pulse').setAttribute('aria-disabled', bot.chargeIn > 0);
  $('pulse').querySelector('.fill').style.transform = 'scaleX(' + (1 - bot.chargeIn / bot.pulseDelay) + ')';
  text('charge', bot.chargeIn > 0 ? (Math.ceil(bot.chargeIn * 10) / 10).toFixed(1) + 's' : 'Pulse');
}

function layout() {
  const top = Math.max($('hud').getBoundingClientRect().bottom, $('bar').getBoundingClientRect().bottom);
  const bottom = innerHeight - $('controls').getBoundingClientRect().top;
  const deck = world.resize(innerWidth, innerHeight, top + 4, bottom + 4);
  $('callout').style.top = (world.centerY - 1.67 * world.scale - 12) + 'px';
  target = null;
  resized = true;
  return deck;
}

function events() {
  for (const event of game.events) {
    world.effect(event);
    sound.play(event.type);
    if (event.type === 'warning') {
      announceFor = 1.3;
      text('message', 'Leave the orange circle');
    } else if (event.type === 'combo' || event.type === 'wave') {
      announceFor = 1.15;
      text('message', event.type === 'combo' ? event.kills + '× pulse  +' + event.bonus :
        'Wave ' + (game.round + 1) + (game.round === 1 ? '  ·  Dodge orange dashes' : '  ·  Watch for tanks'));
    }
  }
  game.events.length = 0;
}

const step = 1 / 90;
let previous = 0, elapsed = 0;
function frame(now) {
  const dt = Math.min((now - previous) / 1000, 0.1);
  previous = now;
  requestAnimationFrame(frame);
  if (panel.open && phase === game.phase && !resized) return;
  resized = false;
  elapsed += dt;
  while (elapsed >= step) {
    steer();
    game.step(step, movement.x, movement.z);
    elapsed -= step;
  }
  events();
  showPanel();
  announceFor -= dt;
  hud();
  world.draw(game, panel.open ? 0 : dt, movement);
}

async function init() {
  for (const [i, upgrade] of upgrades.entries()) {
    const button = document.createElement('button');
    button.innerHTML = '<svg aria-hidden="true"><use href="#' + upgrade.icon + '"/></svg>' +
      '<span><b></b><small></small></span><kbd>' + (i + 1) + '</kbd>';
    button.querySelector('b').textContent = upgrade.name;
    button.querySelector('small').textContent = upgrade.detail;
    button.onclick = () => game.choose(i);
    $('choices').append(button);
  }
  world = new World(canvas);
  await Promise.all([world.load(), document.fonts.ready]);
  game = new Patrol(layout());
  window.addEventListener('resize', () => { game.resize(layout()); });
  controls();
  $('loading').hidden = true;
  requestAnimationFrame(frame);
}

init().catch(error => {
  console.error(error);
  text('loading', 'Could not start Pulse Patrol. Use a browser with WebGL 2 enabled and the original Play.html.');
});
