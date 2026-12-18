import { config } from './physics.js';
import { routes } from './routes.js';
import { drawPlanet, glow, disc, makeSky } from './space.js';
import { makeRocket } from './rocket.js';

const tau = 2 * Math.PI;
const mint = '#75ffdb',
  cream = '#fff6df',
  peach = '#ff997b';
const padded = (n) => String(n).padStart(2, '0');

function arc(c, r, line, color, start = 0, end = tau) {
  c.beginPath();
  c.arc(0, 0, r, start, end);
  c.strokeStyle = color;
  c.lineWidth = line;
  c.stroke();
}

function stamp(c, x, y, t) {
  c.save();
  c.translate(x, y + 0.19 * Math.sin(t * 2));
  c.rotate(-0.17);
  glow(c, 0, 0, 5, '#ffd45599');
  c.fillStyle = cream;
  c.fillRect(-1.72, -2, 3.44, 4);
  for (let i = -1.6; i < 1.8; i += 0.52) {
    for (const s of [-1, 1]) {
      disc(c, i * 0.91, s * 2, 0.185, cream);
      disc(c, s * 1.72, i, 0.185, cream);
    }
  }
  c.fillStyle = '#fca434';
  c.fillRect(-1.45, -1.72, 2.9, 3.44);
  c.fillStyle = '#c7512c';
  c.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = (i * tau) / 10,
      r = i % 2 ? 0.54 : 1.24;
    c.lineTo(r * Math.sin(a), -r * Math.cos(a));
  }
  c.closePath();
  c.fill();
  c.restore();
}

function gate(c, x, y, t, arrived) {
  c.save();
  c.translate(x, y);
  glow(c, 0, 0, 9, '#25ffcc65');
  disc(c, 0, 0, 4.1, '#154b52');
  arc(c, 4.2, 0.42, mint);
  arc(c, 3.76, 0.095, '#a2fff87a');
  const phase = t * 0.93;
  for (let j = 0; j < 4; j++)
    arc(
      c,
      4.95 + 0.15 * Math.sin(t * 3),
      0.21,
      '#87e2cd',
      phase + (j * tau) / 4,
      phase + (j * tau) / 4 + 0.75,
    );
  if (arrived) {
    c.strokeStyle = mint;
    c.lineWidth = 0.7;
    c.lineCap = 'round';
    c.lineJoin = 'round';
    c.beginPath();
    c.moveTo(-1.6, 0);
    c.lineTo(-0.48, 1.2);
    c.lineTo(1.8, -1.25);
    c.stroke();
  } else {
    c.fillStyle = cream;
    c.fillRect(-2.13, -1.54, 4.26, 3.08);
    c.strokeStyle = '#11625e';
    c.lineWidth = 0.26;
    c.beginPath();
    c.moveTo(-2.23, -1.48);
    c.lineTo(0, 0.39);
    c.lineTo(2.23, -1.48);
    c.stroke();
    disc(c, 0, 0.28, 0.54, '#f55036');
  }
  c.restore();
}

function guide(c, x, y, heading, magnitude, t) {
  c.save();
  c.translate(x, y);
  arc(c, 5.9, 0.1, '#ffe8b548');
  c.rotate(heading);
  arc(c, 5.9, 0.24, cream, Math.PI * 0.68, Math.PI * 1.32);
  for (let i = -5; i <= 5; i++)
    arc(c, 6.56, i % 5 ? 0.27 : 0.7, cream, Math.PI + i * 0.19 - 0.012, Math.PI + i * 0.19 + 0.012);
  const dx = 6.15 + magnitude / 100 + Math.sin(t * 4) * 0.15;
  c.fillStyle = '#ff7954';
  c.beginPath();
  c.moveTo(dx - 0.9, -0.88);
  c.lineTo(dx + 0.85, 0);
  c.lineTo(dx - 0.9, 0.88);
  c.lineTo(dx - 0.45, 0);
  c.closePath();
  c.fill();
  c.restore();
}

export class Board {
  constructor(canvas, shipCanvas, field) {
    this.canvas = canvas;
    this.shipCanvas = shipCanvas;
    this.ctx = canvas.getContext('2d', { alpha: false });
    this.field = field;
    this.trail = [];
    this.time = 0;
    this.resize();
  }
  async init() {
    this.rocket = await makeRocket(this.shipCanvas);
  }
  resize() {
    const dpr = Math.min(devicePixelRatio, 2);
    this.canvas.width = innerWidth * dpr;
    this.canvas.height = innerHeight * dpr;
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.background = makeSky(innerWidth, innerHeight);
    const box = this.field.getBoundingClientRect();
    this.vertical = box.width < box.height;
    const wide = this.vertical ? box.height : box.width;
    const narrow = this.vertical ? box.width : box.height;
    // Keep the miss marker fully visible even for a shot leaving the map.
    this.scale = Math.min(wide / (config.width + 4), narrow / (config.height + 3));
    this.cx = box.x + box.width / 2;
    this.cy = box.y + box.height / 2;
  }
  // Convert between the simulation axes and canvas axes (positive Y down).
  point(p) {
    const dx = p.x - config.width / 2,
      dy = p.y - config.height / 2;
    return this.vertical ? { x: -dy, y: -dx } : { x: dx, y: -dy };
  }
  angleAt(route, x, y) {
    const origin = this.point(route.from);
    const dx = (x - this.cx) / this.scale - origin.x;
    const dy = (y - this.cy) / this.scale - origin.y;
    if (Math.hypot(dx, dy) < 1) return null;
    return ((this.vertical ? Math.atan2(-dx, -dy) : Math.atan2(-dy, dx)) * 180) / Math.PI;
  }
  draw(game, dt) {
    const route = routes[game.round],
      c = this.ctx,
      s = this.scale,
      t = (this.time += dt);
    const delivered = game.mode === 'delivered',
      flying = game.mode === 'flying';
    const from = this.point(route.from),
      dest = this.point(route.gate);
    // Keep the completed simulation for scoring, but redraw a fresh rocket on a miss.
    const ship = flying || delivered ? game.ship : null;
    const pos = this.point(ship || route.from);
    c.drawImage(this.background, 0, 0, innerWidth, innerHeight);
    c.save();
    c.translate(this.cx, this.cy);
    c.scale(s, s);
    for (const p of route.planets) {
      const local = this.point(p);
      drawPlanet(c, { ...p, ...local });
    }

    if (flying) {
      // Store simulation coordinates so the entire trail rotates with the display.
      this.trail.push({ x: ship.x, y: ship.y });
      if (this.trail.length > 70) this.trail.shift();
    }
    if (game.mode === 'aim') this.trail = [];
    if (game.mode === 'aim' || game.mode === 'miss') {
      const { points, ship: end } = game.preview;
      const hit = end.status === 'delivered';
      const impact = this.point(end);
      const color = hit ? mint : cream;
      points.forEach((p, i) => {
        if (Math.hypot(route.from.x - p.x, route.from.y - p.y) < 9) return;
        const dot = this.point(p);
        disc(c, dot.x, dot.y, 0.178, color);
      });
      const pulse = this.point(points[Math.floor((t * 19) % points.length)]);
      disc(c, pulse.x, pulse.y, 0.32, color);
      if (!hit) {
        c.save();
        c.translate(impact.x, impact.y);
        c.rotate(Math.PI / 4);
        c.fillStyle = peach;
        c.fillRect(-1.1, -0.15, 2.2, 0.3);
        c.fillRect(-0.15, -1.1, 0.3, 2.2);
        c.restore();
      }
    } else {
      this.trail.forEach((p, i) => {
        const dot = this.point(p);
        disc(c, dot.x, dot.y, 0.06 + (i / this.trail.length) * 0.32, '#ffc881dc');
      });
    }
    if (!ship?.stamp) {
      const mark = this.point(route.stamp);
      stamp(c, mark.x, mark.y, t);
    }
    gate(c, dest.x, dest.y, t, delivered);
    const direction = ship ? Math.atan2(ship.vy, ship.vx) : (game.angle * Math.PI) / 180;
    const heading = -direction - (this.vertical ? Math.PI / 2 : 0);
    if (!ship) guide(c, from.x, from.y, heading, game.power, t);
    if (flying) {
      c.save();
      c.translate(pos.x, pos.y);
      c.rotate(heading);
      glow(c, -3.35, 0, 3.2, '#ff5039da');
      c.fillStyle = '#ffaf3f';
      c.beginPath();
      c.moveTo(-2.9, -1);
      c.lineTo(-7.7 - 0.67 * Math.sin(t * 31), 0);
      c.lineTo(-2.9, 1);
      c.fill();
      disc(c, -3.7, 0, 0.65, '#fffcea');
      c.restore();
    }
    c.restore();
    this.shipCanvas.hidden = delivered;
    if (!this.shipCanvas.hidden) {
      this.rocket(this.cx + s * pos.x, this.cy + s * pos.y, s * (flying ? 7.7 : 9.55), heading, t);
    }
    if (!this.vertical && s > 6) {
      c.save();
      c.font = '900 12px Nunito, sans-serif';
      c.textAlign = 'center';
      c.fillStyle = mint;
      c.fillText(
        'GATE ' + padded(game.round + 1),
        this.cx + s * dest.x,
        this.cy + s * (dest.y + 5.5) + 13,
      );
      c.restore();
    }
  }
}
