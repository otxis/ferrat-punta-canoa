/* ==========================================================================
   FERRAT — Punta Canoa, Cartagena de Indias
   Lenis 1.1.18 + GSAP 3.12.5 + ScrollTrigger (PC, iPad y Móvil a 60 FPS)
   ========================================================================== */

(() => {
  'use strict';

  let lenis = null;
  let refreshTimer = null;

  function scheduleRefresh() {
    if (typeof window.ScrollTrigger === 'undefined') return;
    window.clearTimeout(refreshTimer);
    refreshTimer = window.setTimeout(() => {
      window.ScrollTrigger.refresh();
    }, 150);
  }

  function initImageLoadWatch() {
    const imgs = document.querySelectorAll('main img, footer img');
    imgs.forEach((img) => {
      if (img.complete) return;
      img.addEventListener('load', scheduleRefresh, { once: true });
    });
  }

  function setTelemetryState({ chapter, isLight }) {
    const telemetry = document.querySelector('.scroll-telemetry');
    const currentEl = document.getElementById('telemetry-current');
    if (telemetry && typeof isLight === 'boolean') {
      telemetry.classList.toggle('is-light', isLight);
    }
    if (currentEl && chapter) {
      currentEl.textContent = chapter;
    }
  }

  function initBackToTop() {
    const link = document.getElementById('back-to-top');
    if (!link) return;

    link.addEventListener('click', (event) => {
      event.preventDefault();
      if (lenis) {
        lenis.scrollTo(0, { duration: 1.5 });
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    });
  }

  function initHeroEntrance(gsap) {
    const items = document.querySelectorAll(
      '.hero-sky__eyebrow, .hero-sky__brand, .hero-sky__monument, .hero-sky__tagline, .hero-sky__meta'
    );
    if (!items.length) return;

    gsap.fromTo(
      items,
      { y: 24, opacity: 0.01 },
      {
        y: 0,
        opacity: 1,
        duration: 1.1,
        stagger: 0.09,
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

    // Inicialización blindada de Lenis + GSAP ScrollTrigger
    if (typeof window.Lenis !== 'undefined') {
      try {
        lenis = new window.Lenis({
          duration: 1.2,
          easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
          smoothWheel: true,
          wheelMultiplier: 1.05,
          touchMultiplier: 1.6
        });

        lenis.on('scroll', ScrollTrigger.update);
        gsap.ticker.add((time) => {
          lenis.raf(time * 1000);
        });
        gsap.ticker.lagSmoothing(0);
      } catch (e) {
        console.warn('Lenis fallback to native scroll:', e);
      }
    }

    initHeroEntrance(gsap);

    // ------------------------------------------------------------------------
    // 0. HERO DIMENSIONAL CIELO COSTERO + NUBES REALES + DOMO CURVO (Pinned)
    // ------------------------------------------------------------------------
    const heroSky = document.getElementById('inicio');
    if (heroSky) {
      const heroTl = gsap.timeline({
        scrollTrigger: {
          trigger: heroSky,
          start: 'top top',
          end: () => '+=' + Math.round(window.innerHeight * 1.45),
          pin: true,
          pinSpacing: true,
          scrub: 1,
          anticipatePin: 1,
          invalidateOnRefresh: true
        }
      });

      heroTl
        .to(
          '.hero-cloud--back',
          { xPercent: -10, yPercent: -14, opacity: 0.18, ease: 'none', duration: 1 },
          0
        )
        .to(
          '.hero-sky__center',
          { yPercent: 20, scale: 0.94, opacity: 0.08, ease: 'none', duration: 0.9 },
          0.08
        )
        .to(
          '.hero-cloud--left',
          { xPercent: -34, yPercent: -16, opacity: 0.18, ease: 'none', duration: 1 },
          0
        )
        .to(
          '.hero-cloud--right',
          { xPercent: 34, yPercent: -16, opacity: 0.18, ease: 'none', duration: 1 },
          0
        )
        .fromTo(
          '.dome-arch--hero',
          { scaleY: 0.72 },
          { scaleY: 1.35, ease: 'none', duration: 0.85 },
          0.15
        );
    }

    // ------------------------------------------------------------------------
    // 1. MANIFIESTO BOTÁNICO (#capitulo-01)
    // ------------------------------------------------------------------------
    const manifesto = document.getElementById('capitulo-01');
    if (manifesto) {
      gsap.fromTo(
        '.botanical-canopy',
        { yPercent: -6, scale: 1.02 },
        {
          yPercent: 8,
          scale: 1.08,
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
        '.botanical-corner',
        { yPercent: 10, rotation: -2 },
        {
          yPercent: -10,
          rotation: 2.5,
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

    // Transiciones de domo curvo + nubes entre capítulos
    document.querySelectorAll('.dome-transition').forEach((gate) => {
      const cloud = gate.querySelector('.dome-transition__cloud');
      const arch = gate.querySelector('.dome-transition__arch');
      const moveRight = cloud && cloud.classList.contains('dome-transition__cloud--right');

      if (cloud) {
        gsap.fromTo(
          cloud,
          { xPercent: moveRight ? -10 : 10 },
          {
            xPercent: moveRight ? 16 : -16,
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

      if (arch) {
        gsap.fromTo(
          arch,
          { scaleY: 0.65 },
          {
            scaleY: 1.25,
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

    // ------------------------------------------------------------------------
    // 2 & 3. MAPA + MASTER PLAN + WIPES + PARALLAX
    // ------------------------------------------------------------------------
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

    // ------------------------------------------------------------------------
    // 4. GALERÍA HORIZONTAL IMPULSADA POR SCROLL VERTICAL (#capitulo-04)
    // ------------------------------------------------------------------------
    const hGallery = document.getElementById('capitulo-04');
    const hStage = hGallery ? hGallery.querySelector('.h-stage') : null;
    const hTrack = document.getElementById('h-track');
    const hProgress = document.getElementById('h-progress-fill');

    if (hGallery && hStage && hTrack) {
      const mm = gsap.matchMedia();

      mm.add('(min-width: 900px)', () => {
        const getTravel = () => Math.max(0, hTrack.scrollWidth - window.innerWidth);

        const hTween = gsap.to(hTrack, {
          x: () => -getTravel(),
          ease: 'none',
          scrollTrigger: {
            trigger: hStage,
            start: 'top top',
            end: () => '+=' + Math.max(window.innerHeight * 1.6, getTravel()),
            pin: true,
            pinSpacing: true,
            scrub: 1,
            anticipatePin: 1,
            invalidateOnRefresh: true
          }
        });

        if (hProgress) {
          gsap.fromTo(
            hProgress,
            { scaleX: 0 },
            {
              scaleX: 1,
              ease: 'none',
              scrollTrigger: {
                trigger: hStage,
                start: 'top top',
                end: () => '+=' + Math.max(window.innerHeight * 1.6, getTravel()),
                scrub: 1,
                invalidateOnRefresh: true
              }
            }
          );
        }

        return () => {
          hTween.kill();
        };
      });

      mm.add('(max-width: 899px)', () => {
        const panels = hTrack.querySelectorAll('.h-panel');
        panels.forEach((panel) => {
          gsap.fromTo(
            panel,
            { y: 26, opacity: 0.01 },
            {
              y: 0,
              opacity: 1,
              duration: 0.8,
              ease: 'power3.out',
              clearProps: 'transform,opacity',
              scrollTrigger: {
                trigger: panel,
                start: 'top 88%',
                once: true
              }
            }
          );
        });
      });
    }

    // ------------------------------------------------------------------------
    // 5. PICO EMOCIONAL: TRANSICIÓN ATARDECER -> DÍA (#capitulo-05)
    // ------------------------------------------------------------------------
    const beachPeak = document.getElementById('capitulo-05');
    const beachStage = beachPeak ? beachPeak.querySelector('.beach-stage') : null;
    const labelSunset = document.getElementById('label-sunset');
    const labelDay = document.getElementById('label-day');

    if (beachPeak && beachStage) {
      const beachTl = gsap.timeline({
        scrollTrigger: {
          trigger: beachStage,
          start: 'top top',
          end: () => '+=' + Math.round(window.innerHeight * 1.65),
          pin: true,
          pinSpacing: true,
          scrub: 1,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            const isDay = self.progress >= 0.52;
            beachStage.classList.toggle('is-day', isDay);
            if (labelSunset && labelDay) {
              labelSunset.classList.toggle('is-active', !isDay);
              labelDay.classList.toggle('is-active', isDay);
            }
            setTelemetryState({ chapter: '05', isLight: !isDay });
          }
        }
      });

      beachTl
        .fromTo(
          '.beach-phase__img-sunset',
          { scale: 1.09 },
          { scale: 1, ease: 'none', duration: 0.45 },
          0
        )
        .fromTo(
          '.beach-mist',
          { xPercent: 18, opacity: 0 },
          { xPercent: -6, opacity: 0.72, ease: 'none', duration: 0.25 },
          0.32
        )
        .to(
          '.beach-mist',
          { xPercent: -24, opacity: 0, ease: 'none', duration: 0.25 },
          0.57
        )
        .fromTo(
          '.beach-phase--day',
          { opacity: 0 },
          { opacity: 1, ease: 'none', duration: 0.34 },
          0.42
        )
        .fromTo(
          '.beach-phase__img-day',
          { scale: 1.08 },
          { scale: 1, ease: 'none', duration: 0.52 },
          0.46
        );
    }

    // ------------------------------------------------------------------------
    // 6 & 7. CASA TIPO 3, REVELADOS SEGUROS Y CIERRE
    // ------------------------------------------------------------------------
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
            start: 'top 90%',
            once: true
          }
        }
      );
    });

    document
      .querySelectorAll(
        '#capitulo-01 .media-zoom-soft, #escena-3a .media-zoom-soft, #escena-6a .media-zoom-soft, #escena-6b .media-zoom-soft'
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
            start: 'top 86%',
            once: true
          }
        }
      );
    }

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
            start: 'top 88%',
            once: true
          }
        }
      );
    }

    // ------------------------------------------------------------------------
    // TELEMETRÍA GLOBAL ADAPTATIVA (Progreso 0..100%, Contador 01..07, Contraste)
    // ------------------------------------------------------------------------
    const telemetryFill = document.querySelector('.telemetry__fill');
    const telemetryCue = document.getElementById('telemetry-cue');

    if (telemetryFill) {
      gsap.fromTo(
        telemetryFill,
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
              if (telemetryCue) {
                telemetryCue.classList.toggle('is-hidden', self.progress >= 0.93);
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

      if (section.id === 'capitulo-05') {
        ScrollTrigger.create({
          trigger: triggerEl,
          start: 'top center',
          end: 'bottom center',
          invalidateOnRefresh: true,
          onEnter: () => setTelemetryState({ chapter: '05', isLight: true }),
          onEnterBack: () => setTelemetryState({ chapter: '05', isLight: false })
        });
        return;
      }

      ScrollTrigger.create({
        trigger: triggerEl,
        start: 'top center',
        end: 'bottom center',
        invalidateOnRefresh: true,
        onEnter: () => setTelemetryState({ chapter, isLight }),
        onEnterBack: () => setTelemetryState({ chapter, isLight })
      });
    });

    // Recálculo obligatorio tras carga de fuentes e imágenes en PC y móvil
    Promise.all([
      document.fonts ? document.fonts.ready : Promise.resolve(),
      new Promise((resolve) => {
        if (document.readyState === 'complete') resolve();
        else window.addEventListener('load', resolve, { once: true });
      })
    ]).then(() => {
      ScrollTrigger.refresh();
      window.setTimeout(() => ScrollTrigger.refresh(), 300);
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    initImageLoadWatch();
    initBackToTop();
    initScrollytelling();
  });
})();
