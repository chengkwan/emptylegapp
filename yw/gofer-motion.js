(() => {
  'use strict';

  const clipLength = 6500;
  const preferenceKey = 'yonderwest-gofer-motion-paused';
  const motionPreference = matchMedia('(prefers-reduced-motion: reduce)');
  const toggle = document.querySelector('#gofer-motion-toggle');
  const peek = document.querySelector('#burrow .peek');
  const caption = document.querySelector('#peek-line');
  const hero = document.querySelector('.hero-art');
  const contracting = document.querySelector('#contracting');
  const dialogs = [document.querySelector('#gofer'), document.querySelector('#welcome')];
  const assets = {
    burrow: 'assets/gofer-launcher/burrow.webp',
    dolphin: 'assets/gofer-launcher/dolphin.webp'
  };
  const originalPoses = [
    'peek', 'peek', 'peek', 'clipboard', 'peek', 'paper-plane', 'coffee',
    'peek', 'clipboard', 'paper-plane', 'coffee', 'clipboard'
  ];
  const blobs = new Map();

  let paused = false;
  try {
    paused = localStorage.getItem(preferenceKey) === '1';
  } catch {
    // The control still works for this visit when storage is unavailable.
  }

  let hiddenPage = false;
  let heroVisible = false;
  let timer;
  let generation = 0;
  let active;
  let artwork;
  let artworkURL;
  let bag = [];
  let lastClip;
  let launcherDue = performance.now() + 6100;
  let heroDue = performance.now() + randomRest(30000, 45000);

  function randomRest(min, max) {
    return min + Math.random() * (max - min);
  }

  function blocked() {
    return paused || motionPreference.matches || hiddenPage || document.hidden
      || dialogs.some(dialog => dialog.open)
      || contracting.open
      || document.activeElement?.matches('input, select, textarea, [contenteditable="true"]');
  }

  function updateToggle() {
    toggle.setAttribute('aria-pressed', String(paused || motionPreference.matches));
    toggle.disabled = motionPreference.matches;
  }

  function resetArtwork() {
    artwork?.remove();
    artwork = undefined;
    if (artworkURL) URL.revokeObjectURL(artworkURL);
    artworkURL = undefined;
    peek.classList.remove('show-peek');
    caption.textContent = '';
    hero.classList.remove('gofer-hero-clip');
  }

  function restart() {
    generation++;
    clearTimeout(timer);
    resetArtwork();
    active = undefined;
    launcherDue = performance.now() + randomRest(15000, 20000);
    heroDue = performance.now() + randomRest(30000, 45000);
    schedule();
  }

  function schedule() {
    clearTimeout(timer);
    if (blocked() || active) return;
    const nextDue = heroVisible ? Math.min(launcherDue, heroDue) : launcherDue;
    timer = setTimeout(playDueClip, Math.max(0, nextDue - performance.now()));
  }

  function finish(channel) {
    resetArtwork();
    const now = performance.now();
    if (channel === 'hero') heroDue = now + randomRest(30000, 45000);
    else launcherDue = now + randomRest(15000, 20000);
    active = undefined;
    schedule();
  }

  function nextClip() {
    if (!bag.length) {
      bag = ['original', 'burrow', 'dolphin'];
      for (let index = bag.length - 1; index > 0; index--) {
        const other = Math.floor(Math.random() * (index + 1));
        [bag[index], bag[other]] = [bag[other], bag[index]];
      }
      if (bag[bag.length - 1] === lastClip) {
        [bag[0], bag[bag.length - 1]] = [bag[bag.length - 1], bag[0]];
      }
    }
    return bag.pop();
  }

  async function cachedClip(name) {
    if (!blobs.has(name)) {
      const response = await fetch(assets[name]);
      if (!response.ok) throw new Error('GOFER clip could not load.');
      blobs.set(name, await response.blob());
    }
    return URL.createObjectURL(blobs.get(name));
  }

  async function playDueClip() {
    if (blocked() || active) return;
    if (heroVisible && heroDue <= performance.now() && heroDue <= launcherDue) {
      active = 'hero';
      hero.classList.add('gofer-hero-clip');
      timer = setTimeout(() => finish('hero'), clipLength);
      return;
    }

    const name = nextClip();
    if (name === lastClip) {
      finish('launcher');
      return;
    }
    active = 'launcher';
    const requested = generation;
    let clipURL;
    try {
      const image = new Image();
      image.alt = '';
      image.dataset.goferClip = name;
      let line = '';
      if (name === 'original') {
        const variant = Math.random() < 0.5 ? 0 : Math.floor(Math.random() * originalPoses.length);
        image.src = 'assets/' + originalPoses[variant] + '.webp';
        image.className = 'peek-original';
        line = goferPeeks[variant];
      } else {
        clipURL = await cachedClip(name);
        image.src = clipURL;
      }
      await image.decode();
      if (requested !== generation || blocked()) {
        if (clipURL) URL.revokeObjectURL(clipURL);
        if (requested === generation) restart();
        return;
      }
      artwork = image;
      artworkURL = clipURL;
      lastClip = name;
      peek.append(image);
      peek.classList.add('show-peek');
      caption.textContent = line;
      timer = setTimeout(() => finish('launcher'), clipLength);
    } catch {
      if (clipURL) URL.revokeObjectURL(clipURL);
      if (requested === generation) finish('launcher');
    }
  }

  toggle.addEventListener('click', () => {
    paused = !paused;
    try {
      localStorage.setItem(preferenceKey, paused ? '1' : '0');
    } catch {
      // The in-memory preference still applies.
    }
    updateToggle();
    restart();
  });
  motionPreference.addEventListener('change', () => {
    updateToggle();
    restart();
  });
  new MutationObserver(restart).observe(dialogs[0], { attributeFilter: ['open'] });
  new MutationObserver(restart).observe(dialogs[1], { attributeFilter: ['open'] });
  contracting.addEventListener('toggle', restart);
  document.addEventListener('visibilitychange', restart);
  for (const event of ['focusin', 'focusout']) {
    document.addEventListener(event, event => {
      if (event.target.matches?.('input, select, textarea, [contenteditable="true"]')) {
        queueMicrotask(restart);
      }
    });
  }
  window.addEventListener('pagehide', () => {
    hiddenPage = true;
    restart();
  });
  window.addEventListener('pageshow', () => {
    if (!hiddenPage) return;
    hiddenPage = false;
    restart();
  });
  new IntersectionObserver(([entry]) => {
    heroVisible = entry.isIntersecting;
    if (!heroVisible && active === 'hero') {
      clearTimeout(timer);
      finish('hero');
    } else {
      schedule();
    }
  }, { threshold: 0.25 }).observe(hero);

  updateToggle();
  schedule();
})();
