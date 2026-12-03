// All tunable numbers live here. One shared object: window.AI
window.AI = {
  TILE_W: 64, TILE_H: 32, TILE_DEPTH: 12,
  TICKS_PER_SECOND: 60,   // the game logic always runs at exactly 60 steps/second
  STEP_TICKS: 9,          // ticks to walk one tile (important for echo replay later)
  COLORS: { bg: '#0b1030', top: '#2c3a8c', left: '#1b2466', right: '#141a4d', edge: '#6f7be0', player: '#ffd166' }
};
// One look per world (index = level number / 4).
AI.THEMES = [
  { name: 'The Forgotten Garden', bg1: '#0b1030', bg2: '#2a1b5e', top: '#3a8f6e', top2: '#34826a', left: '#1f5a4c', right: '#18463d', wall: '#6a6fa8' },
  { name: 'The Broken Clockwork', bg1: '#0e1236', bg2: '#4a2f1c', top: '#a8793a', top2: '#97692f', left: '#6b4a22', right: '#523819', wall: '#d2ab55' },
  { name: 'The Last Memory',      bg1: '#070a26', bg2: '#3b1d6e', top: '#4b3fa8', top2: '#40359a', left: '#2a2378', right: '#1e1960', wall: '#7a62d6' }
];
