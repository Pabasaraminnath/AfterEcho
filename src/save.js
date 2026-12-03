// Progress + settings, stored in the browser (localStorage). AI.save is the live object.
AI.SAVE_KEY = 'afterimage.save';
AI.saveWrite = function () { try { localStorage.setItem(AI.SAVE_KEY, JSON.stringify(AI.save)); } catch (e) { /* private mode */ } };
(function () {
  let s = {};
  try { s = JSON.parse(localStorage.getItem(AI.SAVE_KEY)) || {}; } catch (e) {}
  AI.save = Object.assign({ unlocked: 0, done: [], volume: 0.6, muted: false }, s);
})();
