/**
 * CattleMerch SaaS Landing Page — Main Script
 * Vanilla JS · No dependencies
 */
document.addEventListener('DOMContentLoaded', () => {
  /* ======================================================
     CONSTANTS & CACHED SELECTORS
     ====================================================== */
  const NAVBAR_SCROLL_THRESHOLD = 50;
  const NAVBAR_HEIGHT = 72;             // px offset for smooth-scroll
  const COUNTER_DURATION = 2000;        // ms for stat counter animation
  const STAGGER_STEP = 100;             // ms between staggered children

  const navbar = document.querySelector('.navbar');
  const mobileToggle = document.querySelector('.mobile-menu-toggle');
  const navMenu = document.querySelector('.nav-menu');
  const navLinks = document.querySelectorAll('.nav-menu a[href^="#"]');
  const allAnchorLinks = document.querySelectorAll('a[href^="#"]');
  const sections = document.querySelectorAll('section[id]');
  const heroMockupImg = document.querySelector('.hero-mockup img');

  /* ======================================================
     1. NAVBAR SCROLL EFFECT
     ====================================================== */
  let navbarScrolled = false;           // track state to avoid redundant DOM writes

  function handleNavbarScroll() {
    const shouldBeScrolled = window.scrollY > NAVBAR_SCROLL_THRESHOLD;
    if (shouldBeScrolled !== navbarScrolled) {
      navbarScrolled = shouldBeScrolled;
      navbar && navbar.classList.toggle('scrolled', shouldBeScrolled);
    }
  }

  /* ======================================================
     2. MOBILE MENU TOGGLE
     ====================================================== */
  function openMenu() {
    navMenu && navMenu.classList.add('active');
    mobileToggle && mobileToggle.classList.add('active');
  }

  function closeMenu() {
    navMenu && navMenu.classList.remove('active');
    mobileToggle && mobileToggle.classList.remove('active');
  }

  function toggleMenu() {
    const isOpen = navMenu && navMenu.classList.contains('active');
    isOpen ? closeMenu() : openMenu();
  }

  // Toggle button click
  mobileToggle && mobileToggle.addEventListener('click', (e) => {
    e.stopPropagation();
    toggleMenu();
  });

  // Close when a nav link inside the menu is clicked
  navLinks.forEach((link) => {
    link.addEventListener('click', () => closeMenu());
  });

  // Close when clicking outside the menu / toggle
  document.addEventListener('click', (e) => {
    if (!navMenu || !navMenu.classList.contains('active')) return;
    const clickedInsideMenu = navMenu.contains(e.target);
    const clickedToggle = mobileToggle && mobileToggle.contains(e.target);
    if (!clickedInsideMenu && !clickedToggle) closeMenu();
  });

  /* ======================================================
     3. SMOOTH SCROLL (with navbar offset)
     ====================================================== */
  allAnchorLinks.forEach((link) => {
    link.addEventListener('click', (e) => {
      const href = link.getAttribute('href');
      if (!href || href === '#') return;

      const target = document.querySelector(href);
      if (!target) return;

      e.preventDefault();
      const top =
        target.getBoundingClientRect().top + window.scrollY - NAVBAR_HEIGHT;

      window.scrollTo({ top, behavior: 'smooth' });

      // Close mobile menu after clicking a link (handled in §2 as well)
      closeMenu();
    });
  });

  /* ======================================================
     4. SCROLL ANIMATIONS (Intersection Observer)
     ====================================================== */
  const animElements = document.querySelectorAll('.animate-on-scroll');

  if (animElements.length) {
    const animObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;

          entry.target.classList.add('visible');

          // Staggered children
          const staggerChildren = entry.target.querySelectorAll('.stagger');
          staggerChildren.forEach((child, i) => {
            child.style.transitionDelay = `${i * STAGGER_STEP}ms`;
          });

          // Stop observing once animated
          animObserver.unobserve(entry.target);
        });
      },
      { threshold: 0.15 }
    );

    animElements.forEach((el) => animObserver.observe(el));
  }

  /* ======================================================
     5. ACTIVE NAV LINK HIGHLIGHT
     ====================================================== */
  function highlightActiveNav() {
    let currentSectionId = '';

    sections.forEach((section) => {
      const sectionTop = section.offsetTop - NAVBAR_HEIGHT - 40; // small buffer
      if (window.scrollY >= sectionTop) {
        currentSectionId = section.getAttribute('id');
      }
    });

    navLinks.forEach((link) => {
      link.classList.toggle(
        'active',
        link.getAttribute('href') === `#${currentSectionId}`
      );
    });
  }

  /* ======================================================
     6. COUNTER ANIMATION (stats section)
     ====================================================== */
  /**
   * Ease-out cubic for a natural deceleration feel.
   * @param {number} t — progress 0 → 1
   * @returns {number}
   */
  function easeOutCubic(t) {
    return 1 - Math.pow(1 - t, 3);
  }

  function animateCounter(el) {
    const target = parseInt(el.getAttribute('data-target'), 10);
    if (isNaN(target)) return;

    const start = performance.now();

    function tick(now) {
      const elapsed = now - start;
      const progress = Math.min(elapsed / COUNTER_DURATION, 1);
      const value = Math.round(easeOutCubic(progress) * target);

      el.textContent = value.toLocaleString();

      if (progress < 1) {
        requestAnimationFrame(tick);
      }
    }

    requestAnimationFrame(tick);
  }

  // Observe stat-value elements; animate only once
  const statValues = document.querySelectorAll('.stat-value');

  if (statValues.length) {
    const counterObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          animateCounter(entry.target);
          counterObserver.unobserve(entry.target);
        });
      },
      { threshold: 0.5 }
    );

    statValues.forEach((el) => counterObserver.observe(el));
  }

  /* ======================================================
     8. PARALLAX EFFECT (hero mockup)
     ====================================================== */
  function handleParallax() {
    if (!heroMockupImg) return;
    // Subtle upward drift: moves at 15 % of scroll speed
    const offset = window.scrollY * 0.15;
    heroMockupImg.style.transform = `translateY(${offset}px)`;
  }

  /* ======================================================
     UNIFIED SCROLL HANDLER (requestAnimationFrame)
     ====================================================== */
  let scrollTicking = false;

  function onScroll() {
    if (scrollTicking) return;
    scrollTicking = true;

    requestAnimationFrame(() => {
      handleNavbarScroll();
      highlightActiveNav();
      handleParallax();
      scrollTicking = false;
    });
  }

  window.addEventListener('scroll', onScroll, { passive: true });

  // Run once on load to set initial state
  handleNavbarScroll();
  highlightActiveNav();
  handleParallax();
});
