// Tabs, click-to-enlarge figures, and BibTeX copy button.
(function () {
  // ---- tabs ----
  const tabs = Array.from(document.querySelectorAll('[role="tab"]'));
  function select(tab) {
    tabs.forEach(t => {
      const on = t === tab;
      t.setAttribute('aria-selected', on);
      t.tabIndex = on ? 0 : -1;
      document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
    });
  }
  tabs.forEach((tab, i) => {
    tab.addEventListener('click', () => select(tab));
    tab.addEventListener('keydown', e => {
      const step = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
      if (!step) return;
      const next = tabs[(i + step + tabs.length) % tabs.length];
      select(next);
      next.focus();
    });
  });

  // ---- results carousel ----
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.querySelectorAll('.carousel').forEach(carousel => {
    const track = carousel.querySelector('.carousel-track');
    const slides = Array.from(track.children);
    const dotsBox = carousel.querySelector('.carousel-dots');
    const delay = Number(carousel.dataset.autoplay) || 0;
    let current = 0;

    const dots = slides.map((_, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.setAttribute('aria-label', `Show result ${i + 1} of ${slides.length}`);
      b.addEventListener('click', () => { goTo(i); restart(); });
      dotsBox.appendChild(b);
      return b;
    });

    function mark(i) {
      current = i;
      dots.forEach((d, k) => d.setAttribute('aria-current', k === i ? 'true' : 'false'));
    }
    function goTo(i) {
      const n = (i + slides.length) % slides.length;           // loop around both ends
      track.scrollTo({ left: n * track.clientWidth, behavior: reduceMotion ? 'auto' : 'smooth' });
      mark(n);
    }

    // keep the dots in sync when the user swipes or scrolls the track
    let raf = 0;
    track.addEventListener('scroll', () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => mark(Math.round(track.scrollLeft / track.clientWidth)));
    });
    // stay on the same slide when the window is resized
    window.addEventListener('resize', () => { track.scrollLeft = current * track.clientWidth; });

    carousel.querySelector('.prev').addEventListener('click', () => { goTo(current - 1); restart(); });
    carousel.querySelector('.next').addEventListener('click', () => { goTo(current + 1); restart(); });
    track.addEventListener('keydown', e => {
      if (e.key === 'ArrowRight') { e.preventDefault(); goTo(current + 1); restart(); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); goTo(current - 1); restart(); }
    });

    // autoplay: paused while hovered, focused, touched, off screen, or with reduced motion
    let timer = 0, hovered = false, focused = false, visible = false;
    function running() { return delay && !reduceMotion && !hovered && !focused && visible && !document.hidden; }
    function restart() {
      clearInterval(timer);
      if (running()) timer = setInterval(() => goTo(current + 1), delay);
    }
    carousel.addEventListener('mouseenter', () => { hovered = true; restart(); });
    carousel.addEventListener('mouseleave', () => { hovered = false; restart(); });
    carousel.addEventListener('focusin', () => { focused = true; restart(); });
    carousel.addEventListener('focusout', e => { if (!carousel.contains(e.relatedTarget)) { focused = false; restart(); } });
    track.addEventListener('touchstart', () => { hovered = true; restart(); }, { passive: true });
    document.addEventListener('visibilitychange', restart);
    new IntersectionObserver(entries => { visible = entries[0].isIntersecting; restart(); }, { threshold: 0.4 }).observe(carousel);

    mark(0);
  });

  // ---- lightbox ----
  const box = document.getElementById('lightbox');
  const boxImg = box.querySelector('img');
  function close() { box.hidden = true; boxImg.src = ''; }
  document.querySelectorAll('img.zoomable').forEach(img => {
    img.addEventListener('click', () => {
      boxImg.src = img.src;
      boxImg.alt = img.alt;
      box.hidden = false;
    });
  });
  box.addEventListener('click', close);
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !box.hidden) close(); });

  // ---- copy BibTeX ----
  document.querySelectorAll('.copy').forEach(btn => {
    btn.addEventListener('click', async () => {
      const text = document.getElementById(btn.dataset.copy).innerText;
      try {
        await navigator.clipboard.writeText(text);
        btn.textContent = 'Copied';
      } catch (err) {
        btn.textContent = 'Select & copy';
      }
      setTimeout(() => { btn.textContent = 'Copy'; }, 1800);
    });
  });
})();
