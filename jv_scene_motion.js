/* Pause decorative illustration motion on tab/app backgrounding.
   No recurring timers, gameplay state changes, or click handlers. */
(() => {
  'use strict';
  const sync = () => document.documentElement.classList.toggle('jv-scene-motion-hidden', document.hidden);
  document.addEventListener('visibilitychange', sync);
  sync();
})();
