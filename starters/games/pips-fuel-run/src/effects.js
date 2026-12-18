import { TAU, glow, star } from './sky.js';
import { clamp } from './flight.js';
const aqua = ['#64ffcc', '#bbfff6', '#fffad0', '#6ff5ff'],
  fire = ['#ffb544', '#ff7147', '#ffea88', '#fffadb'];
const pick = (colors) => colors[Math.floor(Math.random() * colors.length)];

export class Effects {
  constructor(canvas, reduced) {
    this.canvas = canvas;
    this.c = canvas.getContext('2d');
    this.reduced = reduced;
    this.reset();
  }
  reset() {
    this.particles = [];
    this.flashes = [];
    this.trail = [];
    this.lastTime = 0;
    this.nextPuff = 0;
  }
  resize(layout, ratio, sparkles) {
    this.canvas.width = layout.width * ratio;
    this.canvas.height = layout.height * ratio;
    this.c.setTransform(ratio, 0, 0, ratio, 0, 0);
    this.sparkles = sparkles;
    this.reset();
  }
  burst(x, y, u, boost = false) {
    this.flashes.push({ x, y, age: 0, size: u, boost });
    if (this.reduced) return;
    for (let i = 0; i < 26; i++) {
      const a = (TAU * i) / 26,
        v = u * (0.6 + Math.random() * 1.85);
      const life = 0.42 + Math.random() * 0.36;
      this.particles.push({
        x,
        y,
        vx: Math.cos(a) * v,
        vy: Math.sin(a) * v - u * 0.56,
        age: 0,
        life,
        r: (0.032 + Math.random() * 0.064) * u,
        color: pick(boost ? fire : aqua),
        shape: i % 3 === 0 ? 'star' : 'spark',
      });
    }
  }
  puff(x, y, u, t) {
    for (let j = 0; j < 2; j++) {
      const sign = j === 0 ? -1 : 1;
      this.particles.push({
        x: x + sign * u * 0.23,
        y: y + (0.07 - Math.random() * 0.12) * u,
        vx: sign * (0.55 + Math.random() * 2.15) * u,
        vy: -(0.15 + Math.random()) * u,
        age: 0,
        life: 0.65 + Math.random() * 0.68,
        r: (0.28 + Math.random() * 0.45) * u,
        color: t > 2.12 ? '#d5c8ea' : '#b9cafa',
        shape: 'smoke',
      });
    }
  }
  flame(x, y, width, length, color, time) {
    const c = this.c;
    c.save();
    c.translate(x, y);
    for (let j = 0; j < 3; j++) {
      c.fillStyle = color[j];
      c.globalAlpha = 0.86 + j * 0.06;
      const r = width * (1 - j * 0.26),
        h = length * (1 - j * 0.22);
      const tip = 0.22 * Math.sin(time * 57 + j) * r;
      c.beginPath();
      c.moveTo(-r, 0);
      c.quadraticCurveTo(-r, h * 0.21, tip, h);
      c.quadraticCurveTo(r, h * 0.27, r, 0);
      c.quadraticCurveTo(0, -r * 0.27, -r, 0);
      c.fill();
    }
    c.restore();
  }
  draw(game, pose, clock) {
    const c = this.c;
    const { width: w, height: h, unit: u, cells } = game.layout;
    const { jetX, jetY, size, rocketX, rocketY, big, baseY, burn } = pose;
    const t = this.reduced ? 0 : clock;
    const dt = this.lastTime === 0 ? 0 : Math.min(clock - this.lastTime, 0.05);
    this.lastTime = clock;
    const phase = game.launchTime;
    const moving = Math.hypot(game.velocity.x, game.velocity.y) > u * 0.55;
    c.clearRect(0, 0, w, h);
    if (!this.reduced) {
      for (const s of this.sparkles) {
        const sparkle = Math.sin(t * 1.6 + s.phase);
        if (sparkle < 0.27) continue;
        c.globalAlpha = 0.6 * (sparkle - 0.27);
        star(c, s.x, s.y, s.r, s.color);
      }
      c.globalAlpha = 1;
    }
    if (!phase) {
      for (const [i, p] of cells.entries()) {
        if (game.taken[i]) continue;
        // Small motes suspended in each live pickup's magnetic field.
        for (let j = 0; j < 7; j++) {
          const a = j * 2.41 + i + t * 0.59;
          const x = p.x + Math.cos(a) * (0.44 + j * 0.017) * u,
            y = p.y + (((t * 0.38 + i * 0.28 + j * 0.274) % 1) - 0.5) * u * 1.06;
          c.globalAlpha = 0.58 + Math.sin(j + t * 3.3) * 0.35;
          star(c, x, y, u * (j % 3 === 0 ? 0.062 : 0.029), '#c8fff4');
        }
      }
      c.globalAlpha = 1;
    }
    if (size > 0) {
      const fast = game.dash > 0;
      if (!this.reduced && moving) {
        this.trail.push({ x: jetX, y: jetY, age: 0, max: fast ? 0.33 : 0.18, fast });
      }
      for (const d of this.trail) {
        d.age += dt;
        const k = 1 - d.age / d.max;
        if (k <= 0) continue;
        c.globalAlpha = 0.46 * k;
        c.beginPath();
        c.arc(d.x, d.y + (1 - k) * u * 0.26, k * u * (d.fast ? 0.128 : 0.075), 0, TAU);
        c.fillStyle = d.fast ? '#ffed67' : '#6cfbfc';
        c.fill();
      }
      this.trail = this.trail.filter((d) => d.age < d.max);
      c.globalAlpha = 1;
      this.flame(
        jetX,
        jetY,
        u * 0.074 * size,
        (fast ? 0.445 : moving ? 0.26 : 0.145) * size * u * (1 + 0.09 * Math.sin(t * 33)),
        fast ? fire : ['#15baff', '#50faff', '#eaffff'],
        t
      );
    }
    if (phase > 1.58 && burn < 1) {
      const r = u * big,
        ignite = clamp((phase - 1.58) * 2.7);
      const base = rocketY + 0.88 * r;
      const len = (0.26 + Math.sin(t * 44) * 0.09 + burn * 1.89) * ignite * r;
      glow(c, rocketX, base + 0.29 * r, 1.06 * r, '#ff9949', 0.69 * ignite);
      this.flame(rocketX, base, 0.228 * r * ignite, len, ['#ff7137', '#ffca3a', '#fff4bc'], t);
      if (!this.reduced && phase > this.nextPuff && burn < 0.61) {
        this.nextPuff = phase + 0.035;
        this.puff(rocketX, baseY - r * 0.12, r, phase);
      }
      if (!this.reduced && burn > 0.12) {
        c.lineWidth = 1.4;
        c.lineCap = 'round';
        c.strokeStyle = '#c8e9ff8f';
        for (let i = 0; i < 46; i++) {
          const x = ((i * 0.6180339) % 1) * w;
          const y = (((i * 0.788 + t * (0.6 + (i % 7) * 0.08)) % 1) * 1.2 - 0.1) * h;
          const len = (0.04 + 0.015 * (i % 5)) * h * burn;
          c.beginPath();
          c.moveTo(x, y);
          c.lineTo(x, y + len);
          c.stroke();
        }
      }
    }
    for (const d of this.particles) {
      d.age += dt;
      const k = d.age / d.life;
      if (k >= 1) continue;
      d.x += d.vx * dt;
      d.y += d.vy * dt;
      if (d.shape === 'smoke') {
        d.y += pose.burn * u * dt * 2;
        c.globalAlpha = (1 - k) * 0.63;
        c.fillStyle = d.color;
        c.beginPath();
        c.arc(d.x, d.y, d.r * (0.21 + 1.06 * k), 0, TAU);
        c.fill();
      } else {
        d.vy += dt * u * 2.4;
        c.globalAlpha = 1 - k * k;
        if (d.shape === 'star') star(c, d.x, d.y, d.r * (1 - k * 0.64), d.color);
        else {
          c.save();
          c.translate(d.x, d.y);
          c.rotate(d.x * 0.08 + k * 6);
          c.fillStyle = d.color;
          c.fillRect(-0.35 * d.r, -d.r, 0.7 * d.r, d.r * 2 * (1 - k));
          c.restore();
        }
      }
    }
    this.particles = this.particles.filter((p) => p.age < p.life);
    for (const flash of this.flashes) {
      flash.age += dt;
      const k = flash.age / 0.77;
      if (k >= 1) continue;
      c.globalAlpha = 1 - k;
      if (!this.reduced) {
        c.lineWidth = 2.3 * (1 - k);
        c.strokeStyle = flash.boost ? '#fff181' : '#83ffda';
        c.beginPath();
        c.arc(flash.x, flash.y, (0.38 + 1.15 * k) * flash.size, 0, TAU);
        c.stroke();
      }
      if (!flash.boost) {
        c.font = 'normal ' + Math.max(18, u * 0.4) + 'px Lilita, sans-serif';
        c.textAlign = 'center';
        c.lineWidth = 5;
        c.lineJoin = 'round';
        c.strokeStyle = '#0b3150';
        c.fillStyle = '#9dffdf';
        const y = flash.y - (0.64 + 1.12 * k) * u;
        c.strokeText('+1', flash.x, y);
        c.fillText('+1', flash.x, y);
      }
    }
    this.flashes = this.flashes.filter((f) => f.age < 0.77);
    c.globalAlpha = 1;
  }
}
