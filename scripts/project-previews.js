/* Motion plays while a preview is visible, independent of hover or focus. */
document.querySelectorAll('.project-card').forEach((card) => {
  const images = [...card.querySelectorAll('[data-preview-animation]')];
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let visible = !('IntersectionObserver' in window);
  const failed = new Set();
  const sync = () => {
    images.forEach((image) => {
      const next = visible && !document.hidden && !motion.matches && !failed.has(image)
        ? image.dataset.previewAnimation : image.dataset.previewPoster;
      if (image.getAttribute('src') !== next) image.src = next;
    });
  };
  images.forEach((image) => image.addEventListener('error', () => {
    if (image.getAttribute('src') !== image.dataset.previewAnimation) return;
    failed.add(image);
    sync();
  }));
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync(); }, { threshold: 0 }).observe(card);
  }
  motion.addEventListener('change', sync);
  document.addEventListener('visibilitychange', sync);
  sync();
});
