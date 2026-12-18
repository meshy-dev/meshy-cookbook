// The flat tops are one unit apart. Layers of amber make the edges read as cut wax.
import { randomSource, sculpture, tau } from './sculpt.js';

export function island(board) {
  const { put, finish } = sculpture();
  const random = randomSource(887);
  function daisy(x, y, z, r, color, yaw) {
    for (let i = 0; i < 8; i++) {
      const a = tau * i / 8 + yaw;
      put('ball', color, x + Math.sin(a) * r * .57, y, z + Math.cos(a) * r * .57,
        r * .49, r * .31, r, -.36, a);
    }
    put('ball', '#fa8117', x, y + .045, z, r * .88, r * .54, r * .88);
    put('ball', '#ffcf28', x, y + .085, z, r * .66, r * .44, r * .66);
  }
  function clover(x, z, isBack) {
    for (let i = 0; i < 11; i++) {
      const a = i * 2.4, r = .24 + random() * .12;
      put('ball', ['#22aa83','#44c67a','#008270','#75c057'][i%4],
        x + Math.sin(a) * r, .14 + .06 * random(), z + Math.cos(a) * r,
        .29, .13, .52, -.28 - random() * .37, a);
    }
    const y = isBack ? .51 : .31;
    put('stem', '#47ad55', x, y / 2, z, .08, y, .08);
    daisy(x, y, z, .39, isBack ? '#ff7892' : '#fffbe8', random());
    daisy(x + .32, y - .075, z + .16, .16, isBack ? '#fffdea' : '#ff80a0', random());
    daisy(x - .23, y - .06, z + .27, .11, '#ffbbcf', random());
  }
  function socket(x,z) {
    put('hex', '#9c4b21', x, .014, z, .98, .038, .98);
    put('glow-hex', '#7effe4', x, .043, z, .926, .043, .926);
    put('hex', '#105666', x, .069, z, .756, .023, .756);
    put('glow-hex', '#124159', x, .082, z, .68,.006,.68);
    put('glow-ball', '#92ffed', x, .089, z+.047, .186,.02,.179);
    put('glow-leaf', '#92ffed', x, .09, z-.033, .169,.02,.245);
  }
  for (const {x,z,symbol} of board.tiles) {
    if (symbol === ' ') continue;
    const depth = .55 + random() * .27;
    put('hex', '#ab431a', x, -depth/2-.05,z, 1.111,depth,1.111);
    put('hex', '#f47f0d', x, -depth/2,z, 1.145,depth,1.145);
    put('hex', '#ffaf20', x, -.15,z, 1.152, .22,1.152);
    put('bevel', '#ffc545', x, -.04, z, 1.15, .08, 1.15);
    put('hex', ['#ffdd8a','#ffcf6d','#ffda85'][Math.floor(random()*3)],
      x, .003,z, .99,.012,.99);
    if(symbol === '#') clover(x,z,z < 3);
    if(symbol === '+') socket(x,z);
    if(symbol==='.') {
      for(let i=0;i<3;i++) {
        put('disk', '#eead52', x+.08*random()-.24, .011,z+.09*i-.16,.04,.002,.04);
      }
    }
    // Honey beads fall from the lower edge of the comb.
    if (z >= 3.5 || (z === 3 && x > 3)) {
      const length = .12 + random() * .47;
      put('ball','#ffac0c', x+.055, -depth+.01, z+.43, .13, length+.26, .134);
      put('ball','#ff9405', x+.055, -depth-length*.58-.072, z+.43, .16,.22,.16);
      put('glow-ball','#ffeda1', x+.02, -depth-length*.58-.047, z+.50,.032,.058,.022);
    }
  }
  return finish(true);
}
