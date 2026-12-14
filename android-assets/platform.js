// Installation is available even without JavaScript. The phone only changes the order.
(() => {
  const android = /Android/i.test(navigator.userAgent);
  const ios = /iPhone|iPad|iPod/.test(navigator.userAgent) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  if (!android && !ios) return;
  const platform = android ? 'android' : 'ios';
  const badges = document.querySelectorAll('[data-platform="' + platform + '"]');
  for (const badge of badges) {
    const pair = badge.parentElement;
    if (pair.previousElementSibling) pair.parentElement.prepend(pair);
  }

  const dock = document.querySelector('.dock');
  if (!dock || !badges.length || !('IntersectionObserver' in window)) return;
  // Keep the same platform links in reach while reading the page.
  dock.append(badges[0].parentElement.cloneNode(true));
  const hero = document.querySelector('#download .stores');
  const finish = document.getElementById('get');
  function showDownload() {
    dock.hidden = hero.getBoundingClientRect().bottom >= 0 ||
      finish.getBoundingClientRect().top <= window.innerHeight;
  }
  const observer = new IntersectionObserver(showDownload);
  observer.observe(hero);
  observer.observe(finish);
})();
