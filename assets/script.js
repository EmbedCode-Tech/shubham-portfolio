
(() => {
  'use strict';



  const $ = (selector, context = document) =>
    context.querySelector(selector);

  const $$ = (selector, context = document) =>
    [...context.querySelectorAll(selector)];

  const reducedMotion = window.matchMedia(
    '(prefers-reduced-motion: reduce)'
  ).matches;

  const coarsePointer = window.matchMedia(
    '(pointer: coarse)'
  ).matches;

  /* =========================================================
     1. INTRO LOADER
  ========================================================= */

  const loader = $('#introLoader');
  const loaderBar = $('.loader-track i');
  const loaderPercent = $('#loaderPercent');

  let loaderFinished = false;
  let loaderFrame = null;

  function finishLoader() {
    if (loaderFinished) return;

    loaderFinished = true;

    if (loaderFrame) {
      cancelAnimationFrame(loaderFrame);
    }

    if (loaderBar) loaderBar.style.width = '100%';
    if (loaderPercent) loaderPercent.textContent = '100';

    loader?.classList.add('is-done');
  }

  if (loader) {
    if (reducedMotion) {
      finishLoader();
    } else {
      const startTime = performance.now();
      const minimumDuration = 900;

      function updateLoader(now) {
        if (loaderFinished) return;

        const elapsed = now - startTime;
        const progress = Math.min(
          95,
          Math.round((elapsed / 1800) * 100)
        );

        if (loaderBar) {
          loaderBar.style.width = `${progress}%`;
        }

        if (loaderPercent) {
          loaderPercent.textContent = String(progress).padStart(2, '0');
        }

        if (elapsed < minimumDuration) {
          loaderFrame = requestAnimationFrame(updateLoader);
        } else if (document.readyState === 'complete') {
          finishLoader();
        } else {
          loaderFrame = requestAnimationFrame(updateLoader);
        }
      }

      loaderFrame = requestAnimationFrame(updateLoader);

      window.addEventListener('load', () => {
        setTimeout(finishLoader, 350);
      }, { once: true });

      // Failsafe: never leave the page covered by the loader.
      setTimeout(finishLoader, 3500);
    }
  }

  /* =========================================================
     2. MOBILE NAVIGATION
  ========================================================= */

  const menuToggle = $('#menuToggle');
  const navMenu = $('#navMenu');

  function closeMenu() {
    navMenu?.classList.remove('open');
    menuToggle?.setAttribute('aria-expanded', 'false');
  }

  function openMenu() {
    navMenu?.classList.add('open');
    menuToggle?.setAttribute('aria-expanded', 'true');
  }

  menuToggle?.addEventListener('click', () => {
    const isOpen = navMenu?.classList.contains('open');

    if (isOpen) {
      closeMenu();
    } else {
      openMenu();
    }
  });

  $$('#navMenu a').forEach(link => {
    link.addEventListener('click', closeMenu);
  });

  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') {
      closeMenu();
    }
  });

  document.addEventListener('click', event => {
    if (
      navMenu?.classList.contains('open') &&
      !navMenu.contains(event.target) &&
      !menuToggle?.contains(event.target)
    ) {
      closeMenu();
    }
  });

  /* =========================================================
     3. FOOTER YEAR
  ========================================================= */

  const yearElement = $('#year');

  if (yearElement) {
    yearElement.textContent = new Date().getFullYear();
  }

  /* =========================================================
     4. SCROLL PROGRESS BAR
  ========================================================= */

  const progressBar = $('#progressBar');

  let scrollTicking = false;

  function updateScrollProgress() {
    if (!progressBar) return;

    const scrollableHeight =
      document.documentElement.scrollHeight - window.innerHeight;

    const percentage = scrollableHeight > 0
      ? (window.scrollY / scrollableHeight) * 100
      : 0;

    progressBar.style.width = `${Math.min(100, percentage)}%`;
    scrollTicking = false;
  }

  window.addEventListener('scroll', () => {
    if (!scrollTicking) {
      requestAnimationFrame(updateScrollProgress);
      scrollTicking = true;
    }
  }, { passive: true });

  window.addEventListener('resize', updateScrollProgress, {
    passive: true
  });

  updateScrollProgress();

  /* =========================================================
     5. ACTIVE NAVIGATION LINK
  ========================================================= */

  const sections = $$('main section[id]');
  const navLinks = $$('nav a[href^="#"]');

  if ('IntersectionObserver' in window && sections.length) {
    const sectionObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;

        navLinks.forEach(link => {
          const active =
            link.getAttribute('href') === `#${entry.target.id}`;

          link.classList.toggle('active', active);
        });
      });
    }, {
      rootMargin: '-35% 0px -55% 0px'
    });

    sections.forEach(section => sectionObserver.observe(section));
  }

  /* =========================================================
     6. CUSTOM CURSOR
  ========================================================= */

  const cursorDot = $('#cursorDot');
  const cursorRing = $('#cursorRing');

  if (
    !coarsePointer &&
    !reducedMotion &&
    cursorDot &&
    cursorRing
  ) {
    document.body.classList.add('custom-cursor-active');

    let mouseX = window.innerWidth / 2;
    let mouseY = window.innerHeight / 2;

    let ringX = mouseX;
    let ringY = mouseY;

    let cursorVisible = false;

    window.addEventListener('mousemove', event => {
      mouseX = event.clientX;
      mouseY = event.clientY;

      cursorDot.style.left = `${mouseX}px`;
      cursorDot.style.top = `${mouseY}px`;

      if (!cursorVisible) {
        cursorVisible = true;
        cursorDot.style.opacity = '1';
        cursorRing.style.opacity = '1';
      }
    }, { passive: true });

    function animateCursor() {
      ringX += (mouseX - ringX) * 0.16;
      ringY += (mouseY - ringY) * 0.16;

      cursorRing.style.left = `${ringX}px`;
      cursorRing.style.top = `${ringY}px`;

      requestAnimationFrame(animateCursor);
    }

    animateCursor();

    $$('a, button, summary, .project-card, .skill-card').forEach(element => {
      element.addEventListener('mouseenter', () => {
        cursorRing.classList.add('is-hover');
      });

      element.addEventListener('mouseleave', () => {
        cursorRing.classList.remove('is-hover');
      });
    });

    document.addEventListener('mouseleave', () => {
      cursorDot.style.opacity = '0';
      cursorRing.style.opacity = '0';
      cursorVisible = false;
    });

    document.addEventListener('mouseenter', () => {
      cursorDot.style.opacity = '1';
      cursorRing.style.opacity = '1';
    });
  }

  /* =========================================================
     7. HERO PARTICLE NETWORK
  ========================================================= */

  const particleCanvas = $('#particleCanvas');
  const hero = $('.hero');
  const context = particleCanvas?.getContext('2d');

  if (particleCanvas && hero && context && !reducedMotion) {
    let canvasWidth = 0;
    let canvasHeight = 0;
    let particles = [];
    let animationFrame = null;
    let isPageVisible = !document.hidden;

    function resizeCanvas() {
      const rect = hero.getBoundingClientRect();
      const pixelRatio = Math.min(window.devicePixelRatio || 1, 1.6);

      canvasWidth = rect.width;
      canvasHeight = rect.height;

      particleCanvas.width = canvasWidth * pixelRatio;
      particleCanvas.height = canvasHeight * pixelRatio;

      particleCanvas.style.width = `${canvasWidth}px`;
      particleCanvas.style.height = `${canvasHeight}px`;

      context.setTransform(
        pixelRatio, 0, 0, pixelRatio, 0, 0
      );

      const particleCount = Math.min(
        65,
        Math.max(25, Math.round(canvasWidth * canvasHeight / 18000))
      );

      particles = Array.from({ length: particleCount }, () => ({
        x: Math.random() * canvasWidth,
        y: Math.random() * canvasHeight,
        vx: (Math.random() - 0.5) * 0.22,
        vy: (Math.random() - 0.5) * 0.22,
        radius: Math.random() * 1.5 + 0.4
      }));
    }

    function drawParticles() {
      if (!isPageVisible) return;

      context.clearRect(0, 0, canvasWidth, canvasHeight);

      particles.forEach((particle, index) => {
        particle.x += particle.vx;
        particle.y += particle.vy;

        if (particle.x < 0 || particle.x > canvasWidth) {
          particle.vx *= -1;
        }

        if (particle.y < 0 || particle.y > canvasHeight) {
          particle.vy *= -1;
        }

        context.beginPath();
        context.arc(
          particle.x,
          particle.y,
          particle.radius,
          0,
          Math.PI * 2
        );

        context.fillStyle = 'rgba(94, 207, 255, 0.55)';
        context.fill();

        for (let j = index + 1; j < particles.length; j++) {
          const other = particles[j];

          const distance = Math.hypot(
            particle.x - other.x,
            particle.y - other.y
          );

          if (distance < 105) {
            context.beginPath();
            context.moveTo(particle.x, particle.y);
            context.lineTo(other.x, other.y);

            context.strokeStyle =
              `rgba(75, 178, 235, ${(1 - distance / 105) * 0.12})`;

            context.stroke();
          }
        }
      });

      animationFrame = requestAnimationFrame(drawParticles);
    }

    resizeCanvas();
    drawParticles();

    window.addEventListener('resize', resizeCanvas, {
      passive: true
    });

    document.addEventListener('visibilitychange', () => {
      isPageVisible = !document.hidden;

      if (!isPageVisible) {
        if (animationFrame) {
          cancelAnimationFrame(animationFrame);
        }
      } else {
        drawParticles();
      }
    });
  }

  /* =========================================================
     8. GSAP ANIMATIONS
  ========================================================= */

  const hasGSAP = Boolean(
    window.gsap && window.ScrollTrigger
  );

  if (hasGSAP && !reducedMotion) {
    const gsap = window.gsap;
    const ScrollTrigger = window.ScrollTrigger;

    gsap.registerPlugin(ScrollTrigger);

    // Hero introduction
    gsap.from('.hero-copy .eyebrow', {
      y: 18,
      opacity: 0,
      duration: 0.7,
      delay: 0.35,
      ease: 'power3.out'
    });

    gsap.from('.hero-copy h1', {
      y: 55,
      opacity: 0,
      filter: 'blur(10px)',
      duration: 1.15,
      delay: 0.4,
      ease: 'power4.out'
    });

    gsap.from(
      '.hero-copy .hero-intro, .hero-actions, .hero-meta',
      {
        y: 24,
        opacity: 0,
        duration: 0.8,
        stagger: 0.14,
        delay: 0.7,
        ease: 'power3.out'
      }
    );

    gsap.from('.hero-visual', {
      y: 45,
      opacity: 0,
      scale: 0.94,
      rotateY: -9,
      duration: 1.25,
      delay: 0.5,
      ease: 'power3.out'
    });

    gsap.from('.scroll-cue', {
      opacity: 0,
      y: 10,
      duration: 0.8,
      delay: 1.3
    });

    // Section heading reveals
    $$('.section-kicker, .section-title, .section-note, .about-text')
      .forEach(element => {
        gsap.from(element, {
          y: 34,
          opacity: 0,
          duration: 0.85,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: element,
            start: 'top 88%',
            once: true
          }
        });
      });

    // Cards and timeline reveals
    $$('.skill-card, .timeline-item, .project-card, .education-card')
      .forEach((element, index) => {
        gsap.from(element, {
          y: 42,
          opacity: 0,
          rotateX: 4,
          duration: 0.8,
          delay: (index % 3) * 0.07,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: element,
            start: 'top 90%',
            once: true
          }
        });
      });

    // Hero parallax
    if ($('.circuit-board')) {
      gsap.to('.circuit-board', {
        y: -32,
        rotate: 1.5,
        ease: 'none',
        scrollTrigger: {
          trigger: '.hero',
          start: 'top top',
          end: 'bottom top',
          scrub: 1.2
        }
      });
    }

    if ($('.hero-grid')) {
      gsap.to('.hero-grid', {
        y: 80,
        ease: 'none',
        scrollTrigger: {
          trigger: '.hero',
          start: 'top top',
          end: 'bottom top',
          scrub: 1
        }
      });
    }

    // Skill progress bars
    $$('.skill-line span').forEach(element => {
      gsap.fromTo(
        element,
        { scaleX: 0, transformOrigin: 'left center' },
        {
          scaleX: 1,
          duration: 1.1,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: element,
            start: 'top 92%',
            once: true
          }
        }
      );
    });

    // Animated statistics
    $$('[data-count]').forEach(element => {
      const target = Number(element.dataset.count);

      if (!Number.isFinite(target)) return;

      element.textContent = '0';

      ScrollTrigger.create({
        trigger: element,
        start: 'top 90%',
        once: true,
        onEnter: () => {
          const counter = { value: 0 };

          gsap.to(counter, {
            value: target,
            duration: 1.3,
            ease: 'power2.out',
            onUpdate: () => {
              element.textContent = Math.round(counter.value);
            }
          });
        }
      });
    });

    // Project artwork parallax
    $$('.project-art').forEach(element => {
      gsap.to(element, {
        y: -16,
        ease: 'none',
        scrollTrigger: {
          trigger: element,
          start: 'top bottom',
          end: 'bottom top',
          scrub: 1
        }
      });
    });

    // Refresh measurements after images and fonts load.
    window.addEventListener('load', () => {
      ScrollTrigger.refresh();
    }, { once: true });

    if (document.fonts?.ready) {
      document.fonts.ready.then(() => {
        ScrollTrigger.refresh();
      });
    }

  } else {
    // Safe fallback when GSAP is blocked or reduced motion is enabled.
    $$('.reveal').forEach(element => {
      element.style.opacity = '1';
      element.style.transform = 'none';
      element.style.visibility = 'visible';
    });

    $$('[data-count]').forEach(element => {
      element.textContent = element.dataset.count;
    });

    $$('.skill-line span').forEach(element => {
      element.style.transform = 'scaleX(1)';
    });
  }

  /* =========================================================
     9. CARD TILT + LIGHT SPOTLIGHT
  ========================================================= */

  if (!coarsePointer && !reducedMotion) {
    $$('.skill-card, .project-card, .education-card').forEach(card => {
      card.addEventListener('pointermove', event => {
        const rect = card.getBoundingClientRect();

        if (!rect.width || !rect.height) return;

        const x = (event.clientX - rect.left) / rect.width;
        const y = (event.clientY - rect.top) / rect.height;

        card.style.setProperty('--mx', `${x * 100}%`);
        card.style.setProperty('--my', `${y * 100}%`);

        if (card.matches('.project-card, .skill-card')) {
          const rotateX = (0.5 - y) * 3.5;
          const rotateY = (x - 0.5) * 4;

          card.style.transform =
            `perspective(900px) rotateX(${rotateX}deg) ` +
            `rotateY(${rotateY}deg) translateY(-4px)`;
        }
      });

      card.addEventListener('pointerleave', () => {
        card.style.transform = '';
      });
    });

    /* =======================================================
       10. MAGNETIC BUTTON EFFECT
    ======================================================= */

    $$('.btn').forEach(button => {
      button.addEventListener('pointermove', event => {
        const rect = button.getBoundingClientRect();

        const moveX =
          (event.clientX - rect.left - rect.width / 2) * 0.07;

        const moveY =
          (event.clientY - rect.top - rect.height / 2) * 0.1;

        button.style.transform =
          `translate(${moveX}px, ${moveY}px)`;
      });

      button.addEventListener('pointerleave', () => {
        button.style.transform = '';
      });
    });
  }

  /* =========================================================
     11. PROJECT DETAILS ACCESSIBILITY
  ========================================================= */

  $$('.project-details').forEach(details => {
    const summary = $('summary', details);

    if (!summary) return;

    summary.setAttribute('aria-label', 'View project details');
  });

  /* =========================================================
     12. INITIALIZE
  ========================================================= */

  document.documentElement.classList.add('js-ready');

})();
