// The cards already contain their full HTML. Load React only for pointer effects.
const pointer = matchMedia('(any-pointer: fine)');
const motion = matchMedia('(prefers-reduced-motion: reduce)');
let loaded = false;
function enhance() {
  if (loaded || !pointer.matches || motion.matches) return;
  loaded = true;
  import('/spotlight-islands.js').catch(() => { loaded = false; });
}
enhance();
pointer.addEventListener('change', enhance);
motion.addEventListener('change', enhance);
