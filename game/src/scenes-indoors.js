// Two interior scenes, each painted twice from one set of instructions.
// `on(id)` is true only in the altered painting, for that named detail.

import {
  Brush, makeRng, bookRow, jarRow, pottedPlant, pendantLamp,
  wallClock, sittingCat, bunting, tileFloor, plankWall, speckle, framedPicture,
} from './art-kit.js';

export const PANEL_W = 620;
export const PANEL_H = 540;

// ---------------------------------------------------------------- bakery
function paintBakery(ctx, on) {
  const b = new Brush(ctx);
  const rng = makeRng(1207);
  b.wash(0, 0, PANEL_W, 452, '#f7e3bd', '#efd3a4');
  speckle(b, 0, 0, PANEL_W, 440, 260, 'rgba(190,150,90,0.16)', rng);
  b.rect(0, 392, PANEL_W, 60, '#2e7d74');
  for (let x = 14; x < PANEL_W; x += 44) b.boxLine(x, 402, 32, 40, 4, 'rgba(255,244,214,0.35)', 2);
  tileFloor(b, 0, 452, PANEL_W, 88, 4, 10, '#e8b98a', '#f4ddba');

  // Window with morning hills.
  b.box(34, 36, 196, 208, 8, '#8a5a34');
  b.wash(44, 46, 176, 188, '#bfe6f2', '#fdf3cf');
  if (on('window-sun')) {
    b.oval(96, 92, 34, 17, '#ffffff');
    b.oval(122, 84, 26, 15, '#ffffff');
    b.oval(74, 86, 22, 13, '#f2f7f9');
  } else {
    b.glow(178, 88, 58, 'rgba(255,220,120,0.65)');
    b.disc(178, 88, 24, '#f9c74f');
    b.disc(178, 88, 18, '#ffd97a');
  }
  b.poly([[44, 234], [110, 150], [176, 234]], '#7fb069');
  b.poly([[120, 234], [190, 166], [220, 234]], '#5d9c59');
  for (let i = 0; i < 7; i++) {
    const tx = 58 + rng() * 150;
    const ty = 196 + rng() * 30;
    b.poly([[tx, ty - 22], [tx - 8, ty], [tx + 8, ty]], '#3e7d44');
    b.rect(tx - 2, ty, 4, 8, '#6b4a2f');
  }
  b.line(132, 46, 132, 234, '#8a5a34', 6);
  b.line(44, 140, 220, 140, '#8a5a34', 6);
  // Curtains.
  for (const side of [0, 1]) {
    const cx = side ? 196 : 44;
    b.poly([[cx, 46], [cx + (side ? 24 : 24), 46], [cx + (side ? 6 : 18), 150], [cx, 190]], '#d96c57');
    for (let i = 1; i < 4; i++) b.line(cx + i * 6, 50, cx + i * 4, 170, 'rgba(120,40,30,0.35)', 2);
  }
  b.box(28, 240, 208, 12, 4, '#8a5a34');

  // Shop sign.
  b.box(262, 34, 322, 58, 10, '#274156');
  b.boxLine(268, 40, 310, 46, 8, '#f6c453', 2);
  b.text(on('sign-word') ? 'SUNSET BAKERY' : 'SUNRISE BAKERY', 423, 64, 30, '#ffe9b8');
  b.disc(288, 63, 7, '#f6c453');
  b.disc(558, 63, 7, '#f6c453');

  // Bunting under the sign.
  const flags = ['#d96c57', '#f6c453', '#2e7d74', '#e88ca0', '#5d8aa8'];
  if (on('flag-colour')) flags[4] = '#7a4a8c';
  bunting(b, 252, 104, 596, 104, 26, flags, 9);

  // Wall clock and a framed print.
  wallClock(b, 286, 168, 34, on('clock-time') ? 5.6 : 2.2, on('clock-time') ? 0.4 : 3.9);
  framedPicture(b, 330, 140, 62, 48, '#cfe8ef', '#7fb069', true);

  // Shelf of jam jars.
  b.rect(416, 196, 178, 10, '#8a5a34');
  b.poly([[428, 206], [440, 206], [428, 222]], '#6b4a2f');
  b.poly([[570, 206], [582, 206], [582, 222]], '#6b4a2f');
  const jam = ['#c73e54', '#e88c30', '#7a4a8c', '#c73e54', '#d9a441'];
  if (on('jar-colour')) jam[2] = '#2e9e6b';
  jarRow(b, 424, 196, 5, jam, makeRng(55));

  // Menu board.
  b.box(250, 214, 112, 116, 6, '#33302e');
  b.boxLine(256, 220, 100, 104, 4, '#8a5a34', 3);
  b.text('TODAY', 306, 236, 17, '#ffe9b8');
  const lines = [['FARM LOAF', '6'], ['CROISSANT', on('menu-price') ? '9' : '4'], ['PLUM TART', '5'], ['RYE LOAF', '7']];
  lines.forEach(([name, price], i) => {
    b.text(name, 264, 262 + i * 20, 11.5, '#f4ead2', 'Georgia, serif', 'left');
    b.text(price, 350, 262 + i * 20, 14, '#f6c453', 'Georgia, serif', 'right');
  });

  // Pendant lamps.
  pendantLamp(b, 452, 108, 44, '#2e7d74', true);
  pendantLamp(b, 552, 108, 44, '#d96c57', !on('lamp-off'));

  // Counter with a striped front.
  b.box(238, 372, 356, 84, 6, '#a9713f');
  for (let x = 248; x < 584; x += 34) b.rect(x, 386, 16, 70, 'rgba(255,240,210,0.28)');
  b.box(228, 358, 376, 18, 6, '#6b4a2f');
  // Glass case of pastries.
  b.box(440, 292, 152, 66, 6, 'rgba(220,240,246,0.45)');
  b.boxLine(440, 292, 152, 66, 6, '#8a5a34', 3);
  for (let i = 0; i < 5; i++) {
    const px = 462 + i * 28;
    b.oval(px, 338, 12, 8, i % 2 ? '#e0a458' : '#c97e3d');
    b.curve([[px - 9, 334], [px, 328], [px + 9, 334]], '#8a5a34', 2);
    b.oval(px, 314, 11, 7, i % 2 ? '#d98a4a' : '#eab676');
  }
  b.rect(448, 324, 136, 4, 'rgba(138,90,52,0.7)');
  // Cake on a stand.
  b.line(392, 358, 392, 330, '#7d8590', 5);
  b.oval(392, 360, 30, 6, '#9aa5b1');
  b.oval(392, 328, 44, 9, '#e8edf0');
  b.box(358, 292, 68, 34, 6, '#fdf3e3');
  b.box(358, 292, 68, 12, 6, '#e88ca0');
  for (let x = 364; x < 424; x += 12) b.disc(x, 306, 6, '#e88ca0');
  const cherries = on('cake-cherries') ? 3 : 5;
  for (let i = 0; i < cherries; i++) {
    const cx = 370 + i * 11 + (5 - cherries) * 5;
    b.disc(cx, 288, 6, '#b51f3d');
    b.line(cx, 284, cx + 4, 276, '#3e7d44', 2);
  }
  // Bread loaves in a basket on the counter.
  b.poly([[256, 358], [336, 358], [326, 336], [266, 336]], '#b07a45');
  for (let i = 0; i < 3; i++) {
    const lx = 278 + i * 20;
    b.oval(lx, 334, 15, 10, '#d99a52', -0.3);
    b.line(lx - 7, 330, lx + 5, 326, '#a9713f', 2.4);
  }

  // Small table with teapot and cups, left foreground.
  b.oval(118, 402, 74, 14, '#8a5a34');
  b.line(84, 408, 74, 470, '#6b4a2f', 6);
  b.line(152, 408, 162, 470, '#6b4a2f', 6);
  b.oval(96, 380, 24, 17, '#2e7d74');
  b.poly([[74, 378], [58, 368], [72, 390]], '#25665e');
  b.curve([[118, 370], [134, 372], [128, 388]], '#25665e', 5);
  b.disc(96, 362, 6, '#f6c453');
  const cups = on('cup-count') ? 2 : 3;
  for (let i = 0; i < cups; i++) {
    const cx = 140 + i * 26;
    b.box(cx - 9, 386, 18, 13, 3, '#fdf6e3');
    b.ring(cx + 12, 392, 5, '#fdf6e3', 3);
    b.oval(cx, 387, 8, 2.6, '#8a5a34');
  }

  // Plant on the sill, cat on the rug.
  pottedPlant(b, 196, 212, 0.72, '#3e7d44', '#f6c453', makeRng(9));
  b.oval(196, 508, 118, 26, '#b4452f');
  b.oval(196, 508, 92, 19, '#d96c57');
  b.oval(196, 508, 62, 13, '#f2d5a0');
  sittingCat(b, 196, 502, 1.18, '#e08a3c', true);
  b.ring(201, 456, 8, '#274156', 4.5);
  if (!on('cat-bell')) b.disc(208, 465, 5, '#f6c453');

  // Flour sacks by the counter.
  for (let i = 0; i < 2; i++) {
    const sx = 548 + i * 34;
    b.box(sx - 17, 462 - i * 6, 36, 52, 10, '#e9dcc0');
    b.boxLine(sx - 17, 462 - i * 6, 36, 52, 10, '#b8a67e', 2.4);
    b.text('FLOUR', sx + 1, 486 - i * 6, 10, '#8a5a34');
  }
}

export const bakeryScene = {
  id: 'bakery',
  name: 'Sunrise Bakery',
  sub: 'Warm-up · the morning counter',
  level: 'Easy',
  seconds: 150,
  paint: paintBakery,
  diffs: [
    { id: 'window-sun', x: 150, y: 90, r: 44, label: 'the sun became a cloud' },
    { id: 'sign-word', x: 423, y: 63, r: 42, label: 'the sign now says SUNSET' },
    { id: 'flag-colour', x: 424, y: 132, r: 26, label: 'one bunting flag changed colour' },
    { id: 'clock-time', x: 286, y: 168, r: 38, label: 'the clock tells a different time' },
    { id: 'jar-colour', x: 492, y: 168, r: 30, label: 'the plum jam turned green' },
    { id: 'menu-price', x: 350, y: 282, r: 24, label: 'the croissant price jumped' },
    { id: 'lamp-off', x: 552, y: 182, r: 34, label: 'one pendant lamp went out' },
    { id: 'cake-cherries', x: 392, y: 288, r: 34, label: 'two cherries are missing' },
    { id: 'cup-count', x: 178, y: 392, r: 30, label: 'a teacup vanished' },
    { id: 'cat-bell', x: 208, y: 465, r: 24, label: "the cat lost its bell" },
  ],
};

// ------------------------------------------------------------- clockmaker
function gear(b, x, y, r, teeth, color, hole) {
  for (let i = 0; i < teeth; i++) {
    const a = (i / teeth) * Math.PI * 2;
    b.line(x + Math.cos(a) * (r - 4), y + Math.sin(a) * (r - 4), x + Math.cos(a) * (r + 5), y + Math.sin(a) * (r + 5), color, 6);
  }
  b.disc(x, y, r, color);
  b.disc(x, y, r * 0.42, hole);
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + 0.4;
    b.disc(x + Math.cos(a) * r * 0.68, y + Math.sin(a) * r * 0.68, r * 0.16, hole);
  }
}

function paintClockmaker(ctx, on) {
  const b = new Brush(ctx);
  const rng = makeRng(4711);
  plankWall(b, 0, 0, PANEL_W, 446, '#33565a', 'rgba(16,34,36,0.55)', rng);
  speckle(b, 0, 0, PANEL_W, 446, 200, 'rgba(255,230,180,0.07)', rng);
  b.wash(0, 446, PANEL_W, 94, '#6b4a2f', '#54381f');
  for (let x = 0; x < PANEL_W; x += 78) b.line(x, 446, x - 26, 540, 'rgba(40,24,10,0.5)', 3);
  b.line(0, 446, PANEL_W, 446, '#3d2812', 4);

  // Sign.
  b.box(196, 22, 228, 48, 8, '#20363a');
  b.boxLine(202, 28, 216, 36, 6, '#d9a441', 2);
  b.text(on('sign-word') ? 'TICK AND TOCK' : 'TICK & TOCK', 310, 47, 27, '#f2d5a0');

  // Grandfather clock, left.
  b.box(36, 92, 104, 354, 8, '#5d3d22');
  b.box(46, 102, 84, 334, 6, '#6f4a2a');
  wallClock(b, 88, 158, 40, 1.1, 5.5, '#fdf6e3', '#3d2812');
  b.box(58, 216, 60, 150, 6, 'rgba(200,225,232,0.35)');
  b.boxLine(58, 216, 60, 150, 6, '#3d2812', 3);
  const swing = on('pendulum') ? 16 : -16;
  b.line(88, 226, 88 + swing, 330, '#d9a441', 4);
  b.disc(88 + swing, 340, 15, '#e8b64c');
  b.disc(88 + swing, 340, 9, '#c9932f');
  b.line(66, 226, 66, 300, 'rgba(217,164,65,0.8)', 3);
  b.line(110, 226, 110, 286, 'rgba(217,164,65,0.8)', 3);
  b.box(52, 386, 72, 34, 4, '#54381f');
  b.disc(88, 403, 6, '#d9a441');

  // Cuckoo clock, top right.
  b.poly([[468, 108], [518, 62], [568, 108]], '#54381f');
  b.box(476, 104, 84, 96, 6, '#7a5230');
  b.box(502, 116, 32, 34, 14, '#2c1c0e');
  if (!on('cuckoo')) {
    b.oval(518, 136, 10, 13, '#e88ca0');
    b.disc(518, 122, 8, '#f2a7bb');
    b.poly([[524, 122], [534, 125], [524, 128]], '#f6c453');
    b.disc(521, 120, 2, '#20301f');
  }
  wallClock(b, 518, 176, 21, 3.6, 0.2, '#fdf6e3', '#3d2812');
  b.line(496, 200, 492, 244, '#d9a441', 3);
  b.poly([[486, 244], [498, 244], [492, 262]], '#8a5a34');
  b.line(540, 200, 544, 232, '#d9a441', 3);
  b.poly([[538, 232], [550, 232], [544, 250]], '#8a5a34');

  // A cluster of wall clocks, centre.
  wallClock(b, 206, 128, 38, on('clock-hands') ? 4.4 : 0.9, 2.8);
  wallClock(b, 292, 116, 27, 5.9, 1.4, '#e8f0e6', '#274156');
  wallClock(b, 368, 134, 33, 2.4, 4.7, '#fbe8dd', '#7a3b2e');
  b.box(176, 196, 62, 62, 8, '#274156');
  wallClock(b, 207, 227, 27, 3.1, 0.05, '#fdf6e3', '#274156');
  wallClock(b, 438, 122, 24, 1.8, 3.3, '#fdf6e3', '#3e5c46');
  // Small alarm clocks on a shelf.
  b.rect(252, 214, 196, 9, '#54381f');
  for (let i = 0; i < 4; i++) {
    const ax = 282 + i * 48;
    b.disc(ax - 13, 176, 7, '#d9a441');
    b.disc(ax + 13, 176, 7, '#d9a441');
    wallClock(b, ax, 194, 19, 0.7 + i, 3.8 - i * 0.6, i === 2 && on('alarm-face') ? '#f6c453' : '#fdf6e3', '#7a3b2e');
    b.line(ax - 10, 210, ax - 14, 220, '#54381f', 3);
    b.line(ax + 10, 210, ax + 14, 220, '#54381f', 3);
  }

  // Window with the night sky, right.
  b.box(486, 272, 112, 132, 8, '#3d2812');
  b.wash(494, 280, 96, 116, '#1d2b4a', '#35507a');
  const stars = on('star-count') ? 9 : 16;
  const starRng = makeRng(31);
  for (let i = 0; i < stars; i++) {
    const sx = 502 + starRng() * 80;
    const sy = 288 + starRng() * 92;
    b.disc(sx, sy, 1.8, '#ffeec2');
  }
  if (on('moon-phase')) {
    b.disc(556, 306, 15, '#f7e8b8');
    b.disc(548, 300, 13, '#24365c');
  } else {
    b.disc(556, 306, 15, '#f7e8b8');
    b.disc(550, 302, 3, '#e3d096');
    b.disc(562, 312, 2.4, '#e3d096');
  }
  b.poly([[494, 396], [530, 352], [566, 396]], '#16233c');
  b.poly([[540, 396], [572, 362], [590, 396]], '#101b30');
  b.line(542, 280, 542, 396, '#3d2812', 5);
  b.line(494, 338, 590, 338, '#3d2812', 5);

  // Workbench.
  b.box(158, 356, 330, 20, 5, '#7a5230');
  b.box(170, 376, 18, 70, 4, '#5d3d22');
  b.box(458, 376, 18, 70, 4, '#5d3d22');
  b.box(196, 386, 250, 44, 5, '#6f4a2a');
  for (let i = 0; i < 3; i++) {
    b.box(206 + i * 82, 394, 70, 28, 4, '#5d3d22');
    b.disc(241 + i * 82, 408, 5, '#d9a441');
  }
  // Gears and parts scattered on the bench.
  gear(b, 216, 332, 24, 10, '#c9932f', '#33565a');
  gear(b, 262, 340, 16, 8, on('gear-colour') ? '#b4452f' : '#9aa5b1', '#33565a');
  gear(b, 300, 326, 13, 8, '#d9a441', '#33565a');
  for (let i = 0; i < 8; i++) {
    b.disc(330 + rng() * 60, 338 + rng() * 14, 3, '#e8b64c');
  }
  // Tools: screwdriver, tweezers, magnifier lamp.
  if (!on('screwdriver')) {
    b.line(398, 348, 438, 336, '#c7ced6', 4);
    b.line(438, 336, 458, 330, '#b4452f', 9);
  }
  b.line(356, 352, 392, 342, '#c7ced6', 3);
  b.line(356, 346, 392, 342, '#aab4be', 3);
  b.line(462, 356, 440, 300, '#274156', 6);
  b.line(440, 300, 408, 282, '#274156', 6);
  b.ring(396, 278, 21, '#274156', 6);
  b.disc(396, 278, 18, 'rgba(200,230,240,0.35)');
  b.glow(396, 292, 62, 'rgba(255,220,150,0.35)');
  // Open pocket watch under the lens.
  b.disc(396, 340, 17, '#e8b64c');
  b.disc(396, 340, 13, '#fdf6e3');
  b.line(396, 340, 396, 330, '#33261a', 2.4);
  b.line(396, 340, 403, 344, '#33261a', 2.4);
  // Books and an hourglass at the bench end.
  bookRow(b, 168, 356, 4, ['#7a3b2e', '#274156', '#3e5c46', '#8c6a2f'], makeRng(4), 52);
  b.box(474, 300, 30, 6, 3, '#54381f');
  b.box(474, 350, 30, 6, 3, '#54381f');
  b.poly([[478, 306], [500, 306], [489, 328]], 'rgba(220,240,246,0.6)');
  b.poly([[478, 350], [500, 350], [489, 328]], 'rgba(220,240,246,0.6)');
  b.poly([[482, 312], [496, 312], [489, 326]], '#e8b64c');
  b.poly([[483, 350], [495, 350], [489, 340]], '#e8b64c');

  // Row of hanging keys.
  b.rect(160, 258, 150, 8, '#54381f');
  const keys = on('key-missing') ? [0, 1, 3] : [0, 1, 2, 3];
  for (const i of keys) {
    const kx = 182 + i * 38;
    b.ring(kx, 282, 9, '#d9a441', 4);
    b.line(kx, 291, kx, 316, '#d9a441', 5);
    b.line(kx, 308, kx + 9, 308, '#d9a441', 4);
    b.line(kx, 316, kx + 8, 316, '#d9a441', 4);
  }
  framedPicture(b, 336, 252, 56, 42, '#2c4258', '#3e5c46', false);

  // Rug and the shop cat asleep on a cushion.
  b.oval(322, 500, 190, 30, '#7a3b2e');
  b.oval(322, 500, 158, 23, '#93503c');
  for (let i = 0; i < 7; i++) {
    const dx = 196 + i * 42;
    b.poly([[dx, 488], [dx + 13, 500], [dx, 512], [dx - 13, 500]], i === 3 && on('rug-diamond') ? '#f6c453' : '#e8d9b8');
  }
  b.oval(528, 492, 62, 20, '#3e5c46');
  b.oval(528, 486, 54, 17, '#4d7260');
  b.oval(528, 472, 34, 16, '#4a4a52');
  b.disc(556, 462, 14, '#4a4a52');
  b.poly([[546, 452], [548, 440], [554, 450]], '#4a4a52');
  b.poly([[558, 450], [564, 440], [566, 452]], '#4a4a52');
  b.line(550, 464, 556, 464, '#14181c', 2.2);
  b.curve([[496, 478], [478, 488], [492, 496]], '#4a4a52', 7);
  if (!on('cat-tail')) b.disc(492, 496, 5, '#e8e2d4');
  b.text('z', 578, 438, 18, 'rgba(240,230,200,0.85)');
  b.text('z', 592, 420, 13, 'rgba(240,230,200,0.6)');
}

export const clockmakerScene = {
  id: 'clockmaker',
  name: "The Clockmaker's Corner",
  sub: 'Medium · every second counts',
  level: 'Medium',
  seconds: 170,
  paint: paintClockmaker,
  diffs: [
    { id: 'sign-word', x: 310, y: 47, r: 40, label: 'the ampersand spelled itself out' },
    { id: 'pendulum', x: 88, y: 338, r: 36, label: 'the pendulum swung the other way' },
    { id: 'cuckoo', x: 518, y: 132, r: 30, label: 'the cuckoo stayed indoors' },
    { id: 'clock-hands', x: 206, y: 128, r: 40, label: 'one clock jumped ahead' },
    { id: 'alarm-face', x: 378, y: 194, r: 26, label: 'an alarm clock turned gold' },
    { id: 'key-missing', x: 258, y: 296, r: 28, label: 'a key is missing from the rail' },
    { id: 'gear-colour', x: 262, y: 340, r: 26, label: 'a gear changed colour' },
    { id: 'screwdriver', x: 432, y: 338, r: 32, label: 'the screwdriver is gone' },
    { id: 'moon-phase', x: 556, y: 306, r: 28, label: 'the moon waned' },
    { id: 'star-count', x: 522, y: 356, r: 34, label: 'some stars went out' },
    { id: 'rug-diamond', x: 322, y: 500, r: 30, label: 'one rug diamond turned gold' },
    { id: 'cat-tail', x: 492, y: 496, r: 24, label: "the cat's white tail-tip vanished" },
  ],
};
