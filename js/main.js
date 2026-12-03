/* ==========================================================================
   FERRAT — Punta Canoa, Cartagena de Indias
   Scrollytelling 60 FPS (GSAP 3 + ScrollTrigger + prefers-reduced-motion)
   ========================================================================== */

(() => {
  'use strict';

  let refreshTimer = null;

  function scheduleRefresh() {
    if (typeof window.ScrollTrigger === 'undefined') return;
    window.clearTimeout(refreshTimer);
    refreshTimer = window.setTimeout(() => {
      window.ScrollTrigger.refresh();
    }, 120);
  }

  function initImageFallbacks() {
    const frames = document.querySelectorAll('.media-frame');

    frames.forEach((frame) => {
      const img = frame.querySelector('img');
      if (!img) return;

      const markLoaded = () => {
        frame.classList.add('is-loaded');
        frame.classList.remove('is-missing');
        scheduleRefresh();
      };

      const markMissing = () => {
        frame.classList.add('is-missing');
        frame.classList.remove('is-loaded');
      };

      if (img.complete) {
        if (img.naturalWidth > 0) {
          markLoaded();
        } else {
          markMissing();
        }
        return;
      }

      img.addEventListener('load', markLoaded, { once: true });
      img.addEventListener('error', markMissing, { once: true });
    });
  }

  function initBackToTop() {
    const link = document.getElementById('back-to-top');
    if (!link) return;

    link.addEventListener('click', (event) => {
      event.preventDefault();
      const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      window.scrollTo({
        top: 0,
        behavior: reduceMotion ? 'auto' : 'smooth'
      });
    });
  }

  function initScrollMotion() {
    if (typeof window.gsap === 'undefined' || typeof window.ScrollTrigger === 'undefined') {
      return;
    }

    const { gsap, ScrollTrigger } = window;
    gsap.registerPlugin(ScrollTrigger);
    ScrollTrigger.config({ ignoreMobileResize: true });

    const mm = gsap.matchMedia();

    mm.add(
      {
        isDesktop: '(min-width: 768px) and (prefers-reduced-motion: no-preference)',
        isMobile: '(max-width: 767px) and (prefers-reduced-motion: no-preference)',
        reduceMotion: '(prefers-reduced-motion: reduce)'
      },
      (context) => {
        const { isDesktop, reduceMotion } = context.conditions;

        if (reduceMotion) {
          return;
        }

        // 0. Cortina introductoria anclada al scroll (Pinned 150vh)
        const openingStage = document.querySelector('.opening-stage');
        if (openingStage) {
          const introTl = gsap.timeline({
            scrollTrigger: {
              trigger: openingStage,
              start: 'top top',
              end: () => '+=' + Math.round(window.innerHeight * 1.5),
              pin: true,
              pinSpacing: true,
              scrub: 0.75,
              anticipatePin: 1,
              invalidateOnRefresh: true
            }
          });

          introTl
            .to(
              '.intro-cue',
              {
                opacity: 0,
                y: -12,
                ease: 'none',
                duration: 0.18
              },
              0
            )
            .to(
              '.intro-curtain',
              {
                yPercent: -100,
                ease: 'none',
                duration: 0.72
              },
              0
            )
            .to(
              '.intro-curtain__inner',
              {
                yPercent: 20,
                opacity: 0.15,
                ease: 'none',
                duration: 0.72
              },
              0
            )
            .fromTo(
              '.scene-inspiracion__media',
              { scale: 1.07, yPercent: 3 },
              { scale: 1, yPercent: 0, ease: 'none', duration: 0.75 },
              0.1
            )
            .fromTo(
              '.scene-inspiracion__content',
              { y: 28, opacity: 0.15 },
              { y: 0, opacity: 1, ease: 'power1.out', duration: 0.6 },
              0.2
            )
            .to({}, { duration: 0.18 });
        }

        // 2. Capítulo II — Acercamiento suave al mapa (1.06 -> 1)
        const mapZoom = document.querySelector('#capitulo-02 .media-zoom');
        if (mapZoom) {
          gsap.fromTo(
            mapZoom,
            { scale: 1.06 },
            {
              scale: 1,
              ease: 'none',
              scrollTrigger: {
                trigger: '#capitulo-02 .media-frame',
                start: 'top 92%',
                end: 'center center',
                scrub: 0.85
              }
            }
          );
        }

        // Recorrido secuencial top-to-bottom por cada escena fuera de la apertura
        const scenes = document.querySelectorAll('main > section:not(.opening-stage) .scene, main > section.scene');

        scenes.forEach((scene) => {
          const revealGroup = scene.querySelector('.reveal-group');
          if (revealGroup) {
            const items = revealGroup.querySelectorAll('.reveal-item');
            if (items.length > 0) {
              gsap.from(items, {
                y: 24,
                opacity: 0,
                duration: 0.8,
                stagger: 0.08,
                ease: 'power3.out',
                clearProps: 'transform,opacity',
                scrollTrigger: {
                  trigger: revealGroup,
                  start: 'top 84%',
                  once: true
                }
              });
            }
          }

          // Parallax sutil GPU-only en vistas panorámicas y divididas
          const parallaxImg = scene.querySelector('.media-parallax');
          if (parallaxImg) {
            const frame = parallaxImg.closest('.media-frame');
            const travel = isDesktop ? 4 : 2.2;
            gsap.fromTo(
              parallaxImg,
              { yPercent: -travel },
              {
                yPercent: travel,
                ease: 'none',
                scrollTrigger: {
                  trigger: frame,
                  start: 'top bottom',
                  end: 'bottom top',
                  scrub: 0.6
                }
              }
            );
          }

          // Escena 4B: Díptico sincronizado al scroll (escritorio) / escalonado (móvil)
          if (scene.id === 'escena-4b') {
            const leftItem = scene.querySelector('.diptych__item--left');
            const rightItem = scene.querySelector('.diptych__item--right');
            const diptychWrap = scene.querySelector('.diptych');

            if (isDesktop && leftItem && rightItem && diptychWrap) {
              gsap.fromTo(
                leftItem,
                { yPercent: 3.5 },
                {
                  yPercent: -3.5,
                  ease: 'none',
                  scrollTrigger: {
                    trigger: diptychWrap,
                    start: 'top bottom',
                    end: 'bottom top',
                    scrub: 0.7
                  }
                }
              );

              gsap.fromTo(
                rightItem,
                { yPercent: -2.5 },
                {
                  yPercent: 4.5,
                  ease: 'none',
                  scrollTrigger: {
                    trigger: diptychWrap,
                    start: 'top bottom',
                    end: 'bottom top',
                    scrub: 0.7
                  }
                }
              );
            } else if (diptychWrap) {
              const items = diptychWrap.querySelectorAll('.diptych__item');
              gsap.from(items, {
                y: 26,
                opacity: 0,
                duration: 0.8,
                stagger: 0.16,
                ease: 'power3.out',
                clearProps: 'transform,opacity',
                scrollTrigger: {
                  trigger: diptychWrap,
                  start: 'top 85%',
                  once: true
                }
              });
            }
          }

          // Escenas 5A y 5B: Acercamiento suave en llegada al mar
          const zoomSoft = scene.querySelector('.media-zoom-soft');
          if (zoomSoft) {
            const frame = zoomSoft.closest('.media-frame');
            gsap.fromTo(
              zoomSoft,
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
          }

          // Escena 6C: Revelado limpio del plano arquitectónico (sin recorte)
          if (scene.id === 'escena-6c') {
            const planImg = scene.querySelector('.media-plan');
            const planFrame = scene.querySelector('.media-frame--plan');
            if (planImg && planFrame) {
              gsap.from(planImg, {
                scale: 0.97,
                opacity: 0,
                duration: 0.9,
                ease: 'power3.out',
                clearProps: 'transform,opacity',
                scrollTrigger: {
                  trigger: planFrame,
                  start: 'top 82%',
                  once: true
                }
              });
            }
          }
        });
      }
    );

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        ScrollTrigger.refresh();
      });
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    initImageFallbacks();
    initBackToTop();
    initScrollMotion();
  });
})();
