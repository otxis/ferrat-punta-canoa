/* ==========================================================================
   FERRAT — Punta Canoa, Cartagena de Indias
   Lenis + GSAP 3 + ScrollTrigger (PC, iPad y Móvil a 60 FPS)
   ========================================================================== */

(() => {
  'use strict';

  let refreshTimer = null;
  let lenisInstance = null;

  function scheduleRefresh() {
    if (typeof window.ScrollTrigger === 'undefined') return;
    window.clearTimeout(refreshTimer);
    refreshTimer = window.setTimeout(() => {
      window.ScrollTrigger.refresh();
    }, 140);
  }

  function initImageLoadHandlers() {
    const images = document.querySelectorAll('main img, footer img');
    images.forEach((img) => {
      if (img.complete) {
        if (img.naturalWidth > 0) scheduleRefresh();
        return;
      }
      img.addEventListener('load', scheduleRefresh, { once: true });
    });
  }

  function initBackToTop() {
    const link = document.getElementById('back-to-top');
    if (!link) return;

    link.addEventListener('click', (event) => {
      event.preventDefault();
      if (lenisInstance) {
        lenisInstance.scrollTo(0, { duration: 1.4 });
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    });
  }

  function setRailLight(isLight) {
    const rail = document.querySelector('.scroll-rail');
    if (rail) {
      rail.classList.toggle('is-light', isLight);
    }
  }

  function initScrollProgressRail(gsap, ScrollTrigger) {
    const rail = document.querySelector('.scroll-rail');
    const fill = document.querySelector('.scroll-rail__fill');
    if (!rail || !fill) return;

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
          scrub: true
        }
      }
    );

    const closing = document.getElementById('cierre');
    if (closing) {
      ScrollTrigger.create({
        trigger: closing,
        start: 'top center',
        onEnter: () => setRailLight(true),
        onLeaveBack: () => setRailLight(false)
      });
    }
  }

  function initHeroEntrance(gsap) {
    const heroItems = document.querySelectorAll(
      '.hero-sky__eyebrow, .hero-sky__brand, .hero-sky__monument, .hero-sky__meta'
    );
    if (!heroItems.length) return;

    gsap.fromTo(
      heroItems,
      { y: 22, opacity: 0.01 },
      {
        y: 0,
        opacity: 1,
        duration: 1.05,
        stagger: 0.1,
        ease: 'power3.out',
        clearProps: 'transform,opacity'
      }
    );
  }

  function initScrollytelling() {
    if (typeof window.gsap === 'undefined' || typeof window.ScrollTrigger === 'undefined') {
      return;
    }

    const { gsap, ScrollTrigger } = window;
    gsap.registerPlugin(ScrollTrigger);
    ScrollTrigger.config({ ignoreMobileResize: true });

    if (typeof window.Lenis !== 'undefined') {
      lenisInstance = new window.Lenis({
        duration: 1.15,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true,
        wheelMultiplier: 1,
        touchMultiplier: 1.5
      });

      lenisInstance.on('scroll', ScrollTrigger.update);
      gsap.ticker.add((time) => {
        lenisInstance.raf(time * 1000);
      });
      gsap.ticker.lagSmoothing(0);
    }

    initHeroEntrance(gsap);

    // 0. Hero Dimensional Cielo Costero + Partición de Nubes (Pinned 100dvh)
    const heroSky = document.getElementById('inicio');
    if (heroSky) {
      const heroTl = gsap.timeline({
        scrollTrigger: {
          trigger: heroSky,
          start: 'top top',
          end: () => '+=' + Math.round(window.innerHeight * 1.35),
          pin: true,
          pinSpacing: true,
          scrub: 1,
          anticipatePin: 1,
          invalidateOnRefresh: true
        }
      });

      ScrollTrigger.create({
        trigger: heroSky,
        start: 'top top',
        end: () => '+=' + Math.round(window.innerHeight * 1.85),
        invalidateOnRefresh: true,
        onEnter: () => setRailLight(true),
        onEnterBack: () => setRailLight(true),
        onLeave: () => setRailLight(false)
      });

      heroTl
        .to(
          '.hero-sky__clouds-back',
          { xPercent: -8, yPercent: -12, ease: 'none', duration: 1 },
          0
        )
        .to(
          '.hero-sky__center',
          { yPercent: 18, scale: 0.94, opacity: 0.12, ease: 'none', duration: 0.85 },
          0
        )
        .to(
          '.cloud-bank--left',
          { xPercent: -30, yPercent: -20, opacity: 0.15, ease: 'none', duration: 1 },
          0
        )
        .to(
          '.cloud-bank--right',
          { xPercent: 30, yPercent: -20, opacity: 0.15, ease: 'none', duration: 1 },
          0
        );
    }

    // 1. Manifiesto (#capitulo-01): Parallax opuesto en botánica caribeña + wipe fotográfico
    const manifesto = document.getElementById('capitulo-01');
    if (manifesto) {
      gsap.fromTo(
        '.botanical--tl',
        { yPercent: -8, rotation: -3 },
        {
          yPercent: 10,
          rotation: 3,
          ease: 'none',
          scrollTrigger: {
            trigger: manifesto,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 1
          }
        }
      );

      gsap.fromTo(
        '.botanical--br',
        { yPercent: 10, rotation: 3 },
        {
          yPercent: -12,
          rotation: -3,
          ease: 'none',
          scrollTrigger: {
            trigger: manifesto,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 1
          }
        }
      );
    }

    // Wipes arquitectónicos con clip-path (Manifiesto y Master Plan)
    document.querySelectorAll('.media-wipe').forEach((frame) => {
      gsap.fromTo(
        frame,
        { clipPath: 'inset(7% 0% 7% 0%)' },
        {
          clipPath: 'inset(0% 0% 0% 0%)',
          ease: 'none',
          scrollTrigger: {
            trigger: frame,
            start: 'top 92%',
            end: 'center center',
            scrub: 0.9
          }
        }
      );
    });

    // Transiciones atmosféricas con nubes entre capítulos
    document.querySelectorAll('.cloud-transition').forEach((gate) => {
      const leftCloud = gate.querySelector('.cloud-drift--left');
      const rightCloud = gate.querySelector('.cloud-drift--right');

      if (leftCloud) {
        gsap.fromTo(
          leftCloud,
          { xPercent: 8 },
          {
            xPercent: -14,
            ease: 'none',
            scrollTrigger: {
              trigger: gate,
              start: 'top bottom',
              end: 'bottom top',
              scrub: 1
            }
          }
        );
      }

      if (rightCloud) {
        gsap.fromTo(
          rightCloud,
          { xPercent: -8 },
          {
            xPercent: 14,
            ease: 'none',
            scrollTrigger: {
              trigger: gate,
              start: 'top bottom',
              end: 'bottom top',
              scrub: 1
            }
          }
        );
      }
    });

    // 2. Mapa Punta Canoa (#capitulo-02): Acercamiento nítido
    const mapZoom = document.querySelector('#capitulo-02 .media-zoom');
    if (mapZoom) {
      gsap.fromTo(
        mapZoom,
        { scale: 1.07 },
        {
          scale: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: '#capitulo-02 .media-frame',
            start: 'top 92%',
            end: 'center center',
            scrub: 0.9
          }
        }
      );
    }

    // Revelados tipográficos seguros en todo dispositivo (opacity 0.01 -> 1)
    document.querySelectorAll('.reveal-group').forEach((group) => {
      const items = group.querySelectorAll('.reveal-item');
      if (!items.length) return;

      gsap.fromTo(
        items,
        { y: 24, opacity: 0.01 },
        {
          y: 0,
          opacity: 1,
          duration: 0.85,
          stagger: 0.08,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: group,
            start: 'top 88%',
            once: true
          }
        }
      );
    });

    // Parallax GPU suave en vistas panorámicas y divididas
    document.querySelectorAll('.media-parallax').forEach((img) => {
      const frame = img.closest('.media-frame');
      if (!frame) return;

      gsap.fromTo(
        img,
        { yPercent: () => (window.innerWidth >= 768 ? -3.8 : -2.2) },
        {
          yPercent: () => (window.innerWidth >= 768 ? 3.8 : 2.2),
          ease: 'none',
          scrollTrigger: {
            trigger: frame,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 0.7,
            invalidateOnRefresh: true
          }
        }
      );
    });

    // 4B. Díptico sincronizado (Bulevar junto al lago)
    const diptych = document.querySelector('#escena-4b .diptych');
    if (diptych) {
      const leftItem = diptych.querySelector('.diptych__item--left');
      const rightItem = diptych.querySelector('.diptych__item--right');

      if (leftItem && rightItem) {
        gsap.fromTo(
          leftItem,
          { yPercent: () => (window.innerWidth >= 768 ? 7 : 3) },
          {
            yPercent: () => (window.innerWidth >= 768 ? -5 : -2),
            ease: 'none',
            scrollTrigger: {
              trigger: diptych,
              start: 'top bottom',
              end: 'bottom top',
              scrub: 0.9,
              invalidateOnRefresh: true
            }
          }
        );

        gsap.fromTo(
          rightItem,
          { yPercent: () => (window.innerWidth >= 768 ? -6 : 4) },
          {
            yPercent: () => (window.innerWidth >= 768 ? 6 : -2),
            ease: 'none',
            scrollTrigger: {
              trigger: diptych,
              start: 'top bottom',
              end: 'bottom top',
              scrub: 0.9,
              invalidateOnRefresh: true
            }
          }
        );
      }
    }

    // 5A. Pico emocional: Beach Club Nocturno (Pinned 100dvh en todos los dispositivos)
    const beachPeak = document.getElementById('escena-5a');
    if (beachPeak) {
      const beachImg = beachPeak.querySelector('.media-zoom-soft');
      const beachTl = gsap.timeline({
        scrollTrigger: {
          trigger: beachPeak,
          start: 'top top',
          end: () => '+=' + Math.round(window.innerHeight * 1.15),
          pin: true,
          pinSpacing: true,
          scrub: 1,
          anticipatePin: 1,
          invalidateOnRefresh: true
        }
      });

      if (beachImg) {
        beachTl.fromTo(
          beachImg,
          { scale: 1.1 },
          { scale: 1, ease: 'none', duration: 0.85 },
          0
        );
      }
      beachTl.to({}, { duration: 0.15 });

      ScrollTrigger.create({
        trigger: beachPeak,
        start: 'top center',
        end: () => '+=' + (beachPeak.offsetHeight + Math.round(window.innerHeight * 1.15)),
        invalidateOnRefresh: true,
        onEnter: () => setRailLight(true),
        onEnterBack: () => setRailLight(true),
        onLeave: () => setRailLight(false),
        onLeaveBack: () => setRailLight(false)
      });
    }

    // Zoom suave sin recorte en Manifiesto, Master Plan, 5B, 6A, 6B
    document
      .querySelectorAll(
        '#capitulo-01 .media-zoom-soft, #escena-3a .media-zoom-soft, #escena-5b .media-zoom-soft, #escena-6a .media-zoom-soft, #escena-6b .media-zoom-soft'
      )
      .forEach((img) => {
        const frame = img.closest('.media-frame');
        if (!frame) return;

        gsap.fromTo(
          img,
          { scale: 1.05 },
          {
            scale: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: frame,
              start: 'top 92%',
              end: 'center center',
              scrub: 0.85
            }
          }
        );
      });

    // 6C. Plano arquitectónico Primera Planta Tipo B (object-fit: contain)
    const planImg = document.querySelector('#escena-6c .media-plan');
    const planFrame = document.querySelector('#escena-6c .media-frame--plan');
    if (planImg && planFrame) {
      gsap.fromTo(
        planImg,
        { scale: 0.97, opacity: 0.01 },
        {
          scale: 1,
          opacity: 1,
          duration: 0.9,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: planFrame,
            start: 'top 84%',
            once: true
          }
        }
      );
    }

    // 7. Cierre minimalista (#cierre)
    const closingInner = document.querySelector('.closing__inner');
    if (closingInner) {
      gsap.fromTo(
        closingInner.children,
        { y: 20, opacity: 0.01 },
        {
          y: 0,
          opacity: 1,
          duration: 0.85,
          stagger: 0.1,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: '#cierre',
            start: 'top 86%',
            once: true
          }
        }
      );
    }

    initScrollProgressRail(gsap, ScrollTrigger);

    // Recalcular triggers cuando fuentes e imágenes estén listas en PC, iPad y móvil
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => ScrollTrigger.refresh());
    }
    window.addEventListener('load', () => {
      window.setTimeout(() => ScrollTrigger.refresh(), 150);
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    initImageLoadHandlers();
    initBackToTop();
    initScrollytelling();
  });
})();
