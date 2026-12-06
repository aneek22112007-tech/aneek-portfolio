(() => {
  'use strict';

  const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  const finePointerQuery = window.matchMedia('(hover: hover) and (pointer: fine)');

  /* --------------------------------------------------------------------------
     1. Preloader dismissal (never blocks content if JS or libs are slow)
     -------------------------------------------------------------------------- */
  const preloader = document.getElementById('preloader');
  const finishPreloader = () => {
    if (!preloader) return;
    preloader.classList.add('is-done');
  };
  if (reducedMotionQuery.matches) {
    finishPreloader();
  } else {
    window.setTimeout(finishPreloader, 560);
  }

  /* --------------------------------------------------------------------------
     2. Lightweight AI Agent Network Background Canvas
     -------------------------------------------------------------------------- */
  function initAgentNetwork() {
    const canvas = document.getElementById('agent-network');
    if (!(canvas instanceof HTMLCanvasElement)) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let nodes = [];
    let rafId = 0;
    let isOffscreen = false;
    let pointer = { x: -9999, y: -9999, active: false };

    function createNodes() {
      const mobile = width < 860;
      const count = mobile ? 26 : 70;
      const maxSpeed = mobile ? 0.24 : 0.34;
      nodes = Array.from({ length: count }, (_, idx) => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * maxSpeed,
        vy: (Math.random() - 0.5) * maxSpeed,
        r: idx % 7 === 0 ? 2.2 : 1.35,
        cyan: idx % 3 === 0,
      }));
    }

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      createNodes();
      if (reducedMotionQuery.matches) renderFrame(false);
    }

    function renderFrame(stepPhysics) {
      ctx.clearRect(0, 0, width, height);
      const linkDist = width < 860 ? 115 : 145;
      const linkDistSq = linkDist * linkDist;

      if (stepPhysics) {
        for (let i = 0; i < nodes.length; i += 1) {
          const n = nodes[i];
          n.x += n.vx;
          n.y += n.vy;

          if (n.x < 0 || n.x > width) n.vx *= -1;
          if (n.y < 0 || n.y > height) n.vy *= -1;

          // Subtle cursor reaction on desktop fine pointers
          if (pointer.active) {
            const dx = pointer.x - n.x;
            const dy = pointer.y - n.y;
            const distSq = dx * dx + dy * dy;
            if (distSq > 4 && distSq < 25600) {
              const force = 0.00018;
              n.x += dx * force * 16;
              n.y += dy * force * 16;
            }
          }
        }
      }

      // Faint edge connections between nearby agent nodes
      ctx.lineWidth = 0.8;
      for (let i = 0; i < nodes.length; i += 1) {
        const a = nodes[i];
        for (let j = i + 1; j < nodes.length; j += 1) {
          const b = nodes[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const d2 = dx * dx + dy * dy;
          if (d2 < linkDistSq) {
            const alpha = (1 - Math.sqrt(d2) / linkDist) * 0.22;
            ctx.strokeStyle =
              a.cyan || b.cyan
                ? `rgba(34, 211, 238, ${alpha.toFixed(3)})`
                : `rgba(99, 102, 241, ${alpha.toFixed(3)})`;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }
      }

      // Render nodes
      for (let i = 0; i < nodes.length; i += 1) {
        const n = nodes[i];
        ctx.fillStyle = n.cyan ? 'rgba(34, 211, 238, 0.72)' : 'rgba(129, 140, 248, 0.64)';
        ctx.beginPath();
        ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    function loop() {
      if (document.hidden || isOffscreen || reducedMotionQuery.matches) {
        rafId = 0;
        return;
      }
      renderFrame(true);
      rafId = window.requestAnimationFrame(loop);
    }

    function startLoop() {
      if (reducedMotionQuery.matches) {
        renderFrame(false);
        return;
      }
      if (!rafId && !document.hidden && !isOffscreen) {
        rafId = window.requestAnimationFrame(loop);
      }
    }

    function stopLoop() {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
    }

    let resizeTimer = 0;
    window.addEventListener('resize', () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(resize, 150);
    });

    if (finePointerQuery.matches) {
      window.addEventListener(
        'pointermove',
        (e) => {
          pointer.x = e.clientX;
          pointer.y = e.clientY;
          pointer.active = true;
        },
        { passive: true },
      );
      window.addEventListener('pointerleave', () => {
        pointer.active = false;
      });
    }

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) stopLoop();
      else startLoop();
    });

    if ('IntersectionObserver' in window) {
      const obs = new IntersectionObserver((entries) => {
        isOffscreen = !entries[0]?.isIntersecting;
        if (isOffscreen) stopLoop();
        else startLoop();
      });
      obs.observe(canvas);
    }

    reducedMotionQuery.addEventListener('change', () => {
      if (reducedMotionQuery.matches) {
        stopLoop();
        renderFrame(false);
      } else {
        startLoop();
      }
    });

    resize();
    startLoop();
  }

  /* --------------------------------------------------------------------------
     3. Lenis + GSAP ScrollTrigger + Animations
     -------------------------------------------------------------------------- */
  function initScrollAndMotion() {
    const hasGsap = typeof window.gsap !== 'undefined' && typeof window.ScrollTrigger !== 'undefined';
    const hasLenis = typeof window.Lenis !== 'undefined';
    const header = document.getElementById('site-header');
    const progressEl = document.getElementById('scroll-progress');
    const headerOffset = () => (header ? header.offsetHeight + 12 : 84);

    if (hasGsap) {
      window.gsap.registerPlugin(window.ScrollTrigger);
    }

    let lenis = null;
    if (hasLenis && !reducedMotionQuery.matches) {
      lenis = new window.Lenis({
        duration: 1.05,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true,
        wheelMultiplier: 1,
        touchMultiplier: 1.5,
      });

      if (hasGsap) {
        lenis.on('scroll', window.ScrollTrigger.update);
        window.gsap.ticker.add((time) => {
          lenis.raf(time * 1000);
        });
        window.gsap.ticker.lagSmoothing(0);
      } else {
        const rafLoop = (t) => {
          lenis.raf(t);
          window.requestAnimationFrame(rafLoop);
        };
        window.requestAnimationFrame(rafLoop);
      }
    }

    // Fallback scroll progress bar when CSS scroll-timeline is unsupported
    if (progressEl && !CSS.supports('animation-timeline', 'scroll()')) {
      const updateProgress = () => {
        const max = document.documentElement.scrollHeight - window.innerHeight;
        const ratio = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
        progressEl.style.transform = `scaleX(${ratio})`;
      };
      window.addEventListener('scroll', updateProgress, { passive: true });
      updateProgress();
    }

    // Sticky navbar hide on scroll down / show on scroll up + active section link
    let lastY = window.scrollY;
    const navLinks = Array.from(document.querySelectorAll('.nav-desktop a'));
    const sections = Array.from(document.querySelectorAll('main section[id]'));

    const handleNavScroll = (y) => {
      if (header) {
        if (y > 110 && y > lastY + 4) {
          header.classList.add('is-hidden');
        } else if (y < lastY - 4 || y <= 80) {
          header.classList.remove('is-hidden');
        }
      }
      lastY = y;

      const probe = y + headerOffset() + 80;
      let activeId = '';
      for (const sec of sections) {
        if (sec.offsetTop <= probe) activeId = sec.id;
      }
      navLinks.forEach((link) => {
        const href = link.getAttribute('href')?.slice(1);
        link.classList.toggle('is-active', href === activeId);
      });
    };

    if (lenis) {
      lenis.on('scroll', ({ scroll }) => handleNavScroll(scroll));
    } else {
      window.addEventListener('scroll', () => handleNavScroll(window.scrollY), { passive: true });
    }

    // Smooth-scroll anchor links via lenis.scrollTo with sticky header offset
    const mobileDialog = document.getElementById('mobile-nav');
    document.querySelectorAll('[data-scroll-to]').forEach((el) => {
      el.addEventListener('click', (e) => {
        const selector = el.getAttribute('data-scroll-to');
        const target = selector ? document.querySelector(selector) : null;
        if (!target) return;
        e.preventDefault();

        if (mobileDialog instanceof HTMLDialogElement && mobileDialog.open) {
          mobileDialog.close();
        }

        if (lenis) {
          lenis.scrollTo(target, { offset: -headerOffset() });
        } else {
          const top = target.getBoundingClientRect().top + window.scrollY - headerOffset();
          window.scrollTo({ top, behavior: 'auto' });
        }
      });
    });

    if (!hasGsap) return;

    const gsap = window.gsap;
    const ScrollTrigger = window.ScrollTrigger;
    const mm = gsap.matchMedia();

    // Common reveal & entrance animations (only when user has no reduced-motion preference)
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      // Hero staggered entrance (transform + opacity only)
      const heroTl = gsap.timeline({ delay: 0.25 });
      heroTl
        .from('.hero__kicker', {
          y: 18,
          opacity: 0,
          duration: 0.65,
          ease: 'power3.out',
          willChange: 'transform, opacity',
          clearProps: 'willChange',
        })
        .from(
          '.hero-line > span',
          {
            yPercent: 105,
            opacity: 0,
            duration: 0.85,
            ease: 'power3.out',
            willChange: 'transform, opacity',
            clearProps: 'willChange',
          },
          '-=0.45',
        )
        .from(
          ['.hero__role', '.hero__value', '.hero__ctas', '.hero__socials'],
          {
            y: 22,
            opacity: 0,
            duration: 0.75,
            stagger: 0.08,
            ease: 'power3.out',
            willChange: 'transform, opacity',
            clearProps: 'willChange',
          },
          '-=0.55',
        );

      // Gentle background blob parallax via ScrollTrigger scrub
      document.querySelectorAll('[data-parallax]').forEach((blob) => {
        const factor = Number(blob.getAttribute('data-parallax') || 0.12);
        gsap.to(blob, {
          y: () => factor * 240,
          ease: 'none',
          scrollTrigger: {
            trigger: document.body,
            start: 'top top',
            end: 'bottom bottom',
            scrub: true,
          },
        });
      });

      // Section reveals (once: true, transform + opacity only)
      document.querySelectorAll('.reveal-section').forEach((sec) => {
        const items = sec.querySelectorAll('.section-head, .about-card, .skill-group, .oss-card, .contact-card');
        if (!items.length) return;
        gsap.from(items, {
          y: 28,
          opacity: 0,
          duration: 0.85,
          stagger: 0.08,
          ease: 'power3.out',
          willChange: 'transform, opacity',
          clearProps: 'willChange',
          scrollTrigger: {
            trigger: sec,
            start: 'top 82%',
            once: true,
          },
        });
      });

      // Staggered grid project cards
      const gridCards = document.querySelectorAll('.projects-grid .project-card');
      if (gridCards.length) {
        gsap.from(gridCards, {
          y: 28,
          opacity: 0,
          duration: 0.8,
          stagger: 0.1,
          ease: 'power3.out',
          willChange: 'transform, opacity',
          clearProps: 'willChange',
          scrollTrigger: {
            trigger: '.projects-grid',
            start: 'top 84%',
            once: true,
          },
        });
      }
    });

    // Desktop (>= 1024px): pinned horizontal showcase for top 3 projects
    mm.add('(min-width: 1024px) and (prefers-reduced-motion: no-preference)', () => {
      const pinEl = document.getElementById('projects-pin');
      const trackEl = document.getElementById('projects-track');
      if (!pinEl || !trackEl) return;

      trackEl.classList.add('is-horizontal');
      const getDistance = () => Math.max(0, trackEl.scrollWidth - window.innerWidth + 48);

      const tween = gsap.to(trackEl, {
        x: () => -getDistance(),
        ease: 'none',
        scrollTrigger: {
          trigger: pinEl,
          start: 'top 14%',
          end: () => `+=${Math.max(getDistance(), 360)}`,
          pin: true,
          scrub: 0.7,
          anticipatePin: 1,
          invalidateOnRefresh: true,
        },
      });

      return () => {
        tween.kill();
        trackEl.classList.remove('is-horizontal');
        gsap.set(trackEl, { clearProps: 'transform' });
      };
    });

    // Mobile / Tablet (< 1024px): ensure top 3 showcase cards reveal cleanly in vertical stack
    mm.add('(max-width: 1023px) and (prefers-reduced-motion: no-preference)', () => {
      const cards = document.querySelectorAll('#projects-track .project-card');
      if (!cards.length) return;
      const anim = gsap.from(cards, {
        y: 26,
        opacity: 0,
        duration: 0.75,
        stagger: 0.1,
        ease: 'power3.out',
        clearProps: 'willChange',
        scrollTrigger: {
          trigger: '#projects-track',
          start: 'top 84%',
          once: true,
        },
      });
      return () => anim.kill();
    });

    // Desktop fine pointer only: spotlight card glow, magnetic CTAs, subtle cursor ring
    if (finePointerQuery.matches && !reducedMotionQuery.matches) {
      document.querySelectorAll('.spotlight-card').forEach((card) => {
        card.addEventListener(
          'pointermove',
          (e) => {
            const rect = card.getBoundingClientRect();
            card.style.setProperty('--mx', `${e.clientX - rect.left}px`);
            card.style.setProperty('--my', `${e.clientY - rect.top}px`);
          },
          { passive: true },
        );
      });

      document.querySelectorAll('.magnetic').forEach((btn) => {
        btn.addEventListener('pointermove', (e) => {
          const rect = btn.getBoundingClientRect();
          const dx = (e.clientX - (rect.left + rect.width / 2)) * 0.22;
          const dy = (e.clientY - (rect.top + rect.height / 2)) * 0.22;
          gsap.to(btn, { x: dx, y: dy, duration: 0.28, ease: 'power2.out' });
        });
        btn.addEventListener('pointerleave', () => {
          gsap.to(btn, { x: 0, y: 0, duration: 0.38, ease: 'power3.out' });
        });
      });

      const ring = document.getElementById('cursor-ring');
      if (ring) {
        const setX = gsap.quickTo(ring, 'x', { duration: 0.24, ease: 'power3.out' });
        const setY = gsap.quickTo(ring, 'y', { duration: 0.24, ease: 'power3.out' });
        window.addEventListener(
          'pointermove',
          (e) => {
            ring.style.opacity = '1';
            setX(e.clientX - 14);
            setY(e.clientY - 14);
          },
          { passive: true },
        );
        document.addEventListener('pointerleave', () => {
          ring.style.opacity = '0';
        });
      }
    }

    window.addEventListener('load', () => ScrollTrigger.refresh());
  }

  /* --------------------------------------------------------------------------
     4. Accessible Mobile Drawer (<dialog>)
     -------------------------------------------------------------------------- */
  function initMobileDrawer() {
    const dialog = document.getElementById('mobile-nav');
    const openBtn = document.getElementById('menu-toggle');
    const closeBtn = document.getElementById('menu-close');
    if (!(dialog instanceof HTMLDialogElement) || !openBtn || !closeBtn) return;

    const open = () => {
      if (!dialog.open) {
        dialog.showModal();
        openBtn.setAttribute('aria-expanded', 'true');
      }
    };

    const close = () => {
      if (dialog.open) dialog.close();
      openBtn.setAttribute('aria-expanded', 'false');
    };

    openBtn.addEventListener('click', open);
    closeBtn.addEventListener('click', close);
    dialog.addEventListener('close', () => openBtn.setAttribute('aria-expanded', 'false'));

    if (!('closedBy' in HTMLDialogElement.prototype)) {
      dialog.addEventListener('click', (e) => {
        if (e.target === dialog) close();
      });
    }
  }

  /* --------------------------------------------------------------------------
     5. Copy Email to Clipboard + Live Toast Confirmation
     -------------------------------------------------------------------------- */
  function initClipboardToast() {
    const copyBtn = document.getElementById('copy-email');
    const toast = document.getElementById('toast');
    if (!copyBtn || !toast) return;

    let hideTimer = 0;
    const showToast = (msg) => {
      toast.textContent = msg;
      toast.classList.add('is-visible');
      window.clearTimeout(hideTimer);
      hideTimer = window.setTimeout(() => toast.classList.remove('is-visible'), 2600);
    };

    copyBtn.addEventListener('click', async () => {
      const email = copyBtn.getAttribute('data-email') || 'aneek22112007@gmail.com';
      try {
        await navigator.clipboard.writeText(email);
        showToast(`Copied ${email} to clipboard`);
      } catch {
        const tmp = document.createElement('textarea');
        tmp.value = email;
        tmp.setAttribute('readonly', '');
        tmp.style.position = 'fixed';
        tmp.style.opacity = '0';
        document.body.appendChild(tmp);
        tmp.select();
        document.execCommand('copy');
        document.body.removeChild(tmp);
        showToast(`Copied ${email} to clipboard`);
      }
    });
  }

  /* --------------------------------------------------------------------------
     6. Live GitHub Contributions Hydration (verified public endpoint)
     -------------------------------------------------------------------------- */
  async function initLiveGitHub() {
    const totalEl = document.getElementById('gh-total');
    const statusEl = document.getElementById('gh-live-status');
    const metaEl = document.getElementById('gh-live-meta');
    const graphEl = document.getElementById('gh-mini-graph');
    const dotEl = document.getElementById('gh-live-dot');
    if (!totalEl || !graphEl) return;

    const renderMini = (days) => {
      // Sample recent 104 days (26 cols x 4 rows) cleanly
      const slice = days.slice(-104);
      graphEl.innerHTML = slice
        .map((d) => `<span class="gh-mini-cell lvl-${d.level || 0}"></span>`)
        .join('');
    };

    try {
      const res = await fetch(
        'https://github-contributions-api.jogruber.de/v4/aneek22112007-tech?y=last',
      );
      if (!res.ok) return;
      const data = await res.json();
      const days = Array.isArray(data.contributions) ? data.contributions : [];
      const total = data.total?.lastYear ?? days.reduce((s, d) => s + (d.count || 0), 0);
      if (total > 0) totalEl.textContent = total.toLocaleString();
      if (days.length) renderMini(days);
      if (statusEl) statusEl.textContent = 'Live GitHub Contributions (12m)';
      if (metaEl) metaEl.textContent = `@aneek22112007-tech · Live synced from GitHub`;
      if (dotEl) dotEl.style.background = '#2ce6b5';
    } catch {
      if (metaEl) metaEl.textContent = '@aneek22112007-tech · Verified snapshot';
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    const yearEl = document.getElementById('year');
    if (yearEl) yearEl.textContent = String(new Date().getFullYear());

    initAgentNetwork();
    initMobileDrawer();
    initClipboardToast();
    initScrollAndMotion();
    initLiveGitHub();
  });
})();

