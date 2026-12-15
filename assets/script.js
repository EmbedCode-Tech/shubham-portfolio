
/* =========================================
   SHUBHAM JADHAV - PORTFOLIO JAVASCRIPT
   Animations, navigation, cursor and effects
========================================= */

(() => {
  "use strict";

  const $ = (selector, parent = document) =>
    parent.querySelector(selector);

  const $$ = (selector, parent = document) =>
    [...parent.querySelectorAll(selector)];

  const reducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  const isTouchDevice = window.matchMedia(
    "(pointer: coarse)"
  ).matches;

  /* -----------------------------------------
     INTRO LOADER
  ----------------------------------------- */

  const loader = $("#introLoader");
  const loaderBar = $("#loaderBar");
  const loaderPercent = $("#loaderPercent");

  let loaderFinished = false;

  function finishLoader() {
    if (loaderFinished) return;
    loaderFinished = true;

    if (loaderBar) loaderBar.style.width = "100%";
    if (loaderPercent) loaderPercent.textContent = "100%";

    setTimeout(() => {
      loader?.classList.add("hide");
      document.body.classList.add("page-loaded");
      initializeAnimations();
    }, 350);
  }

  if (loader && !reducedMotion) {
    let progress = 0;

    const loadingInterval = setInterval(() => {
      progress = Math.min(progress + Math.random() * 15, 92);

      if (loaderBar) {
        loaderBar.style.width = `${progress}%`;
      }

      if (loaderPercent) {
        loaderPercent.textContent = `${Math.floor(progress)}%`;
      }
    }, 180);

    window.addEventListener("load", () => {
      clearInterval(loadingInterval);
      finishLoader();
    }, { once: true });

    // Prevent the loader from remaining visible if an external resource fails.
    setTimeout(() => {
      clearInterval(loadingInterval);
      finishLoader();
    }, 4500);
  } else {
    finishLoader();
  }

  /* -----------------------------------------
     MOBILE NAVIGATION
  ----------------------------------------- */

  const menuToggle = $("#menuToggle");
  const navMenu = $("#navMenu");
  const navLinks = $$(".nav-link, .nav-contact", navMenu || document);

  function closeMenu() {
    navMenu?.classList.remove("open");
    menuToggle?.setAttribute("aria-expanded", "false");
    menuToggle?.setAttribute("aria-label", "Open navigation");
  }

  menuToggle?.addEventListener("click", () => {
    const isOpen = navMenu?.classList.toggle("open");

    menuToggle.setAttribute("aria-expanded", String(Boolean(isOpen)));
    menuToggle.setAttribute(
      "aria-label",
      isOpen ? "Close navigation" : "Open navigation"
    );
  });

  navLinks.forEach((link) => {
    link.addEventListener("click", closeMenu);
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeMenu();
  });

  document.addEventListener("click", (event) => {
    if (
      navMenu?.classList.contains("open") &&
      !navMenu.contains(event.target) &&
      !menuToggle?.contains(event.target)
    ) {
      closeMenu();
    }
  });

  /* -----------------------------------------
     FOOTER YEAR
  ----------------------------------------- */

  const yearElement = $("#currentYear");

  if (yearElement) {
    yearElement.textContent = new Date().getFullYear();
  }

  /* -----------------------------------------
     HEADER SCROLL EFFECT
  ----------------------------------------- */

  const header = $("#siteHeader");
  const scrollProgress = $("#scrollProgress");

  function updateScrollUI() {
    const scrollTop = window.scrollY;
    const maxScroll =
      document.documentElement.scrollHeight - window.innerHeight;

    if (header) {
      header.classList.toggle("scrolled", scrollTop > 30);
    }

    if (scrollProgress) {
      const progress = maxScroll > 0
        ? (scrollTop / maxScroll) * 100
        : 0;

      scrollProgress.style.width = `${progress}%`;
    }
  }

  window.addEventListener("scroll", updateScrollUI, {
    passive: true
  });

  updateScrollUI();

  /* -----------------------------------------
     ACTIVE NAVIGATION
  ----------------------------------------- */

  const sections = $$("main section[id]");
  const mainNavLinks = $$(".nav-link");

  if ("IntersectionObserver" in window) {
    const sectionObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;

          const sectionId = entry.target.id;

          mainNavLinks.forEach((link) => {
            const isActive =
              link.getAttribute("href") === `#${sectionId}`;

            link.classList.toggle("active", isActive);
          });
        });
      },
      {
        rootMargin: "-35% 0px -55% 0px",
        threshold: 0
      }
    );

    sections.forEach((section) => {
      sectionObserver.observe(section);
    });
  }

  /* -----------------------------------------
     SCROLL REVEAL
  ----------------------------------------- */

  function initializeReveal() {
    const revealElements = $$(".reveal");

    if (reducedMotion || !("IntersectionObserver" in window)) {
      revealElements.forEach((element) => {
        element.classList.add("is-visible");
      });
      return;
    }

    document.body.classList.add("js-ready");

    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;

          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        });
      },
      {
        threshold: 0.12,
        rootMargin: "0px 0px -45px 0px"
      }
    );

    revealElements.forEach((element) => {
      revealObserver.observe(element);
    });
  }

  /* -----------------------------------------
     ANIMATED STAT COUNTERS
  ----------------------------------------- */

  function initializeCounters() {
    const counters = $$("[data-count]");

    if (!("IntersectionObserver" in window)) {
      counters.forEach((counter) => {
        counter.textContent = counter.dataset.count;
      });
      return;
    }

    const counterObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;

          const counter = entry.target;
          const target = Number(counter.dataset.count);

          if (reducedMotion) {
            counter.textContent = target;
            observer.unobserve(counter);
            return;
          }

          const duration = 1200;
          const startTime = performance.now();

          function updateCounter(currentTime) {
            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);

            counter.textContent = Math.floor(target * eased);

            if (progress < 1) {
              requestAnimationFrame(updateCounter);
            } else {
              counter.textContent = target;
            }
          }

          requestAnimationFrame(updateCounter);
          observer.unobserve(counter);
        });
      },
      { threshold: 0.6 }
    );

    counters.forEach((counter) => {
      counterObserver.observe(counter);
    });
  }

  /* -----------------------------------------
     CUSTOM CURSOR
  ----------------------------------------- */

  function initializeCursor() {
    if (isTouchDevice || reducedMotion) return;

    const dot = $("#cursorDot");
    const ring = $("#cursorRing");

    if (!dot || !ring) return;

    document.body.classList.add("custom-cursor-active");

    let mouseX = 0;
    let mouseY = 0;
    let ringX = 0;
    let ringY = 0;

    document.addEventListener("mousemove", (event) => {
      mouseX = event.clientX;
      mouseY = event.clientY;

      dot.style.transform =
        `translate(${mouseX - 3}px, ${mouseY - 3}px)`;
    });

    function animateCursor() {
      ringX += (mouseX - ringX) * 0.16;
      ringY += (mouseY - ringY) * 0.16;

      ring.style.transform =
        `translate(${ringX - 16}px, ${ringY - 16}px)`;

      requestAnimationFrame(animateCursor);
    }

    animateCursor();

    const interactiveElements = $$(
      "a, button, .project-card, .skill-card"
    );

    interactiveElements.forEach((element) => {
      element.addEventListener("mouseenter", () => {
        ring.style.width = "48px";
        ring.style.height = "48px";
        ring.style.background = "rgba(66, 232, 245, 0.08)";
      });

      element.addEventListener("mouseleave", () => {
        ring.style.width = "32px";
        ring.style.height = "32px";
        ring.style.background = "transparent";
      });
    });

    document.addEventListener("mouseleave", () => {
      dot.style.opacity = "0";
      ring.style.opacity = "0";
    });

    document.addEventListener("mouseenter", () => {
      dot.style.opacity = "1";
      ring.style.opacity = "1";
    });
  }

  /* -----------------------------------------
     PARTICLE NETWORK CANVAS
  ----------------------------------------- */

  function initializeParticles() {
    const canvas = $("#particleCanvas");
    if (!canvas || reducedMotion || isTouchDevice) return;

    const context = canvas.getContext("2d");
    if (!context) return;

    let width = 0;
    let height = 0;
    let particles = [];

    const particleCount = window.innerWidth < 700 ? 25 : 55;
    const connectionDistance = 125;

    function resizeCanvas() {
      const hero = $(".hero");
      if (!hero) return;

      const rect = hero.getBoundingClientRect();

      width = rect.width;
      height = rect.height;

      const ratio = Math.min(window.devicePixelRatio || 1, 2);

      canvas.width = width * ratio;
      canvas.height = height * ratio;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;

      context.setTransform(ratio, 0, 0, ratio, 0, 0);

      particles = Array.from(
        { length: particleCount },
        () => ({
          x: Math.random() * width,
          y: Math.random() * height,
          vx: (Math.random() - 0.5) * 0.35,
          vy: (Math.random() - 0.5) * 0.35,
          radius: Math.random() * 1.5 + 0.6
        })
      );
    }

    function drawParticles() {
      context.clearRect(0, 0, width, height);

      particles.forEach((particle, index) => {
        particle.x += particle.vx;
        particle.y += particle.vy;

        if (particle.x < 0 || particle.x > width) {
          particle.vx *= -1;
        }

        if (particle.y < 0 || particle.y > height) {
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

        context.fillStyle = "rgba(66, 232, 245, 0.65)";
        context.fill();

        for (let j = index + 1; j < particles.length; j++) {
          const other = particles[j];
          const dx = particle.x - other.x;
          const dy = particle.y - other.y;
          const distance = Math.sqrt(dx * dx + dy * dy);

          if (distance < connectionDistance) {
            const opacity = 1 - distance / connectionDistance;

            context.beginPath();
            context.moveTo(particle.x, particle.y);
            context.lineTo(other.x, other.y);
            context.strokeStyle =
              `rgba(66, 232, 245, ${opacity * 0.15})`;
            context.lineWidth = 1;
            context.stroke();
          }
        }
      });

      requestAnimationFrame(drawParticles);
    }

    resizeCanvas();
    drawParticles();

    window.addEventListener("resize", resizeCanvas);
  }

  /* -----------------------------------------
     GSAP ANIMATIONS
  ----------------------------------------- */

  function initializeGSAP() {
    if (
      reducedMotion ||
      !window.gsap ||
      !window.ScrollTrigger
    ) {
      return;
    }

    const gsap = window.gsap;
    gsap.registerPlugin(window.ScrollTrigger);

    // Hero entrance animation
    const heroTimeline = gsap.timeline({
      defaults: {
        ease: "power3.out"
      }
    });

    heroTimeline
      .from(".hero .eyebrow", {
        y: 20,
        opacity: 0,
        duration: 0.6
      })
      .from(".hero-title", {
        y: 45,
        opacity: 0,
        duration: 0.9
      }, "-=0.25")
      .from(".hero-description", {
        y: 25,
        opacity: 0,
        duration: 0.7
      }, "-=0.45")
      .from(".hero-actions", {
        y: 20,
        opacity: 0,
        duration: 0.6
      }, "-=0.4")
      .from(".hero-meta > div", {
        y: 15,
        opacity: 0,
        stagger: 0.12,
        duration: 0.5
      }, "-=0.3");

    // Floating hero chip
    gsap.to(".chip", {
      y: -12,
      duration: 2.5,
      repeat: -1,
      yoyo: true,
      ease: "sine.inOut"
    });

    // Orbit rotation
    gsap.to(".orbit-two", {
      rotation: 360,
      duration: 35,
      repeat: -1,
      ease: "none"
    });

    gsap.to(".orbit-three", {
      rotation: -360,
      duration: 55,
      repeat: -1,
      ease: "none"
    });

    // Section heading reveal
    $$(".section-heading").forEach((heading) => {
      gsap.from(heading, {
        y: 35,
        opacity: 0,
        duration: 0.8,
        ease: "power3.out",
        scrollTrigger: {
          trigger: heading,
          start: "top 85%",
          once: true
        }
      });
    });

    // Project card entrance
    gsap.from(".project-card", {
      y: 40,
      opacity: 0,
      stagger: 0.15,
      duration: 0.8,
      ease: "power3.out",
      scrollTrigger: {
        trigger: ".projects-grid",
        start: "top 80%",
        once: true
      }
    });

    // Skills card entrance
    gsap.from(".skill-card", {
      y: 30,
      opacity: 0,
      stagger: 0.08,
      duration: 0.7,
      ease: "power2.out",
      scrollTrigger: {
        trigger: ".skills-grid",
        start: "top 82%",
        once: true
      }
    });

    // Timeline entrance
    gsap.from(".timeline-item", {
      x: -35,
      opacity: 0,
      stagger: 0.2,
      duration: 0.8,
      ease: "power3.out",
      scrollTrigger: {
        trigger: ".timeline",
        start: "top 80%",
        once: true
      }
    });

    // Parallax visual
    gsap.to(".hero-visual", {
      y: 65,
      ease: "none",
      scrollTrigger: {
        trigger: ".hero",
        start: "top top",
        end: "bottom top",
        scrub: true
      }
    });

    // Contact panel entrance
    gsap.from(".contact-panel", {
      y: 45,
      opacity: 0,
      duration: 0.9,
      scrollTrigger: {
        trigger: ".contact-panel",
        start: "top 85%",
        once: true
      }
    });

    window.ScrollTrigger.refresh();
  }

  /* -----------------------------------------
     PROJECT CARD TILT
  ----------------------------------------- */

  function initializeCardEffects() {
    if (isTouchDevice || reducedMotion) return;

    $$(".project-card, .skill-card").forEach((card) => {
      card.addEventListener("mousemove", (event) => {
        const rect = card.getBoundingClientRect();

        const x = event.clientX - rect.left;
        const y = event.clientY - rect.top;

        const centerX = rect.width / 2;
        const centerY = rect.height / 2;

        const rotateX = ((y - centerY) / centerY) * -2.5;
        const rotateY = ((x - centerX) / centerX) * 2.5;

        card.style.transform =
          `perspective(900px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-4px)`;
      });

      card.addEventListener("mouseleave", () => {
        card.style.transform = "";
      });
    });
  }

  /* -----------------------------------------
     INITIALIZE ALL FEATURES
  ----------------------------------------- */

  function initializeAnimations() {
    initializeReveal();
    initializeCounters();
    initializeCursor();
    initializeParticles();
    initializeGSAP();
    initializeCardEffects();
  }

  // Fallback if the load event already fired.
  if (document.readyState === "complete") {
    finishLoader();
  }
})();
