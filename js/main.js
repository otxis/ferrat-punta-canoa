/* ==========================================================================
   FERRAT — Punta Canoa, Cartagena de Indias
   Lenis + GSAP 3 + ScrollTrigger Scrollytelling (60 FPS GPU-accelerated)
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

  function initHeroSignature(gsap, reduceMotion) {
    const paths = document.querySelectorAll('.intro-curtain .sig-path');
    if (!paths.length) return;

    if (reduceMotion) {
      return;
    }

    paths.forEach((path) => {
      const len = path.getTotalLength();
      gsap.set(path, {
        strokeDasharray: len,
        strokeDashoffset: len
      });
    });

    const loadTl = gsap.timeline({ delay: 0.15 });

    loadTl
      .to(paths, {
        strokeDashoffset: 0,
        duration: 1.45,
        stagger: 0.14,
        ease: 'power2.inOut',
        clearProps: 'strokeDasharray,strokeDashoffset'
      })
      .from(
        ['.intro-curtain__subtitle', '.intro-curtain__location', '.intro-cue'],
        {
          y: 14,
          opacity: 0,
          duration: 0.75,
          stagger: 0.1,
          ease: 'power3.out',
          clearProps: 'transform,opacity'
        },
        '-=0.55'
      );
  }

  function initBackToTop() {
    const link = document.getElementById('back-to-top');
    if (!link) return;

    link.addEventListener('click', (event) => {
      event.preventDefault();
      if (lenisInstance) {
        lenisInstance.scrollTo(0, { duration: 1.5 });
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    });
  }

  function initScrollytelling() {
    if (typeof window.gsap === 'undefined' || typeof window.ScrollTrigger === 'undefined') {
      return;
    }

    const { gsap, ScrollTrigger } = window;
    gsap.registerPlugin(ScrollTrigger);
    ScrollTrigger.config({ ignoreMobileResize: true });

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // Sincronización obligatoria Lenis + GSAP ScrollTrigger
    if (typeof window.Lenis !== 'undefined') {
      lenisInstance = new window.Lenis({
        lerp: reduceMotion ? 0.35 : 0.08,
        smoothWheel: true,
        wheelMultiplier: 0.95
      });

      lenisInstance.on('scroll', ScrollTrigger.update);
      gsap.ticker.add((time) => {
        lenisInstance.raf(time * 1000);
      });
      gsap.ticker.lagSmoothing(0);
    }

    initHeroSignature(gsap, reduceMotion);

    const mm = gsap.matchMedia();

    mm.add(
      {
        isDesktop: '(min-width: 900px)',
        isCompact: '(max-width: 899px)'
      },
      (context) => {
        const { isDesktop } = context.conditions;

        // 0. Cortina introductoria anclada al scroll -> Escena 1 (Nuestra Inspiración)
        const openingStage = document.querySelector('.opening-stage');
        if (openingStage) {
          const introTl = gsap.timeline({
            scrollTrigger: {
              trigger: openingStage,
              start: 'top top',
              end: () => '+=' + Math.round(window.innerHeight * 1.6),
              pin: true,
              pinSpacing: true,
              scrub: 1,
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
                duration: 0.16
              },
              0
            )
            .to(
              '.intro-curtain',
              {
                yPercent: -100,
                ease: 'none',
                duration: 0.68
              },
              0
            )
            .to(
              '.intro-curtain__inner',
              {
                yPercent: 18,
                opacity: 0.12,
                ease: 'none',
                duration: 0.68
              },
              0
            )
            .to(
              '.intro-curtain .watermark-f',
              {
                yPercent: 12,
                ease: 'none',
                duration: 0.68
              },
              0
            )
            .fromTo(
              '.scene-inspiracion__media',
              { scale: 1.09, yPercent: 3 },
              { scale: 1, yPercent: 0, ease: 'none', duration: 0.72 },
              0.08
            )
            .fromTo(
              '.scene-inspiracion .watermark-f',
              { yPercent: 8 },
              { yPercent: -4, ease: 'none', duration: 0.72 },
              0.08
            )
            .fromTo(
              '.scene-inspiracion__content',
              { y: 36, opacity: 0 },
              { y: 0, opacity: 1, ease: 'power1.out', duration: 0.56 },
              0.24
            )
            .to({}, { duration: 0.2 });
        }

        // 2. Capítulo II — Ubicación (Pinned 100dvh en escritorio con zoom nítido al mapa)
        const cap02 = document.getElementById('capitulo-02');
        const mapZoom = document.querySelector('#capitulo-02 .media-zoom');
        if (cap02 && mapZoom) {
          if (isDesktop) {
            const mapTl = gsap.timeline({
              scrollTrigger: {
                trigger: cap02,
                start: 'top top',
                end: '+=115%',
                pin: true,
                pinSpacing: true,
                scrub: 1,
                anticipatePin: 1,
                invalidateOnRefresh: true
              }
            });

            mapTl
              .fromTo(
                '#capitulo-02 .reveal-item',
                { y: 24, opacity: 0.25 },
                { y: 0, opacity: 1, stagger: 0.08, ease: 'power2.out', duration: 0.35 },
                0
              )
              .fromTo(
                mapZoom,
                { scale: 1.08 },
                { scale: 1, ease: 'none', duration: 0.8 },
                0.05
              )
              .to({}, { duration: 0.15 });
          } else {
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
        }

        // 3A. Master plan del macrolote (Pinned 100dvh en escritorio, formato 1:1 completo)
        const scene3a = document.getElementById('escena-3a');
        const masterImg = scene3a ? scene3a.querySelector('.media-zoom-soft') : null;
        if (scene3a && masterImg) {
          if (isDesktop) {
            const masterTl = gsap.timeline({
              scrollTrigger: {
                trigger: scene3a,
                start: 'top top',
                end: '+=115%',
                pin: true,
                pinSpacing: true,
                scrub: 1,
                anticipatePin: 1,
                invalidateOnRefresh: true
              }
            });

            masterTl
              .fromTo(
                '#escena-3a .reveal-item',
                { y: 24, opacity: 0.25 },
                { y: 0, opacity: 1, stagger: 0.08, ease: 'power2.out', duration: 0.35 },
                0
              )
              .fromTo(
                masterImg,
                { scale: 1.07, yPercent: 3 },
                { scale: 1, yPercent: -2, ease: 'none', duration: 0.8 },
                0.05
              )
              .to({}, { duration: 0.15 });
          } else {
            gsap.fromTo(
              masterImg,
              { scale: 1.05 },
              {
                scale: 1,
                ease: 'none',
                scrollTrigger: {
                  trigger: '#escena-3a .media-frame',
                  start: 'top 92%',
                  end: 'center center',
                  scrub: 0.85
                }
              }
            );
          }
        }

        // Recorrido secuencial top-to-bottom para escenas intermedias y finales
        const scenes = document.querySelectorAll('main > section:not(.opening-stage) .scene, main > section.scene');

        scenes.forEach((scene) => {
          const isCustomPinned =
            isDesktop &&
            (scene.id === 'capitulo-02' ||
              scene.id === 'escena-3a' ||
              scene.id === 'escena-4b' ||
              scene.id === 'escena-5a');

          if (!isCustomPinned) {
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
          }

          // Parallax sutil GPU-only en vistas panorámicas y divididas
          const parallaxImg = scene.querySelector('.media-parallax');
          if (parallaxImg) {
            const frame = parallaxImg.closest('.media-frame');
            const travel = isDesktop ? 3.8 : 2;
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
                  scrub: 0.65
                }
              }
            );
          }

          // 4B. Díptico sincronizado al scroll (Pinned 100dvh en escritorio, escalonado en móvil)
          if (scene.id === 'escena-4b') {
            const leftItem = scene.querySelector('.diptych__item--left');
            const rightItem = scene.querySelector('.diptych__item--right');
            const diptychWrap = scene.querySelector('.diptych');

            if (isDesktop && leftItem && rightItem && diptychWrap) {
              const diptychTl = gsap.timeline({
                scrollTrigger: {
                  trigger: scene,
                  start: 'top top',
                  end: '+=110%',
                  pin: true,
                  pinSpacing: true,
                  scrub: 1,
                  anticipatePin: 1,
                  invalidateOnRefresh: true
                }
              });

              diptychTl
                .fromTo(
                  '#escena-4b .reveal-item',
                  { y: 22, opacity: 0.25 },
                  { y: 0, opacity: 1, stagger: 0.08, ease: 'power2.out', duration: 0.32 },
                  0
                )
                .fromTo(
                  leftItem,
                  { yPercent: 10, opacity: 0.72 },
                  { yPercent: -3, opacity: 1, ease: 'none', duration: 0.82 },
                  0.04
                )
                .fromTo(
                  rightItem,
                  { yPercent: -8, opacity: 0.72 },
                  { yPercent: 4, opacity: 1, ease: 'none', duration: 0.82 },
                  0.04
                )
                .to({}, { duration: 0.14 });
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

          // 5A. Beach Club Nocturno (Pinned 100dvh en escritorio)
          if (scene.id === 'escena-5a') {
            const beachImg = scene.querySelector('.media-zoom-soft');
            if (beachImg) {
              if (isDesktop) {
                const beachTl = gsap.timeline({
                  scrollTrigger: {
                    trigger: scene,
                    start: 'top top',
                    end: '+=115%',
                    pin: true,
                    pinSpacing: true,
                    scrub: 1,
                    anticipatePin: 1,
                    invalidateOnRefresh: true
                  }
                });

                beachTl
                  .fromTo(
                    '#escena-5a .reveal-item',
                    { y: 24, opacity: 0.25 },
                    { y: 0, opacity: 1, stagger: 0.08, ease: 'power2.out', duration: 0.35 },
                    0
                  )
                  .fromTo(
                    beachImg,
                    { scale: 1.09 },
                    { scale: 1, ease: 'none', duration: 0.8 },
                    0.05
                  )
                  .to({}, { duration: 0.15 });
              } else {
                gsap.fromTo(
                  beachImg,
                  { scale: 1.06 },
                  {
                    scale: 1,
                    ease: 'none',
                    scrollTrigger: {
                      trigger: '#escena-5a .media-frame',
                      start: 'top 92%',
                      end: 'center center',
                      scrub: 0.85
                    }
                  }
                );
              }
            }
          }

          // Escenas 5B, 6A, 6B: Acercamiento suave sin recorte
          if (scene.id === 'escena-5b' || scene.id === 'escena-6a' || scene.id === 'escena-6b') {
            const zoomSoft = scene.querySelector('.media-zoom-soft');
            if (zoomSoft) {
              const frame = zoomSoft.closest('.media-frame');
              gsap.fromTo(
                zoomSoft,
                { scale: 1.04 },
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
          }

          // Escena 6C: Revelado limpio del plano arquitectónico (object-fit: contain)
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

        // 7. Cierre minimalista: entrada suave de firma
        const closingInner = document.querySelector('.closing__inner');
        if (closingInner) {
          gsap.from(closingInner.children, {
            y: 20,
            opacity: 0,
            duration: 0.85,
            stagger: 0.1,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
            scrollTrigger: {
              trigger: '#cierre',
              start: 'top 82%',
              once: true
            }
          });
        }
      }
    );

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        ScrollTrigger.refresh();
      });
    }

    window.addEventListener('load', () => {
      ScrollTrigger.refresh();
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    initImageFallbacks();
    initBackToTop();
    initScrollytelling();
  });
})();
