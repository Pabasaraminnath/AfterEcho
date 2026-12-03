// All sound is synthesized with the Web Audio API: no files, no licences to worry about.
// Browsers only allow sound after a click/key press, so init() is called from those.
AI.Audio = (() => {
  let ctx = null, master = null;
  function apply() { if (master) master.gain.value = AI.save.muted ? 0 : AI.save.volume; }
  function tone(f, t, d, type, v, to) {
    if (!ctx) return; const n = ctx.currentTime + t, o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type || 'sine'; o.frequency.setValueAtTime(f, n); if (to) o.frequency.exponentialRampToValueAtTime(to, n + d);
    g.gain.setValueAtTime(v || .1, n); g.gain.exponentialRampToValueAtTime(.001, n + d);
    o.connect(g); g.connect(master); o.start(n); o.stop(n + d);
  }
  function ambient() { // soft drifting pad: three quiet sines with slow volume wobble
    [110, 165, 220.5].forEach((f, i) => {
      const o = ctx.createOscillator(), g = ctx.createGain(), l = ctx.createOscillator(), lg = ctx.createGain();
      o.frequency.value = f; g.gain.value = .03; l.frequency.value = .07 + i * .03; lg.gain.value = .02;
      l.connect(lg); lg.connect(g.gain); o.connect(g); g.connect(master); o.start(); l.start();
    });
  }
  const SFX = {
    step: () => tone(220, 0, .06, 'triangle', .05),
    click: () => tone(500, 0, .05, 'square', .04),
    switch: () => { tone(660, 0, .12, 'square', .05); tone(880, .07, .15, 'square', .05); },
    echo: () => tone(900, 0, .5, 'sine', .12, 200),
    portal: () => tone(300, 0, .4, 'sawtooth', .04, 900),
    win: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, i * .12, .35, 'triangle', .1))
  };
  return {
    init() { if (ctx) return; try { ctx = new (window.AudioContext || window.webkitAudioContext)(); master = ctx.createGain(); master.connect(ctx.destination); apply(); ambient(); } catch (e) {} },
    apply, sfx(n) { if (ctx && SFX[n]) SFX[n](); }
  };
})();
