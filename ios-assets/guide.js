(() => {
  const en = document.documentElement.lang === 'en';
  const full = document.getElementById('walkthrough');
  const play = document.createElement('button');
  play.type = 'button';
  play.className = 'play-guide';
  play.setAttribute('aria-label', en ? 'Play video guide' : 'Смотреть видеоинструкцию');
  play.innerHTML = '<svg width="32" height="32" viewBox="0 0 32 32" aria-hidden="true"><path fill="currentColor" d="M5 3q0-2 2-1l21 12q3 2 0 4L7 30q-2 1-2-1z"/></svg>';
  full.after(play);
  full.controls = false;
  function showControls() {
    full.controls = true;
    play.hidden = true;
  }
  play.onclick = () => {
    showControls();
    full.play().catch(() => { play.hidden = false; });
  };
  document.querySelector('.duration').onclick = event => {
    event.preventDefault();
    full.scrollIntoView({block:'center'});
    if (full.paused) play.click();
  };
  document.querySelector('.to-steps').addEventListener('click', () => full.pause());
  full.addEventListener('play', showControls);
  full.addEventListener('ended', () => { play.hidden = false; full.controls = false; });
  full.addEventListener('error', () => { showControls(); });

  // One phone per step on mobile. On wider screens, use one sticky display.
  const guide = document.getElementById('choose');
  const column = guide.querySelector('.scene-column');
  const slot = column.querySelector('.scene-slot');
  const caption = column.querySelector('.scene-label');
  const wide = matchMedia('(min-width:801px) and (min-height:550px)');
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const rows = [...guide.querySelectorAll('li')];
  let selected, scheduled = false;
  function update() {
    scheduled = false;
    if (!full.paused && !document.fullscreenElement && !full.webkitDisplayingFullscreen) {
      const area = full.getBoundingClientRect();
      if (area.bottom <= 0 || area.top >= innerHeight) full.pause();
    }
    const steps = rows.filter(row => row.getClientRects().length);
    const mid = window.innerHeight / 2;
    const current = steps.filter(row => row.getBoundingClientRect().top <= mid).pop() || steps[0];
    const visible = guide.getBoundingClientRect().top < mid*2 && guide.getBoundingClientRect().bottom > 0;
    if (!current) return;
    for (const step of rows) step.classList.toggle('current',step === current);
    if (wide.matches && (current !== selected || !slot.firstChild)) {
      slot.querySelector('video')?.pause();
      slot.replaceChildren(current.querySelector('.recording').cloneNode(true));
      slot.querySelector('video')?.removeAttribute('data-started');
      const n = steps.indexOf(current)+1;
      caption.textContent = en ? 'Step '+n+' of 4' : 'Шаг '+n+' из 4';
    }
    selected = current;
    for (const video of guide.querySelectorAll('video')) {
      const r = video.getBoundingClientRect();
      const shown = visible && r.height > 0 && r.bottom > r.height*.25 && r.top < innerHeight-r.height*.25;
      if (!shown || document.hidden) {
        if (!video.paused) video.pause();
        delete video.dataset.started;
      } else if (!video.dataset.started && full.paused && !still.matches && !navigator.connection?.saveData) {
        video.dataset.started = 'true';
        video.muted = true;
        video.play().catch(() => {}); // The native controls work in Low Power Mode.
      }
    }
  }
  function layout() {
    column.hidden = !wide.matches;
    guide.classList.toggle('wide',wide.matches);
    if (!wide.matches) slot.replaceChildren();
    update();
  }
  function schedule() {
    if (!scheduled) {
      scheduled = true;
      requestAnimationFrame(update);
    }
  }
  guide.addEventListener('change', update);
  wide.addEventListener('change', layout);
  addEventListener('resize',schedule);
  addEventListener('scroll',schedule,{passive:true});
  document.addEventListener('visibilitychange',update);
  layout();

  if (!navigator.clipboard?.writeText) return;
  for (const row of guide.querySelectorAll('.address-row')) {
    const value = row.querySelector('b');
    const copy = document.createElement('button');
    copy.type = 'button';
    const label = (en ? 'Copy ' : 'Скопировать ') + value.textContent;
    copy.setAttribute('aria-label',label);
    const icon = '<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><rect x="8" y="8" width="13" height="13" rx="3"/><path d="M15 5V4a2 2 0 0 0-2-2H5a3 3 0 0 0-3 3v8a2 2 0 0 0 2 2h1"/></svg>';
    copy.innerHTML = icon;
    copy.onclick = async () => {
      try {
        await navigator.clipboard.writeText(value.textContent);
        copy.textContent = '✓';
        copy.setAttribute('aria-label',en ? 'Copied' : 'Скопировано');
        setTimeout(() => { copy.innerHTML=icon; copy.setAttribute('aria-label',label); },1600);
      } catch {
        const range = document.createRange();
        range.selectNodeContents(value);
        getSelection().removeAllRanges();
        getSelection().addRange(range);
      }
    };
    row.append(copy);
  }
})();
