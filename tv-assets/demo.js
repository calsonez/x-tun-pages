(() => {
  const film = document.querySelector('.set video');
  const toggle = document.querySelector('.pause');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const update = () => {
    toggle.setAttribute('aria-pressed', String(film.paused));
    toggle.setAttribute('aria-label', film.paused ? toggle.dataset.play : toggle.dataset.pause);
  };
  film.addEventListener('error', () => { toggle.hidden = true; });
  film.addEventListener('play', update);
  film.addEventListener('pause', update);
  toggle.addEventListener('click', () => film.paused ? film.play().catch(update) : film.pause());
  motion.addEventListener?.('change', () => { if (motion.matches) film.pause(); });
  toggle.hidden = false;
  update();
  if (!motion.matches && !navigator.connection?.saveData) film.play().catch(update);
})();

function showTransfer() {
  if (location.hash === '#transfer') document.getElementById('transfer').open = true;
}
window.addEventListener('hashchange', showTransfer);
showTransfer();
