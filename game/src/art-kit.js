// Shared drawing tools for the four hand-painted scenes.
// Every scene is painted twice from the same code; a small set of
// named switches flips individual details in the second painting.

export function makeRng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export class Brush {
  constructor(ctx) {
    this.c = ctx;
  }
  fill(color) { this.c.fillStyle = color; return this; }
  stroke(color, width = 2) { this.c.strokeStyle = color; this.c.lineWidth = width; return this; }
  rect(x, y, w, h, color) {
    this.c.fillStyle = color;
    this.c.fillRect(x, y, w, h);
    return this;
  }
  box(x, y, w, h, r, color) {
    const c = this.c;
    c.beginPath();
    c.roundRect(x, y, w, h, r);
    c.fillStyle = color;
    c.fill();
    return this;
  }
  boxLine(x, y, w, h, r, color, width = 2) {
    const c = this.c;
    c.beginPath();
    c.roundRect(x, y, w, h, r);
    c.strokeStyle = color;
    c.lineWidth = width;
    c.stroke();
    return this;
  }
  disc(x, y, r, color) {
    const c = this.c;
    c.beginPath();
    c.arc(x, y, r, 0, Math.PI * 2);
    c.fillStyle = color;
    c.fill();
    return this;
  }
  ring(x, y, r, color, width = 3) {
    const c = this.c;
    c.beginPath();
    c.arc(x, y, r, 0, Math.PI * 2);
    c.strokeStyle = color;
    c.lineWidth = width;
    c.stroke();
    return this;
  }
  oval(x, y, rx, ry, color, rot = 0) {
    const c = this.c;
    c.beginPath();
    c.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
    c.fillStyle = color;
    c.fill();
    return this;
  }
  line(x1, y1, x2, y2, color, width = 2) {
    const c = this.c;
    c.beginPath();
    c.moveTo(x1, y1);
    c.lineTo(x2, y2);
    c.strokeStyle = color;
    c.lineWidth = width;
    c.lineCap = 'round';
    c.stroke();
    return this;
  }
  poly(points, color) {
    const c = this.c;
    c.beginPath();
    c.moveTo(points[0][0], points[0][1]);
    for (let i = 1; i < points.length; i++) c.lineTo(points[i][0], points[i][1]);
    c.closePath();
    c.fillStyle = color;
    c.fill();
    return this;
  }
  curve(points, color, width = 2) {
    const c = this.c;
    c.beginPath();
    c.moveTo(points[0][0], points[0][1]);
    for (let i = 1; i + 1 < points.length; i += 2) {
      c.quadraticCurveTo(points[i][0], points[i][1], points[i + 1][0], points[i + 1][1]);
    }
    c.strokeStyle = color;
    c.lineWidth = width;
    c.lineCap = 'round';
    c.stroke();
    return this;
  }
  text(str, x, y, size, color, font = 'Georgia, serif', align = 'center', weight = 'bold') {
    const c = this.c;
    c.fillStyle = color;
    c.font = `${weight} ${size}px ${font}`;
    c.textAlign = align;
    c.textBaseline = 'middle';
    c.fillText(str, x, y);
    return this;
  }
  // Vertical wash from one colour to another.
  wash(x, y, w, h, top, bottom) {
    const grad = this.c.createLinearGradient(0, y, 0, y + h);
    grad.addColorStop(0, top);
    grad.addColorStop(1, bottom);
    this.c.fillStyle = grad;
    this.c.fillRect(x, y, w, h);
    return this;
  }
  // Soft radial glow, for lamps and windows at dusk.
  glow(x, y, r, color) {
    const grad = this.c.createRadialGradient(x, y, 0, x, y, r);
    grad.addColorStop(0, color);
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    this.c.fillStyle = grad;
    this.c.fillRect(x - r, y - r, r * 2, r * 2);
    return this;
  }
  shadow(x, y, rx, ry, alpha = 0.18) {
    return this.oval(x, y, rx, ry, `rgba(30,20,10,${alpha})`);
  }
}

// A row of books with varied heights, spines and one leaning volume.
export function bookRow(b, x, y, count, palette, rng, hBase = 44) {
  let cx = x;
  for (let i = 0; i < count; i++) {
    const w = 11 + rng() * 8;
    const h = hBase * (0.82 + rng() * 0.3);
    const col = palette[Math.floor(rng() * palette.length)];
    b.box(cx, y - h, w, h, 2, col);
    b.rect(cx + 2, y - h + 6, w - 4, 3, 'rgba(255,246,220,0.75)');
    b.rect(cx + 2, y - 9, w - 4, 2, 'rgba(0,0,0,0.18)');
    cx += w + 2;
  }
  return cx;
}

// Glass jars with coloured contents and cork lids, on an invisible shelf line.
export function jarRow(b, x, y, count, palette, rng) {
  let cx = x;
  for (let i = 0; i < count; i++) {
    const w = 24 + rng() * 10;
    const h = 34 + rng() * 22;
    const col = palette[Math.floor(rng() * palette.length)];
    b.box(cx, y - h, w, h, 6, 'rgba(235,245,248,0.55)');
    b.box(cx + 3, y - h + 10, w - 6, h - 13, 4, col);
    b.box(cx + 2, y - h - 5, w - 4, 8, 3, '#b07a45');
    b.rect(cx + 5, y - h + 12, 4, h - 20, 'rgba(255,255,255,0.5)');
    cx += w + 7;
  }
  return cx;
}

// A potted plant: terracotta pot, arching leaves, optional blossoms.
export function pottedPlant(b, x, y, scale, leaf, blossom, rng) {
  b.poly([[x - 16 * scale, y], [x + 16 * scale, y], [x + 12 * scale, y + 26 * scale], [x - 12 * scale, y + 26 * scale]], '#b45f3d');
  b.box(x - 18 * scale, y - 6 * scale, 36 * scale, 9 * scale, 3, '#c9714a');
  for (let i = 0; i < 9; i++) {
    const ang = -Math.PI / 2 + (i - 4) * 0.34 + rng() * 0.12;
    const len = (34 + rng() * 26) * scale;
    const tx = x + Math.cos(ang) * len;
    const ty = y - 6 * scale + Math.sin(ang) * len;
    b.curve([[x, y - 6 * scale], [(x + tx) / 2, (y + ty) / 2 - 8 * scale], [tx, ty]], leaf, 3.4 * scale);
    b.oval(tx, ty, 8 * scale, 4.5 * scale, leaf, ang);
  }
  if (blossom) {
    for (let i = 0; i < 5; i++) {
      const bx = x + (rng() - 0.5) * 52 * scale;
      const by = y - (30 + rng() * 30) * scale;
      for (let p = 0; p < 5; p++) {
        const a = (p / 5) * Math.PI * 2;
        b.disc(bx + Math.cos(a) * 5 * scale, by + Math.sin(a) * 5 * scale, 4.4 * scale, blossom);
      }
      b.disc(bx, by, 3 * scale, '#f6c453');
    }
  }
}

// Hanging pendant lamp with a warm bulb.
export function pendantLamp(b, x, yTop, drop, shade, lit = true) {
  b.line(x, yTop, x, yTop + drop, 'rgba(40,30,20,0.8)', 2.5);
  b.poly([[x - 26, yTop + drop + 26], [x + 26, yTop + drop + 26], [x + 11, yTop + drop], [x - 11, yTop + drop]], shade);
  if (lit) {
    b.glow(x, yTop + drop + 34, 52, 'rgba(255,214,130,0.55)');
    b.disc(x, yTop + drop + 30, 8, '#ffe6a8');
  } else {
    b.disc(x, yTop + drop + 30, 8, '#9aa3a8');
  }
}

// A round wall clock; hour/minute hands point where told.
export function wallClock(b, x, y, r, hourAngle, minuteAngle, face = '#fdf6e3', rim = '#6b4a2f') {
  b.disc(x, y, r, rim);
  b.disc(x, y, r - 5, face);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const inner = i % 3 === 0 ? r - 15 : r - 11;
    b.line(x + Math.sin(a) * inner, y - Math.cos(a) * inner, x + Math.sin(a) * (r - 8), y - Math.cos(a) * (r - 8), '#54432e', i % 3 === 0 ? 3 : 1.6);
  }
  b.line(x, y, x + Math.sin(hourAngle) * (r - 20), y - Math.cos(hourAngle) * (r - 20), '#33261a', 4.5);
  b.line(x, y, x + Math.sin(minuteAngle) * (r - 12), y - Math.cos(minuteAngle) * (r - 12), '#33261a', 3);
  b.disc(x, y, 4, '#b4452f');
}

// A sitting cat in profile, tail curled round its feet.
export function sittingCat(b, x, y, scale, fur, eyeOpen = true) {
  const s = scale;
  b.oval(x, y - 18 * s, 20 * s, 24 * s, fur);                    // body
  b.disc(x + 4 * s, y - 48 * s, 15 * s, fur);                    // head
  b.poly([[x - 8 * s, y - 58 * s], [x - 4 * s, y - 72 * s], [x + 2 * s, y - 60 * s]], fur);
  b.poly([[x + 8 * s, y - 60 * s], [x + 15 * s, y - 72 * s], [x + 17 * s, y - 57 * s]], fur);
  b.curve([[x - 18 * s, y - 4 * s], [x - 34 * s, y + 2 * s], [x - 8 * s, y + 4 * s], [x + 16 * s, y + 2 * s]], fur, 7 * s);
  b.oval(x + 10 * s, y - 2 * s, 12 * s, 5 * s, fur);             // front paws
  if (eyeOpen) {
    b.disc(x + 9 * s, y - 50 * s, 2.2 * s, '#20301f');
    b.disc(x + 16 * s, y - 50 * s, 2.2 * s, '#20301f');
  } else {
    b.line(x + 6 * s, y - 50 * s, x + 12 * s, y - 50 * s, '#20301f', 2 * s);
    b.line(x + 13 * s, y - 50 * s, x + 19 * s, y - 50 * s, '#20301f', 2 * s);
  }
  b.poly([[x + 12 * s, y - 44 * s], [x + 16 * s, y - 44 * s], [x + 14 * s, y - 41 * s]], '#d97b7b');
}

// Bunting: a sagging string of triangular flags.
export function bunting(b, x1, y1, x2, y2, sag, palette, flags = 9) {
  const pts = [];
  for (let i = 0; i <= 24; i++) {
    const t = i / 24;
    pts.push([x1 + (x2 - x1) * t, y1 + (y2 - y1) * t + Math.sin(t * Math.PI) * sag]);
  }
  for (let i = 0; i + 1 < pts.length; i++) b.line(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], 'rgba(60,45,30,0.7)', 1.8);
  for (let i = 0; i < flags; i++) {
    const t = (i + 0.5) / flags;
    const px = x1 + (x2 - x1) * t;
    const py = y1 + (y2 - y1) * t + Math.sin(t * Math.PI) * sag;
    const w = ((x2 - x1) / flags) * 0.42;
    b.poly([[px - w, py], [px + w, py], [px, py + 26]], palette[i % palette.length]);
  }
}

// Chequered floor tiles in gentle perspective.
export function tileFloor(b, x, y, w, h, rows, cols, colA, colB) {
  for (let r = 0; r < rows; r++) {
    const t0 = r / rows;
    const t1 = (r + 1) / rows;
    const y0 = y + h * t0 * t0;
    const y1 = y + h * t1 * t1;
    for (let cIdx = 0; cIdx < cols; cIdx++) {
      const x0 = x + (w / cols) * cIdx;
      b.rect(x0, y0, w / cols + 1, y1 - y0 + 1, (r + cIdx) % 2 ? colA : colB);
    }
  }
}

// Wooden planks with grain lines.
export function plankWall(b, x, y, w, h, base, dark, rng, vertical = true) {
  b.rect(x, y, w, h, base);
  const step = 46;
  if (vertical) {
    for (let px = x + step; px < x + w; px += step) b.line(px, y, px, y + h, dark, 2);
    for (let i = 0; i < 26; i++) {
      const gx = x + rng() * w;
      const gy = y + rng() * h;
      b.line(gx, gy, gx + (rng() - 0.5) * 4, gy + 26 + rng() * 40, dark, 1);
    }
  } else {
    for (let py = y + step; py < y + h; py += step) b.line(x, py, x + w, py, dark, 2);
  }
}

// Speckle texture so flat walls feel painted rather than printed.
export function speckle(b, x, y, w, h, count, color, rng, maxR = 2.2) {
  for (let i = 0; i < count; i++) {
    b.disc(x + rng() * w, y + rng() * h, 0.8 + rng() * maxR, color);
  }
}

// A framed picture with a tiny landscape inside.
export function framedPicture(b, x, y, w, h, sky, hill, sun) {
  b.box(x - 5, y - 5, w + 10, h + 10, 3, '#7a5230');
  b.rect(x, y, w, h, sky);
  if (sun) b.disc(x + w * 0.72, y + h * 0.3, Math.min(w, h) * 0.16, '#f6c453');
  b.poly([[x, y + h], [x + w * 0.4, y + h * 0.45], [x + w * 0.75, y + h]], hill);
  b.poly([[x + w * 0.45, y + h], [x + w * 0.8, y + h * 0.55], [x + w, y + h]], hill);
}
