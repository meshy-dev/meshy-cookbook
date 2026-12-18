import { gardens } from './gardens.js';
import { flowers, route, step, readGarden } from './puzzle.js';
import { View } from './view.js';
import { chime } from './sound.js';

const byId = id => document.getElementById(id);
const canvas = byId('board');
const sound = chime();
const touchMode = matchMedia('(pointer: coarse), (max-width: 759px)');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const buttons = Object.fromEntries([...document.querySelectorAll('[data-move]')]
  .map(button => [button.dataset.move, button]));
const keys = {
  w: 'up', a: 'left', s: 'down', d: 'right',
  arrowup: 'up', arrowleft: 'left', arrowdown: 'down', arrowright: 'right',
};

let view, level, board, state;
let history = [], queue = [], motion = null;
let hover = null, hint = null, noticeTimer, stranded = false;
let records = {};
try { records = JSON.parse(localStorage.getItem('mosslight.best')) || {}; } catch { /* Optional. */ }

function start(index) {
  level = index;
  board = readGarden(gardens[index].rows);
  view.level(board, gardens[index], index);
  byId('number').textContent = 'Garden ' + (level + 1) + ' / ' + gardens.length;
  byId('name').textContent = gardens[index].name;
  restart();
}

function restart() {
  history = [];
  state = board.start;
  stranded = false;
  clearAction();
}

const won = () => flowers(board, state) === board.soil.length;
const plural = n => n + (n === 1 ? ' move' : ' moves');

function update() {
  const count = flowers(board, state);
  const complete = won();
  byId('moves').textContent = plural(history.length);
  byId('flowers').textContent = count + ' / ' + board.soil.length;
  byId('undo').disabled = history.length === 0;
  byId('hint').disabled = complete;
  byId('guide').classList.toggle('won', complete);
  byId('controls').hidden = complete;
  byId('next').hidden = !complete;
  byId('next').textContent = level + 1 < gardens.length ? 'Next garden →' : 'Play again';
  for (const button of Object.values(buttons)) button.disabled = complete;
  const pos = id => {
    const { x, z } = board.tiles[id];
    return 'row ' + (z + 1) + ', column ' + (x + 1);
  };
  byId('description').textContent = 'Gardener at ' + pos(state.player) + '. Seeds at '
    + state.seeds.map(pos).join(' and ') + '. Soil at ' + board.soil.map(pos).join(' and ')
    + '. ' + count + ' in bloom.';
  say();
}

function say(message) {
  clearTimeout(noticeTimer);
  if (message) noticeTimer = setTimeout(() => say(), 2600);
  const goal = board.soil.length === 1
    ? 'Push the seed onto the glowing ring.'
    : 'Push a seed onto each glowing ring.';
  const all = level === gardens.length - 1 && gardens.every(garden => records[garden.name]);
  const result = all ? 'All gardens in bloom!' : 'Garden in bloom!';
  byId('instruction').textContent = message || (won() ? result : stranded ? 'Seed stuck. Undo your last push.' : goal);
  byId('controls').textContent = touchMode.matches ? 'Tap a tile or swipe to move' : 'Tap a tile or use the arrow keys';
}

function clearHint() {
  hint = null;
  for (const button of [...Object.values(buttons), byId('undo')]) button.classList.remove('recommended');
  byId('hint').lastChild.textContent = 'Hint';
}

function clearAction() {
  hover = motion = null;
  view.petals.scatter(null);
  queue = [];
  clearHint();
  update();
}

function undo() {
  if (!history.length) return;
  state = history.pop();
  stranded = route(board, state) === null;
  clearAction();
  sound.play(440, 330);
}

function assist() {
  if (won()) return;
  if (hint) {
    command(hint);
    return;
  }
  queue = [];
  const solution = route(board, state);
  if (!solution) {
    byId('undo').classList.add('recommended');
    say('No route left. Undo or reset.');
    return;
  }
  hint = solution[0];
  buttons[hint].classList.add('recommended');
  byId('hint').lastChild.textContent = 'Step';
  clearTimeout(noticeTimer);
  const push = state.seeds.includes(board.tiles[state.player].neighbors[hint]);
  const arrow = { up: 'up-right', right: 'down-right', down: 'down-left', left: 'up-left' };
  const direction = touchMode.matches ? arrow[hint] : hint + ' with ' + buttons[hint].textContent.trim();
  byId('instruction').textContent = (push ? 'Push ' : 'Move ') + direction + '.';
  byId('controls').textContent = touchMode.matches ? 'Tap Step to try it' : 'Choose Step or press H again to try it';
}

// Store snapshots for instant undo. Queue taps or quick keys during a short hop.
function move(direction) {
  const next = step(board, state, direction);
  clearHint();
  if (!next) {
    queue = [];
    say();
    const target = board.tiles[state.player].neighbors[direction];
    if (state.seeds.includes(target)) say(board.soil.includes(target)
      ? 'Flowers stay where they bloom.' : 'That seed needs a clear path.');
    sound.play(165);
    return;
  }
  const pushed = state.seeds !== next.seeds;
  const bloomed = flowers(board, next) > flowers(board, state);
  motion = { before: state, direction, start: performance.now(), duration: reduced.matches ? 50 : 205 };
  if (bloomed) {
    const planted = next.seeds.find(tile => board.soil.includes(tile) && !state.seeds.includes(tile));
    view.petals.scatter(board.tiles[planted], motion.start + motion.duration);
  }
  history.push(state);
  state = next;
  hover = null;
  if (pushed) stranded = route(board, state) === null;
  if (won()) {
    queue = [];
    const name = gardens[level].name;
    records[name] = Math.min(records[name] || Infinity, history.length);
    try { localStorage.setItem('mosslight.best', JSON.stringify(records)); } catch { /* Session only. */ }
    sound.play(523, 659, 784, 988, 1047);
  } else if (bloomed) sound.play(523, 659, 784);
  else if (pushed) sound.play(392, 523);
  else sound.play(history.length % 2 ? 294 : 330);
  update();
}

function command(direction) {
  if (won()) return;
  if (motion) {
    if (queue.length < 2) queue.push(direction);
  } else move(direction);
}

function tap(index) {
  if (won() || index === null) return;
  if (state.seeds.includes(index)) {
    const entry = Object.entries(board.tiles[state.player].neighbors).find(([, id]) => id === index);
    if (entry) command(entry[0]);
    else say(board.soil.includes(index) ? 'This flower is planted.' : 'Walk beside a seed to push it.');
    return;
  }
  queue = route(board, state, index) || [];
  if (!queue.length && index !== state.player) say('No clear path to that tile.');
  else if (!motion && queue.length) move(queue.shift());
}

function choose() {
  const list = byId('levels');
  list.replaceChildren();
  gardens.forEach((garden, index) => {
    const button = document.createElement('button');
    button.textContent = (index + 1) + '. ' + garden.name;
    if (records[garden.name]) {
      const best = document.createElement('small');
      best.textContent = plural(records[garden.name]);
      button.append(best);
    }
    if (level === index) button.setAttribute('aria-current', 'true');
    button.onclick = () => {
      byId('picker').close();
      if (level !== index) start(index);
    };
    list.append(button);
  });
  byId('picker').showModal();
}

function connect() {
  for (const [direction, button] of Object.entries(buttons)) button.onclick = () => command(direction);
  byId('hint').onclick = assist;
  byId('undo').onclick = undo;
  byId('reset').onclick = restart;
  byId('next').onclick = () => start((level + 1) % gardens.length);
  byId('help').onclick = () => byId('how').showModal();
  byId('choose').onclick = choose;
  byId('audio').onclick = () => {
    const enabled = sound.toggle();
    const label = enabled ? 'Mute sound' : 'Enable sound';
    byId('audio').setAttribute('aria-label', label);
    byId('audio').title = label + ' (M)';
    byId('audio').querySelector('use').setAttribute('href', enabled ? '#audio-on' : '#audio-off');
  };
  for (const close of document.querySelectorAll('.close'))
    close.onclick = () => close.closest('dialog').close();

  window.addEventListener('keydown', event => {
    if (event.ctrlKey || event.metaKey || event.altKey || document.querySelector('dialog[open]')) return;
    const key = event.key.toLowerCase();
    if (keys[key]) {
      event.preventDefault();
      if (!event.repeat || !queue.length) command(keys[key]);
      return;
    }
    if (event.repeat) return;
    const id = { h: 'hint', z: 'undo', r: 'reset', m: 'audio', '?': 'help' }[key];
    if (id) byId(id).click();
    if (won() && key === 'enter' && !event.target.closest('button')) byId('next').click();
  });

  let touch;
  canvas.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0) return;
    touch = { x: event.clientX, y: event.clientY };
    canvas.setPointerCapture(event.pointerId);
  });
  canvas.addEventListener('pointermove', event => {
    if (event.pointerType !== 'mouse' || won()) return;
    hover = view.pick(event.clientX, event.clientY, state);
    canvas.style.cursor = hover !== null ? 'pointer' : 'default';
  });
  canvas.addEventListener('pointerleave', () => { hover = null; });
  canvas.addEventListener('pointercancel', () => { touch = null; });
  canvas.addEventListener('pointerup', event => {
    if (!touch || !event.isPrimary) return;
    const dx = event.clientX - touch.x, dy = event.clientY - touch.y;
    touch = null;
    if (Math.hypot(dx, dy) >= 21) command(view.swipe(dx, dy));
    else tap(view.pick(event.clientX, event.clientY, state));
  });
  window.addEventListener('resize', () => view.resize());
  touchMode.addEventListener('change', () => {
    if (hint) {
      clearHint();
      assist();
    } else say();
  });
}

function frame(time) {
  if (motion && time - motion.start >= motion.duration) {
    const planted = flowers(board, state) !== flowers(board, motion.before);
    if (!planted || reduced.matches || time - motion.start > motion.duration + 350) motion = null;
    if (!motion && queue.length) move(queue.shift());
  }
  const target = hint ? board.tiles[state.player].neighbors[hint] : motion || won() ? null : hover;
  view.draw(state, motion, target, time, reduced.matches);
  requestAnimationFrame(frame);
}

async function boot() {
  view = new View(canvas, byId('sky'), byId('frame'));
  await view.load();
  start(0);
  connect();
  requestAnimationFrame(frame);
}
boot().catch(error => {
  console.error(error);
  document.querySelector('main').hidden = true;
  byId('error').hidden = false;
});
