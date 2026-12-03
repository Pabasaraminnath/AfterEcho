// Converts grid coordinates (gx, gy) to screen pixels. Every drawing call uses this.
AI.iso = {
  toScreen(gx, gy) {
    return { x: (gx - gy) * AI.TILE_W / 2, y: (gx + gy) * AI.TILE_H / 2 };
  }
};
