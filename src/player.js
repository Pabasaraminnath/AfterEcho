// Grid-based player. It moves one tile at a time over STEP_TICKS ticks.
// Why? Whole-tile steps + whole-number ticks make replays exact (no drift).
AI.Player = class {
  constructor(level) {
    this.level = level;
    this.gx = level.start.x; this.gy = level.start.y;
    this.tx = this.gx; this.ty = this.gy;
    this.progress = 0; this.moving = false;
  }
  tryMove(dx, dy) {
    if (this.moving) return false;
    const nx = this.gx + dx, ny = this.gy + dy;
    if (!this.level.canEnter(nx, ny, dx, dy)) return false; // wall, closed door or stuck block
    this.tx = nx; this.ty = ny; this.progress = 0; this.moving = true; this.face = (dx - dy) >= 0 ? 1 : -1; // which way the sprite looks
    return true;
  }
  update() { // call exactly once per tick
    if (!this.moving) return;
    if (++this.progress >= AI.STEP_TICKS) {
      this.moving = false;
      if (!this.level.walkable(this.tx, this.ty)) { this.tx = this.gx; this.ty = this.gy; return; } // platform left: bounce back!
      this.gx = this.tx; this.gy = this.ty;
      const d = this.level.portalDest(this.gx, this.gy); // portals teleport on arrival
      if (d) { this.gx = this.tx = d.x; this.gy = this.ty = d.y; }
    }
  }
  get pos() { // smooth position for drawing
    const t = this.moving ? this.progress / AI.STEP_TICKS : 0;
    return { x: this.gx + (this.tx - this.gx) * t, y: this.gy + (this.ty - this.gy) * t };
  }
};
