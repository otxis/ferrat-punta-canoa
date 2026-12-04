/* ==========================================================================
   FERRAT — Punta Canoa, Cartagena de Indias
   Motor Scrollytelling 60 FPS (GSAP 3.15 + ScrollTrigger + SplitText + CustomEase + Lenis 1.3.21)
   Arquitectura adaptada de era-animations.js con fallbacks automáticos
   ========================================================================== */

(() => {
  'use strict';

  const hasGsap = typeof window.gsap !== 'undefined';
  const hasScrollTrigger = typeof window.ScrollTrigger !== 'undefined';
  const hasSplitText = typeof window.SplitText !== 'undefined';
  const hasCustomEase = typeof window.CustomEase !== 'undefined';

  let lenis = null;
  let refreshTimer = null;
  let resizeTimer = null;
  const customEases = new Set();

  if (hasGsap && hasScrollTrigger) {
    const plugins = [window.ScrollTrigger];
    if (hasSplitText) plugins.push(window.SplitText);
    if (hasCustomEase) plugins.push(window.CustomEase);
    window.gsap.registerPlugin(...plugins);
    window.ScrollTrigger.config({ ignoreMobileResize: true });

    if (hasCustomEase) {
      const curves = {
        InOut: '0.75,0,0.25,1',
        Out: '0.25,1,0.5,1',
        In: '0.5,0,0.75,0',
        Ease: '0.25,0.1,0.25,1',
        diveIn: '0.6,0,0,1',
        carouselBreath: 'M0,0 C0.38,0 0.32,0.06 0.5,0.5 0.68,0.94 0.62,1 1,1'
      };
      Object.entries(curves).forEach(([name, path]) => {
        try {
          window.CustomEase.create(name, path);
          customEases.add(name);
        } catch (err) {
          console.warn('CustomEase fallback for', name, err);
        }
      });
    }
  }

  function getEase(name, fallback = 'power3.out') {
    return customEases.has(name) ? name : fallback;
  }

  function scheduleRefresh(delay = 160) {
    if (!hasScrollTrigger) return;
    window.clearTimeout(refreshTimer);
    refreshTimer = window.setTimeout(() => {
      window.ScrollTrigger.refresh();
    }, delay);
  }

  function lockScroll() {
    document.documentElement.style.overflow = 'hidden';
    if (lenis) lenis.stop();
  }

  function unlockScroll() {
    document.documentElement.style.overflow = '';
    if (lenis) lenis.start();
  }

  function setTelemetryState({ chapter, isLight }) {
    const bar = document.querySelector('[data-s-bar]');
    const label = document.querySelector('[data-s-bar-label]');
    if (bar && typeof isLight === 'boolean') {
      bar.classList.toggle('is-light', isLight);
    }
    if (label && chapter) {
      label.textContent = chapter;
    }
  }

  /* ------------------------------------------------------------------------
     1. LENIS 1.3.21 + GSAP TICKER (60 FPS)
     ------------------------------------------------------------------------ */
  function initLenis() {
    if (typeof window.Lenis === 'undefined' || !hasGsap || !hasScrollTrigger) {
      return;
    }
    try {
      lenis = new window.Lenis({
        wrapper: window,
        duration: 1.4,
        smoothWheel: true,
        wheelMultiplier: 0.95,
        touchMultiplier: 1.5,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        infinite: false
      });

      lenis.on('scroll', window.ScrollTrigger.update);
      window.gsap.ticker.add((time) => {
        if (lenis) lenis.raf(time * 1000);
      });
      window.gsap.ticker.lagSmoothing(0);
    } catch (err) {
      console.warn('Lenis fallback to native scroll:', err);
      lenis = null;
    }
  }

  /* ------------------------------------------------------------------------
     2. HERO ENTRADA & DESPERTAR DE NUBES .AVIF
     ------------------------------------------------------------------------ */
  function wakeHero() {
    const hero = document.getElementById('inicio');
    if (!hero) return;
    hero.classList.add('is-clouds-awake');

    if (!hasGsap) return;
    const targets = hero.querySelectorAll('.ferrat-logo--hero, .hero__title, .hero__meta, .hero__controls');
    if (!targets.length) return;

    window.gsap.fromTo(
      targets,
      { y: 18, opacity: 0.01 },
      {
        y: 0,
        opacity: 1,
        duration: 0.9,
        stagger: 0.08,
        ease: getEase('Out', 'power3.out'),
        clearProps: 'transform,opacity'
      }
    );
  }

  /* ------------------------------------------------------------------------
     3. MICRO-INTRO PRELOADER (1.2s)
     ------------------------------------------------------------------------ */
  function initPreloader() {
    const preloader = document.querySelector('[data-preloader]');
    if (!preloader) {
      wakeHero();
      return;
    }

    if (!hasGsap) {
      preloader.classList.add('is-done');
      unlockScroll();
      wakeHero();
      return;
    }

    const { gsap } = window;
    const logo = preloader.querySelector('.preloader__logo');
    const line = preloader.querySelector('.preloader__line');
    const glow = preloader.querySelector('.preloader__glow');
    let finished = false;

    const finish = () => {
      if (finished) return;
      finished = true;
      preloader.classList.add('is-done');
      unlockScroll();
      wakeHero();
      scheduleRefresh(80);
    };

    window.scrollTo(0, 0);
    lockScroll();

    // Fail-safe para que nunca quede bloqueado ante interrupciones del navegador
    const safetyTimer = window.setTimeout(finish, 2200);

    const tl = gsap.timeline({
      onComplete: () => {
        window.clearTimeout(safetyTimer);
        finish();
      }
    });

    if (glow) {
      tl.fromTo(
        glow,
        { scale: 0.88, opacity: 0.35 },
        { scale: 1.08, opacity: 0.9, duration: 0.55, ease: getEase('Out', 'power2.out') },
        0
      );
    }

    if (logo) {
      tl.fromTo(
        logo,
        { opacity: 0, scale: 0.96 },
        { opacity: 1, scale: 1, duration: 0.5, ease: getEase('Out', 'power3.out') },
        0
      );
    }

    if (line) {
      tl.fromTo(
        line,
        { scaleX: 0 },
        { scaleX: 1, duration: 0.45, ease: getEase('InOut', 'power2.inOut') },
        0.08
      );
    }

    tl.to(
      preloader,
      {
        yPercent: -100,
        opacity: 0,
        duration: 0.65,
        ease: getEase('diveIn', 'power4.inOut')
      },
      0.55
    );
  }

  /* ------------------------------------------------------------------------
     4. SELECTOR MAÑANA / ATARDECER EN HERO (initTabsHero adaptado)
     ------------------------------------------------------------------------ */
  function initTabsHero() {
    const hero = document.querySelector('[data-tabs-hero]');
    if (!hero) return;

    const triggers = [...hero.querySelectorAll('[data-tab-trigger]')];
    const divider = hero.querySelector('.hero-s_tabs_divider');
    if (triggers.length < 2) return;

    let activeIndex = Math.max(0, triggers.findIndex((btn) => btn.classList.contains('is-active')));
    let isAnimating = false;

    const syncDivider = (tabName) => {
      if (!divider) return;
      divider.classList.remove('is-manana', 'is-atardecer');
      divider.classList.add(`is-${tabName}`);
      hero.classList.toggle('is-atardecer', tabName === 'atardecer');
    };

    syncDivider(triggers[activeIndex].getAttribute('data-tab-trigger'));

    const activateTab = (nextIndex) => {
      if (nextIndex === activeIndex || isAnimating) return;

      const prevBtn = triggers[activeIndex];
      const nextBtn = triggers[nextIndex];
      const prevKey = prevBtn.getAttribute('data-tab-trigger');
      const nextKey = nextBtn.getAttribute('data-tab-trigger');
      const prevPanel = hero.querySelector(`[data-tab-content="${prevKey}"]`);
      const nextPanel = hero.querySelector(`[data-tab-content="${nextKey}"]`);
      if (!prevPanel || !nextPanel) return;

      prevBtn.classList.remove('is-active');
      prevBtn.setAttribute('aria-selected', 'false');
      nextBtn.classList.add('is-active');
      nextBtn.setAttribute('aria-selected', 'true');
      syncDivider(nextKey);
      activeIndex = nextIndex;

      if (!hasGsap) {
        prevPanel.classList.remove('is-active');
        prevPanel.hidden = true;
        nextPanel.hidden = false;
        nextPanel.classList.add('is-active');
        return;
      }

      const { gsap } = window;
      const nextImg = nextPanel.querySelector('[data-tab="img"]');
      isAnimating = true;
      gsap.killTweensOf([prevPanel, nextPanel, nextImg]);

      nextPanel.hidden = false;
      nextPanel.classList.add('is-active');

      gsap
        .timeline({
          onComplete: () => {
            prevPanel.classList.remove('is-active');
            prevPanel.hidden = true;
            gsap.set([prevPanel, nextPanel], { clearProps: 'zIndex,opacity' });
            if (nextImg) gsap.set(nextImg, { clearProps: 'transform,opacity' });
            isAnimating = false;
          }
        })
        .set(nextPanel, { zIndex: 2, opacity: 1 })
        .set(prevPanel, { zIndex: 1, opacity: 1 })
        .fromTo(
          nextPanel,
          { opacity: 0 },
          { opacity: 1, duration: 0.72, ease: getEase('InOut', 'power2.inOut') },
          0
        )
        .fromTo(
          nextImg,
          { scale: 1.04 },
          { scale: 1, duration: 0.82, ease: getEase('Out', 'power2.out') },
          0
        );
    };

    triggers.forEach((btn, idx) => {
      btn.addEventListener('click', () => activateTab(idx));
      btn.addEventListener('keydown', (event) => {
        if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
          event.preventDefault();
          const targetIdx = (idx + (event.key === 'ArrowRight' ? 1 : triggers.length - 1)) % triggers.length;
          triggers[targetIdx].focus();
          activateTab(targetIdx);
        }
      });
    });
  }

  /* ------------------------------------------------------------------------
     5. SALIDA ZOOM HERO -> MAR DE NUESTRA INSPIRACIÓN (100dvh Pinned)
     ------------------------------------------------------------------------ */
  function initHeroScroll() {
    if (!hasGsap || !hasScrollTrigger) return;
    const { gsap } = window;
    const hero = document.getElementById('inicio');
    if (!hero) return;

    const mediaLayer = hero.querySelector('#hero-media-layer');
    const content = hero.querySelector('.hero__content');
    const controls = hero.querySelector('.hero__controls');
    const clouds = hero.querySelector('.hero-clouds');
    const exitVeil = hero.querySelector('.hero__exit-veil');

    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: hero,
        start: 'top top',
        end: () => '+=' + Math.round(window.innerHeight * 0.95),
        pin: true,
        pinSpacing: true,
        scrub: 1,
        anticipatePin: 1,
        invalidateOnRefresh: true
      }
    });

    if (mediaLayer) {
      tl.fromTo(mediaLayer, { scale: 1 }, { scale: 1.12, ease: 'none', duration: 1 }, 0);
    }
    if (clouds) {
      tl.to(clouds, { yPercent: -10, opacity: 0.12, ease: 'none', duration: 0.85 }, 0);
    }
    if (content) {
      tl.to(content, { y: -28, opacity: 0, ease: 'none', duration: 0.55 }, 0.08);
    }
    if (controls) {
      tl.to(controls, { y: 16, opacity: 0, ease: 'none', duration: 0.45 }, 0.05);
    }
    if (exitVeil) {
      tl.fromTo(exitVeil, { opacity: 0 }, { opacity: 1, ease: 'none', duration: 0.55 }, 0.45);
    }
  }

  /* ------------------------------------------------------------------------
     6. CAPÍTULO II — UBICACIÓN ESTRATÉGICA (Expansión a Pantalla Completa)
     ------------------------------------------------------------------------ */
  function initLocationExpand() {
    if (!hasGsap || !hasScrollTrigger) return;
    const { gsap } = window;
    const stage = document.querySelector('.location-stage');
    const frame = document.getElementById('location-frame');
    const img = document.querySelector('.location-stage__img');
    const head = document.querySelector('.location-stage__head');
    const caption = document.querySelector('.location-stage__caption');

    if (!stage || !frame || !img) return;

    const getStartClip = () =>
      window.innerWidth >= 960
        ? 'inset(23% 14% 12% 14% round 2px)'
        : 'inset(26% 6% 18% 12% round 2px)';

    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: stage,
        start: 'top top',
        end: () => '+=' + Math.round(window.innerHeight * 1.4),
        pin: true,
        pinSpacing: true,
        scrub: 1,
        anticipatePin: 1,
        invalidateOnRefresh: true
      }
    });

    tl.fromTo(
      frame,
      { clipPath: getStartClip },
      { clipPath: 'inset(0% 0% 0% 0% round 0px)', ease: getEase('InOut', 'power2.inOut'), duration: 0.65 },
      0
    ).fromTo(
      img,
      { scale: 1 },
      { scale: 1.14, ease: 'none', duration: 0.95 },
      0.08
    );

    if (head) {
      tl.to(head, { y: -32, opacity: 0, ease: 'none', duration: 0.42 }, 0.04);
    }
    if (caption) {
      tl.fromTo(
        caption,
        { opacity: 0, y: 18 },
        { opacity: 1, y: 0, ease: getEase('Out', 'power2.out'), duration: 0.35 },
        0.52
      );
    }
  }

  /* ------------------------------------------------------------------------
     7. PARALLAX PROFUNDO CONTINUO (initAllParallax adaptado de era-animations.js)
     ------------------------------------------------------------------------ */
  function initAllParallax() {
    if (!hasGsap || !hasScrollTrigger) return;
    const { gsap } = window;
    const isMobile = () => window.innerWidth < 900;

    gsap.utils.toArray('[data-parallax="img"]').forEach((img) => {
      const wrapper = img.closest('[data-parallax="w"]');
      if (!wrapper) return;
      const isArchOverscan = img.classList.contains('vista-scene__img--overscan');
      const baseScale = isArchOverscan ? 1.22 : 1.14;
      const getTravel = () => (isArchOverscan ? (isMobile() ? 1.5 : 2.2) : (isMobile() ? 4.5 : 7.5));

      gsap.fromTo(
        img,
        { yPercent: () => (isArchOverscan ? -getTravel() * 2 : -getTravel()), scale: baseScale },
        {
          yPercent: () => (isArchOverscan ? 0 : getTravel()),
          scale: baseScale,
          ease: 'none',
          scrollTrigger: {
            trigger: wrapper,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 0.55,
            invalidateOnRefresh: true
          }
        }
      );
    });

    gsap.utils.toArray('[data-parallax="ctn-up"]').forEach((ctn) => {
      gsap.fromTo(
        ctn,
        { yPercent: () => (isMobile() ? 4 : 7) },
        {
          yPercent: () => (isMobile() ? -4 : -7),
          ease: 'none',
          scrollTrigger: {
            trigger: ctn.closest('.vista-scene') || ctn,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 0.55,
            invalidateOnRefresh: true
          }
        }
      );
    });
  }

  /* ------------------------------------------------------------------------
     8. CAPÍTULO IV — CARRUSEL HORIZONTAL CON RESPIRO LENTO (CustomEase + pin)
     ------------------------------------------------------------------------ */
  function initHorizontalJourney() {
    if (!hasGsap || !hasScrollTrigger) return;
    const { gsap } = window;

    const stage = document.querySelector('.h-stage');
    const track = document.getElementById('h-track');
    const fill = document.getElementById('h-progress-fill');
    const countEl = document.getElementById('h-stage-count');
    if (!stage || !track) return;

    const panels = [...track.querySelectorAll('.h-panel')];
    const total = panels.length;
    if (total < 2) return;

    const breathEase = getEase('carouselBreath', 'power3.inOut');

    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: stage,
        start: 'top top',
        end: () => '+=' + Math.round(window.innerHeight * 5.2),
        pin: true,
        pinSpacing: true,
        scrub: 1.2,
        anticipatePin: 1,
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          if (countEl) {
            const idx = Math.min(total, Math.max(1, Math.round(self.progress * (total - 1)) + 1));
            countEl.textContent = `${String(idx).padStart(2, '0')} / ${String(total).padStart(2, '0')}`;
          }
        }
      }
    });

    // Respiro inicial sobre la primera fotografía
    const firstImg = panels[0].querySelector('.h-panel__img');
    if (firstImg) {
      tl.fromTo(firstImg, { scale: 1.05 }, { scale: 1, ease: 'none', duration: 0.34 });
    } else {
      tl.to({}, { duration: 0.34 });
    }

    // Desplazamiento por tramos con desaceleración notoria al centrar cada escena
    for (let i = 0; i < total - 1; i++) {
      const targetX = -(i + 1) * (100 / total);
      tl.to(track, {
        xPercent: targetX,
        ease: breathEase,
        duration: 1.0
      });

      const nextImg = panels[i + 1].querySelector('.h-panel__img');
      if (nextImg) {
        tl.fromTo(nextImg, { scale: 1.05 }, { scale: 1, ease: 'none', duration: 0.36 });
      } else {
        tl.to({}, { duration: 0.36 });
      }
    }

    if (fill) {
      tl.fromTo(fill, { scaleX: 0 }, { scaleX: 1, ease: 'none', duration: tl.duration() }, 0);
    }
  }

  /* ------------------------------------------------------------------------
     9. REVELADO EDITORIAL CON SPLITTEXT + CUSTOMEASE (initScrollElementsReveal)
     ------------------------------------------------------------------------ */
  function initScrollElementsReveal() {
    if (!hasGsap || !hasScrollTrigger) return;
    const { gsap, ScrollTrigger } = window;
    const outEase = getEase('Out', 'power3.out');

    const groups = document.querySelectorAll('[data-scroll-reveal="w"]');
    groups.forEach((group) => {
      const headings = [...group.querySelectorAll('[data-scroll-reveal="h"]')];
      const paragraphs = [...group.querySelectorAll('[data-scroll-reveal="p"]')];
      const containers = [...group.querySelectorAll('[data-scroll-reveal="ctn"]')];

      const animatedTargets = [];

      if (hasSplitText) {
        headings.forEach((el) => {
          if (!el.textContent.trim()) return;
          try {
            const split = new window.SplitText(el, {
              type: 'lines,words',
              tag: 'span',
              linesClass: 'split-line',
              wordsClass: 'split-word',
              mask: 'lines'
            });
            if (split.lines && split.lines.length) {
              animatedTargets.push(...split.lines);
            } else {
              animatedTargets.push(el);
            }
          } catch {
            animatedTargets.push(el);
          }
        });

        paragraphs.forEach((el) => {
          if (!el.textContent.trim()) return;
          try {
            const split = new window.SplitText(el, {
              type: 'lines',
              tag: 'span',
              linesClass: 'split-line',
              mask: 'lines'
            });
            if (split.lines && split.lines.length) {
              animatedTargets.push(...split.lines);
            } else {
              animatedTargets.push(el);
            }
          } catch {
            animatedTargets.push(el);
          }
        });
      } else {
        animatedTargets.push(...headings, ...paragraphs);
      }

      if (animatedTargets.length) {
        gsap.fromTo(
          animatedTargets,
          { yPercent: hasSplitText ? 108 : 0, y: hasSplitText ? 0 : 20, opacity: hasSplitText ? 1 : 0.01 },
          {
            yPercent: 0,
            y: 0,
            opacity: 1,
            duration: 0.85,
            stagger: 0.06,
            ease: outEase,
            clearProps: 'transform,opacity',
            scrollTrigger: {
              trigger: group,
              start: 'top 86%',
              once: true,
              refreshPriority: -2
            }
          }
        );
      }

      if (containers.length) {
        gsap.fromTo(
          containers,
          { y: 20, opacity: 0.01 },
          {
            y: 0,
            opacity: 1,
            duration: 0.8,
            stagger: 0.07,
            ease: outEase,
            clearProps: 'transform,opacity',
            scrollTrigger: {
              trigger: group,
              start: 'top 86%',
              once: true,
              refreshPriority: -2
            }
          }
        );
      }
    });
  }

  /* ------------------------------------------------------------------------
     10. TARJETA GLASSMORPHISM DEL PLANO (Rápida y Fija once: true)
     ------------------------------------------------------------------------ */
  function initPlanCardReveal() {
    if (!hasGsap || !hasScrollTrigger) return;
    const { gsap } = window;
    const card = document.querySelector('[data-plan-card]');
    if (!card) return;

    const items = card.querySelectorAll('[data-plan-item]');
    const lines = card.querySelectorAll('[data-plan-line]');

    if (items.length) {
      gsap.fromTo(
        items,
        { y: 12, opacity: 0.01 },
        {
          y: 0,
          opacity: 1,
          duration: 0.45,
          stagger: 0.06,
          ease: getEase('Out', 'power3.out'),
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: card,
            start: 'top 88%',
            once: true,
            refreshPriority: -2
          }
        }
      );
    }

    if (lines.length) {
      gsap.fromTo(
        lines,
        { scaleX: 0, opacity: 0.01 },
        {
          scaleX: 1,
          opacity: 1,
          duration: 0.45,
          stagger: 0.06,
          ease: getEase('Out', 'power3.out'),
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: card,
            start: 'top 88%',
            once: true,
            refreshPriority: -2
          }
        }
      );
    }
  }

  /* ------------------------------------------------------------------------
     11. CIERRE CINEMATOGRÁFICO (Alejamiento scale: 1.08 -> 1.0) + VOLVER ARRIBA
     ------------------------------------------------------------------------ */
  function initClosingPullback() {
    if (!hasGsap || !hasScrollTrigger) return;
    const { gsap } = window;
    const closing = document.getElementById('cierre');
    const closingImg = closing ? closing.querySelector('.closing__img') : null;
    if (!closing || !closingImg) return;

    gsap.fromTo(
      closingImg,
      { scale: 1.08 },
      {
        scale: 1,
        ease: 'none',
        scrollTrigger: {
          trigger: closing,
          start: 'top bottom',
          end: 'bottom bottom',
          scrub: 1
        }
      }
    );
  }

  function initBackToTop() {
    const link = document.getElementById('back-to-top');
    if (!link) return;

    link.addEventListener('click', (event) => {
      event.preventDefault();
      if (lenis) {
        lenis.scrollTo(0, { duration: 2 });
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    });
  }

  /* ------------------------------------------------------------------------
     12. INDICADOR LATERAL MINIMALISTA (initScrollBar adaptado de era-animations.js)
     ------------------------------------------------------------------------ */
  function initScrollBar() {
    if (!hasGsap || !hasScrollTrigger) return;
    const { gsap, ScrollTrigger } = window;

    const fill = document.querySelector('.telemetry__fill');
    const cue = document.getElementById('telemetry-cue');

    if (fill) {
      gsap.fromTo(
        fill,
        { scaleY: 0 },
        {
          scaleY: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: document.body,
            start: 'top top',
            end: 'bottom bottom',
            scrub: true,
            onUpdate: (self) => {
              if (cue) {
                cue.classList.toggle('is-hidden', self.progress >= 0.92);
              }
            }
          }
        }
      );
    }

    document.querySelectorAll('[data-chapter]').forEach((section) => {
      const chapter = section.dataset.chapter;
      const isLight = section.dataset.telemetry === 'light';
      const triggerEl =
        section.parentElement && section.parentElement.classList.contains('pin-spacer')
          ? section.parentElement
          : section;

      ScrollTrigger.create({
        trigger: triggerEl,
        start: 'top center',
        end: 'bottom center',
        refreshPriority: -5,
        invalidateOnRefresh: true,
        onEnter: () => setTelemetryState({ chapter, isLight }),
        onEnterBack: () => setTelemetryState({ chapter, isLight })
      });
    });
  }

  /* ------------------------------------------------------------------------
     WATCHERS DE CARGA (Fuentes e Imágenes -> ScrollTrigger.refresh)
     ------------------------------------------------------------------------ */
  function initRefreshLifecycle() {
    if (!hasScrollTrigger) return;

    document.querySelectorAll('main img, footer img').forEach((img) => {
      if (!img.complete) {
        img.addEventListener('load', () => scheduleRefresh(160), { once: true });
      }
    });

    window.addEventListener('resize', () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        window.ScrollTrigger.refresh(true);
      }, 160);
    });

    const fontsReady = document.fonts ? document.fonts.ready : Promise.resolve();
    const pageLoaded = new Promise((resolve) => {
      if (document.readyState === 'complete') resolve();
      else window.addEventListener('load', resolve, { once: true });
    });

    fontsReady.then(() => {
      initScrollElementsReveal();
      window.ScrollTrigger.refresh();
    });

    pageLoaded.then(() => {
      window.ScrollTrigger.refresh();
      window.setTimeout(() => window.ScrollTrigger.refresh(), 300);
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    if ('scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual';
    }

    initLenis();
    initPreloader();
    initTabsHero();
    initHeroScroll();
    initLocationExpand();
    initAllParallax();
    initHorizontalJourney();
    initPlanCardReveal();
    initClosingPullback();
    initBackToTop();
    initScrollBar();
    initRefreshLifecycle();
  });
})();
