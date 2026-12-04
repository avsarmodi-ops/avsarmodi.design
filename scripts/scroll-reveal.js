/* Reveal content once as it approaches view; never hide content behind a JS class. */
(() => {
  if (!('IntersectionObserver' in window) || typeof Element.prototype.animate !== 'function') return;
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const targets = [...document.querySelectorAll([
    '.project-card', '.case-intro', 'main > figure',
    '.agent-opening > .agent-response-preview', '.avsar-intro-layout > figure',
    '.case-section > .eyebrow', '.case-section > h2', '.case-section > h3', '.case-section > p',
    '.case-section > .case-media-copy', '.case-section > .vsw-decision-intro',
    '.case-section > figure', '.case-section > blockquote', '.case-section > dl:not(.agent-component-catalog)',
    '.agent-component-catalog > div', '.agent-research-baseline', '.agent-finding-list',
    '.vsw-workshop-image', '.vsw-constraint-grid > article', '.vsw-impact-comparison',
    '.session-story', '.pods-mobile-concept', '.pods-business-rationale',
    '.avsar-photo-grid > figure', '.about-copy > p', '.about-get-in-touch',
    '.case-more', '.case-navigation', '.site-footer'
  ].join(','))];
  const seen = new Set();
  const active = new Map();
  const finish = (element) => {
    seen.add(element);
    observer.unobserve(element);
    active.get(element)?.cancel();
    active.delete(element);
  };
  const observer = new IntersectionObserver((entries) => {
    let stagger = 0;
    entries.forEach(({ target, isIntersecting }) => {
      if (!isIntersecting || seen.has(target) || motion.matches || target.closest('[hidden]')) return;
      seen.add(target);
      observer.unobserve(target);
      const visual = target.matches('.project-card, figure, .agent-response-preview, .session-story, .pods-mobile-concept, .vsw-workshop-image');
      const animation = target.animate([
        { opacity: 0, transform: visual ? 'translateY(16px)' : 'translateY(8px)' },
        { opacity: 1, transform: 'translateY(0)' }
      ], {
        duration: visual ? 900 : 520,
        delay: Math.min(stagger++ * 40, 80),
        easing: 'cubic-bezier(.22,1,.36,1)',
        fill: 'backwards'
      });
      active.set(target, animation);
      animation.onfinish = animation.oncancel = () => active.delete(target);
    });
  }, { threshold: 0, rootMargin: '0px 0px 40px 0px' });
  const watch = () => {
    if (motion.matches) return;
    targets.forEach((target) => {
      if (seen.has(target) || target.closest('[hidden]')) return;
      // The opening view and browser-restored content stay immediately visible.
      const rect = target.getBoundingClientRect();
      if (rect.bottom <= 0 || (rect.top < window.innerHeight && !target.matches('.project-card'))) seen.add(target);
      else observer.observe(target);
    });
  };
  const stopForInteraction = (event) => {
    active.forEach((animation, target) => {
      if (target.contains(event.target)) finish(target);
    });
  };
  document.addEventListener('focusin', stopForInteraction);
  document.addEventListener('pointerdown', stopForInteraction, { passive: true });
  motion.addEventListener('change', () => {
    if (motion.matches) {
      observer.disconnect();
      active.forEach((animation) => animation.cancel());
      active.clear();
    } else watch();
  });
  watch();
})();
