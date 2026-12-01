(() => {
  const region = document.querySelector('.expert-scroll');
  const track = document.querySelector('#expert-track');
  const toggle = document.querySelector('#expert-motion-toggle');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const categories = businessScreens['101'][1].filter(([, route]) => route !== '102');

  function makeList(interactive) {
    const list = document.createElement('ul');
    if (!interactive) list.setAttribute('aria-hidden', 'true');
    for (const [index, [label, route]] of categories.entries()) {
      const item = document.createElement('li');
      const chip = document.createElement(interactive ? 'button' : 'span');
      chip.className = 'expert-chip';
      chip.textContent = label;
      if (interactive) {
        chip.type = 'button';
        chip.addEventListener('click', () => openChat(route, chip));
      } else {
        chip.dataset.category = index;
      }
      item.append(chip);
      list.append(item);
    }
    return list;
  }

  const before = makeList(false);
  const primary = makeList(true);
  const after = makeList(false);
  track.append(before, primary, after);
  const buttons = [...primary.querySelectorAll('button')];

  let period = 0;
  let paused = false;
  let dragging = false;
  let visible = false;
  let idleUntil = 0;
  let idleTimer;
  let frame;
  let previous;
  let fraction = 0;
  let lastWritten;

  function position(value) {
    region.scrollLeft = value;
    lastWritten = region.scrollLeft;
  }

  function recenter() {
    if (!period) return;
    if (region.scrollLeft < period / 2) position(region.scrollLeft + period);
    else if (region.scrollLeft > period * 2) position(region.scrollLeft - period);
  }

  function measure() {
    const offset = period ? region.scrollLeft - period : 0;
    period = primary.offsetLeft - before.offsetLeft;
    position(period + offset);
  }

  function canPlay(now) {
    return !paused && !reduced.matches && !document.hidden && !dragging && now >= idleUntil
      && !region.matches(':hover, :focus-within')
      && !document.querySelector('#gofer[open], #welcome[open]');
  }

  function advance(now) {
    const elapsed = Math.min(now - (previous ?? now), 40);
    previous = now;
    if (period && canPlay(now)) {
      fraction += elapsed * 0.026;
      const pixels = Math.floor(fraction);
      if (pixels) {
        fraction -= pixels;
        const next = region.scrollLeft + pixels;
        position(next >= period * 2 ? next - period : next);
      }
    }
    frame = requestAnimationFrame(advance);
  }

  function updateMotion() {
    toggle.hidden = false;
    toggle.disabled = reduced.matches;
    toggle.setAttribute('aria-pressed', String(paused || reduced.matches));
    cancelAnimationFrame(frame);
    previous = undefined;
    if (visible && !paused && !reduced.matches && !document.hidden) {
      frame = requestAnimationFrame(advance);
    }
  }

  toggle.addEventListener('click', () => {
    paused = !paused;
    updateMotion();
  });
  reduced.addEventListener('change', updateMotion);
  document.addEventListener('visibilitychange', updateMotion);
  region.addEventListener('pointerdown', () => { dragging = true; });
  for (const type of ['pointerup', 'pointercancel']) {
    window.addEventListener(type, () => { dragging = false; });
  }
  region.addEventListener('scroll', () => {
    if (region.scrollLeft === lastWritten) return;
    idleUntil = performance.now() + 1000;
    clearTimeout(idleTimer);
    idleTimer = setTimeout(() => {
      if (!dragging && !primary.contains(document.activeElement)) recenter();
    }, 200);
  }, { passive: true });
  region.addEventListener('keydown', event => {
    if (event.target !== region || !['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    idleUntil = performance.now() + 1000;
    region.scrollLeft += event.key === 'ArrowLeft' ? -100 : 100;
    recenter();
  });
  track.addEventListener('click', event => {
    const clone = event.target.closest('[data-category]');
    if (!clone) return;
    const button = buttons[Number(clone.dataset.category)];
    position(region.scrollLeft + button.offsetLeft - clone.offsetLeft);
    button.focus({ preventScroll: true });
    button.click();
  });

  measure();
  new ResizeObserver(measure).observe(primary);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    updateMotion();
  }).observe(region);
  updateMotion();
})();
