(() => {
  const intro = document.querySelector('.home-intro');
  if (!intro) return;
  const cards = [...document.querySelectorAll('[data-category]')];
  const filters = [...document.querySelectorAll('[data-filter]')];
  const status = document.querySelector('[data-filter-status]');
  const announcement = document.querySelector('[data-filter-announcement]');
  const subhead = document.querySelector('.intro-copy');
  const filterMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const cancelFilterAnimations = () => {
    [...cards, subhead].forEach((element) => element.getAnimations?.().forEach((animation) => animation.cancel()));
  };
  filterMotion.addEventListener('change', cancelFilterAnimations);
  const names = { product: 'product design', experience: 'experience design', graphic: 'graphic & print design' };
  const descriptions = {
    all: subhead.textContent,
    product: 'I shape product direction by turning complex problems into clear opportunities—and bringing teams together to make them real.',
    experience: 'I turn research into service visions and interactive experiences that help teams see what’s possible and decide where to go next.',
    graphic: 'I bring typography and illustration into print, working closely with clients and printers to carry an idea through to the finished piece.'
  };
  const getFilter = () => {
    const value = new URL(window.location.href).searchParams.get('discipline');
    return Object.hasOwn(names, value) ? value : 'all';
  };
  const applyFilter = (value, animate = false) => {
    const changed = intro.dataset.activeFilter !== value;
    cancelFilterAnimations();
    let count = 0;
    cards.forEach((card) => {
      card.hidden = value !== 'all' && card.dataset.category !== value;
      if (!card.hidden) count++;
    });
    intro.dataset.activeFilter = value;
    subhead.textContent = descriptions[value];
    filters.forEach((button) => button.setAttribute('aria-pressed', String(button.dataset.filter === value)));
    status.textContent = value === 'all'
      ? 'Choose a discipline above to focus the work.'
      : '';
    announcement.textContent = value === 'all'
      ? `Showing all ${count} projects.`
      : `Showing ${names[value]} · ${count} projects`;
    if (animate && changed && !filterMotion.matches) {
      cards.filter((card) => !card.hidden).forEach((card, index) => {
        card.animate?.([
          { opacity: 0, transform: 'translateY(12px)' },
          { opacity: 1, transform: 'translateY(0)' }
        ], { duration: 320, delay: index * 40, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'backwards' });
      });
      subhead.animate?.([{ opacity: 0 }, { opacity: 1 }], { duration: 220, easing: 'ease-out' });
    }
  };
  filters.forEach((button) => button.addEventListener('click', () => {
    const value = button.dataset.filter;
    const url = new URL(window.location.href);
    if (value === 'all') url.searchParams.delete('discipline');
    else url.searchParams.set('discipline', value);
    url.hash = 'home';
    // Some file:// browsers restrict history changes to query strings.
    // Keep filtering usable when the site is opened directly from disk.
    try { window.history.pushState({}, '', url); }
    catch { window.location.hash = 'home'; }
    applyFilter(value, true);
    window.scrollTo({ top: 0, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
  }));
  window.addEventListener('popstate', () => applyFilter(getFilter(), true));
  applyFilter(getFilter());
  const quickFilters = document.querySelector('.quick-filters');
  if ('IntersectionObserver' in window && quickFilters) {
    new IntersectionObserver(([entry]) => { quickFilters.hidden = entry.isIntersecting; }, { rootMargin: '-88px 0px 0px 0px' }).observe(intro);
  }
})();

document.querySelectorAll('[data-comparison]').forEach((comparison) => {
  const stage = comparison.querySelector('.comparison-stage');
  const viewport = comparison.querySelector('.comparison-viewport');
  const canvas = comparison.querySelector('.comparison-canvas');
  const handle = comparison.querySelector('.comparison-handle');
  const contents = [...comparison.querySelectorAll('.comparison-content')];
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let value = 50;
  let frame = 0;
  let cancelled = false;
  let dragging = false;
  let observer;
  comparison.classList.remove('comparison--static');
  const render = (next) => {
    value = Math.max(0, Math.min(100, Number(next)));
    stage.style.setProperty('--split', `${value}%`);
    handle.setAttribute('aria-valuenow', String(Math.round(value)));
    handle.setAttribute('aria-valuetext', `${Math.round(value)} percent before, ${100 - Math.round(value)} percent after`);
  };
  const measure = () => {
    const minimumHeight = comparison.dataset.fullHeight === 'true' ? 0 : viewport.clientHeight;
    const height = Math.max(minimumHeight, ...contents.map((content) => content.scrollHeight));
    canvas.style.height = `${height}px`;
    stage.style.setProperty('--viewer-width', `${viewport.clientWidth}px`);
  };
  const stop = () => {
    cancelled = true;
    cancelAnimationFrame(frame);
    observer?.disconnect();
  };
  const pointerValue = (event) => {
    const rect = viewport.getBoundingClientRect();
    return (event.clientX - rect.left) / viewport.clientWidth * 100;
  };
  handle.addEventListener('pointerdown', (event) => {
    if (event.button !== 0) return;
    stop();
    dragging = true;
    handle.setPointerCapture(event.pointerId);
    handle.focus({ preventScroll: true });
    render(pointerValue(event));
    event.preventDefault();
  });
  handle.addEventListener('pointermove', (event) => { if (dragging) render(pointerValue(event)); });
  const endDrag = () => { dragging = false; };
  handle.addEventListener('pointerup', endDrag);
  handle.addEventListener('pointercancel', endDrag);
  handle.addEventListener('lostpointercapture', endDrag);
  handle.addEventListener('focus', stop);
  viewport.addEventListener('scroll', stop, { passive: true });
  handle.addEventListener('keydown', (event) => {
    const increment = event.shiftKey ? 10 : 1;
    const keys = { ArrowLeft: value - increment, ArrowDown: value - increment, ArrowRight: value + increment, ArrowUp: value + increment, Home: 0, End: 100, PageDown: value - 10, PageUp: value + 10 };
    if (!Object.hasOwn(keys, event.key)) return;
    stop();
    event.preventDefault();
    render(keys[event.key]);
  });
  motion.addEventListener('change', () => { stop(); render(50); });
  comparison.querySelectorAll('img').forEach((image) => {
    image.addEventListener('load', measure);
    image.addEventListener('error', measure);
  });
  if ('ResizeObserver' in window) {
    const resize = new ResizeObserver(measure);
    contents.forEach((content) => resize.observe(content));
    resize.observe(viewport);
  } else window.addEventListener('resize', measure);
  render(50);
  measure();
  if (motion.matches || !('IntersectionObserver' in window)) return;
  observer = new IntersectionObserver((entries) => {
    if (!entries.some((entry) => entry.isIntersecting) || cancelled) return;
    observer.disconnect();
    let start;
    const animate = (now) => {
      if (cancelled) return;
      start ??= now;
      const progress = Math.min(1, (now - start) / 1800);
      const ease = progress * progress * (3 - 2 * progress);
      render(100 - 50 * ease);
      if (progress < 1) frame = requestAnimationFrame(animate);
    };
    frame = requestAnimationFrame(animate);
  }, { threshold: 0.35 });
  observer.observe(stage);
});


// Keep every preview caption the same height, including after filtering or font loading.
(() => {
  const grid = document.querySelector('.project-grid');
  if (!grid || !('ResizeObserver' in window)) return;
  const captions = [...grid.querySelectorAll('.project-caption')];
  let frame;
  const measure = () => {
    const visible = captions.find((caption) => caption.getBoundingClientRect().width > 0);
    if (!visible) return;
    const width = visible.getBoundingClientRect().width;
    const heights = captions.map((caption) => {
      const copy = caption.cloneNode(true);
      copy.setAttribute('aria-hidden', 'true');
      Object.assign(copy.style, {
        position: 'absolute', visibility: 'hidden', pointerEvents: 'none',
        width: `${width}px`, minHeight: '0', height: 'auto', top: '0', left: '0'
      });
      grid.append(copy);
      const height = copy.getBoundingClientRect().height;
      copy.remove();
      return height;
    });
    grid.style.setProperty('--preview-caption-height', `${Math.ceil(Math.max(...heights))}px`);
  };
  const schedule = () => { cancelAnimationFrame(frame); frame = requestAnimationFrame(measure); };
  const observer = new ResizeObserver(schedule);
  observer.observe(grid);
  captions.forEach((caption) => observer.observe(caption.parentElement));
  document.fonts?.ready.then(schedule);
  schedule();
})();

// Compare versions by choice; page scrolling never changes the selected design.
document.querySelectorAll('[data-session-story]').forEach((story) => {
  const panels = [...story.querySelectorAll('[data-session-panel]')];
  const buttons = [...story.querySelectorAll('[data-session-version]')];
  const controls = story.querySelector('.session-version-controls');
  if (!panels.length || panels.length !== buttons.length || !controls) return;
  const render = (index) => {
    panels.forEach((panel, i) => { panel.hidden = i !== index; });
    buttons.forEach((button, i) => button.setAttribute('aria-pressed', String(i === index)));
  };
  controls.hidden = false;
  story.classList.add('session-story--enhanced');
  buttons.forEach((button, index) => {
    button.addEventListener('click', () => render(index));
    button.addEventListener('keydown', (event) => {
      const positions = { ArrowLeft: (index + buttons.length - 1) % buttons.length, ArrowRight: (index + 1) % buttons.length, Home: 0, End: buttons.length - 1 };
      if (!Object.hasOwn(positions, event.key)) return;
      event.preventDefault();
      render(positions[event.key]);
      buttons[positions[event.key]].focus({ preventScroll: true });
    });
  });
  render(0);
});

// Re-navigate to the saved starting-point URL without cross-origin access.
document.querySelectorAll('[data-prototype-restart]').forEach((button) => {
  const frame = document.getElementById(button.getAttribute('aria-controls'));
  if (!frame) return;
  const startUrl = frame.getAttribute('src');
  button.addEventListener('click', () => {
    frame.src = startUrl;
    frame.focus?.({ preventScroll: true });
  });
});

document.querySelectorAll('[data-prototype-fullscreen]').forEach((button) => {
  const frame = document.getElementById(button.getAttribute('aria-controls'));
  const stage = frame?.closest('.casino-prototype-frame');
  if (typeof stage?.requestFullscreen !== 'function') return;
  const status = frame.closest('.casino-prototype')?.querySelector('[data-prototype-status]');
  button.hidden = false;
  button.addEventListener('click', async () => {
    if (status) status.hidden = true;
    button.disabled = true;
    try {
      await stage.requestFullscreen();
      frame.focus?.({ preventScroll: true });
    }
    catch { if (status) status.hidden = false; }
    finally { button.disabled = false; }
  });
});
