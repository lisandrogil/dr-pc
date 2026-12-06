import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const SRC = path.join(ROOT, 'src');
const DIST = path.join(ROOT, 'dist');

const site = JSON.parse(fs.readFileSync(path.join(SRC, 'config', 'site.json'), 'utf8'));

const rawDomain = (process.env.SITE_DOMAIN || site.domain || '').trim();
const baseUrl = rawDomain.startsWith('http')
  ? rawDomain.replace(/\/+$/, '')
  : `https://${rawDomain.replace(/\/+$/, '')}`;

function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

const ICONS = {
  laptop: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="3" y="4" width="18" height="12" rx="2"/><path d="M2 20h20"/></svg>',
  wrench: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/></svg>',
  database: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M3 5v14c0 1.66 4.03 3 9 3s9-1.34 9-3V5"/><path d="M3 12c0 1.66 4.03 3 9 3s9-1.34 9-3"/></svg>',
  layers: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M12 2 2 7l10 5 10-5-10-5z"/><path d="m2 17 10 5 10-5"/><path d="m2 12 10 5 10-5"/></svg>',
  wifi: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M5 12.55a11 11 0 0 1 14.08 0"/><path d="M1.42 9a16 16 0 0 1 21.16 0"/><path d="M8.53 16.11a6 6 0 0 1 6.95 0"/><circle cx="12" cy="20" r="1"/></svg>',
  shield: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>',
  globe: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M2 12h20"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>',
  store: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>',
  sparkles: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="m12 3-1.9 5.8a2 2 0 0 1-1.3 1.3L3 12l5.8 1.9a2 2 0 0 1 1.3 1.3L12 21l1.9-5.8a2 2 0 0 1 1.3-1.3L21 12l-5.8-1.9a2 2 0 0 1-1.3-1.3L12 3z"/></svg>',
};

const WA_ICON = '<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>';

function renderPage(t, langObj) {
  const pageUrl = `${baseUrl}${langObj.path}`;
  const waHref = `https://wa.me/${site.whatsappNumber}?text=${encodeURIComponent(t.hero.whatsappPrefill)}`;

  const hreflangs = site.languages
    .map((l) => `<link rel="alternate" hreflang="${esc(l.hreflang)}" href="${esc(baseUrl + l.path)}" />`)
    .concat(`<link rel="alternate" hreflang="x-default" href="${esc(baseUrl + '/')}" />`)
    .join('\n  ');

  const gscMeta =
    site.seo.googleSiteVerification && !site.seo.googleSiteVerification.startsWith('[PENDIENTE')
      ? `<meta name="google-site-verification" content="${esc(site.seo.googleSiteVerification)}" />`
      : `<!-- Google Search Console: ${esc(site.seo.googleSiteVerification || '[PENDIENTE: código verificación]')} -->`;

  const localBusinessSchema = {
    '@context': 'https://schema.org',
    '@type': ['LocalBusiness', 'ComputerRepair'],
    name: site.brandName,
    url: pageUrl,
    image: `${baseUrl}/assets/logo.webp`,
    description: t.meta.description,
    telephone: site.phoneDisplay,
    email: site.email,
    address: {
      '@type': 'PostalAddress',
      addressLocality: 'Palencia',
      addressRegion: 'Castilla y León',
      addressCountry: 'ES',
    },
    areaServed: [
      { '@type': 'City', name: 'Palencia' },
      { '@type': 'AdministrativeArea', name: 'Castilla y León' },
      { '@type': 'Country', name: 'España' },
    ],
    sameAs: [
      site.links.reviews,
      site.links.portfolio,
      site.links.aiDirectory,
      site.links.instagram,
      site.links.facebook,
      site.links.twitter,
    ],
  };

  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: t.faq.items.map((item) => ({
      '@type': 'Question',
      name: item.q,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.a,
      },
    })),
  };

  const clientConfig = {
    whatsappNumber: site.whatsappNumber,
    analyticsEnabled: Boolean(site.seo.analyticsEnabled),
    languages: site.languages.map(({ code, path: p }) => ({ code, path: p })),
  };

  const clientI18n = {
    lang: t.lang,
    hero: { slogan: t.hero.slogan },
    process: { scheduleText: t.process.scheduleText },
    scanner: t.scanner,
    contact: { fields: { sending: t.contact.fields.sending, submit: t.contact.fields.submit } },
    faq: t.faq,
    assistant: t.assistant,
  };

  const navLinksHtml = [
    ['#servicios', t.nav.services],
    ['#escaner', t.nav.scanner],
    ['#como-trabajo', t.nav.process],
    ['#quien-soy', t.nav.about],
    ['#recursos-ia', t.nav.aiResources],
    ['#faq', t.nav.faq],
    ['#contacto', t.nav.contact],
  ]
    .map(([href, label]) => `<a href="${href}">${esc(label)}</a>`)
    .join('');

  const langOptionsHtml = site.languages
    .map(
      (l) =>
        `<option value="${esc(l.code)}"${l.code === t.lang ? ' selected' : ''}>${esc(l.label)} — ${esc(l.name)}</option>`
    )
    .join('');

  const countersHtml = t.hero.counters
    .map(
      (c) => `
      <div>
        <div class="counter-value gradient-text" data-counter-target="${esc(c.value)}" data-counter-suffix="${esc(c.suffix)}">${esc(c.value)}${esc(c.suffix)}</div>
        <div class="counter-label">${esc(c.label)}</div>
      </div>`
    )
    .join('');

  const scannerOptionsHtml = t.scanner.options
    .map(
      (o, idx) => `
      <button type="button" class="scanner-btn" data-scanner-id="${esc(o.id)}" aria-pressed="${idx === 0 ? 'true' : 'false'}">
        <span class="scanner-btn-tag">${esc(o.tag)}</span>
        <span class="scanner-btn-label">${esc(o.label)}</span>
      </button>`
    )
    .join('');

  const servicesHtml = t.services.items
    .map(
      (s) => `
      <article class="glass-card glass-card--interactive service-card reveal">
        <div class="service-top">
          <div class="service-icon">${ICONS[s.icon] || ICONS.laptop}</div>
          <span class="badge">${esc(s.tag)}</span>
        </div>
        <h2 class="service-title">${esc(s.title)}</h2>
        <p class="service-desc">${esc(s.desc)}</p>
      </article>`
    )
    .join('');

  const stepsHtml = t.process.steps
    .map(
      (st) => `
      <article class="glass-card step-card reveal">
        <div class="step-num gradient-text">${esc(st.num)}</div>
        <h3>${esc(st.title)}</h3>
        <p>${esc(st.desc)}</p>
      </article>`
    )
    .join('');

  const storyParagraphsHtml = t.about.storyParagraphs.map((p) => `<p>${esc(p)}</p>`).join('');
  const credentialsHtml = t.about.credentials
    .map((cr) => `<li><span class="cred-dot" aria-hidden="true"></span><span>${esc(cr)}</span></li>`)
    .join('');
  const aiHighlightsHtml = t.aiResources.highlights
    .map((h) => `<li><span class="cred-dot" aria-hidden="true"></span><span>${esc(h)}</span></li>`)
    .join('');

  const faqHtml = t.faq.items
    .map(
      (f) => `
      <details class="glass-card faq-item reveal">
        <summary>${esc(f.q)}</summary>
        <div class="faq-answer">${esc(f.a)}</div>
      </details>`
    )
    .join('');

  const clientTypeOptionsHtml = t.contact.fields.clientOptions
    .map((opt) => `<option value="${esc(opt)}">${esc(opt)}</option>`)
    .join('');

  const quickPromptsHtml = t.assistant.quickPrompts
    .map((q) => `<button type="button" class="chat-chip">${esc(q)}</button>`)
    .join('');

  const renderLegalDialog = (key, data) => `
  <dialog id="dialog-${key}" class="legal-dialog" aria-labelledby="dialog-title-${key}">
    <div style="display:flex;align-items:center;justify-content:space-between;gap:1rem;margin-bottom:1rem;">
      <h2 id="dialog-title-${key}" style="margin:0;font-family:var(--font-display);font-size:1.35rem;">${esc(data.title)}</h2>
      <button type="button" class="btn btn--outline btn--sm" data-legal-close>${esc(t.legalModal.close)}</button>
    </div>
    <div style="display:grid;gap:0.65rem;color:var(--text-muted);font-size:0.92rem;">
      ${data.body.map((line) => `<p style="margin:0;">${esc(line)}</p>`).join('')}
    </div>
  </dialog>`;

  return `<!doctype html>
<html lang="${esc(t.lang)}" data-theme="dark">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${esc(t.meta.title)}</title>
  <meta name="description" content="${esc(t.meta.description)}" />
  <meta name="robots" content="index, follow" />
  <meta name="theme-color" content="#050814" />
  ${gscMeta}
  <link rel="canonical" href="${esc(pageUrl)}" />
  ${hreflangs}

  <meta property="og:title" content="${esc(t.meta.ogTitle)}" />
  <meta property="og:description" content="${esc(t.meta.ogDescription)}" />
  <meta property="og:type" content="website" />
  <meta property="og:locale" content="${esc(t.locale)}" />
  <meta property="og:url" content="${esc(pageUrl)}" />
  <meta property="og:image" content="${esc(baseUrl + '/assets/og-image.jpg')}" />
  <meta property="og:image:width" content="1200" />
  <meta property="og:image:height" content="630" />
  <meta property="og:image:alt" content="${esc(t.meta.ogImageAlt)}" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${esc(t.meta.ogTitle)}" />
  <meta name="twitter:description" content="${esc(t.meta.ogDescription)}" />
  <meta name="twitter:image" content="${esc(baseUrl + '/assets/og-image.jpg')}" />

  <link rel="icon" type="image/png" sizes="32x32" href="/assets/favicon-32.png" />
  <link rel="apple-touch-icon" sizes="180x180" href="/assets/apple-touch-icon.png" />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Space+Grotesk:wght@600;700&display=swap" rel="stylesheet" />
  <link rel="stylesheet" href="/styles/main.css" />

  <script type="application/ld+json">${JSON.stringify(localBusinessSchema)}</script>
  <script type="application/ld+json">${JSON.stringify(faqSchema)}</script>
</head>
<body>
  <a class="skip-link" href="#main-content">${esc(t.nav.skipToContent)}</a>
  <div class="bg-mesh" aria-hidden="true"></div>
  <canvas id="neural-canvas" aria-hidden="true"></canvas>

  <header class="site-header">
    <div class="container">
      <div class="nav-bar">
        <a href="#inicio" class="brand">
          <img src="/assets/logo-192.webp" alt="${esc(t.hero.logoAlt)}" class="brand-logo" width="42" height="42" />
          <div>
            <span class="brand-name">DR. PC</span>
            <span class="brand-sub">VENEZUELA</span>
          </div>
        </a>

        <nav class="nav-links" aria-label="Main">
          ${navLinksHtml}
        </nav>

        <div class="nav-actions">
          <a href="${esc(waHref)}" target="_blank" rel="noopener noreferrer" class="phone-pill">
            ${WA_ICON}
            <span>${esc(site.phoneDisplay)}</span>
          </a>

          <label class="skip-link" for="lang-select">${esc(t.nav.langLabel)}</label>
          <select id="lang-select" class="lang-select" aria-label="${esc(t.nav.langLabel)}">
            ${langOptionsHtml}
          </select>

          <button type="button" id="theme-toggle" class="icon-btn" aria-label="${esc(t.nav.themeLabel)}" aria-pressed="false"></button>

          <button type="button" id="menu-toggle" class="icon-btn menu-toggle" aria-label="${esc(t.nav.menuLabel)}" aria-expanded="false" aria-controls="mobile-drawer">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16"/></svg>
          </button>
        </div>
      </div>

      <nav id="mobile-drawer" class="mobile-drawer" aria-label="Mobile">
        ${navLinksHtml}
        <a href="${esc(waHref)}" target="_blank" rel="noopener noreferrer" class="btn btn--whatsapp btn--sm">
          ${WA_ICON} <span>${esc(site.phoneDisplay)}</span>
        </a>
      </nav>
    </div>
  </header>

  <main id="main-content">
    <!-- HERO -->
    <section id="inicio" class="hero">
      <div class="container hero-grid">
        <div>
          <span class="badge">${esc(t.hero.badge)}</span>
          <h1 class="hero-h1">${esc(t.hero.h1)}</h1>
          <p class="hero-headline">
            <span id="typing-text" class="gradient-text" data-text="${esc(t.hero.typingHeadline)}">${esc(t.hero.typingHeadline)}</span><span class="typing-cursor" aria-hidden="true"></span>
          </p>
          <p class="hero-slogan">${esc(t.hero.slogan)}</p>
          <p class="hero-secondary">${esc(t.hero.secondary)}</p>

          <div class="hero-ctas">
            <a href="${esc(waHref)}" target="_blank" rel="noopener noreferrer" class="btn btn--whatsapp">
              ${WA_ICON}
              <span>${esc(t.hero.ctaWhatsapp)} · ${esc(site.phoneDisplay)}</span>
            </a>
            <a href="#contacto" class="btn btn--primary">${esc(t.hero.ctaAppointment)}</a>
          </div>

          <div class="hero-counters">
            ${countersHtml}
          </div>
        </div>

        <div class="hero-emblem">
          <div class="emblem-ring">
            <img src="/assets/logo.webp" alt="${esc(t.hero.logoAlt)}" class="emblem-img" width="260" height="260" fetchpriority="high" />
          </div>
        </div>
      </div>
    </section>

    <!-- INTERACTIVE DIAGNOSTIC SCANNER -->
    <section id="escaner" class="section">
      <div class="container">
        <div class="glass-card scanner-wrap reveal">
          <div class="section-head" style="margin-bottom:1.5rem;">
            <span class="badge">${esc(t.scanner.badge)}</span>
            <h2 class="section-title">${esc(t.scanner.title)}</h2>
            <p class="section-subtitle">${esc(t.scanner.subtitle)}</p>
          </div>

          <div class="scanner-grid">
            <div class="scanner-options" role="group" aria-label="${esc(t.scanner.title)}">
              ${scannerOptionsHtml}
            </div>

            <div class="scanner-result" aria-live="polite">
              <span class="badge badge--violet">${esc(t.scanner.resultBadge)}</span>
              <h3 id="scanner-result-title">${esc(t.scanner.options[0].label)}</h3>
              <p id="scanner-result-advice">${esc(t.scanner.options[0].advice)}</p>
              <p class="scanner-disclaimer">${esc(t.scanner.disclaimer)}</p>
              <a id="scanner-result-wa" href="${esc(waHref)}" target="_blank" rel="noopener noreferrer" class="btn btn--whatsapp" style="width:100%;">
                ${WA_ICON}
                <span>${esc(t.scanner.ctaPrefix)}</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- SERVICES -->
    <section id="servicios" class="section section-alt">
      <div class="container">
        <div class="section-head section-head--center reveal">
          <span class="badge">${esc(t.services.badge)}</span>
          <p class="section-title">${esc(t.services.title)}</p>
          <p class="section-subtitle">${esc(t.services.subtitle)}</p>
        </div>
        <div class="services-grid">
          ${servicesHtml}
        </div>
      </div>
    </section>

    <!-- HOW I WORK (3 STEPS) + SCHEDULE -->
    <section id="como-trabajo" class="section">
      <div class="container">
        <div class="section-head section-head--center reveal">
          <span class="badge badge--violet">${esc(t.process.badge)}</span>
          <h2 class="section-title">${esc(t.process.title)}</h2>
          <p class="section-subtitle">${esc(t.process.subtitle)}</p>
        </div>

        <div class="steps-grid">
          ${stepsHtml}
        </div>

        <div class="glass-card schedule-box reveal">
          <div>
            <strong style="display:block;font-family:var(--font-display);margin-bottom:0.25rem;">${esc(t.process.scheduleTitle)}</strong>
            <span style="color:var(--text-muted);font-size:0.95rem;">${esc(t.process.scheduleText)}</span>
          </div>
          <a href="${esc(waHref)}" target="_blank" rel="noopener noreferrer" class="btn btn--whatsapp btn--sm">
            ${WA_ICON} <span>${esc(site.phoneDisplay)}</span>
          </a>
        </div>
      </div>
    </section>

    <!-- MY STORY & WHO I AM -->
    <section id="quien-soy" class="section section-alt">
      <div class="container about-grid">
        <article class="glass-card about-card reveal">
          <span class="badge">${esc(t.about.storyBadge)}</span>
          <h2>${esc(t.about.storyTitle)}</h2>
          <div style="color:var(--text-muted);display:grid;gap:0.9rem;">
            ${storyParagraphsHtml}
          </div>
        </article>

        <article class="glass-card about-card reveal">
          <span class="badge badge--violet">${esc(t.about.bioBadge)}</span>
          <h2>${esc(t.about.bioTitle)}</h2>
          <blockquote class="about-quote">${esc(t.about.bioQuote)}</blockquote>
          <p style="color:var(--text-muted);margin:0;">${esc(t.about.bioIntro)}</p>
          <ul class="cred-list">
            ${credentialsHtml}
          </ul>
          <a href="${esc(site.links.portfolio)}" target="_blank" rel="noopener noreferrer" class="btn btn--primary">
            ${esc(t.about.portfolioCta)} ↗
          </a>
        </article>
      </div>
    </section>

    <!-- FREE AI RESOURCES -->
    <section id="recursos-ia" class="section">
      <div class="container">
        <div class="glass-card ai-spotlight reveal">
          <div>
            <span class="badge badge--violet">${esc(t.aiResources.badge)}</span>
            <h2 class="section-title">${esc(t.aiResources.title)}</h2>
            <p class="section-subtitle">${esc(t.aiResources.desc)}</p>
            <ul class="ai-highlights">
              ${aiHighlightsHtml}
            </ul>
          </div>
          <div style="display:flex;justify-content:flex-start;">
            <a href="${esc(site.links.aiDirectory)}" target="_blank" rel="noopener noreferrer" class="btn btn--primary" style="width:100%;">
              ${esc(t.aiResources.cta)} ↗
            </a>
          </div>
        </div>
      </div>
    </section>

    <!-- GOOGLE REVIEWS (NO INVENTED STARS/NUMBERS) -->
    <section id="resenas" class="section section-alt">
      <div class="container">
        <div class="glass-card reviews-card reveal">
          <div class="google-mark">
            <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
              <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
              <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" fill="#FBBC05"/>
              <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
            </svg>
            <span>${esc(t.reviews.badge)}</span>
          </div>
          <h2 class="section-title" style="margin-top:0.25rem;">${esc(t.reviews.title)}</h2>
          <p class="section-subtitle" style="margin-bottom:1.5rem;">${esc(t.reviews.desc)}</p>
          <a href="${esc(site.links.reviews)}" target="_blank" rel="noopener noreferrer" class="btn btn--primary">
            ${esc(t.reviews.button)} ↗
          </a>
          <p style="font-size:0.8rem;color:var(--text-subtle);margin:0.85rem 0 0;">${esc(t.reviews.note)}</p>
        </div>
      </div>
    </section>

    <!-- FAQ -->
    <section id="faq" class="section">
      <div class="container">
        <div class="section-head section-head--center reveal">
          <span class="badge">${esc(t.faq.badge)}</span>
          <h2 class="section-title">${esc(t.faq.title)}</h2>
          <p class="section-subtitle">${esc(t.faq.subtitle)}</p>
        </div>
        <div class="faq-list">
          ${faqHtml}
        </div>
      </div>
    </section>

    <!-- CONTACT & SERVICE AREA (NO STREET PIN) -->
    <section id="contacto" class="section section-alt">
      <div class="container">
        <div class="section-head reveal">
          <span class="badge">${esc(t.contact.badge)}</span>
          <h2 class="section-title">${esc(t.contact.title)}</h2>
          <p class="section-subtitle">${esc(t.contact.subtitle)}</p>
        </div>

        <div class="contact-grid">
          <div>
            <div class="contact-items">
              <a href="${esc(waHref)}" target="_blank" rel="noopener noreferrer" class="glass-card glass-card--interactive contact-tile reveal">
                <div class="service-icon" style="color:var(--whatsapp);border-color:rgba(34,197,94,0.35);">${WA_ICON}</div>
                <div>
                  <span class="contact-tile-label">${esc(t.contact.phoneLabel)}</span>
                  <strong>${esc(site.phoneDisplay)}</strong>
                </div>
              </a>

              <a href="mailto:${esc(site.email)}" class="glass-card glass-card--interactive contact-tile reveal">
                <div class="service-icon">${ICONS.layers}</div>
                <div>
                  <span class="contact-tile-label">${esc(t.contact.emailLabel)}</span>
                  <strong>${esc(site.email)}</strong>
                </div>
              </a>

              <div class="glass-card contact-tile reveal">
                <div class="service-icon">${ICONS.globe}</div>
                <div>
                  <span class="contact-tile-label">${esc(t.contact.areaLabel)}</span>
                  <strong>${esc(t.contact.areaValue)}</strong>
                </div>
              </div>

              <div class="glass-card contact-tile reveal">
                <div class="service-icon">${ICONS.sparkles}</div>
                <div>
                  <span class="contact-tile-label">${esc(t.contact.scheduleLabel)}</span>
                  <span style="font-size:0.93rem;color:var(--text-muted);">${esc(t.process.scheduleText)}</span>
                </div>
              </div>
            </div>

            <!-- Coverage visual map without street pin -->
            <div class="glass-card coverage-card reveal">
              <strong style="font-family:var(--font-display);">${esc(t.contact.mapTitle)}</strong>
              <svg class="coverage-svg" viewBox="0 0 420 180" role="img" aria-label="${esc(t.contact.areaValue)}">
                <defs>
                  <radialGradient id="palenciaZone" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stop-color="#22d3ee" stop-opacity="0.45"/>
                    <stop offset="70%" stop-color="#8b5cf6" stop-opacity="0.16"/>
                    <stop offset="100%" stop-color="#8b5cf6" stop-opacity="0"/>
                  </radialGradient>
                </defs>
                <rect width="420" height="180" fill="none"/>
                <circle cx="150" cy="90" r="76" fill="url(#palenciaZone)"/>
                <circle cx="150" cy="90" r="46" fill="none" stroke="#22d3ee" stroke-opacity="0.45" stroke-dasharray="4 4"/>
                <circle cx="150" cy="90" r="72" fill="none" stroke="#a855f7" stroke-opacity="0.35" stroke-dasharray="6 5"/>
                <text x="150" y="86" text-anchor="middle" fill="#e2e8f0" font-size="13" font-weight="700" font-family="Space Grotesk, sans-serif">Palencia</text>
                <text x="150" y="103" text-anchor="middle" fill="#22d3ee" font-size="10" font-family="Inter, sans-serif">Castilla y León</text>
                <path d="M 225 90 Q 290 45 355 72" fill="none" stroke="#22d3ee" stroke-width="1.5" stroke-dasharray="4 3"/>
                <path d="M 225 90 Q 290 125 360 118" fill="none" stroke="#a855f7" stroke-width="1.5" stroke-dasharray="4 3"/>
                <circle cx="358" cy="72" r="5" fill="#22d3ee"/>
                <circle cx="362" cy="118" r="5" fill="#a855f7"/>
                <text x="305" y="42" text-anchor="middle" fill="#94a3b8" font-size="10" font-family="Inter, sans-serif">España (Remoto)</text>
                <text x="310" y="150" text-anchor="middle" fill="#94a3b8" font-size="10" font-family="Inter, sans-serif">Global (Remoto)</text>
              </svg>
              <div style="font-size:0.84rem;color:var(--text-muted);display:grid;gap:0.25rem;">
                <div>• ${esc(t.contact.mapLocal)}</div>
                <div>• ${esc(t.contact.mapRemote)}</div>
                <div style="color:var(--text-subtle);margin-top:0.25rem;">${esc(t.contact.mapNote)}</div>
              </div>
            </div>
          </div>

          <div class="glass-card form-card reveal">
            <h3 style="font-family:var(--font-display);margin:0 0 0.3rem;font-size:1.35rem;">${esc(t.contact.formTitle)}</h3>
            <p style="color:var(--text-muted);margin:0 0 1.25rem;font-size:0.93rem;">${esc(t.contact.formSubtitle)}</p>

            <form id="contact-form" name="contacto" method="POST" data-netlify="true" netlify-honeypot="bot-field" class="form-grid">
              <input type="hidden" name="form-name" value="contacto" />
              <input type="hidden" name="lang" value="${esc(t.lang)}" />
              <p class="hidden"><label>No rellenar: <input name="bot-field" /></label></p>

              <div class="field">
                <label for="f-name">${esc(t.contact.fields.name)}</label>
                <input id="f-name" name="name" type="text" required placeholder="${esc(t.contact.fields.namePlaceholder)}" autocomplete="name" />
              </div>

              <div class="field">
                <label for="f-phone">${esc(t.contact.fields.phone)}</label>
                <input id="f-phone" name="phone" type="tel" required placeholder="${esc(t.contact.fields.phonePlaceholder)}" autocomplete="tel" />
              </div>

              <div class="field">
                <label for="f-email">${esc(t.contact.fields.email)}</label>
                <input id="f-email" name="email" type="email" required placeholder="${esc(t.contact.fields.emailPlaceholder)}" autocomplete="email" />
              </div>

              <div class="field">
                <label for="f-client">${esc(t.contact.fields.clientType)}</label>
                <select id="f-client" name="clientType">
                  ${clientTypeOptionsHtml}
                </select>
              </div>

              <div class="field">
                <label for="f-message">${esc(t.contact.fields.message)}</label>
                <textarea id="f-message" name="message" rows="4" required placeholder="${esc(t.contact.fields.messagePlaceholder)}"></textarea>
              </div>

              <label class="checkbox-row">
                <input type="checkbox" name="privacyAccepted" required />
                <span>${esc(t.contact.fields.privacyPrefix)}<button type="button" class="link-inline" data-legal-open="privacidad">${esc(t.contact.fields.privacyLink)}</button>.</span>
              </label>

              <div id="form-error" class="form-status form-status--err hidden" role="alert">${esc(t.contact.fields.errorBody)}</div>

              <button id="form-submit" type="submit" class="btn btn--primary">${esc(t.contact.fields.submit)}</button>
            </form>

            <div id="form-success" class="form-status form-status--ok hidden" role="status">
              <strong style="display:block;margin-bottom:0.3rem;">${esc(t.contact.fields.successTitle)}</strong>
              <p style="margin:0 0 0.9rem;">${esc(t.contact.fields.successBody)}</p>
              <a href="${esc(waHref)}" target="_blank" rel="noopener noreferrer" class="btn btn--whatsapp btn--sm">
                ${WA_ICON} <span>WhatsApp · ${esc(site.phoneDisplay)}</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  </main>

  <footer class="site-footer">
    <div class="container footer-grid">
      <div style="display:flex;align-items:center;gap:0.75rem;">
        <img src="/assets/logo-192.webp" alt="${esc(t.hero.logoAlt)}" width="38" height="38" style="border-radius:50%;" loading="lazy" />
        <div>
          <strong style="font-family:var(--font-display);font-size:0.9rem;">${esc(site.brandName)}</strong>
          <div style="font-size:0.8rem;color:var(--text-muted);">${esc(t.footer.tagline)}</div>
        </div>
      </div>

      <div class="footer-links">
        <a href="tel:${esc(site.phoneHref)}">${esc(site.phoneDisplay)}</a>
        <a href="mailto:${esc(site.email)}">${esc(site.email)}</a>
        <button type="button" data-legal-open="aviso">${esc(t.footer.legal)}</button>
        <button type="button" data-legal-open="privacidad">${esc(t.footer.privacy)}</button>
        <button type="button" data-legal-open="cookies">${esc(t.footer.cookies)}</button>
      </div>

      <div class="footer-links" aria-label="${esc(t.footer.socialsLabel)}">
        <a href="${esc(site.links.instagram)}" target="_blank" rel="noopener noreferrer">Instagram</a>
        <a href="${esc(site.links.facebook)}" target="_blank" rel="noopener noreferrer">Facebook</a>
        <a href="${esc(site.links.twitter)}" target="_blank" rel="noopener noreferrer">X</a>
      </div>
    </div>
  </footer>

  <!-- FLOATING WHATSAPP (BOTTOM RIGHT) -->
  <a href="${esc(waHref)}" target="_blank" rel="noopener noreferrer" class="fab-wa" aria-label="WhatsApp ${esc(site.phoneDisplay)}">
    ${WA_ICON}
    <span class="fab-wa-label">WhatsApp</span>
  </a>

  <!-- FLOATING AI ASSISTANT (BOTTOM LEFT, NON-OVERLAPPING) -->
  <button type="button" id="chat-fab" class="fab-chat" aria-expanded="false" aria-controls="chat-drawer">
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
    <span>${esc(t.assistant.buttonLabel)}</span>
  </button>

  <section id="chat-drawer" class="chat-drawer hidden" aria-label="${esc(t.assistant.title)}">
    <div class="chat-header">
      <div style="display:flex;align-items:center;gap:0.5rem;">
        <strong style="font-family:var(--font-display);font-size:0.95rem;">${esc(t.assistant.title)}</strong>
        <span class="badge" style="font-size:0.65rem;padding:0.18rem 0.5rem;">${esc(t.assistant.badge)}</span>
      </div>
      <button type="button" id="chat-close" class="icon-btn" style="width:1.9rem;height:1.9rem;" aria-label="${esc(t.legalModal.close)}">✕</button>
    </div>

    <div class="chat-disclosure">
      <div>${esc(t.assistant.disclosure)}</div>
      <div style="color:var(--cyan);margin-top:0.2rem;">${esc(t.assistant.privacyWarning)}</div>
    </div>

    <div id="chat-messages" class="chat-messages" aria-live="polite">
      <div class="chat-msg chat-msg--bot">${esc(t.assistant.welcome)}</div>
    </div>

    <div class="chat-prompts">
      ${quickPromptsHtml}
    </div>

    <form id="chat-form" class="chat-form">
      <input id="chat-input" type="text" maxlength="600" placeholder="${esc(t.assistant.placeholder)}" aria-label="${esc(t.assistant.placeholder)}" />
      <button type="submit" class="btn btn--primary btn--sm">${esc(t.assistant.send)}</button>
    </form>

    <div class="chat-footer-wa">
      <a href="${esc(waHref)}" target="_blank" rel="noopener noreferrer" class="btn btn--whatsapp">
        ${WA_ICON} <span>${esc(t.assistant.whatsappCta)}</span>
      </a>
    </div>
  </section>

  <!-- CONDITIONAL COOKIE BANNER (ONLY SHOWN IF ANALYTICS ENABLED) -->
  <div id="cookie-banner" class="glass-card cookie-banner hidden" role="region" aria-label="${esc(t.footer.cookies)}">
    <p style="margin:0;font-size:0.86rem;color:var(--text-muted);flex:1 1 280px;">${esc(t.cookieBanner.text)}</p>
    <div style="display:flex;flex-wrap:wrap;gap:0.5rem;">
      <button type="button" class="btn btn--outline btn--sm" data-legal-open="cookies">${esc(t.cookieBanner.moreInfo)}</button>
      <button type="button" id="cookie-reject" class="btn btn--outline btn--sm">${esc(t.cookieBanner.reject)}</button>
      <button type="button" id="cookie-accept" class="btn btn--primary btn--sm">${esc(t.cookieBanner.accept)}</button>
    </div>
  </div>

  ${renderLegalDialog('aviso', t.legalModal.aviso)}
  ${renderLegalDialog('privacidad', t.legalModal.privacidad)}
  ${renderLegalDialog('cookies', t.legalModal.cookies)}

  <script>
    window.__SITE_CONFIG__ = ${JSON.stringify(clientConfig)};
    window.__PAGE_I18N__ = ${JSON.stringify(clientI18n)};
  </script>
  <script src="/scripts/app.js" defer></script>
</body>
</html>
`;
}

function copyDir(srcDir, destDir) {
  fs.mkdirSync(destDir, { recursive: true });
  for (const entry of fs.readdirSync(srcDir, { withFileTypes: true })) {
    const srcPath = path.join(srcDir, entry.name);
    const destPath = path.join(destDir, entry.name);
    if (entry.isDirectory()) {
      copyDir(srcPath, destPath);
    } else {
      fs.copyFileSync(srcPath, destPath);
    }
  }
}

// Clean & rebuild dist/
fs.rmSync(DIST, { recursive: true, force: true });
fs.mkdirSync(DIST, { recursive: true });

copyDir(path.join(SRC, 'assets'), path.join(DIST, 'assets'));
copyDir(path.join(SRC, 'styles'), path.join(DIST, 'styles'));
copyDir(path.join(SRC, 'scripts'), path.join(DIST, 'scripts'));
copyDir(path.join(SRC, 'i18n'), path.join(DIST, 'i18n'));

for (const langObj of site.languages) {
  const i18nData = JSON.parse(
    fs.readFileSync(path.join(SRC, 'i18n', `${langObj.code}.json`), 'utf8')
  );
  const html = renderPage(i18nData, langObj);
  const outDir = langObj.path === '/' ? DIST : path.join(DIST, langObj.code);
  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(path.join(outDir, 'index.html'), html, 'utf8');
}

// Generate sitemap.xml with multilingual hreflang links
const today = new Date().toISOString().slice(0, 10);
const sitemapUrls = site.languages
  .map((langObj) => {
    const loc = `${baseUrl}${langObj.path}`;
    const links = site.languages
      .map(
        (alt) =>
          `    <xhtml:link rel="alternate" hreflang="${esc(alt.hreflang)}" href="${esc(baseUrl + alt.path)}" />`
      )
      .concat(
        `    <xhtml:link rel="alternate" hreflang="x-default" href="${esc(baseUrl + '/')}" />`
      )
      .join('\n');
    return `  <url>\n    <loc>${esc(loc)}</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>monthly</changefreq>\n    <priority>${langObj.path === '/' ? '1.0' : '0.8'}</priority>\n${links}\n  </url>`;
  })
  .join('\n');

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:xhtml="http://www.w3.org/1999/xhtml">
${sitemapUrls}
</urlset>
`;
fs.writeFileSync(path.join(DIST, 'sitemap.xml'), sitemap, 'utf8');

// Generate robots.txt
const robots = `User-agent: *
Allow: /

Sitemap: ${baseUrl}/sitemap.xml
`;
fs.writeFileSync(path.join(DIST, 'robots.txt'), robots, 'utf8');

// Generate lightweight 404.html
const notFoundHtml = `<!doctype html>
<html lang="es" data-theme="dark">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>404 | Dr. PC Venezuela</title>
  <link rel="stylesheet" href="/styles/main.css" />
</head>
<body style="min-height:100vh;display:grid;place-items:center;text-align:center;padding:2rem;">
  <main class="glass-card" style="padding:2.5rem;max-width:460px;">
    <h1 class="gradient-text" style="font-family:var(--font-display);font-size:3rem;margin:0;">404</h1>
    <p style="color:var(--text-muted);margin:0.75rem 0 1.5rem;">Página no encontrada. Vuelve al inicio de Dr. PC Venezuela en Palencia.</p>
    <a href="/" class="btn btn--primary">Ir al inicio</a>
  </main>
</body>
</html>
`;
fs.writeFileSync(path.join(DIST, '404.html'), notFoundHtml, 'utf8');

console.log(`Built ${site.languages.length} localized pages into dist/`);
