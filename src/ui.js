// Menus are real HTML on top of the canvas. Every button here does something.
AI.ui = (() => {
  const root = document.getElementById('ui'), hud = document.getElementById('hud');
  let from = 'main';
  const h = (tag, cls, txt, on) => {
    const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt;
    if (on) e.onclick = () => { AI.Audio.init(); AI.Audio.sfx('click'); on(); }; return e;
  };
  const box = (...k) => { const b = h('div', 'box'); b.append(...k); return b; };
  function render(...k) { root.replaceChildren(...k); root.style.display = k.length ? 'flex' : 'none'; }
  function setScreen(s) { AI.game.screen = s; hud.style.display = s === 'play' ? 'flex' : 'none'; }
  const play = () => { render(); setScreen('play'); };
  const back = () => (from === 'pause' ? pause() : main());

  function main() {
    setScreen('menu'); from = 'main';
    const cont = Math.min(AI.save.unlocked, AI.LEVELS.length - 1);
    render(box(h('h1', 'logo', 'AFTERIMAGE'), h('p', 'tag', 'Your past is your way forward.'),
      h('button', 'btn', 'Play', () => { AI.game.startLevel(0); play(); }),
      h('button', 'btn', 'Continue (Level ' + (cont + 1) + ')', () => { AI.game.startLevel(cont); play(); }),
      h('button', 'btn', 'Level Select', levels), h('button', 'btn', 'Settings', settings), h('button', 'btn', 'Credits', credits)));
  }
  function levels() {
    setScreen('menu');
    const done = AI.save.done.filter(Boolean).length;
    const b = box(h('h2', null, 'Level Select'), h('p', 'tag', done + ' / ' + AI.LEVELS.length + ' completed'));
    [['The Forgotten Garden', 0], ['The Broken Clockwork', 4], ['The Last Memory', 8]].forEach(([n, s]) => {
      b.append(h('h3', null, n)); const row = h('div', 'row');
      for (let i = s; i < s + 4; i++) {
        const ok = i <= AI.save.unlocked && i < AI.LEVELS.length, d = AI.save.done[i];
        const bt = h('button', 'slot' + (d ? ' done' : ''), (i + 1) + (d ? ' ✓' : ''), ok ? () => { AI.game.startLevel(i); play(); } : null);
        bt.disabled = !ok; bt.title = ok ? AI.LEVELS[i].name : 'Locked'; row.append(bt);
      }
      b.append(row);
    });
    b.append(h('button', 'btn', 'Back', main)); render(b);
  }
  function settings() {
    const vol = h('input'); vol.type = 'range'; vol.min = 0; vol.max = 100; vol.value = Math.round(AI.save.volume * 100);
    vol.oninput = () => { AI.save.volume = vol.value / 100; AI.Audio.apply(); AI.saveWrite(); };
    const mute = h('input'); mute.type = 'checkbox'; mute.checked = AI.save.muted;
    mute.onchange = () => { AI.save.muted = mute.checked; AI.Audio.apply(); AI.saveWrite(); };
    const l1 = h('label', null, 'Volume '); l1.append(vol); const l2 = h('label', null, 'Mute '); l2.append(mute);
    render(box(h('h2', null, 'Settings'), l1, l2, h('button', 'btn', 'Back', back)));
  }
  function credits() {
    render(box(h('h2', null, 'Credits'), h('p', null, 'AFTERIMAGE: original puzzle design and game code.'),
      h('p', null, 'Painterly environment artwork created for AFTERIMAGE; game systems and sound are original.'), h('button', 'btn', 'Back', main)));
  }
  function pause() {
    setScreen('paused'); from = 'pause';
    render(box(h('h2', null, 'Paused'), h('button', 'btn', 'Resume', play),
      h('button', 'btn', 'Restart', () => { AI.game.restart(); play(); }),
      h('button', 'btn', 'Settings', settings), h('button', 'btn', 'Main Menu', main)));
  }
  function togglePause() { if (AI.game.screen === 'play') pause(); else if (AI.game.screen === 'paused') play(); }
  document.getElementById('hr').onclick = () => AI.game.restart();
  document.getElementById('ht').onclick = () => AI.game.resetAll();
  document.getElementById('hp').onclick = () => pause();
  return { main, togglePause };
})();
