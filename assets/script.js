(() => {
  const menu = document.getElementById('menuToggle');
  const nav = document.getElementById('navMenu');
  menu.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    menu.setAttribute('aria-expanded', String(open));
  });
  nav.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
    nav.classList.remove('open'); menu.setAttribute('aria-expanded', 'false');
  }));
  document.getElementById('year').textContent = new Date().getFullYear();
  const progress = document.getElementById('progressBar');
  const updateProgress = () => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    progress.style.width = `${max > 0 ? (window.scrollY / max) * 100 : 0}%`;
  };
  window.addEventListener('scroll', updateProgress, { passive: true }); updateProgress();

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (window.gsap && !reduced) {
    gsap.registerPlugin(ScrollTrigger);
    gsap.from('.hero-copy .reveal', { y: 28, opacity: 0, duration: .9, stagger: .13, ease: 'power3.out', delay: .15 });
    gsap.from('.hero-visual', { y: 35, opacity: 0, duration: 1.1, ease: 'power3.out', delay: .45 });
    gsap.utils.toArray('.reveal').forEach((el) => {
      if (el.closest('.hero')) return;
      gsap.to(el, { y: 0, opacity: 1, duration: .75, ease: 'power2.out', scrollTrigger: { trigger: el, start: 'top 88%', once: true } });
    });
    gsap.to('.circuit-board', { y: -13, rotate: -2, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: 1 } });
    gsap.utils.toArray('.skill-card, .project-card, .education-card').forEach((card, i) => {
      gsap.from(card, { y: 30, opacity: 0, duration: .7, delay: (i % 4) * .07, ease: 'power2.out', scrollTrigger: { trigger: card, start: 'top 91%', once: true } });
    });
    document.querySelectorAll('[data-count]').forEach(el => {
      const target = Number(el.dataset.count);
      ScrollTrigger.create({ trigger: el, start: 'top 90%', once: true, onEnter: () => gsap.to({ value: 0 }, { value: target, duration: 1.2, ease: 'power2.out', onUpdate() { el.textContent = Math.round(this.targets()[0].value); } }) });
    });
  } else {
    document.querySelectorAll('.reveal').forEach(el => { el.style.opacity = 1; el.style.transform = 'none'; });
    document.querySelectorAll('[data-count]').forEach(el => el.textContent = el.dataset.count);
  }
})();
