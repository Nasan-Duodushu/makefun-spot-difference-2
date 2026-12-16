// Two outdoor scenes: a glasshouse and a night tram terminus.
// Same contract as the indoor scenes — `on(id)` flips one named detail.

import {
  Brush, makeRng, pottedPlant, pendantLamp, wallClock,
  sittingCat, speckle, framedPicture,
} from './art-kit.js';

function butterfly(b, x, y, wing, spot) {
  b.oval(x - 13, y - 7, 14, 9, wing, -0.6);
  b.oval(x + 13, y - 7, 14, 9, wing, 0.6);
  b.oval(x - 10, y + 8, 10, 7, wing, 0.5);
  b.oval(x + 10, y + 8, 10, 7, wing, -0.5);
  b.disc(x - 14, y - 8, 3.4, spot);
  b.disc(x + 14, y - 8, 3.4, spot);
  b.oval(x, y, 3.4, 13, '#3a2c20');
  b.curve([[x, y - 12], [x - 8, y - 22], [x - 13, y - 24]], '#3a2c20', 2);
  b.curve([[x, y - 12], [x + 8, y - 22], [x + 13, y - 24]], '#3a2c20', 2);
}

function leafyBranch(b, x, y, len, angle, leaf, rng) {
  const tx = x + Math.cos(angle) * len;
  const ty = y + Math.sin(angle) * len;
  b.curve([[x, y], [(x + tx) / 2, (y + ty) / 2 - 10], [tx, ty]], '#3e6b34', 3.4);
  for (let i = 1; i <= 6; i++) {
    const t = i / 6;
    const px = x + (tx - x) * t;
    const py = y + (ty - y) * t - Math.sin(t * Math.PI) * 8;
    const side = i % 2 ? 1 : -1;
    b.oval(px + side * 9, py, 13, 6, leaf, angle + side * 0.7);
    if (rng() > 0.6) b.disc(px, py - 6, 4, '#e88ca0');
  }
}

// -------------------------------------------------------------- glasshouse
function paintGlasshouse(ctx, on) {
  const b = new Brush(ctx);
  const rng = makeRng(90210);
  b.wash(0, 0, 620, 540, '#cfeef2', '#eaf7e2');
  // Distant garden through the glass.
  b.poly([[0, 300], [140, 210], [300, 300]], '#a8d5a2');
  b.poly([[260, 300], [430, 196], [620, 300]], '#93c98d');
  for (let i = 0; i < 12; i++) {
    const tx = 20 + rng() * 580;
    const ty = 238 + rng() * 44;
    b.disc(tx, ty, 16 + rng() * 14, 'rgba(90,160,90,0.55)');
  }
  if (on('sun-position')) {
    b.glow(120, 76, 70, 'rgba(255,226,140,0.7)');
    b.disc(120, 76, 27, '#f9c74f');
  } else {
    b.glow(498, 70, 70, 'rgba(255,226,140,0.7)');
    b.disc(498, 70, 27, '#f9c74f');
  }
  b.oval(240, 66, 44, 16, 'rgba(255,255,255,0.9)');
  b.oval(272, 56, 30, 14, 'rgba(255,255,255,0.9)');
  // Glasshouse frame: arches and mullions.
  for (let i = 0; i <= 4; i++) {
    const x = 8 + i * 151;
    b.line(x, 540, x, 120, 'rgba(70,110,100,0.75)', 7);
    b.curve([[x, 120], [x + 40, 30], [x + 76, 18]], 'rgba(70,110,100,0.75)', 7);
  }
  b.line(0, 118, 620, 118, 'rgba(70,110,100,0.6)', 6);
  b.line(0, 268, 620, 268, 'rgba(70,110,100,0.45)', 5);
  if (on('pane-crack')) {
    b.line(392, 150, 420, 182, 'rgba(90,120,130,0.9)', 2);
    b.line(420, 182, 408, 208, 'rgba(90,120,130,0.9)', 2);
    b.line(420, 182, 442, 196, 'rgba(90,120,130,0.9)', 2);
    b.line(420, 182, 404, 176, 'rgba(90,120,130,0.9)', 2);
  }
  // Stone floor with a mosaic path.
  b.wash(0, 442, 620, 98, '#d8c9a8', '#c4b28c');
  for (let i = 0; i < 9; i++) {
    const px = 40 + i * 68;
    b.oval(px, 492 + (i % 2) * 22, 30, 13, i % 2 ? '#b8a67e' : '#cbb990');
  }
  speckle(b, 0, 446, 620, 94, 160, 'rgba(120,100,60,0.25)', rng);

  // Hanging baskets.
  const baskets = [[92, 150], [310, 128], [528, 150]];
  baskets.forEach(([hx, hy], i) => {
    b.line(hx, 24, hx, hy - 14, 'rgba(80,60,40,0.8)', 2.4);
    b.poly([[hx - 34, hy], [hx + 34, hy], [hx + 22, hy + 26], [hx - 22, hy + 26]], '#8a5a34');
    for (let j = 0; j < 7; j++) {
      const a = Math.PI + (j / 6) * Math.PI;
      b.oval(hx + Math.cos(a) * 30, hy - 4 + Math.sin(a) * 12, 13, 7, '#4d8a4a', a);
    }
    const bloom = i === 1 && on('basket-bloom') ? '#7a4a8c' : '#e86a8a';
    for (let j = 0; j < 6; j++) b.disc(hx - 26 + j * 10.5, hy - 12 + (j % 2) * 6, 5.4, bloom);
    b.curve([[hx - 30, hy + 8], [hx - 40, hy + 44], [hx - 30, hy + 66]], '#4d8a4a', 3);
    b.curve([[hx + 30, hy + 8], [hx + 40, hy + 40], [hx + 32, hy + 60]], '#4d8a4a', 3);
  });

  // Sign.
  b.box(232, 176, 156, 40, 8, '#2f5d46');
  b.boxLine(238, 182, 144, 28, 6, '#f2d5a0', 2);
  b.text(on('sign-letter') ? 'FERN HOSE' : 'FERN HOUSE', 310, 197, 24, '#fdf3d8');

  // Tall palms and leafy branches framing the sides.
  leafyBranch(b, 26, 470, 190, -1.25, '#3e7d44', makeRng(3));
  leafyBranch(b, 44, 480, 160, -0.95, '#57a05a', makeRng(5));
  leafyBranch(b, 596, 470, 190, -1.9, '#3e7d44', makeRng(7));
  leafyBranch(b, 578, 484, 150, -2.2, '#57a05a', makeRng(11));
  b.rect(14, 452, 16, 62, '#7a5a3a');
  b.rect(590, 452, 16, 62, '#7a5a3a');

  // Bench with cushions.
  b.box(196, 386, 228, 16, 6, '#8a5a34');
  b.box(196, 344, 228, 14, 6, '#8a5a34');
  for (let x = 210; x < 420; x += 30) b.rect(x, 358, 10, 30, '#7a4e2c');
  b.box(206, 402, 14, 48, 4, '#6b4a2f');
  b.box(400, 402, 14, 48, 4, '#6b4a2f');
  b.box(216, 362, 84, 26, 9, on('cushion-colour') ? '#5d8aa8' : '#d96c57');
  b.box(312, 362, 84, 26, 9, '#f6c453');
  b.disc(258, 375, 5, 'rgba(255,255,255,0.65)');
  b.disc(354, 375, 5, 'rgba(255,255,255,0.65)');
  // A book and spectacles left on the bench.
  b.poly([[330, 386], [362, 380], [362, 368], [330, 374]], '#fdf6e3');
  b.poly([[362, 380], [394, 386], [394, 374], [362, 368]], '#f4ead2');
  b.line(362, 368, 362, 380, '#c9b896', 2.4);

  // Birdbath fountain, left of the bench.
  b.oval(128, 356, 52, 14, '#9fb4b8');
  b.oval(128, 350, 46, 11, '#7fc4d8');
  b.poly([[116, 360], [140, 360], [134, 430], [122, 430]], '#8aa4a8');
  b.oval(128, 436, 34, 9, '#7d969b');
  b.curve([[128, 350], [116, 322], [104, 340]], 'rgba(120,190,215,0.9)', 3.4);
  b.curve([[128, 350], [140, 322], [152, 340]], 'rgba(120,190,215,0.9)', 3.4);
  b.line(128, 350, 128, 318, 'rgba(120,190,215,0.9)', 3.4);
  if (!on('fountain-bird')) {
    b.oval(166, 338, 13, 9, '#5d8aa8', -0.3);
    b.disc(177, 330, 7, '#7fa8c4');
    b.poly([[183, 330], [192, 333], [183, 336]], '#f6c453');
    b.disc(179, 328, 1.8, '#20301f');
    b.poly([[154, 340], [140, 348], [156, 346]], '#4a7396');
  }

  // Row of pots along the front.
  const potCols = ['#b45f3d', '#c9714a', '#a8542f', '#c9714a', '#b45f3d'];
  for (let i = 0; i < 5; i++) {
    const px = 84 + i * 112;
    if (i === 2) continue; // the path gap
    pottedPlant(b, px, 478, 0.9, '#3e7d44', i === 3 ? '#e86a8a' : null, makeRng(20 + i));
    if (i === 1 && on('pot-stripe')) b.rect(px - 15, 492, 30, 6, '#f6c453');
  }
  // Watering can and coiled hose.
  const canCol = on('can-colour') ? '#b4452f' : '#2e7d74';
  b.box(452, 448, 52, 40, 9, canCol);
  b.poly([[452, 462], [420, 438], [414, 448], [448, 478]], canCol);
  b.disc(414, 442, 8, '#9aa5b1');
  b.curve([[504, 452], [532, 446], [528, 478]], canCol, 7);
  b.line(462, 448, 494, 448, 'rgba(0,0,0,0.25)', 5);
  const coils = on('hose-coils') ? 2 : 3;
  for (let i = 0; i < coils; i++) b.ring(552, 492 - i * 4, 30 - i * 8, '#3e7d44', 7);
  b.line(580, 478, 602, 456, '#3e7d44', 7);
  b.disc(604, 454, 6, '#d9a441');

  // Butterflies, a bee, and a snail on a leaf.
  butterfly(b, 176, 238, on('butterfly-wings') ? '#7a4a8c' : '#e88c30', '#fdf3d8');
  butterfly(b, 452, 262, '#5d8aa8', '#f6c453');
  const beeX = on('bee-place') ? 392 : 252;
  b.oval(beeX, 300, 11, 8, '#f6c453');
  b.line(beeX - 3, 293, beeX - 3, 307, '#3a2c20', 3.4);
  b.line(beeX + 4, 293, beeX + 4, 307, '#3a2c20', 3.4);
  b.oval(beeX - 2, 288, 8, 4.4, 'rgba(255,255,255,0.8)', -0.5);
  b.oval(beeX + 6, 288, 8, 4.4, 'rgba(255,255,255,0.8)', 0.5);
  b.oval(96, 428, 20, 8, '#57a05a', -0.25);
  b.disc(92, 416, 11, '#c97e3d');
  b.ring(92, 416, 6.5, '#8a5a34', 2.6);
  b.oval(108, 422, 10, 6, '#d9c9a0');
  if (!on('snail-eyes')) {
    b.line(114, 418, 118, 406, '#b8a67e', 2.4);
    b.line(108, 418, 108, 405, '#b8a67e', 2.4);
    b.disc(118, 405, 3, '#3a2c20');
    b.disc(108, 404, 3, '#3a2c20');
  }
  // Ladder against the right frame.
  b.line(556, 452, 584, 300, '#8a5a34', 6);
  b.line(584, 452, 606, 306, '#8a5a34', 6);
  for (let i = 0; i < 5; i++) {
    const t = i / 4;
    b.line(556 + 28 * t + 4, 430 - 118 * t, 584 + 22 * t + 2, 430 - 118 * t, '#a9713f', 5);
  }
}

export const glasshouseScene = {
  id: 'glasshouse',
  name: 'The Fern House',
  sub: 'Hard · glass, leaves and small lives',
  level: 'Hard',
  seconds: 190,
  paint: paintGlasshouse,
  diffs: [
    { id: 'sun-position', x: 498, y: 70, r: 38, label: 'the sun crossed the sky' },
    { id: 'pane-crack', x: 420, y: 182, r: 34, label: 'a pane of glass cracked' },
    { id: 'basket-bloom', x: 310, y: 118, r: 38, label: 'the middle basket bloomed purple' },
    { id: 'sign-letter', x: 310, y: 197, r: 44, label: 'the sign lost a letter' },
    { id: 'butterfly-wings', x: 176, y: 238, r: 34, label: 'a butterfly changed its wings' },
    { id: 'bee-place', x: 252, y: 300, r: 30, label: 'the bee moved to another flower' },
    { id: 'fountain-bird', x: 168, y: 334, r: 32, label: 'the fountain bird flew off' },
    { id: 'cushion-colour', x: 258, y: 375, r: 38, label: 'a bench cushion changed colour' },
    { id: 'snail-eyes', x: 108, y: 412, r: 28, label: 'the snail tucked its eyes away' },
    { id: 'pot-stripe', x: 196, y: 494, r: 30, label: 'a pot gained a gold stripe' },
    { id: 'can-colour', x: 472, y: 466, r: 40, label: 'the watering can turned red' },
    { id: 'hose-coils', x: 552, y: 490, r: 36, label: 'the hose lost a coil' },
  ],
};

// ------------------------------------------------------------------- tram
function litWindows(b, x, y, cols, rows, rng, litRatio) {
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const wx = x + c * 34;
      const wy = y + r * 44;
      const lit = rng() < litRatio;
      b.box(wx, wy, 22, 30, 3, lit ? '#ffd97a' : '#2c3e57');
      b.line(wx + 11, wy, wx + 11, wy + 30, 'rgba(20,30,45,0.7)', 2.4);
      if (lit && rng() > 0.6) b.disc(wx + 11, wy + 18, 5, 'rgba(90,60,30,0.55)');
    }
  }
}

function paintTram(ctx, on) {
  const b = new Brush(ctx);
  const rng = makeRng(777);
  b.wash(0, 0, 620, 540, '#16233c', '#2c4258');
  for (let i = 0; i < 70; i++) b.disc(rng() * 620, rng() * 190, 1.4, 'rgba(255,240,200,0.8)');
  b.disc(548, 58, 26, '#f7e8b8');
  b.disc(538, 50, 22, '#1b2a45');
  // Buildings.
  b.rect(0, 96, 150, 300, '#24344d');
  litWindows(b, 18, 122, 4, 6, makeRng(2), 0.62);
  b.rect(452, 78, 168, 318, '#1f3049');
  litWindows(b, 472, 104, 4, 7, makeRng(6), 0.58);
  b.poly([[452, 78], [536, 40], [620, 78]], '#16233c');
  // Clock tower between the buildings.
  b.rect(268, 66, 84, 330, '#2e4258');
  b.poly([[258, 70], [310, 14], [362, 70]], '#7a3b2e');
  b.line(310, 30, 310, 14, '#d9a441', 3);
  b.disc(310, 14, 4, '#d9a441');
  wallClock(b, 310, 122, 34, on('tower-clock') ? 3.4 : 5.7, on('tower-clock') ? 0.1 : 5.9, '#fdf6e3', '#16233c');
  litWindows(b, 284, 180, 2, 4, makeRng(8), 0.5);
  if (!on('tower-flag')) {
    b.poly([[310, 15], [336, 22], [310, 30]], '#d96c57');
  }
  // Overhead wires.
  b.curve([[0, 150], [310, 196], [620, 142]], 'rgba(10,16,26,0.9)', 3);
  b.curve([[0, 176], [310, 218], [620, 168]], 'rgba(10,16,26,0.7)', 2.4);

  // Street and tracks.
  b.wash(0, 396, 620, 144, '#3a4657', '#2b3543');
  for (let x = 0; x < 620; x += 52) b.rect(x, 470, 30, 7, 'rgba(240,230,200,0.35)');
  b.line(0, 502, 620, 486, '#9aa5b1', 5);
  b.line(0, 526, 620, 510, '#9aa5b1', 5);
  for (let x = 8; x < 620; x += 44) b.line(x, 528, x + 10, 496, 'rgba(30,24,18,0.8)', 7);
  // Puddle with a lamp reflection.
  b.oval(96, 512, 66, 12, 'rgba(120,170,205,0.4)');
  b.oval(96, 510, 30, 5, on('puddle-glow') ? 'rgba(120,170,205,0.25)' : 'rgba(255,214,130,0.65)');

  // The tram.
  const tx = 128;
  const ty = 252;
  b.shadow(310, 492, 210, 16, 0.35);
  b.box(tx, ty, 364, 196, 26, on('tram-colour') ? '#2e7d74' : '#b4452f');
  b.box(tx, ty + 118, 364, 78, 20, '#f2e3c2');
  b.box(tx - 6, ty - 22, 376, 34, 16, '#7a3b2e');
  // Pantograph.
  b.line(310, ty - 22, 272, ty - 62, '#14181c', 5);
  b.line(310, ty - 22, 348, ty - 62, '#14181c', 5);
  b.line(258, ty - 64, 362, ty - 64, '#14181c', 5);
  // Destination board and number.
  b.box(tx + 96, ty + 16, 172, 34, 7, '#20363a');
  b.text(on('destination') ? 'HARBOUR' : 'OLD TOWN', tx + 182, ty + 34, 23, '#ffd97a', 'Verdana, sans-serif');
  b.disc(tx + 44, ty + 33, 21, '#fdf6e3');
  b.text(on('tram-number') ? '9' : '7', tx + 44, ty + 34, 26, '#7a3b2e', 'Verdana, sans-serif');
  b.disc(tx + 320, ty + 33, 21, '#fdf6e3');
  b.text(on('tram-number') ? '9' : '7', tx + 320, ty + 34, 26, '#7a3b2e', 'Verdana, sans-serif');
  // Windows with passengers.
  for (let i = 0; i < 5; i++) {
    const wx = tx + 26 + i * 66;
    b.box(wx, ty + 62, 54, 62, 9, '#ffe9b8');
    b.boxLine(wx, ty + 62, 54, 62, 9, '#7a3b2e', 4);
    if (i !== 2) {
      const skin = ['#e8b48c', '#a9713f', '#f0c8a0', '#8a5a34'][i % 4];
      const hat = ['#274156', '#d96c57', '#3e5c46', '#7a4a8c'][i % 4];
      b.disc(wx + 27, ty + 96, 13, skin);
      b.oval(wx + 27, ty + 122, 17, 12, hat);
      if (i !== 1 || !on('passenger-hat')) {
        b.oval(wx + 27, ty + 84, 16, 6, hat);
        b.box(wx + 16, ty + 72, 22, 13, 5, hat);
      }
    } else {
      // A cat riding in the middle window.
      sittingCat(b, wx + 26, ty + 120, 0.62, '#4a4a52', true);
    }
  }
  // Doors and steps.
  b.box(tx + 150, ty + 128, 64, 68, 6, '#d9c9a0');
  b.line(tx + 182, ty + 128, tx + 182, ty + 196, '#7a3b2e', 4);
  b.box(tx + 158, ty + 136, 20, 34, 4, '#ffe9b8');
  b.box(tx + 186, ty + 136, 20, 34, 4, '#ffe9b8');
  // Headlamp, bell, wheels.
  if (!on('headlamp')) b.glow(tx + 18, ty + 150, 54, 'rgba(255,224,150,0.6)');
  b.disc(tx + 18, ty + 150, 12, on('headlamp') ? '#9aa5b1' : '#ffe6a8');
  b.ring(tx + 18, ty + 150, 13, '#7a3b2e', 4);
  b.disc(tx + 346, ty + 150, 9, '#d9a441');
  for (const wx of [tx + 62, tx + 128, tx + 240, tx + 306]) {
    b.disc(wx, ty + 204, 21, '#22262c');
    b.disc(wx, ty + 204, 9, '#9aa5b1');
  }
  // Advertisement poster on the tram side.
  b.box(tx + 252, ty + 132, 86, 52, 5, '#fdf6e3');
  b.text('VISIT THE', tx + 295, ty + 146, 12, '#274156', 'Verdana, sans-serif');
  b.text(on('poster-word') ? 'FERN HOUSE' : 'FERN HOSE', tx + 295, ty + 166, 15, '#2f5d46', 'Verdana, sans-serif');

  // Platform: sign, bench, suitcases, lamp posts.
  b.line(66, 396, 66, 268, '#14181c', 7);
  b.box(14, 232, 104, 40, 8, '#274156');
  b.boxLine(19, 237, 94, 30, 6, '#f2d5a0', 2);
  b.text('TRAMS', 66, 253, 21, '#fdf3d8', 'Verdana, sans-serif');
  pendantLamp(b, 66, 272, 6, '#274156', true);
  b.line(560, 396, 560, 252, '#14181c', 7);
  pendantLamp(b, 560, 252, 6, '#274156', !on('platform-lamp'));
  b.box(496, 404, 112, 13, 5, '#7a5230');
  b.box(496, 376, 112, 11, 5, '#7a5230');
  for (let x = 506; x < 604; x += 24) b.rect(x, 387, 8, 18, '#6b4a2f');
  b.box(504, 417, 12, 34, 4, '#54381f');
  b.box(588, 417, 12, 34, 4, '#54381f');
  // Suitcases waiting.
  b.box(28, 420, 58, 40, 8, '#8c6a2f');
  b.line(28, 440, 86, 440, '#6b4a2f', 5);
  b.boxLine(46, 408, 22, 14, 6, '#6b4a2f', 4);
  if (!on('suitcase')) {
    b.box(44, 386, 44, 34, 7, '#7a3b2e');
    b.line(44, 403, 88, 403, '#54381f', 4);
  }
  b.disc(40, 434, 7, '#d96c57');
  b.disc(74, 450, 6, '#5d8aa8');
  // Pigeons on the platform.
  const pigeons = on('pigeon-count') ? 2 : 3;
  for (let i = 0; i < pigeons; i++) {
    const px = 452 + i * 34;
    const py = 452 + (i % 2) * 12;
    b.oval(px, py, 13, 9, '#8a97a5', -0.2);
    b.disc(px + 11, py - 8, 6, '#5d7a8c');
    b.poly([[px + 16, py - 8], [px + 23, py - 6], [px + 16, py - 4]], '#f6c453');
    b.poly([[px - 12, py - 2], [px - 24, py + 2], [px - 11, py + 5]], '#6b7c8c');
    b.line(px, py + 8, px, py + 15, '#d96c57', 2.4);
  }
  framedPicture(b, 474, 300, 52, 40, '#35507a', '#2f5d46', true);
}

export const tramScene = {
  id: 'tram',
  name: 'Night Tram Terminus',
  sub: 'Expert · the last car home',
  level: 'Expert',
  seconds: 210,
  paint: paintTram,
  diffs: [
    { id: 'tower-flag', x: 322, y: 22, r: 26, label: 'the tower flag came down' },
    { id: 'tower-clock', x: 310, y: 122, r: 38, label: 'the tower clock changed' },
    { id: 'destination', x: 310, y: 286, r: 40, label: 'the tram is going elsewhere' },
    { id: 'tram-number', x: 172, y: 285, r: 30, label: 'the route number changed' },
    { id: 'passenger-hat', x: 247, y: 332, r: 26, label: 'a passenger lost their hat' },
    { id: 'tram-colour', x: 310, y: 370, r: 44, label: 'the tram was repainted' },
    { id: 'headlamp', x: 146, y: 402, r: 32, label: 'the headlamp went out' },
    { id: 'poster-word', x: 423, y: 410, r: 40, label: 'the poster fixed its spelling' },
    { id: 'platform-lamp', x: 560, y: 286, r: 34, label: 'a platform lamp went out' },
    { id: 'suitcase', x: 66, y: 403, r: 34, label: 'a suitcase was collected' },
    { id: 'pigeon-count', x: 500, y: 456, r: 40, label: 'a pigeon flew away' },
    { id: 'puddle-glow', x: 96, y: 510, r: 40, label: 'the puddle lost its reflection' },
  ],
};
