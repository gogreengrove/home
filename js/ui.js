/**
 * THE GREEN LEAF — ui.js
 * Renders all static UI text and business info from JSON data
 */

const UI = (() => {
  function init({ config, ui }) {
    const b = config.business;
    const t = ui;

    // ── Document title ────────────────────────────────────────
    document.title = `${b.name} — ${b.tagline}`;

    // ── Navbar ────────────────────────────────────────────────
    setInner('nav-logo-name', b.name);
    setInner('nav-tagline', b.tagline);
    setInner('nav-link-home', t.nav.home);
    setInner('nav-link-menu', t.nav.menu);
    setInner('nav-link-about', t.nav.about);
    setInner('nav-cart-label', t.nav.cart);

    // ── Hero ──────────────────────────────────────────────────
    setInner('hero-badge', t.hero.badge);
    setInner('hero-title-main', t.hero.headline);
    setInner('hero-title-accent', t.hero.headlineAccent);
    setInner('hero-subtitle', t.hero.subtext);
    setInner('hero-cta-primary', t.hero.ctaPrimary);
    setInner('hero-cta-secondary', t.hero.ctaSecondary);

    // ── Intro ─────────────────────────────────────────────────
    setInner('intro-label', t.intro.sectionLabel);
    setInner('intro-heading', t.intro.heading);
    setInner('intro-body', t.intro.body);

    // ── Benefits ──────────────────────────────────────────────
    setInner('benefits-label', t.benefits.sectionLabel);
    setInner('benefits-heading', t.benefits.heading);
    setInner('benefits-heading-accent', t.benefits.headingAccent);
    renderBenefits(t.benefits.items);

    // ── Menu ──────────────────────────────────────────────────
    setInner('menu-label', t.menu.sectionLabel);
    setInner('menu-heading', t.menu.heading);
    setInner('menu-heading-accent', t.menu.headingAccent);
    setAttribute('menu-search', 'placeholder', t.menu.searchPlaceholder);

    // ── About ─────────────────────────────────────────────────
    setInner('about-label', t.about.sectionLabel);
    setInner('about-heading', t.about.heading);
    setInner('about-heading-accent', t.about.headingAccent);
    setInner('about-story', t.about.story);
    setInner('about-contact-title', t.about.contactHeading);
    setInner('about-location-label', t.about.locationLabel);
    setInner('about-phone-label', t.about.phoneLabel);
    setInner('about-location-value', b.address);
    setInner('about-phone-value', b.phone);
    setAttribute('about-maps-link', 'href', b.googleMapsUrl);
    const mapsLink = document.getElementById('about-maps-link');
    if (mapsLink) mapsLink.textContent = 'Open in Google Maps →';

    // ── Footer ────────────────────────────────────────────────
    setInner('footer-brand-name', b.name);
    setInner('footer-tagline', t.footer.tagline);
    setInner('footer-copy', t.footer.copyright);
  }

  function renderBenefits(items) {
    const grid = document.getElementById('benefits-grid');
    if (!grid) return;
    grid.innerHTML = items.map((item, i) => `
      <div class="benefit-card fade-up" style="transition-delay:${i * 0.1}s">
        <span class="benefit-icon">${item.icon}</span>
        <h3 class="benefit-title">${item.title}</h3>
        <p class="benefit-desc">${item.description}</p>
      </div>
    `).join('');
  }

  // ── Helpers ───────────────────────────────────────────────────
  function setInner(id, html) {
    const el = document.getElementById(id);
    if (el) el.innerHTML = html;
  }
  function setAttribute(id, attr, val) {
    const el = document.getElementById(id);
    if (el) el.setAttribute(attr, val);
  }

  return { init };
})();
