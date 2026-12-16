// The hunt itself: state, input, markers, magnifier and the HUD.
// Scenes arrive as painters plus a list of named differences; this file
// knows nothing about what any scene depicts.

import { PANEL_W, PANEL_H } from './scenes-indoors.js';
import { Chimes } from './sound.js';

const $ = (id) => document.getElementById(id);

export class Hunt {
  constructor(scenes) {
    this.scenes = scenes;
    this.chimes = new Chimes();
    this.left = $('panel-left');
    this.right = $('panel-right');
    this.sceneIndex = 0;
    this.totalScore = 0;
    this.stars = scenes.map(() => 0);
    this.reticle = { x: PANEL_W / 2, y: PANEL_H / 2, shown: false };
    this.lens = null;
    this.hintId = null;
    this.hintUntil = 0;
    this.flash = null;
    this.paused = false;
    this.bindInput();
    this.buildTabs();
    this.startScene(0);
    this.lastTick = performance.now();
    requestAnimationFrame((t) => this.frame(t));
  }

  get scene() { return this.scenes[this.sceneIndex]; }
  get remaining() { return this.scene.diffs.length - this.found.size; }

  buildTabs() {
    const tabs = $('scene-tabs');
    tabs.innerHTML = '';
    this.scenes.forEach((scene, i) => {
      const btn = document.createElement('button');
      btn.className = 'tab';
      btn.innerHTML = `<span class="tab-name">${i + 1}. ${scene.name}</span>` +
        `<span class="tab-meta">${scene.level} · ${scene.diffs.length} differences</span>` +
        `<span class="tab-stars">${'★'.repeat(this.stars[i])}${'☆'.repeat(3 - this.stars[i])}</span>`;
      btn.addEventListener('click', () => { this.chimes.wake(); this.startScene(i); });
      tabs.appendChild(btn);
    });
  }

  startScene(index) {
    this.sceneIndex = index;
    this.found = new Set();
    this.score = 0;
    this.streak = 0;
    this.bestStreak = 0;
    this.mistakes = 0;
    this.hintsLeft = 3;
    this.timeLeft = this.scene.seconds;
    this.finished = false;
    this.hintId = null;
    this.flash = null;
    this.message = `${this.scene.name} — ${this.scene.sub}. Find all ${this.scene.diffs.length} differences.`;
    this.paintPanels();
    this.refreshHud();
    [...$('scene-tabs').children].forEach((el, i) => el.classList.toggle('active', i === index));
  }

  // Paint both versions once onto offscreen canvases; markers and the
  // magnifier are composited over them every frame.
  paintPanels() {
    const make = (changed) => {
      const cv = document.createElement('canvas');
      cv.width = PANEL_W;
      cv.height = PANEL_H;
      const ctx = cv.getContext('2d');
      const on = (id) => changed && this.scene.diffs.some((d) => d.id === id);
      this.scene.paint(ctx, on);
      return cv;
    };
    this.artLeft = make(false);
    this.artRight = make(true);
  }

  bindInput() {
    for (const [canvas, side] of [[this.left, 'left'], [this.right, 'right']]) {
      canvas.addEventListener('pointerdown', (ev) => {
        this.chimes.wake();
        const p = this.toPanel(canvas, ev);
        this.guess(p.x, p.y);
      });
      canvas.addEventListener('pointermove', (ev) => {
        const p = this.toPanel(canvas, ev);
        this.lens = { ...p, side };
        this.reticle.shown = false;
      });
      canvas.addEventListener('pointerleave', () => { this.lens = null; });
    }
    $('hint-btn').addEventListener('click', () => this.useHint());
    $('restart-btn').addEventListener('click', () => this.startScene(this.sceneIndex));
    $('pause-btn').addEventListener('click', () => this.togglePause());
    $('sound-btn').addEventListener('click', (ev) => {
      this.chimes.muted = !this.chimes.muted;
      ev.currentTarget.textContent = this.chimes.muted ? '🔇 Sound off' : '🔊 Sound on';
    });
    window.addEventListener('keydown', (ev) => this.onKey(ev));
  }

  toPanel(canvas, ev) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((ev.clientX - rect.left) / rect.width) * PANEL_W,
      y: ((ev.clientY - rect.top) / rect.height) * PANEL_H,
    };
  }

  onKey(ev) {
    const step = ev.shiftKey ? 42 : 16;
    const r = this.reticle;
    if (ev.key.startsWith('Arrow')) {
      r.shown = true;
      if (ev.key === 'ArrowLeft') r.x = Math.max(10, r.x - step);
      if (ev.key === 'ArrowRight') r.x = Math.min(PANEL_W - 10, r.x + step);
      if (ev.key === 'ArrowUp') r.y = Math.max(10, r.y - step);
      if (ev.key === 'ArrowDown') r.y = Math.min(PANEL_H - 10, r.y + step);
      ev.preventDefault();
    } else if (ev.key === 'Enter' || ev.key === ' ') {
      this.chimes.wake();
      if (r.shown) this.guess(r.x, r.y);
      ev.preventDefault();
    } else if (ev.key === 'h' || ev.key === 'H') this.useHint();
    else if (ev.key === 'r' || ev.key === 'R') this.startScene(this.sceneIndex);
    else if (ev.key === 'p' || ev.key === 'P') this.togglePause();
    else if (['1', '2', '3', '4'].includes(ev.key)) this.startScene(Number(ev.key) - 1);
  }

  togglePause() {
    if (this.finished) return;
    this.paused = !this.paused;
    $('pause-btn').textContent = this.paused ? '▶ Resume' : '⏸ Pause';
    this.message = this.paused ? 'Paused — the paintings wait.' : 'Back to the hunt.';
    this.refreshHud();
  }

  guess(x, y) {
    if (this.finished || this.paused) return;
    const hit = this.scene.diffs.find((d) =>
      !this.found.has(d.id) && Math.hypot(d.x - x, d.y - y) <= Math.max(d.r, 26));
    if (hit) {
      this.found.add(hit.id);
      this.streak += 1;
      this.bestStreak = Math.max(this.bestStreak, this.streak);
      const points = 100 + (this.streak - 1) * 25;
      this.score += points;
      if (this.hintId === hit.id) this.hintId = null;
      this.flash = { x: hit.x, y: hit.y, good: true, until: performance.now() + 650 };
      this.chimes.found(this.streak);
      this.message = this.remaining > 0
        ? `Found it — ${hit.label}. +${points} · ${this.remaining} still hiding.`
        : `Found it — ${hit.label}. That was the last one!`;
      if (this.remaining === 0) this.finishScene(true);
    } else {
      const already = this.scene.diffs.some((d) =>
        this.found.has(d.id) && Math.hypot(d.x - x, d.y - y) <= Math.max(d.r, 26));
      if (already) {
        this.message = 'Already ringed — that one is counted.';
      } else {
        this.mistakes += 1;
        this.streak = 0;
        this.timeLeft = Math.max(0, this.timeLeft - 5);
        this.flash = { x, y, good: false, until: performance.now() + 550 };
        this.chimes.wrong();
        this.message = 'No difference there. −5 seconds.';
        if (this.timeLeft <= 0) this.finishScene(false);
      }
    }
    this.refreshHud();
  }

  useHint() {
    this.chimes.wake();
    if (this.finished || this.paused || this.hintsLeft <= 0) return;
    const hidden = this.scene.diffs.filter((d) => !this.found.has(d.id));
    if (!hidden.length) return;
    const pick = hidden[Math.floor(Math.random() * hidden.length)];
    this.hintsLeft -= 1;
    this.hintId = pick.id;
    this.hintUntil = performance.now() + 2600;
    this.score = Math.max(0, this.score - 40);
    this.chimes.hint();
    this.message = 'A hint glows on the changed painting… (−40)';
    this.refreshHud();
  }

  finishScene(won) {
    this.finished = true;
    if (won) {
      const bonus = Math.round(this.timeLeft) * 5;
      this.score += bonus;
      const stars = this.mistakes === 0 && this.hintsLeft === 3 ? 3
        : this.mistakes <= 3 ? 2 : 1;
      this.stars[this.sceneIndex] = Math.max(this.stars[this.sceneIndex], stars);
      this.chimes.fanfare();
      this.message = `Scene complete! Time bonus +${bonus} · ${'★'.repeat(stars)}${'☆'.repeat(3 - stars)}` +
        (this.sceneIndex < this.scenes.length - 1 ? ' — pick the next scene below.' : ' — every painting restored!');
      this.buildTabs();
      [...$('scene-tabs').children].forEach((el, i) => el.classList.toggle('active', i === this.sceneIndex));
    } else {
      this.message = `Time's up — ${this.remaining} difference${this.remaining === 1 ? '' : 's'} stayed hidden. Press R to try again.`;
    }
    this.refreshHud();
  }

  refreshHud() {
    const total = this.scene.diffs.length;
    $('counter').textContent = `${this.found.size} of ${total} found`;
    $('remaining').textContent = this.remaining === 0 ? 'none left!' : `${this.remaining} still hiding`;
    $('pips').innerHTML = this.scene.diffs
      .map((d) => `<span class="pip${this.found.has(d.id) ? ' on' : ''}"></span>`).join('');
    $('score').textContent = `★ ${this.score}`;
    $('streak').textContent = this.streak >= 2 ? `🔥 ×${this.streak} streak` : '';
    $('hint-btn').textContent = `💡 Hint ×${this.hintsLeft}`;
    $('message').textContent = this.message;
    this.drawClock();
  }

  drawClock() {
    const t = Math.max(0, Math.ceil(this.timeLeft));
    const mm = Math.floor(t / 60);
    const ss = String(t % 60).padStart(2, '0');
    $('clock').textContent = `⏱ ${mm}:${ss}`;
    const frac = this.timeLeft / this.scene.seconds;
    $('timebar-fill').style.width = `${Math.max(0, frac * 100)}%`;
    $('timebar-fill').className = frac < 0.18 ? 'danger' : frac < 0.4 ? 'warn' : '';
    $('clock').classList.toggle('danger', frac < 0.18 && !this.finished);
  }

  frame(now) {
    const dt = Math.min(0.1, (now - this.lastTick) / 1000);
    this.lastTick = now;
    if (!this.finished && !this.paused && !this.frozen) {
      const before = Math.ceil(this.timeLeft);
      this.timeLeft -= dt;
      if (Math.ceil(this.timeLeft) !== before) {
        this.drawClock();
        if (this.timeLeft <= 10.5 && this.timeLeft > 0) this.chimes.tick();
      }
      if (this.timeLeft <= 0) { this.timeLeft = 0; this.finishScene(false); }
    }
    this.render(now);
    requestAnimationFrame((t) => this.frame(t));
  }

  render(now) {
    this.renderPanel(this.left, this.artLeft, 'ORIGINAL', now);
    this.renderPanel(this.right, this.artRight, 'CHANGED', now);
  }

  renderPanel(canvas, art, label, now) {
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, PANEL_W, PANEL_H);
    ctx.drawImage(art, 0, 0);
    // Found markers, numbered in the order they were spotted.
    let n = 0;
    for (const d of this.scene.diffs) {
      if (!this.found.has(d.id)) continue;
      n += 1;
      const r = Math.max(d.r, 26);
      ctx.beginPath();
      ctx.arc(d.x, d.y, r, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(255,255,255,0.9)';
      ctx.lineWidth = 6;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(d.x, d.y, r, 0, Math.PI * 2);
      ctx.strokeStyle = '#12a594';
      ctx.lineWidth = 3.4;
      ctx.stroke();
      const bx = d.x + r * 0.72;
      const by = d.y - r * 0.72;
      ctx.beginPath();
      ctx.arc(bx, by, 13, 0, Math.PI * 2);
      ctx.fillStyle = '#12a594';
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2.4;
      ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 14px Verdana, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(String(n), bx, by + 1);
    }
    // Hint pulse, only on the changed painting.
    if (label === 'CHANGED' && this.hintId && now < this.hintUntil) {
      const d = this.scene.diffs.find((x) => x.id === this.hintId);
      const pulse = 34 + Math.sin(now / 160) * 9;
      ctx.beginPath();
      ctx.arc(d.x, d.y, pulse, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(246,196,83,0.95)';
      ctx.lineWidth = 4;
      ctx.setLineDash([9, 7]);
      ctx.stroke();
      ctx.setLineDash([]);
    }
    // Click flash.
    if (this.flash && now < this.flash.until) {
      const t = 1 - (this.flash.until - now) / 650;
      ctx.beginPath();
      ctx.arc(this.flash.x, this.flash.y, 14 + t * 34, 0, Math.PI * 2);
      ctx.strokeStyle = this.flash.good ? 'rgba(18,165,148,0.9)' : 'rgba(217,72,60,0.9)';
      ctx.lineWidth = 4;
      ctx.stroke();
      if (!this.flash.good) {
        ctx.strokeStyle = 'rgba(217,72,60,0.95)';
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(this.flash.x - 11, this.flash.y - 11);
        ctx.lineTo(this.flash.x + 11, this.flash.y + 11);
        ctx.moveTo(this.flash.x + 11, this.flash.y - 11);
        ctx.lineTo(this.flash.x - 11, this.flash.y + 11);
        ctx.stroke();
      }
    }
    // Keyboard reticle, mirrored on both paintings.
    if (this.reticle.shown) {
      const { x, y } = this.reticle;
      ctx.strokeStyle = '#274156';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(x, y, 22, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x - 32, y); ctx.lineTo(x - 12, y);
      ctx.moveTo(x + 12, y); ctx.lineTo(x + 32, y);
      ctx.moveTo(x, y - 32); ctx.lineTo(x, y - 12);
      ctx.moveTo(x, y + 12); ctx.lineTo(x, y + 32);
      ctx.stroke();
      ctx.fillStyle = '#d9483c';
      ctx.beginPath();
      ctx.arc(x, y, 3.4, 0, Math.PI * 2);
      ctx.fill();
    }
    // Magnifier lens on the panel under the mouse.
    const side = label === 'ORIGINAL' ? 'left' : 'right';
    if (this.lens && this.lens.side === side && !this.paused) {
      const { x, y } = this.lens;
      const R = 74;
      const zoom = 1.9;
      ctx.save();
      ctx.beginPath();
      ctx.arc(x, y, R, 0, Math.PI * 2);
      ctx.clip();
      ctx.drawImage(art, x - R / zoom, y - R / zoom, (R * 2) / zoom, (R * 2) / zoom, x - R, y - R, R * 2, R * 2);
      ctx.restore();
      ctx.beginPath();
      ctx.arc(x, y, R, 0, Math.PI * 2);
      ctx.strokeStyle = '#8a5a34';
      ctx.lineWidth = 7;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(x, y, R - 5, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(246,196,83,0.9)';
      ctx.lineWidth = 2.4;
      ctx.stroke();
      ctx.strokeStyle = '#6b4a2f';
      ctx.lineWidth = 13;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x + R * 0.68, y + R * 0.68);
      ctx.lineTo(x + R * 0.68 + 44, y + R * 0.68 + 44);
      ctx.stroke();
    }
    // Panel label chip.
    ctx.beginPath();
    ctx.roundRect(14, 12, 118, 30, 15);
    ctx.fillStyle = label === 'ORIGINAL' ? 'rgba(39,65,86,0.88)' : 'rgba(150,84,32,0.9)';
    ctx.fill();
    ctx.fillStyle = '#fdf6e3';
    ctx.font = 'bold 14px Verdana, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, 73, 28);
    if (this.paused) {
      ctx.fillStyle = 'rgba(22,28,38,0.55)';
      ctx.fillRect(0, 0, PANEL_W, PANEL_H);
      ctx.fillStyle = '#fdf6e3';
      ctx.font = 'bold 42px Georgia, serif';
      ctx.fillText('Paused', PANEL_W / 2, PANEL_H / 2);
    }
  }

  // Screenshot staging: freeze the clock and pre-ring some differences.
  stage({ scene = 0, found = 0, timeLeft = null, score = null, lens = null, hint = false }) {
    this.frozen = true;
    this.startScene(scene);
    this.scene.diffs.slice(0, found).forEach((d) => this.found.add(d.id));
    this.streak = Math.min(found, 4);
    this.score = score ?? found * 125;
    if (timeLeft !== null) this.timeLeft = timeLeft;
    if (lens) this.lens = lens;
    if (hint) {
      const hidden = this.scene.diffs.find((d) => !this.found.has(d.id));
      if (hidden) { this.hintId = hidden.id; this.hintUntil = performance.now() + 60000; this.hintsLeft = 2; }
    }
    this.message = `${this.found.size} ringed, ${this.remaining} still hiding — click a difference in either painting.`;
    this.refreshHud();
    this.render(performance.now());
  }
}
