var fade = 1, anim = {}, T = 0; // fade-in, door animation, clock (var: used before declaration order matters)
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const BACKDROPS = {};
const HERO_FRAMES = Array.from({ length: 8 }, (_, i) => {
  const img = new Image();
  img.src = `assets/hero-${i}.png`;
  return img;
});
[
  ['title', 'assets/title-bg.jpg'],
  ['garden', 'assets/world-garden.jpg'],
  ['clockwork', 'assets/world-clockwork.jpg'],
  ['memory', 'assets/world-memory.jpg']
].forEach(([key, src]) => {
  const img = new Image();
  img.src = src;
  BACKDROPS[key] = img;
});

const save = AI.save, writeSave = AI.saveWrite; // see save.js
let screen = 'menu';
let levelIndex = Math.min(save.unlocked, AI.LEVELS.length - 1), level, player, echoes = [], pastRuns = [], recorded = [], tick = 0, moves = 0, won = false;

function start() { // (re)start the current level; every saved run becomes an echo
  level = new AI.Level(AI.LEVELS[levelIndex]); player = new AI.Player(level);
  echoes = pastRuns.map(r => new AI.Echo(level, r)); recorded = []; tick = 0; moves = 0; won = false;
  fade = 1; anim = {};
}
function restart() { // R: keep this attempt as a new echo
  if (recorded.length) { AI.Audio.sfx('echo'); pastRuns.push(recorded); if (pastRuns.length > AI.MAX_ECHOES) pastRuns.shift(); }
  start();
}
start();

const KEYS = { w:[0,-1], arrowup:[0,-1], s:[0,1], arrowdown:[0,1], a:[-1,0], arrowleft:[-1,0], d:[1,0], arrowright:[1,0] };
const held = [];
addEventListener('keydown', e => {
  const k = e.key.toLowerCase();
  AI.Audio.init();
  if (k === 'escape') { AI.ui.togglePause(); return; }
  if (AI.game.screen !== 'play') return;
  if (KEYS[k]) { e.preventDefault(); if (!held.includes(k)) held.push(k); }
  else if (k === 'r') restart();
  else if (k === 't') { pastRuns = []; start(); }              // T: full reset, forget all echoes
  else if (k === '[' && levelIndex > 0) { levelIndex--; pastRuns = []; start(); }                 // previous level
  else if (k === ']' && levelIndex < save.unlocked) { levelIndex++; pastRuns = []; start(); }     // next unlocked level
  else if (k === 'n' && won && levelIndex < AI.LEVELS.length - 1) { levelIndex++; pastRuns = []; start(); }
});
addEventListener('keyup', e => { const i = held.indexOf(e.key.toLowerCase()); if (i >= 0) held.splice(i, 1); });
function resize() { canvas.width = innerWidth; canvas.height = innerHeight; }
addEventListener('resize', resize); resize();

let prevOpen = '';
function update() { // exactly 60 times per second
  if (AI.game.screen !== 'play') return;
  tick++;
  AI.updateWorld(level, player, echoes, tick);       // doors follow switches, echoes move (fixed order)
  const o = Object.keys(level.open).sort().join(); if (o !== prevOpen) { AI.Audio.sfx('switch'); prevOpen = o; }
  if (held.length && !won) {                         // 3. then the real player
    const d = KEYS[held[held.length - 1]];
    if (player.tryMove(d[0], d[1])) { recorded.push({ t: tick, dx: d[0], dy: d[1] }); moves++; AI.Audio.sfx('step'); }
  }
  const px = player.gx, py = player.gy;
  player.update();
  if (Math.abs(player.gx - px) + Math.abs(player.gy - py) > 1) AI.Audio.sfx('portal');
  if (level.at(player.gx, player.gy) === 'E' && !won) {
    won = true; save.unlocked = Math.max(save.unlocked, Math.min(levelIndex + 1, AI.LEVELS.length - 1)); save.done[levelIndex] = true; AI.Audio.sfx('win'); writeSave();
  }
}

const th = () => AI.THEMES[Math.min(2, levelIndex >> 2)];
function diamond(sx, sy, color, k = 1) {
  const W = AI.TILE_W / 2 * k, H = AI.TILE_H / 2 * k, cy = sy + AI.TILE_H / 2;
  ctx.beginPath(); ctx.moveTo(sx, cy - H); ctx.lineTo(sx + W, cy); ctx.lineTo(sx, cy + H); ctx.lineTo(sx - W, cy);
  ctx.closePath(); ctx.fillStyle = color; ctx.fill();
}
function block(gx, gy, lift, top) {
  const p = AI.iso.toScreen(gx, gy), c = th(), W = AI.TILE_W / 2, H = AI.TILE_H / 2, D = AI.TILE_DEPTH, y = p.y - lift;
  ctx.fillStyle = c.left; ctx.beginPath(); ctx.moveTo(p.x - W, y + H); ctx.lineTo(p.x, y + 2*H); ctx.lineTo(p.x, y + 2*H + D + lift); ctx.lineTo(p.x - W, y + H + D + lift); ctx.fill();
  ctx.fillStyle = c.right; ctx.beginPath(); ctx.moveTo(p.x + W, y + H); ctx.lineTo(p.x, y + 2*H); ctx.lineTo(p.x, y + 2*H + D + lift); ctx.lineTo(p.x + W, y + H + D + lift); ctx.fill();
  diamond(p.x, y, top || c.top);
  ctx.save(); ctx.globalAlpha = .18; ctx.strokeStyle = '#f5f2df'; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(p.x - W, y + H); ctx.lineTo(p.x, y + 2 * H); ctx.lineTo(p.x + W, y + H); ctx.stroke(); ctx.restore();
  // Painted stone grain and tiny moss growth, deterministic per tile.
  const seed = Math.abs((gx * 92821 + gy * 68917 + 17) % 997);
  ctx.save();
  ctx.globalAlpha = .20;
  ctx.strokeStyle = '#e6e0c8'; ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(p.x - W * .48, y + H * .02);
  ctx.lineTo(p.x - W * .18, y + H * .30);
  ctx.lineTo(p.x - W * .06, y + H * .12);
  ctx.stroke();
  ctx.globalAlpha = .26;
  for (let i = 0; i < 3; i++) {
    const px = p.x + (((seed * (i + 3) * 17) % 100) / 100 - .5) * W * 1.15;
    const py = y + H * .5 + (((seed * (i + 5) * 13) % 100) / 100 - .5) * H * .72;
    ctx.fillStyle = i % 2 ? '#d8d3b0' : '#9be5a7';
    ctx.beginPath(); ctx.ellipse(px, py, 1.4 + (i % 2), .8, -.3, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}
function drawTile(x, y) {
  const c = level.at(x, y), p = AI.iso.toScreen(x, y), t = th();
  if (c === '#') block(x, y, 22, t.wall);
  else if (c === ' ') return;
  else if ((c >= 'A' && c <= 'C') || c === 'T') {            // doors slide down smoothly when opened
    const a = anim[c.toLowerCase()] || 0; block(x, y, 0, t.top);
    if (a < .95) block(x, y, 22 * (1 - a), '#ffd166'); else diamond(p.x, p.y, '#57e6d6', .35);
  } else {
    block(x, y, 0, c === 'E' ? '#1fb8c9' : ((x + y) % 2 ? t.top2 : t.top));
    if (c === 'E') {
      const pulse = .5 + .5 * Math.sin(T * 2.7);
      ctx.save(); ctx.shadowColor = '#8afcff'; ctx.shadowBlur = 22 + pulse * 16;
      ctx.globalAlpha = .22 + pulse * .18; diamond(p.x, p.y, '#bffcff', .9);
      ctx.shadowBlur = 0; ctx.globalAlpha = .55 + pulse * .25; diamond(p.x, p.y, '#e8ffff', .48);
      ctx.strokeStyle = '#b9ffff'; ctx.lineWidth = 1.5; ctx.globalAlpha = .65;
      ctx.beginPath(); ctx.ellipse(p.x, p.y + AI.TILE_H / 2, 17 + pulse * 5, 7 + pulse * 2, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.restore();
    }
    if ((c >= 'a' && c <= 'c') || c === 't') {
      const on = level.open[c]; ctx.globalAlpha = on ? .7 + .3 * Math.sin(T * 8) : 1;
      diamond(p.x, p.y, on ? '#fff2a8' : '#c8902a', .6); ctx.globalAlpha = 1;
    }
    if (c === 'p' || c === 'q') {
      diamond(p.x, p.y, '#57e6d6', .7); diamond(p.x, p.y, '#8a7cff', .35);
      for (let i = 0; i < 6; i++) { const a = T * 2 + i * 1.047; ctx.fillStyle = '#fff'; ctx.fillRect(p.x + Math.cos(a) * 20 - 1, p.y + AI.TILE_H / 2 + Math.sin(a) * 9 - 1, 3, 3); }
    }
  }
}
// --- Pixel-art character: 8 columns, drawn as 3x3 screen pixels. Swap this for a real sprite sheet later. ---
const SPR = ['..hhhh..', '.hhhhhh.', '.hheehh.', '.hhhhhh.', '..sssd..', '.bbbbbb.', '.bbbbbb.', '.bbbbbb.'];
const FEET = [['..f..f..', '..f..f..'], ['.f....f.', '..f..f..']];
const PAL = {
  me:   { h: '#ffd166', e: '#0b1030', s: '#57e6d6', d: '#2aa6b8', b: '#e08a3c', f: '#8a4f1e' },
  echo: { h: '#a99bff', e: '#e8f6ff', s: '#8a7cff', d: '#6a5ce0', b: '#5b6cf0', f: '#3a3fa8' }
};
function sprite(x, groundY, frame, flip, echo = false, bob = 0) {
  const img = HERO_FRAMES[frame % HERO_FRAMES.length];
  if (!img || !img.complete || !img.naturalWidth) return false;
  ctx.save();
  ctx.translate(x, groundY - bob);
  if (flip < 0) ctx.scale(-1, 1);
  ctx.shadowColor = echo ? '#8d7dff' : '#65f5e6';
  ctx.shadowBlur = echo ? 22 : 9;
  ctx.globalAlpha = echo ? .62 : 1;
  if (echo) ctx.filter = 'hue-rotate(32deg) saturate(1.45) brightness(1.12)';
  const drawW = 57, drawH = 74;
  ctx.drawImage(img, -drawW / 2, -drawH, drawW, drawH);
  ctx.restore();
  return true;
}
function drawActor(o) {
  const s = AI.iso.toScreen(o.p.x, o.p.y), cy = s.y + AI.TILE_H / 2, a = o.actor;
  if (o.trail) {
    ctx.save(); ctx.globalAlpha = o.a; ctx.shadowColor = '#8a7cff'; ctx.shadowBlur = 12;
    ctx.fillStyle = '#a99bff'; ctx.beginPath(); ctx.arc(s.x, cy - 18, 4, 0, 7); ctx.fill(); ctx.restore(); return;
  }
  const bob = a.moving ? Math.abs(Math.sin(a.progress / AI.STEP_TICKS * Math.PI)) * 4 : Math.sin(T * 2.2) * 1.5;
  ctx.save(); ctx.fillStyle = 'rgba(0,0,0,.42)'; ctx.beginPath(); ctx.ellipse(s.x, cy - 1, 15, 6, 0, 0, 7); ctx.fill(); ctx.restore();
  let frame = 0;
  if (a.moving) frame = 4 + (Math.floor((a.progress / AI.STEP_TICKS) * 4) % 4);
  else frame = Math.floor(T * .7) % 4;
  sprite(s.x, cy + 2, frame, a.face || 1, !!o.echo, bob);
}
function gear(cx, cy, r, n, ang, col) {
  ctx.strokeStyle = col; ctx.lineWidth = 6; ctx.beginPath();
  for (let i = 0; i < n * 2; i++) { const a = ang + i * Math.PI / n, rr = i % 2 ? r : r * 1.15; ctx.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); }
  ctx.closePath(); ctx.stroke(); ctx.beginPath(); ctx.arc(cx, cy, r * .5, 0, 7); ctx.stroke();
}
function drawCover(img, w, h, drift = 0) {
  if (!img || !img.complete || !img.naturalWidth) return false;
  const scale = Math.max(w / img.naturalWidth, h / img.naturalHeight);
  const sw = w / scale, sh = h / scale;
  const sx = (img.naturalWidth - sw) / 2;
  const sy = (img.naturalHeight - sh) / 2 + Math.sin(T * .12) * Math.min(9, sh * .008);
  ctx.drawImage(img, sx, Math.max(0, Math.min(img.naturalHeight - sh, sy)), sw, sh, 0, 0, w, h);
  return true;
}
function drawBackground() {
  const w = canvas.width, h = canvas.height, t = th(), world = Math.min(2, levelIndex >> 2);
  const g = ctx.createLinearGradient(0, 0, 0, h); g.addColorStop(0, t.bg1); g.addColorStop(1, t.bg2); ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  const key = AI.game && AI.game.screen === 'play' ? (world === 0 ? 'garden' : world === 1 ? 'clockwork' : 'memory') : 'title';
  drawCover(BACKDROPS[key], w, h);
  // Atmospheric veil preserves puzzle readability while allowing the painted scene to show through.
  const veil = ctx.createLinearGradient(0, 0, 0, h);
  veil.addColorStop(0, 'rgba(5,8,25,.28)'); veil.addColorStop(.55, 'rgba(5,8,25,.38)'); veil.addColorStop(1, 'rgba(5,8,25,.58)');
  ctx.fillStyle = veil; ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = '#fff';
  for (let i = 0; i < 60; i++) { ctx.globalAlpha = .3 + .3 * Math.sin(T * 2 + i); ctx.fillRect((i * 7919 % 1000) / 1000 * w, (i * 104729 % 1000) / 1000 * h, 2, 2); }
  ctx.globalAlpha = 1;
  if (world === 0) for (let i = 0; i < 14; i++) { // drifting fireflies
    const x = (i * 211 % 100) / 100 * w + Math.sin(T * .5 + i) * 30, y = h - ((i * 337 % 100) / 100 * h + T * 12 * (1 + i % 3)) % h;
    ctx.globalAlpha = .5 + .4 * Math.sin(T * 3 + i); ctx.fillStyle = '#9dffb0'; ctx.beginPath(); ctx.arc(x, y, 3, 0, 7); ctx.fill();
  }
  if (world === 1) { const c = 'rgba(210,171,85,.16)'; gear(w * .15, h * .25, 70, 10, T * .2, c); gear(w * .86, h * .68, 110, 14, -T * .15, c); gear(w * .5, h * .95, 90, 12, T * .1, c); }
  if (world === 2) for (let i = 0; i < 8; i++) { // floating shards
    ctx.save(); ctx.translate((i * 173 % 100) / 100 * w, (i * 59 % 100) / 100 * h + Math.sin(T + i) * 8); ctx.rotate(T * .2 + i);
    ctx.globalAlpha = .25; ctx.fillStyle = i % 2 ? '#57e6d6' : '#8a7cff'; ctx.fillRect(-6, -10, 12, 20); ctx.restore();
  }
  ctx.globalAlpha = 1;
}
function draw() {
  T = performance.now() / 1000;
  for (const l of 'abct') anim[l] = (anim[l] || 0) + ((level.open[l] ? 1 : 0) - (anim[l] || 0)) * .2;
  drawBackground();
  const mid = AI.iso.toScreen(level.w / 2, level.h / 2), bobY = Math.sin(T * 1.2) * 3; // the island gently floats
  ctx.save(); ctx.translate(canvas.width / 2 - mid.x, canvas.height / 2 - mid.y + bobY);
  ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.beginPath(); ctx.ellipse(mid.x, mid.y + level.h * 10 + 50, level.w * 26, 26, 0, 0, 7); ctx.fill();
  const list = [{ p: player.pos, echo: false, a: 1, actor: player }];
  for (const e of echoes) {
    e.trail.forEach((q, i) => list.push({ p: q, echo: true, a: .04 * i, trail: true }));
    list.push({ p: e.p.pos, echo: true, a: .55, actor: e.p });
  }
  list.sort((a, b) => (a.p.x + a.p.y) - (b.p.x + b.p.y));
  let k = 0;
  for (let d = 0; d <= level.w + level.h; d++) {
    for (let y = 0; y < level.h; y++) {
      const x = d - y; if (x < 0 || x >= level.w) continue;
      drawTile(x, y);
      if (level.blockAt(x, y)) block(x, y, 16, '#8d94c9');
      if (level.platform) { const c = level.platform.path[level.pIdx]; if (c[0] === x && c[1] === y) block(x, y, 0, '#c9a24a'); }
    }
    while (k < list.length && list[k].p.x + list[k].p.y <= d + .5) drawActor(list[k++]);
  }
  while (k < list.length) drawActor(list[k++]);
  ctx.restore();
  if (fade > 0) { ctx.fillStyle = 'rgba(11,16,48,' + fade + ')'; ctx.fillRect(0, 0, canvas.width, canvas.height); fade = Math.max(0, fade - .04); }
  ctx.fillStyle = '#9aa4ff'; ctx.font = '15px monospace';
  ctx.fillText(`${level.name}   Moves ${moves}   Echoes ${echoes.length}/${AI.MAX_ECHOES}`, 16, 26);
  ctx.fillText(th().name + '   |   WASD/arrows move   R restart (keeps echo)   T full reset   [ ] change level', 16, 48);
  ctx.fillStyle = '#6f7be0'; ctx.fillText(level.hint, 16, canvas.height - 18);
  if (won) {
    ctx.fillStyle = '#57e6d6'; ctx.font = '28px monospace'; ctx.textAlign = 'center';
    const last = levelIndex === AI.LEVELS.length - 1;
    ctx.fillText(last ? 'AFTERIMAGE' : 'Level complete! Press N', canvas.width / 2, 90);
    if (last) { ctx.font = '18px monospace'; ctx.fillText('Every attempt left something behind.', canvas.width / 2, 120); ctx.fillText('Your past was your way forward.', canvas.width / 2, 146); }
    ctx.textAlign = 'left';
  }
}
let last = performance.now(), acc = 0;
function frame(now) {
  acc += Math.min(now - last, 100); last = now;
  const step = 1000 / AI.TICKS_PER_SECOND;
  while (acc >= step) { update(); acc -= step; }
  draw(); requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// What the menus can ask the game to do:
AI.game = {
  screen: 'menu',
  startLevel(i) { levelIndex = i; pastRuns = []; start(); },
  restart() { if (AI.game.screen === 'play') restart(); },
  resetAll() { if (AI.game.screen === 'play') { pastRuns = []; start(); } }
};
AI.ui.main();
