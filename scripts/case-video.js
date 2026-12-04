/* Quiet, controllable loops. Reduced motion keeps the poster until Play. */
document.querySelectorAll('[data-case-loop]').forEach((video) => {
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let visible = !('IntersectionObserver' in window);
  let manuallyPaused = false;
  video.muted = true;
  const sync = () => {
    if (!visible || document.hidden || motion.matches || manuallyPaused) {
      video.pause();
      return;
    }
    video.play().catch(() => { /* Native controls remain available. */ });
  };
  video.addEventListener('pause', () => {
    if (visible && !document.hidden && !motion.matches) manuallyPaused = true;
  });
  video.addEventListener('play', () => { manuallyPaused = false; });
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    }, { threshold: 0.2 });
    observer.observe(video);
  }
  motion.addEventListener('change', sync);
  document.addEventListener('visibilitychange', sync);
  sync();
});

// Load GIFs only while visible; preserve the reader's playback preference.
document.querySelectorAll('[data-case-gif]').forEach((figure) => {
  const image = figure.querySelector('img');
  const button = figure.querySelector('button');
  const host = figure.closest?.('figure');
  let subject = '';
  if (host) {
    let controls = host.querySelector('.media-controls');
    if (!controls) {
      controls = document.createElement('div');
      controls.className = 'media-controls';
      host.append(controls);
    }
    controls.append(button);
    button.classList.add('media-playback');
    if (host.classList.contains('pods-device-hero')) {
      subject = figure.classList.contains('pods-hero-phone') ? ' mobile' : ' desktop';
    }
  }
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let visible = !('IntersectionObserver' in window);
  let wantsPlayback = !motion.matches;
  let manualPreference = null;
  const sync = () => {
    const nextSource = visible && !document.hidden && wantsPlayback
      ? image.dataset.animation : image.dataset.poster;
    if (image.getAttribute('src') !== nextSource) image.src = nextSource;
    button.textContent = (wantsPlayback ? 'Pause' : 'Play') + subject;
    button.setAttribute('aria-label', button.textContent + ' animation');
  };
  button.hidden = false;
  sync();
  button.addEventListener('click', () => {
    wantsPlayback = !wantsPlayback;
    manualPreference = wantsPlayback;
    sync();
  });
  image.addEventListener('error', () => {
    if (image.getAttribute('src') !== image.dataset.animation) return;
    wantsPlayback = false;
    sync();
  });
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    }, { threshold: 0 });
    observer.observe(figure);
  }
  motion.addEventListener('change', () => {
    wantsPlayback = motion.matches ? false : (manualPreference ?? true);
    sync();
  });
  document.addEventListener('visibilitychange', sync);
});
