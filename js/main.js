/* ==========================================================================
   MACHA — JAVASCRIPT ENGINE
   - App-Faithful Startup Greeting Animation (Macha, Cubee, Onee)
   - Real App Gaze Tracking (lookX * 14px, lookY * -10px) across all avatars
   - 3D Hand-of-Cards Avatar Stack with Parallax & Hover Physics
   - Interactive Bento Demos (Screen Island State Switcher, Audio Waveform)
   - [RESTYLE] Theme Toggle (dark default / prefers-color-scheme), Mobile Drawer,
               Staggered Scroll Reveals & Updated Island Status Colors (zero green)
   - Download Toast Notifications & Accessibility Fallbacks
   ========================================================================== */

'use strict';

(function () {
  // ── Central Download Links (GitHub Releases stable tag) ─────────────────
  const DOWNLOADS = {
    windows: 'https://github.com/dev-praj/Macha_by_Prajwal/releases/download/stable/macha.exe',
    android: 'https://github.com/dev-praj/Macha_by_Prajwal/releases/download/stable/macha.apk',
    releases: 'https://github.com/dev-praj/Macha_by_Prajwal/releases'
  };

  // ── Global Coordinates & State ──────────────────────────────────────────
  let mouseX = 0, mouseY = 0;       // Normalized (-1 to +1)
  let rawMouseX = window.innerWidth / 2;
  let rawMouseY = window.innerHeight / 2;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ── 1. Cursor Spotlight & Mouse Tracking ────────────────────────────────
  function initCursor() {
    const spotlight = document.getElementById('cursor-spotlight');

    window.addEventListener('pointermove', (e) => {
      rawMouseX = e.clientX;
      rawMouseY = e.clientY;
      mouseX = (e.clientX / window.innerWidth) * 2 - 1;
      mouseY = (e.clientY / window.innerHeight) * 2 - 1;

      if (spotlight) {
        spotlight.style.left = `${rawMouseX}px`;
        spotlight.style.top  = `${rawMouseY}px`;
        spotlight.classList.add('visible');
      }
    }, { passive: true });

    document.addEventListener('mouseleave', () => {
      if (spotlight) {
        spotlight.classList.remove('visible');
      }
    });

    // Device orientation fallback for mobile tilt
    if (window.DeviceOrientationEvent && !window.matchMedia('(pointer: fine)').matches) {
      window.addEventListener('deviceorientation', (e) => {
        if (e.gamma == null || e.beta == null) return;
        mouseX = Math.max(-1, Math.min(1, e.gamma / 22));
        mouseY = Math.max(-1, Math.min(1, (e.beta - 40) / 22));
      }, { passive: true });
    }
  }

  // ── 2. App Startup Greeting Animation (Port of windows/src/macha/greeting.ts & greet()) ─
  function initStartupAnimation() {
    const loader = document.getElementById('loader');
    if (!loader) return;

    // Skip loader if seen this session, ?skip_loader query param, or prefers-reduced-motion
    const alreadyLoaded = sessionStorage.getItem('macha_session_loaded');
    const urlParams = new URLSearchParams(window.location.search);
    if (alreadyLoaded === 'true' || reducedMotion || urlParams.has('skip_loader')) {
      document.documentElement.classList.remove('loader-active');
      document.documentElement.classList.add('no-loader');
      loader.remove();
      return;
    }

    const cubee = document.getElementById('startup-cubee');
    const onee = document.getElementById('startup-onee');
    const macha = document.getElementById('startup-macha');
    const machaEyesNormal = document.getElementById('st-macha-eyes-normal');
    const machaEyesHappy = document.getElementById('st-macha-eyes-happy');
    const handL = document.getElementById('macha-hand-l');
    const handR = document.getElementById('macha-hand-r');
    const greetingText = document.getElementById('greeting-text');
    const greetingSubline = document.getElementById('greeting-subline');
    const progressBar = document.getElementById('startup-progress-bar');
    const skipBtn = document.getElementById('startup-skip');
    const startupEyes = loader.querySelectorAll('.av-eyes');

    const startTime = performance.now();
    const LANG_HOLD = 1000; // 1.0s per language hello (per user request)
    const minDuration = 8800; // Total duration: 7 languages * 1.0s (7s) + 1.8s for "Macha says hello"
    let isExiting = false;
    let animFrameId = null;

    // Eye gaze tracking for startup avatars
    function updateStartupGaze() {
      if (isExiting) return;
      const eyeX = mouseX * 12;
      const eyeY = mouseY * -8;
      startupEyes.forEach((eyes) => {
        eyes.style.transform = `translate(${eyeX}px, ${eyeY}px)`;
      });
      animFrameId = requestAnimationFrame(updateStartupGaze);
    }
    animFrameId = requestAnimationFrame(updateStartupGaze);

    // Progress bar runner over the full 8.8s duration
    const progressTimer = setInterval(() => {
      const elapsed = performance.now() - startTime;
      const pct = Math.min(98, (elapsed / minDuration) * 98);
      if (progressBar) progressBar.style.width = `${pct}%`;
    }, 30);

    // ── Chronological Step Sequence ──
    // T = 0.05s: Cubee pops up on left (E.back)
    setTimeout(() => {
      if (isExiting) return;
      if (cubee) cubee.classList.add('entered');
    }, 50);

    // T = 0.18s: Onee pops up on right (E.back)
    setTimeout(() => {
      if (isExiting) return;
      if (onee) onee.classList.add('entered');
    }, 180);

    // T = 0.32s: Macha (cream, front) pops up (E.back from greeting.ts T.grow)
    setTimeout(() => {
      if (isExiting) return;
      if (macha) macha.classList.add('entered');
    }, 320);

    // T = 0.60s: Macha happy squint (app greeting.ts T.squint0 = 0.6)
    setTimeout(() => {
      if (isExiting) return;
      if (machaEyesNormal && machaEyesHappy) {
        machaEyesNormal.style.display = 'none';
        machaEyesHappy.style.display = 'block';
      }
    }, 600);

    // T = 0.80s: Skip button fades in (bottom right) so user can skip anytime
    setTimeout(() => {
      if (isExiting) return;
      if (skipBtn) skipBtn.classList.add('visible');
    }, 800);

    // T = 1.00s: Macha eyes open & blink
    setTimeout(() => {
      if (isExiting) return;
      if (machaEyesNormal && machaEyesHappy) {
        machaEyesHappy.style.display = 'none';
        machaEyesNormal.style.display = 'block';
        machaEyesNormal.classList.add('blinking');
        setTimeout(() => machaEyesNormal.classList.remove('blinking'), 150);
      }
    }, 1000);

    // T = 1.30s: Macha bounce & wave with hands (app greeting.ts T.pop0 = 1.36s)
    setTimeout(() => {
      if (isExiting) return;
      if (macha) macha.classList.add('bouncing');
      if (handL) handL.classList.add('out');
      if (handR) {
        handR.classList.add('out');
        setTimeout(() => handR.classList.add('waving'), 100);
      }
      try {
        const audio = new Audio('assets/startup/greet.wav');
        audio.volume = 0.35;
        audio.play().catch(() => {});
      } catch (e) {}
    }, 1300);

    // Periodic natural blinks while on screen
    const blinkInterval = setInterval(() => {
      if (isExiting) { clearInterval(blinkInterval); return; }
      if (machaEyesNormal && machaEyesNormal.style.display !== 'none') {
        machaEyesNormal.classList.add('blinking');
        setTimeout(() => machaEyesNormal.classList.remove('blinking'), 140);
      }
    }, 2200);

    // Multi-lingual greeting cycle (1.0s per language)
    // 0s: Hello -> 1s: Namaste -> 2s: నమస్కారం -> 3s: ನಮಸ್ಕಾರ -> 4s: Hola -> 5s: Bonjour -> 6s: こんにちは -> 7s: Macha says hello 👋
    const languages = [
      'Hello',
      'Namaste',
      'నమస్కారం',
      'ನಮಸ್ಕಾರ',
      'Hola',
      'Bonjour',
      'こんにちは'
    ];
    let langIndex = 0;
    const langInterval = setInterval(() => {
      if (isExiting) { clearInterval(langInterval); return; }
      langIndex++;
      if (langIndex < languages.length) {
        if (greetingText) {
          greetingText.classList.add('tick');
          setTimeout(() => {
            if (isExiting) return;
            greetingText.textContent = languages[langIndex];
            greetingText.classList.remove('tick');
          }, 180);
        }
      } else {
        clearInterval(langInterval);
        // Land on "Macha says hello 👋"
        if (greetingText) {
          greetingText.classList.add('tick');
          setTimeout(() => {
            if (isExiting) return;
            greetingText.textContent = 'Macha says hello 👋';
            greetingText.classList.remove('tick');
            if (greetingSubline) greetingSubline.classList.add('visible');
            // Happy smile & bounce on final landing
            if (macha) macha.classList.add('bouncing');
            if (machaEyesNormal && machaEyesHappy) {
              machaEyesNormal.style.display = 'none';
              machaEyesHappy.style.display = 'block';
              setTimeout(() => {
                if (isExiting) return;
                machaEyesHappy.style.display = 'none';
                machaEyesNormal.style.display = 'block';
              }, 1200);
            }
          }, 180);
        }
      }
    }, LANG_HOLD);

    // ── Smooth Exit & Handoff to Hero ──
    function completeAndExit() {
      if (isExiting) return;
      isExiting = true;

      sessionStorage.setItem('macha_session_loaded', 'true');
      document.documentElement.classList.remove('loader-active');

      clearInterval(progressTimer);
      clearInterval(langInterval);
      clearInterval(blinkInterval);
      if (animFrameId) cancelAnimationFrame(animFrameId);

      // Tuck hands and complete progress
      if (handL) handL.classList.remove('out');
      if (handR) handR.classList.remove('out', 'waving');
      if (progressBar) progressBar.style.width = '100%';

      // Smooth fade and transform towards the hero
      setTimeout(() => {
        loader.classList.add('hidden');
        setTimeout(() => {
          if (loader.parentNode) loader.remove();
        }, 700);
      }, 350);
    }

    // Skip button click handler
    if (skipBtn) {
      skipBtn.addEventListener('click', completeAndExit);
    }

    // Safety fallback: dismiss after max duration + buffer
    setTimeout(completeAndExit, minDuration + 800);

    // Synchronize completion with page readiness
    function scheduleExit() {
      const elapsed = performance.now() - startTime;
      const remaining = Math.max(0, minDuration - elapsed);
      setTimeout(completeAndExit, remaining);
    }

    if (document.readyState === 'complete') {
      scheduleExit();
    } else {
      window.addEventListener('load', scheduleExit);
    }
  }

  // ── 3. Hero Avatar Stack (3D Parallax + Real App Eye Tracking) ───────────
  function initHeroAvatars() {
    const cluster = document.getElementById('hero-avatar-cluster');
    if (!cluster) return;

    const cards = cluster.querySelectorAll('.avatar-card');
    const allEyes = cluster.querySelectorAll('.av-eyes');

    window.addEventListener('pointermove', () => {
      // Eye gaze: lookX * 14px horizontal, lookY * -10px vertical (matches app)
      const gazeX = mouseX * 14;
      const gazeY = mouseY * -10;
      allEyes.forEach((eyes) => {
        eyes.style.transform = `translate(${gazeX}px, ${gazeY}px)`;
      });

      // Subtle card parallax depth
      cards.forEach((card, i) => {
        const depth = (i - 1) * 0.5;
        card.style.transform = card.style.transform.replace(/translateX\([^)]+\)/, '') ||
          card.getAttribute('data-base-transform') || '';
      });
    }, { passive: true });
  }

  // ── 4. Bento Island State Switcher ───────────────────────────────────────
  function initBentoIsland() {
    const btns = document.querySelectorAll('.island-btn');
    const stateText = document.querySelector('.island-state-text');
    const dot = document.querySelector('.state-dot');
    if (!btns.length || !stateText) return;

    // [RESTYLE] Zero green dot colors matching new palette
    const states = {
      idle:     { label: 'Listening for tasks…',   dotColor: 'var(--blue)' },
      thinking: { label: 'Thinking deeply…',       dotColor: 'var(--lemon)' },
      working:  { label: 'Working on it…',         dotColor: 'var(--coral)' },
      happy:    { label: 'Done! Great work! ✓',    dotColor: 'var(--lemon)' },
    };

    btns.forEach(btn => {
      btn.addEventListener('click', () => {
        btns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        const state = states[btn.dataset.state] || states.idle;
        if (stateText.querySelector('span:last-child')) {
          stateText.querySelector('span:last-child').textContent = state.label;
        }
        if (dot) dot.style.backgroundColor = state.dotColor;
      });
    });
  }

  // ── 5. Toast Notification ────────────────────────────────────────────────
  function initToast() {
    const toast = document.getElementById('toast');
    const dlBtns = document.querySelectorAll('[data-dl="windows"], [data-dl="android"], a[download]');
    if (!toast || !dlBtns.length) return;

    dlBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        const href = btn.getAttribute('href');
        if (href && href !== '#' && !href.startsWith('javascript:')) {
          toast.classList.add('show');
          setTimeout(() => toast.classList.remove('show'), 3500);
        }
      });
    });
  }

  // ── 6. Download Links Synchronizer ────────────────────────────────────────
  function initDownloadLinks() {
    document.querySelectorAll('[data-dl="windows"]').forEach(el => {
      el.href = DOWNLOADS.windows;
      el.rel = 'noopener';
    });
    document.querySelectorAll('[data-dl="android"]').forEach(el => {
      el.href = DOWNLOADS.android;
      el.rel = 'noopener';
    });
    document.querySelectorAll('[data-dl="releases"]').forEach(el => {
      el.href = DOWNLOADS.releases;
      el.target = '_blank';
      el.rel = 'noopener noreferrer';
    });
  }

  // ── 7. Navbar Scroll Effect ──────────────────────────────────────────────
  function initNavbar() {
    const nav = document.getElementById('navbar');
    if (!nav) return;
    window.addEventListener('scroll', () => {
      nav.classList.toggle('scrolled', window.scrollY > 24);
    }, { passive: true });
  }

  // ── 8. [RESTYLE] Dark / Light Theme Toggle ───────────────────────────────
  function initThemeToggle() {
    const toggle = document.getElementById('theme-toggle');
    const metaTheme = document.getElementById('meta-theme-color');

    function applyTheme(theme, persist) {
      document.documentElement.setAttribute('data-theme', theme);
      if (metaTheme) {
        metaTheme.setAttribute('content', theme === 'light' ? '#F5F1EA' : '#0E0E10');
      }
      if (toggle) {
        const isLight = theme === 'light';
        toggle.setAttribute('aria-pressed', String(isLight));
        toggle.setAttribute('aria-label', isLight ? 'Switch to dark theme' : 'Switch to light theme');
      }
      if (persist) {
        try { localStorage.setItem('macha_theme', theme); } catch (e) {}
      }
    }

    const current = document.documentElement.getAttribute('data-theme') || 'dark';
    applyTheme(current, false);

    // Enable 250ms transition after first paint to avoid load flash
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        document.documentElement.classList.add('theme-ready');
      });
    });

    if (toggle) {
      toggle.addEventListener('click', () => {
        const active = document.documentElement.getAttribute('data-theme') || 'dark';
        applyTheme(active === 'light' ? 'dark' : 'light', true);
      });
    }

    if (window.matchMedia) {
      const mql = window.matchMedia('(prefers-color-scheme: light)');
      const onSystemChange = (e) => {
        try {
          if (!localStorage.getItem('macha_theme')) {
            applyTheme(e.matches ? 'light' : 'dark', false);
          }
        } catch (err) {}
      };
      if (mql.addEventListener) {
        mql.addEventListener('change', onSystemChange);
      } else if (mql.addListener) {
        mql.addListener(onSystemChange);
      }
    }
  }

  // ── 9. [RESTYLE] Mobile Slide-Down Nav Menu ──────────────────────────────
  function initMobileNav() {
    const navbar = document.getElementById('navbar');
    const toggle = document.getElementById('nav-toggle');
    const menu = document.getElementById('nav-menu');
    if (!navbar || !toggle || !menu) return;

    function setOpen(open) {
      navbar.classList.toggle('nav-open', open);
      toggle.setAttribute('aria-expanded', String(open));
    }

    toggle.addEventListener('click', (e) => {
      e.stopPropagation();
      setOpen(!navbar.classList.contains('nav-open'));
    });

    menu.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => setOpen(false));
    });

    document.addEventListener('click', (e) => {
      if (navbar.classList.contains('nav-open') && !navbar.contains(e.target)) {
        setOpen(false);
      }
    });

    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && navbar.classList.contains('nav-open')) {
        setOpen(false);
        toggle.focus();
      }
    });
  }

  // ── 10. [RESTYLE] Staggered Scroll-Reveal Animations ─────────────────────
  function initScrollReveal() {
    if (reducedMotion || !('IntersectionObserver' in window)) return;

    const groups = [
      document.querySelectorAll('.section-header'),
      document.querySelectorAll('.bento-card'),
      document.querySelectorAll('.ai-card'),
      document.querySelectorAll('.ai-try-strip'),
      document.querySelectorAll('.ai-perf-wrap'),
      document.querySelectorAll('.download-card')
    ];

    const targets = [];
    groups.forEach(nodeList => {
      nodeList.forEach((el, idx) => {
        el.classList.add('reveal');
        el.style.setProperty('--reveal-delay', `${Math.min(idx, 5) * 70}ms`);
        targets.push(el);
      });
    });

    const peeking = document.querySelector('.ai-peeking-mascot');
    if (peeking) targets.push(peeking);

    if (!targets.length) return;

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -30px 0px' });

    targets.forEach(el => observer.observe(el));
  }

  // ── 11. [MACHA AI] Try-It Prompt Typing & Measure Counter ────────────────
  function initMachaAISection() {
    // Interactive "Try it" sample prompt replies (strictly factual, no invented stats)
    const chips = document.querySelectorAll('.ai-prompt-chip');
    const replyEl = document.getElementById('ai-reply-text');
    const replies = {
      explain: "Macha AI uses Google's instruction-tuned 4B Gemma 3 model for fast, conversational answers on modest GPU hardware.",
      trending: "Live web search looks things up on the web and answers using current information.",
      photo: "Vision inspects the image you share and explains clearly what is in it."
    };

    let typeTimer = null;

    function showReply(key, animate) {
      if (!replyEl) return;
      const text = replies[key] || replies.explain;
      if (typeTimer) clearInterval(typeTimer);

      if (reducedMotion || !animate) {
        replyEl.textContent = text;
        return;
      }

      replyEl.textContent = '';
      let i = 0;
      typeTimer = setInterval(() => {
        i += 2;
        replyEl.textContent = text.slice(0, i);
        if (i >= text.length) {
          clearInterval(typeTimer);
          typeTimer = null;
        }
      }, 16);
    }

    chips.forEach(chip => {
      chip.addEventListener('click', () => {
        chips.forEach(c => {
          c.classList.remove('active');
          c.setAttribute('aria-pressed', 'false');
        });
        chip.classList.add('active');
        chip.setAttribute('aria-pressed', 'true');
        showReply(chip.dataset.aiPrompt, true);
      });
    });

    // Count-up animation once [MEASURE] is replaced with a numeric value
    const counters = document.querySelectorAll('[data-measure-counter]');
    counters.forEach(el => {
      const raw = el.textContent.trim();
      if (!/^\d+(\.\d+)?$/.test(raw)) return; // Preserve [MEASURE] placeholder cleanly
      const target = parseFloat(raw);
      const decimals = (raw.split('.')[1] || '').length;

      const runCount = () => {
        if (reducedMotion) {
          el.textContent = target.toFixed(decimals);
          return;
        }
        const start = performance.now();
        const duration = 700;
        const step = (now) => {
          const progress = Math.min(1, (now - start) / duration);
          const eased = 1 - Math.pow(1 - progress, 3);
          el.textContent = (target * eased).toFixed(decimals);
          if (progress < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
      };

      if ('IntersectionObserver' in window) {
        const io = new IntersectionObserver((entries) => {
          if (entries.some(e => e.isIntersecting)) {
            runCount();
            io.disconnect();
          }
        }, { threshold: 0.3 });
        io.observe(el);
      } else {
        runCount();
      }
    });
  }

  // ── Init All ─────────────────────────────────────────────────────────────
  document.addEventListener('DOMContentLoaded', () => {
    initThemeToggle();
    initMobileNav();
    initCursor();
    initStartupAnimation();
    initHeroAvatars();
    initBentoIsland();
    initDownloadLinks();
    initToast();
    initNavbar();
    initScrollReveal();
    initMachaAISection();
  });

})();
