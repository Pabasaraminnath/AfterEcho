// An Echo is a Player controlled by a recorded list of inputs: [{t, dx, dy}, ...]
// t = the tick the step began. Same movement code + same rules = faithful replay.
AI.Echo = class {
  constructor(level, inputs) { this.p = new AI.Player(level); this.inputs = inputs; this.i = 0; this.trail = []; }
  update(tick) {
    while (this.i < this.inputs.length && this.inputs[this.i].t === tick) {
      const m = this.inputs[this.i++]; this.p.tryMove(m.dx, m.dy);
    }
    this.p.update();
    const q = this.p.pos; this.trail.push(q); if (this.trail.length > 8) this.trail.shift();
  }
};
AI.MAX_ECHOES = 3;

// Shared world step (used by the game AND the tests): doors follow switches, then echoes move.
AI.updateWorld = function (level, player, echoes, tick) {
  const actors = [player, ...echoes.map(e => e.p)];
  const pf = level.platform;                // moving platform: position depends only on the tick
  if (pf) {
    const n = pf.path.length, k = Math.floor(tick / pf.every) % (2 * (n - 1)), ni = k < n ? k : 2 * (n - 1) - k;
    if (ni !== level.pIdx) {
      const o = pf.path[level.pIdx], nw = pf.path[ni];
      for (const a of actors) if (!a.moving && a.gx === o[0] && a.gy === o[1]) { a.gx = a.tx = nw[0]; a.gy = a.ty = nw[1]; } // riders go along
      level.pIdx = ni;
    }
  }
  level.open = {};
  for (const s of level.switches) {
    const on = actors.some(a => a.gx === s.x && a.gy === s.y) || level.blocks.some(b => b.x === s.x && b.y === s.y);
    if (s.l === 't') { if (on) level.timer = AI.TIMER_TICKS; else if (level.timer > 0) level.timer--; } // timed switch
    else if (on) level.open[s.l] = true;
  }
  if (level.timer > 0) level.open.t = true;
  echoes.forEach(e => e.update(tick));
};
AI.TIMER_TICKS = 40; // timed door stays open this long after its switch is released
