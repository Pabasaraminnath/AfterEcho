// Level maps are plain text. '.' floor  '#' wall  'S' start  'E' exit
// a/b/c = pressure switches (held while ANY player or echo stands on them)
// A/B/C = doors: open only while the matching lowercase switch is held.
// p/q = a linked portal pair.  Moving platform: see 'platform' in a level (path of tiles it ping-pongs along).
// o = a pushable block (sits on floor, can hold a switch).  t/T = timed switch/door (door stays open briefly after release).
AI.LEVELS = [
  { name: '01 The First Trace', hint: 'Step on the switch, press R, then let your echo hold it.', map: [
    '########',
    '#S.....#',
    '#.####.#',
    '#a#  #A#',
    '#.#  #E#',
    '########' ] },
  { name: '02 Two Sides of Time', hint: 'Echo 1 holds a. Echo 2 walks through A and waits on b.', map: [
    '##########',
    '#S..A.bBE#',
    '#.########',
    '#a########',
    '##########' ] },
  { name: '03 The Weight of Yesterday', hint: 'Push the stone onto the switch (it never gets tired), then walk around it.', map: [
    '##########',
    '#So.a..AE#',
    '#.....####',
    '##########' ] },
  { name: '04 A Familiar Mistake', hint: 'Three doors need three echoes holding a, b and c.', map: [
    '###########',
    '#S.A.B.C.E#',
    '#.#########',
    '#a.b.c#####',
    '###########' ] },
  { name: '05 Out of Sync', hint: 'The timed door T shuts shortly after you leave its switch t.', map: [
    '###########',
    '#S.A.t.T.E#',
    '#.#########',
    '#a#########',
    '###########' ] },
  { name: '06 Moving Memories', hint: 'Step onto the brass platform, ride it across, and let your echo hold the door.', platform: { path: [[5,1],[6,1],[7,1]], every: 60 }, map: [
    '#############',
    '#S...   ..AE#',
    '#.###########',
    '#a###########',
    '#############' ] },
  { name: '07 The Third Attempt', hint: 'Step on the cyan portal. (Three-echo puzzles come with the next update.)', map: [
    '###########',
    '#S.p#q.A.E#',
    '#.#########',
    '#a#########',
    '###########' ] },
  { name: '08 Against the Current', hint: 'One echo holds a. Another steps on t and walks away, so T is open only for a moment. Then you go.', map: [
    '#########',
    '#S.A.T.E#',
    '#..######',
    '#at######',
    '#########' ] },
  { name: '09 Fractured Paths', hint: 'Echo 1 holds a. Echo 2 goes through the portal to the far switch b. Then you follow.', map: [
    '############',
    '#S.A.p#q.BE#',
    '#.######.###',
    '#a######b###',
    '############' ] },
  { name: '10 What Remains', hint: 'A stone can hold a switch too. Push it onto a, walk around it, and let an echo hold b.', map: [
    '#############',
    '#So.a..A.B.E#',
    '#.....#######',
    '#b###########',
    '#############' ] },
  { name: '11 The Impossible Room', hint: 'Two echoes ride the platform across: one to b, one to c. Wait for the platform, then follow.', platform: { path: [[5,1],[6,1],[7,1]], every: 60 }, map: [
    '#############',
    '#S.A.   .BCE#',
    '#.######b####',
    '#a######c####',
    '#############' ] },
  { name: '12 AFTERIMAGE', hint: 'A stone, an echo, another echo. Nothing you tried was wasted.', map: [
    '##############',
    '#So.a..A.B.CE#',
    '#.....########',
    '#bc###########',
    '##############' ] }
];

AI.Level = class {
  constructor(data) {
    this.name = data.name; this.hint = data.hint;
    this.blocks = []; this.timer = 0; this.portals = {}; this.platform = data.platform; this.pIdx = 0;
    data.map.forEach((r, y) => [...r].forEach((c, x) => { if (c === 'o') this.blocks.push({ x, y }); if (c === 'p' || c === 'q') this.portals[c] = { x, y }; }));
    this.rows = data.map.map(r => r.replace(/o/g, '.'));
    this.h = this.rows.length; this.w = this.rows[0].length;
    this.switches = []; this.open = {};
    for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) {
      const c = this.rows[y][x];
      if (c === 'S') this.start = { x, y };
      if ((c >= 'a' && c <= 'c') || c === 't') this.switches.push({ x, y, l: c });
    }
  }
  at(x, y) { return (this.rows[y] || '')[x] || ' '; }
  walkable(x, y) {
    if (this.platform) { const c = this.platform.path[this.pIdx]; if (c[0] === x && c[1] === y) return true; } // moving platform is here now
    const c = this.at(x, y);
    if ('.SEabctpq'.includes(c)) return true;
    if ((c >= 'A' && c <= 'C') || c === 'T') return !!this.open[c.toLowerCase()]; // door
    return false;
  }
  portalDest(x, y) { const c = this.at(x, y); return c === 'p' ? this.portals.q : c === 'q' ? this.portals.p : null; }
  blockAt(x, y) { return this.blocks.find(b => b.x === x && b.y === y); }
  // Can an actor step onto (x,y) moving by (dx,dy)? Pushes a block if there is one.
  canEnter(x, y, dx, dy) {
    if (!this.walkable(x, y)) return false;
    const b = this.blockAt(x, y);
    if (!b) return true;
    const nx = x + dx, ny = y + dy;
    if (!this.walkable(nx, ny) || this.blockAt(nx, ny) || this.at(nx, ny) === 'E') return false;
    b.x = nx; b.y = ny; return true;
  }
};
