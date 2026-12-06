(() => {
  const cfg = window.__SITE_CONFIG__ || {};
  const i18n = window.__PAGE_I18N__ || {};
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 1. Theme Toggle (dark default)
  const root = document.documentElement;
  const savedTheme = localStorage.getItem('drpc_theme');
  if (savedTheme === 'light' || savedTheme === 'dark') {
    root.setAttribute('data-theme', savedTheme);
  }
  const themeBtn = document.getElementById('theme-toggle');
  const syncThemeIcon = () => {
    if (!themeBtn) return;
    const isLight = root.getAttribute('data-theme') === 'light';
    themeBtn.setAttribute('aria-pressed', String(isLight));
    themeBtn.innerHTML = isLight
      ? '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3a7 7 0 0 0 9.79 9.79z"/></svg>'
      : '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="5"/><path d="M12 1v2m0 18v2M4.22 4.22l1.42 1.42m12.72 12.72l1.42 1.42M1 12h2m18 0h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"/></svg>';
  };
  syncThemeIcon();
  themeBtn?.addEventListener('click', () => {
    const next = root.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
    root.setAttribute('data-theme', next);
    localStorage.setItem('drpc_theme', next);
    syncThemeIcon();
  });

  // 2. Language Selector (URLs / , /en/ , /de/ , /fr/ , /pt/ , /it/ + remembrance)
  const langSelect = document.getElementById('lang-select');
  if (langSelect) {
    langSelect.value = i18n.lang || 'es';
    langSelect.addEventListener('change', (e) => {
      const code = e.target.value;
      localStorage.setItem('drpc_lang', code);
      const target = (cfg.languages || []).find((l) => l.code === code);
      if (target) {
        const hash = window.location.hash || '';
        window.location.href = target.path + hash;
      }
    });
  }

  // 3. Mobile Menu
  const menuToggle = document.getElementById('menu-toggle');
  const mobileDrawer = document.getElementById('mobile-drawer');
  menuToggle?.addEventListener('click', () => {
    const open = mobileDrawer.classList.toggle('is-open');
    menuToggle.setAttribute('aria-expanded', String(open));
  });
  mobileDrawer?.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      mobileDrawer.classList.remove('is-open');
      menuToggle?.setAttribute('aria-expanded', 'false');
    });
  });

  // 4. Typing Headline Effect
  const typingEl = document.getElementById('typing-text');
  if (typingEl) {
    const fullText = typingEl.getAttribute('data-text') || typingEl.textContent || '';
    if (!reducedMotion && fullText.length > 0) {
      typingEl.textContent = '';
      let idx = 0;
      const step = () => {
        idx += 1;
        typingEl.textContent = fullText.slice(0, idx);
        if (idx < fullText.length) {
          window.setTimeout(step, 38);
        }
      };
      window.setTimeout(step, 180);
    }
  }

  // 5. Scroll Reveal & Counters
  const revealEls = document.querySelectorAll('.reveal');
  if (!reducedMotion && 'IntersectionObserver' in window) {
    const revObs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            revObs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1 }
    );
    revealEls.forEach((el) => revObs.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  }

  const counterEls = document.querySelectorAll('[data-counter-target]');
  const animateCounter = (el) => {
    const target = Number(el.getAttribute('data-counter-target')) || 0;
    const suffix = el.getAttribute('data-counter-suffix') || '';
    if (reducedMotion || target <= 0) {
      el.textContent = `${target}${suffix}`;
      return;
    }
    const start = performance.now();
    const duration = 950;
    const tick = (now) => {
      const p = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      el.textContent = `${Math.round(target * eased)}${suffix}`;
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };

  if ('IntersectionObserver' in window) {
    const cntObs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            animateCounter(entry.target);
            cntObs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.4 }
    );
    counterEls.forEach((el) => cntObs.observe(el));
  } else {
    counterEls.forEach(animateCounter);
  }

  // 6. Lightweight Neural Network Canvas Background
  const canvas = document.getElementById('neural-canvas');
  if (canvas && !reducedMotion) {
    const ctx = canvas.getContext('2d');
    let nodes = [];
    let rafId = null;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = window.innerWidth < 768 ? 16 : 28;
      nodes = Array.from({ length: count }, () => ({
        x: Math.random() * window.innerWidth,
        y: Math.random() * window.innerHeight,
        vx: (Math.random() - 0.5) * 0.32,
        vy: (Math.random() - 0.5) * 0.32,
        r: Math.random() * 1.8 + 1.2,
      }));
    };

    const draw = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      ctx.clearRect(0, 0, w, h);
      const isLight = root.getAttribute('data-theme') === 'light';
      const dotColor = isLight ? 'rgba(2, 132, 199, 0.45)' : 'rgba(34, 211, 238, 0.55)';
      const maxDist = 145;

      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        n.x += n.vx;
        n.y += n.vy;
        if (n.x < 0 || n.x > w) n.vx *= -1;
        if (n.y < 0 || n.y > h) n.vy *= -1;

        ctx.beginPath();
        ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
        ctx.fillStyle = dotColor;
        ctx.fill();

        for (let j = i + 1; j < nodes.length; j++) {
          const m = nodes[j];
          const dx = n.x - m.x;
          const dy = n.y - m.y;
          const dist = Math.hypot(dx, dy);
          if (dist < maxDist) {
            const alpha = (1 - dist / maxDist) * (isLight ? 0.14 : 0.2);
            ctx.beginPath();
            ctx.moveTo(n.x, n.y);
            ctx.lineTo(m.x, m.y);
            ctx.strokeStyle = isLight
              ? `rgba(124, 58, 237, ${alpha})`
              : `rgba(168, 85, 247, ${alpha})`;
            ctx.lineWidth = 1;
            ctx.stroke();
          }
        }
      }
      rafId = requestAnimationFrame(draw);
    };

    resize();
    draw();
    window.addEventListener('resize', resize, { passive: true });
    document.addEventListener('visibilitychange', () => {
      if (document.hidden && rafId) {
        cancelAnimationFrame(rafId);
        rafId = null;
      } else if (!document.hidden && !rafId) {
        draw();
      }
    });
  }

  // 7. Interactive Diagnostic Scanner
  const scannerBtns = document.querySelectorAll('[data-scanner-id]');
  const scannerTitle = document.getElementById('scanner-result-title');
  const scannerAdvice = document.getElementById('scanner-result-advice');
  const scannerWa = document.getElementById('scanner-result-wa');
  const scannerOptions = i18n.scanner?.options || [];

  const selectScannerOption = (id) => {
    const opt = scannerOptions.find((o) => o.id === id) || scannerOptions[0];
    if (!opt) return;
    scannerBtns.forEach((b) => {
      b.setAttribute('aria-pressed', String(b.getAttribute('data-scanner-id') === opt.id));
    });
    if (scannerTitle) scannerTitle.textContent = opt.label;
    if (scannerAdvice) scannerAdvice.textContent = opt.advice;
    if (scannerWa) {
      const msg = (i18n.scanner?.whatsappTemplate || '') + opt.label;
      scannerWa.href = `https://wa.me/${cfg.whatsappNumber}?text=${encodeURIComponent(msg)}`;
    }
  };

  scannerBtns.forEach((btn) => {
    btn.addEventListener('click', () => selectScannerOption(btn.getAttribute('data-scanner-id')));
  });
  if (scannerOptions.length) selectScannerOption(scannerOptions[0].id);

  // 8. Netlify Form AJAX Submission
  const contactForm = document.getElementById('contact-form');
  const formSuccess = document.getElementById('form-success');
  const formError = document.getElementById('form-error');
  const formSubmit = document.getElementById('form-submit');

  contactForm?.addEventListener('submit', async (e) => {
    e.preventDefault();
    formError?.classList.add('hidden');
    if (formSubmit) {
      formSubmit.disabled = true;
      formSubmit.textContent = i18n.contact?.fields?.sending || 'Sending...';
    }
    try {
      const formData = new FormData(contactForm);
      const res = await fetch(window.location.pathname || '/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams(formData).toString(),
      });
      if (!res.ok) throw new Error('Form submission failed');
      contactForm.classList.add('hidden');
      formSuccess?.classList.remove('hidden');
    } catch {
      formError?.classList.remove('hidden');
      if (formSubmit) {
        formSubmit.disabled = false;
        formSubmit.textContent = i18n.contact?.fields?.submit || 'Enviar';
      }
    }
  });

  // 9. Legal Modals
  document.querySelectorAll('[data-legal-open]').forEach((trigger) => {
    trigger.addEventListener('click', () => {
      const id = trigger.getAttribute('data-legal-open');
      const dlg = document.getElementById(`dialog-${id}`);
      if (dlg && typeof dlg.showModal === 'function') dlg.showModal();
    });
  });

  document.querySelectorAll('dialog.legal-dialog').forEach((dlg) => {
    dlg.addEventListener('click', (e) => {
      if (e.target === dlg) dlg.close();
    });
    dlg.querySelector('[data-legal-close]')?.addEventListener('click', () => dlg.close());
  });

  // 10. Conditional Cookie Banner (only when analyticsEnabled === true)
  const cookieBanner = document.getElementById('cookie-banner');
  if (cookieBanner && cfg.analyticsEnabled === true && !localStorage.getItem('drpc_cookies')) {
    cookieBanner.classList.remove('hidden');
    document.getElementById('cookie-accept')?.addEventListener('click', () => {
      localStorage.setItem('drpc_cookies', 'accepted');
      cookieBanner.classList.add('hidden');
    });
    document.getElementById('cookie-reject')?.addEventListener('click', () => {
      localStorage.setItem('drpc_cookies', 'rejected');
      cookieBanner.classList.add('hidden');
    });
  }

  // 11. Floating AI Assistant ("Asistente Dr. PC")
  const chatFab = document.getElementById('chat-fab');
  const chatDrawer = document.getElementById('chat-drawer');
  const chatClose = document.getElementById('chat-close');
  const chatMessages = document.getElementById('chat-messages');
  const chatForm = document.getElementById('chat-form');
  const chatInput = document.getElementById('chat-input');
  const chatChips = document.querySelectorAll('.chat-chip');

  const history = [];
  const MAX_USER_MESSAGES = 12;
  let userMessageCount = 0;

  const appendBubble = (text, role) => {
    if (!chatMessages) return;
    const div = document.createElement('div');
    div.className = `chat-msg chat-msg--${role === 'user' ? 'user' : 'bot'}`;
    div.textContent = text;
    chatMessages.appendChild(div);
    chatMessages.scrollTop = chatMessages.scrollHeight;
  };

  const toggleChat = (open) => {
    if (!chatDrawer || !chatFab) return;
    const next = typeof open === 'boolean' ? open : chatDrawer.classList.contains('hidden');
    chatDrawer.classList.toggle('hidden', !next);
    chatFab.setAttribute('aria-expanded', String(next));
    if (next) chatInput?.focus();
  };

  chatFab?.addEventListener('click', () => toggleChat());
  chatClose?.addEventListener('click', () => toggleChat(false));

  const localOfflineFaq = (text) => {
    const q = text.toLowerCase();
    const faqItems = i18n.faq?.items || [];
    const match = faqItems.find((item) => {
      const words = item.q.toLowerCase().split(/\s+/).filter((w) => w.length > 4);
      return words.some((w) => q.includes(w));
    });
    const base = match ? match.a : i18n.hero?.slogan + '. ' + (i18n.process?.scheduleText || '');
    return `${i18n.assistant?.fallbackPrefix || ''}${base}`;
  };

  const sendChatMessage = async (text) => {
    const clean = (text || '').trim();
    if (!clean) return;
    if (userMessageCount >= MAX_USER_MESSAGES) {
      appendBubble(i18n.assistant?.rateLimitMsg || 'Limit reached.', 'bot');
      return;
    }

    userMessageCount += 1;
    appendBubble(clean, 'user');
    if (chatInput) chatInput.value = '';

    let reply = '';
    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: clean,
          lang: i18n.lang || 'es',
          history: history.slice(-6),
        }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      reply = data?.reply || localOfflineFaq(clean);
    } catch {
      reply = localOfflineFaq(clean);
    }

    history.push({ role: 'user', content: clean });
    history.push({ role: 'assistant', content: reply });
    appendBubble(reply, 'bot');
  };

  chatForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    sendChatMessage(chatInput?.value);
  });

  chatChips.forEach((chip) => {
    chip.addEventListener('click', () => {
      sendChatMessage(chip.textContent);
    });
  });
})();
