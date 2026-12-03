# AFTERIMAGE — BOUNCE BACK

A playable 2D isometric echo-puzzle game.

## Run it
1. Extract the entire ZIP folder.
2. Open `index.html` in Chrome or Edge.
3. Click **Play**.

No installation, Node.js, Python, or internet connection is required.

## Controls
- WASD or Arrow keys: move
- R: restart this attempt and leave an echo of your recorded route
- T: reset the attempt and clear all echoes
- Esc: pause
- N: next level after completing a level
- [ and ]: previous / next unlocked level

## Gameplay
- Walk onto pressure switches to open matching doors.
- Press R to restart. Your previous route becomes an echo and repeats.
- Use up to three echoes to hold multiple switches.
- Push stone blocks onto switches.
- Use portals and moving platforms.
- Complete all 12 levels across three worlds.

## Important
Keep `index.html` and the `src` folder together. Do not move `index.html` away from `src`.
Progress is saved in your browser's local storage.

This build preserves the original level maps and fixed-tick movement/echo replay logic. It is a playable foundation; the detailed reference-art visual pass is the next development milestone.


PAINTERLY ART UPDATE
- Added four optimized painterly environment backdrops: title, Forgotten Garden, Broken Clockwork, and Last Memory.
- Added subtle slow camera drift and a dark atmospheric veil to keep puzzle pieces readable.
- Added deterministic stone-grain marks, tiny moss flecks, tile bevel highlights, and a layered glowing exit effect.
- Reworked menu and button styling with translucent glass panels, refined typography, glow, and responsive spacing.
- Existing puzzle logic, echo timing, level data, keyboard controls, and local save format are unchanged.

Run PLAY_GAME.bat or open index.html in a modern browser. Keep the assets folder beside index.html.


CUSTOM HERO SPRITE UPDATE
- Replaced the placeholder pixel character with an original eight-frame illustrated heroine sprite set.
- Four idle variations and four movement frames are loaded as transparent PNG assets.
- Added smooth image rendering, grounded shadow, subtle idle bob, and echo spectral tint.
- Character artwork is kept in assets/hero-0.png through assets/hero-7.png.
