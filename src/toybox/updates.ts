const AWAY = 5 * 60_000;
/** Shows a new version as soon as that cannot interrupt anyone: before the first touch, or after the game has been put away for a while. */
export function keepFresh() {
  const sw = navigator.serviceWorker; if (!sw) return;
  let had = !!sw.controller, touched = false, stale = false, left = 0;
  // Browsers only look for a new version once a game has gone quiet, which a quick visit never reaches, so ask straight away.
  const look = () => void sw.getRegistration().then(r => r?.update()).catch(() => { /* no internet: carry on with the one we have */ });
  addEventListener('pointerdown', () => { touched = true; }, { capture: true });
  sw.addEventListener('controllerchange', () => {
    if (!had) { had = true; return; }   // the very first visit, nothing to replace
    if (touched) stale = true; else location.reload();
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { left = Date.now(); return; }
    if (!left || Date.now() - left < AWAY) return;
    if (stale) location.reload(); else { touched = false; look(); }
  });
  if (had) look();
}
