import { aim, fire, next, retry, start, tick } from './game.js';
import { config } from './physics.js';
import { routes } from './routes.js';
import { Board } from './board.js';
import { Sound } from './sound.js';

const $ = (id) => document.getElementById(id);
const game = start();
const sound = new Sound();
const panel = $('panel');
const field = $('field');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const pad = (n) => String(n).padStart(2, '0');
const current = () => routes[game.round];
let board,
  last,
  elapsed = 0,
  ready = false,
  drag = null,
  usedHint = false;
const canAim = () => ready && !panel.open && ['aim', 'miss'].includes(game.mode);

function note(text, state = '') {
  $('note').textContent = text;
  $('note').dataset.state = state;
}
function update() {
  $('index').textContent = 'Route ' + pad(game.round + 1) + ' / ' + pad(routes.length);
  $('name').textContent = current().name;
  $('stamps').textContent = game.stamps + ' / ' + routes.length;
  $('stamps').setAttribute('aria-label', game.stamps + ' of ' + routes.length + ' bonus stamps');
  for (const id of ['angle', 'power']) {
    const slider = $(id);
    slider.min = config[id === 'angle' ? 'minAngle' : 'minPower'];
    slider.max = config[id === 'angle' ? 'maxAngle' : 'maxPower'];
    slider.value = game[id];
    slider.style.setProperty(
      '--value',
      ((game[id] - slider.min) / (slider.max - slider.min)) * 100 + '%',
    );
    $(id + 'Out').textContent =
      (id === 'angle' && game[id] > 0 ? '+' : '') + game[id] + (id === 'angle' ? '°' : '%');
    slider.disabled = game.mode === 'flying';
  }
  $('hint').disabled = game.mode === 'flying';
  $('launch').querySelector('span').textContent = game.mode === 'flying' ? 'Recall' : 'Launch';
  if (game.mode !== 'aim') return;
  const end = game.preview.ship;
  if (end.status === 'delivered') {
    note(
      (usedHint ? 'Hint applied · ' : '') +
        (end.stamp ? 'On course with a stamp!' : 'On course!') +
        ' Launch when ready.',
      'hit',
    );
  } else if (end.status === 'bumped') note('Planet ahead. Bend the dotted line around it.');
  else note('Drag to aim. Send the rocket through the mint gate.');
}

function fly() {
  if (!ready || panel.open) return;
  sound.unlock();
  if (game.mode === 'flying') {
    retry(game);
    update();
    return;
  }
  if (game.mode === 'miss') retry(game);
  fire(game);
  board.trail = [];
  elapsed = 0;
  last = performance.now();
  sound.play('launch');
  note('Mail in flight…');
  update();
}

function adjust(angle, power, isHint = false) {
  if (!canAim()) return;
  usedHint = isHint;
  aim(game, { angle, power });
  update();
}
function hint() {
  const shot = current().hint;
  adjust(shot.angle, shot.power, true);
}

function showPanel(finished = false) {
  if (panel.open || !ready) return;
  const final = game.round === routes.length - 1;
  if (finished) {
    $('postmark').textContent = 'Route ' + pad(game.round + 1) + ' · ' + current().name;
    $('title').textContent = final ? 'All mail delivered!' : 'Delivered!';
    $('message').textContent =
      (game.awarded ? 'Bonus stamp collected.' : 'You missed the bonus stamp.') +
      '\n' +
      game.stamps +
      ' of ' +
      routes.length +
      ' stamps · ' +
      game.shots +
      (game.shots === 1 ? ' launch' : ' launches');
    $('continue').textContent = final ? 'Play again' : 'Next route →';
    $('secondary').textContent = 'Retry this route';
  } else {
    $('postmark').textContent = 'Orbit Post · Flight manual';
    $('title').textContent = 'How to play';
    $('message').textContent =
      'Aim at the mint mail gate. Planets bend the dotted path. Fly over a stamp for a bonus.\n\nDrag to aim or use ← → for angle and ↑ ↓ for power. Space launches or recalls. H lines up a delivery.';
    $('continue').textContent = 'Back to flight';
    $('secondary').textContent = 'Restart all routes';
  }
  panel.showModal();
  $('continue').focus();
}
function closePanel(secondary) {
  if (game.mode === 'delivered') {
    if (secondary) retry(game);
    else next(game);
    usedHint = false;
  } else if (secondary) {
    Object.assign(game, start());
    usedHint = false;
  }
  panel.close();
  field.focus();
  last = performance.now();
  update();
}
$('continue').onclick = () => closePanel(false);
$('secondary').onclick = () => closePanel(true);
panel.addEventListener('cancel', (e) => {
  e.preventDefault();
  if (game.mode !== 'delivered') closePanel(false);
});
$('help').onclick = () => showPanel();
$('hint').onclick = hint;
$('launch').onclick = fly;
function toggleSound() {
  sound.enabled = !sound.enabled;
  $('audio').setAttribute('aria-pressed', String(sound.enabled));
  sound.unlock();
  sound.note(784, 0.16);
}
$('audio').onclick = toggleSound;
// Pointer users can launch with Space immediately after a click. A button
// reached with Tab keeps its usual Space and Enter keyboard behavior.
for (const id of ['audio', 'hint']) {
  $(id).addEventListener('click', (e) => {
    if (e.detail > 0) field.focus();
  });
}
for (const id of ['power', 'angle'])
  $(id).oninput = () => adjust(+$('angle').value, +$('power').value);
function point(event) {
  const angle = board.angleAt(current(), event.clientX, event.clientY);
  if (angle !== null) adjust(angle, game.power);
}
field.addEventListener('pointerdown', (event) => {
  if (!canAim() || event.button !== 0) return;
  field.focus();
  drag = event.pointerId;
  field.setPointerCapture(drag);
  point(event);
});
field.addEventListener('pointermove', (event) => {
  if (event.pointerId === drag) point(event);
});
field.addEventListener('lostpointercapture', () => {
  drag = null;
});

window.addEventListener('keydown', (e) => {
  if (!ready || e.metaKey || e.ctrlKey || e.altKey || panel.open) return;
  if (e.code === 'Escape') {
    e.preventDefault();
    showPanel();
    return;
  }
  if (e.code === 'KeyM' && !e.repeat) toggleSound();
  if (e.code === 'KeyH') {
    field.focus();
    hint();
  }
  if (e.code === 'Space' || e.code === 'Enter') {
    if (e.target.matches('button') && e.target !== $('launch')) return;
    e.preventDefault();
    if (!e.repeat) fly();
  }
  const direction = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: 1, ArrowDown: -1 }[e.code];
  if (direction && canAim()) {
    e.preventDefault();
    if (e.target.matches('button')) field.focus();
    const delta = direction * (e.shiftKey ? 5 : 1);
    if (e.code === 'ArrowUp' || e.code === 'ArrowDown') adjust(game.angle, game.power + delta);
    else adjust(game.angle + delta, game.power);
  }
});
window.addEventListener('resize', () => {
  board?.resize();
  if (ready && panel.open) board.draw(game, 0);
});
window.addEventListener('blur', () => {
  if (game.mode === 'flying') showPanel();
});

function frame(now) {
  const dt = Math.min(0.09, Math.max(0, (now - last) / 1000));
  last = now;
  if (!panel.open) {
    if (game.mode === 'flying') {
      elapsed += dt;
      while (elapsed >= config.step && game.mode === 'flying') {
        const event = tick(game);
        elapsed -= config.step;
        if (!event) continue;
        sound.play(event);
        if (event === 'stamp') note('Stamp aboard. Reach the gate to keep it.', 'hit');
        if (game.mode === 'miss')
          note(
            (event === 'bumped' ? 'Planet hit.' : 'Out of range.') + ' Adjust your aim or try Hint.',
            'miss',
          );
        if (game.mode !== 'flying') update();
      }
    }
    board.draw(game, reduced.matches ? 0 : dt);
    if (game.mode === 'delivered') showPanel(true);
  }
  requestAnimationFrame(frame);
}

async function boot() {
  board = new Board($('space'), $('rocket'), field);
  await board.init();
  ready = true;
  last = performance.now();
  update();
  requestAnimationFrame(frame);
}
boot().catch((error) => {
  console.error(error);
  $('game').hidden = true;
  $('error').hidden = false;
});
