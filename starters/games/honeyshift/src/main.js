import { hives } from './gardens.js';
import { filled, route, step, readHive } from './puzzle.js';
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
  q: 'nw', w: 'up', e: 'ne', a: 'sw', s: 'down', d: 'se',
  arrowup: 'up', arrowleft: 'sw', arrowdown: 'down', arrowright: 'se',
};
const arrows = { nw: 'up-left', up: 'up', ne: 'up-right', sw: 'down-left', down: 'down', se: 'down-right' };
const hive = hives[0];
let view, board, state;
let history = [], queue = [], motion = null;
let hover = null, hint = null, noticeTimer, stranded = false;
let best;
try { best = Number(localStorage.getItem('honeyshift.best')) || null; } catch { /* Optional. */ }

function start() {
  board = readHive(hive.rows);
  view.level(board, hive);
  byId('name').textContent = hive.name;
  restart();
}

function restart() {
  history = [];
  state = board.start;
  stranded = false;
  clearAction();
}

const won = () => filled(board, state) === board.cells.length;
const plural = n => n + (n === 1 ? ' move' : ' moves');

function update() {
  const count = filled(board, state);
  const complete = won();
  byId('moves').textContent = plural(history.length);
  byId('filled').textContent = count + ' / ' + board.cells.length;
  byId('undo').disabled = history.length === 0;
  byId('hint').disabled = complete;
  byId('guide').classList.toggle('won', complete);
  byId('controls').hidden = complete;
  byId('next').hidden = !complete;
  byId('number').textContent = best ? 'Best · ' + plural(best) : 'The apiary';
  for (const button of Object.values(buttons)) button.disabled = complete;
  const pos = id => {
    const { q, r } = board.tiles[id];
    return 'row ' + (r + 1) + ', column ' + (q + 1);
  };
  byId('description').textContent = 'Beekeeper at ' + pos(state.player) + '. Nectar at '
    + state.drops.map(pos).join(' and ') + '. Cells at ' + board.cells.map(pos).join(' and ')
    + '. ' + count + ' filled.';
  say();
}

function say(message) {
  clearTimeout(noticeTimer);
  if (message) noticeTimer = setTimeout(() => say(), 2600);
  const goal = 'Push a drop into each glowing cell.';
  const result = 'Hive full in ' + plural(history.length) + '!';
  byId('instruction').textContent = message || (won() ? result : stranded ? 'Drop stuck. Undo your last push.' : goal);
  byId('controls').textContent = touchMode.matches ? 'Tap a cell or swipe to fly' : 'Tap a cell or fly with Q W E  /  A S D';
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
  const target = board.tiles[state.player].neighbors[hint];
  const push = state.drops.includes(target) && !board.cells.includes(target);
  const direction = arrows[hint] + (touchMode.matches ? '' : ' with ' + buttons[hint].textContent.trim());
  byId('instruction').textContent = (push ? 'Push ' : 'Fly ') + direction + '.';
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
    if (state.drops.includes(target)) say('That drop needs a clear path.');
    sound.play(165);
    return;
  }
  const pushed = state.drops !== next.drops;
  const sealed = filled(board, next) > filled(board, state);
  motion = { before: state, direction, start: performance.now(), duration: reduced.matches ? 50 : 205 };
  if (sealed) {
    const capped = next.drops.find(tile => board.cells.includes(tile) && !state.drops.includes(tile));
    view.petals.scatter(board.tiles[capped], motion.start + motion.duration);
  }
  history.push(state);
  state = next;
  hover = null;
  if (pushed) stranded = route(board, state) === null;
  if (won()) {
    queue = [];
    best = Math.min(best || Infinity, history.length);
    try { localStorage.setItem('honeyshift.best', best); } catch { /* Session only. */ }
    sound.play(523, 659, 784, 988, 1047);
  } else if (sealed) sound.play(523, 659, 784);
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
  if (state.drops.includes(index) && !board.cells.includes(index)) {
    const entry = Object.entries(board.tiles[state.player].neighbors).find(([, id]) => id === index);
    if (entry) command(entry[0]);
    else say('Fly beside a drop to push it.');
    return;
  }
  queue = route(board, state, index) || [];
  if (!queue.length && index !== state.player) say('No clear path to that tile.');
  else if (!motion && queue.length) move(queue.shift());
}

function connect() {
  for (const [direction, button] of Object.entries(buttons)) button.onclick = () => command(direction);
  byId('hint').onclick = assist;
  byId('undo').onclick = undo;
  byId('reset').onclick = restart;
  byId('next').onclick = restart;
  byId('help').onclick = () => byId('how').showModal();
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
      const dir = event.shiftKey && key === 'arrowleft' ? 'nw'
        : event.shiftKey && key === 'arrowright' ? 'ne' : keys[key];
      if (!event.repeat || !queue.length) command(dir);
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
    const capped = filled(board, state) !== filled(board, motion.before);
    if (!capped || reduced.matches || time - motion.start > motion.duration + 350) motion = null;
    if (!motion && queue.length) move(queue.shift());
  }
  const target = hint ? board.tiles[state.player].neighbors[hint] : motion || won() ? null : hover;
  view.draw(state, motion, target, time, reduced.matches);
  requestAnimationFrame(frame);
}

async function boot() {
  view = new View(canvas, byId('sky'), byId('frame'));
  await view.load();
  start();
  connect();
  requestAnimationFrame(frame);
}
boot().catch(error => {
  console.error(error);
  document.querySelector('main').hidden = true;
  byId('error').hidden = false;
});
