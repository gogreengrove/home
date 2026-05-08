/**
 * THE GREEN LEAF — navbar.js
 * Sticky navbar, scroll effects, mobile menu, active links
 */

const Navbar = (() => {
  function init() {
    const navbar   = document.getElementById('navbar');
    const hamburger = document.getElementById('nav-hamburger');
    const mobileNav = document.getElementById('mobile-nav');

    // Scroll shadow
    window.addEventListener('scroll', () => {
      navbar.classList.toggle('scrolled', window.scrollY > 20);
      updateActiveLink();
    }, { passive: true });

    // Mobile toggle
    if (hamburger && mobileNav) {
      hamburger.addEventListener('click', () => {
        mobileNav.classList.toggle('open');
        const isOpen = mobileNav.classList.contains('open');
        hamburger.setAttribute('aria-expanded', isOpen);
      });
    }

    // Smooth scroll for all anchor links
    document.querySelectorAll('a[href^="#"]').forEach(link => {
      link.addEventListener('click', (e) => {
        const href = link.getAttribute('href');
        if (href === '#') return;
        const target = document.querySelector(href);
        if (target) {
          e.preventDefault();
          target.scrollIntoView({ behavior: 'smooth', block: 'start' });
          // close mobile nav
          if (mobileNav) mobileNav.classList.remove('open');
        }
      });
    });
  }

  function updateActiveLink() {
    const sections = ['hero', 'menu', 'about'];
    const scrollY = window.scrollY + 100;
    let current = '';

    sections.forEach(id => {
      const el = document.getElementById(id);
      if (el && el.offsetTop <= scrollY) current = id;
    });

    document.querySelectorAll('.nav-links a, .mobile-nav a').forEach(link => {
      const href = link.getAttribute('href');
      link.classList.toggle('active', href === `#${current}` || (current === 'hero' && href === '#hero'));
    });
  }

  return { init };
})();

/**
 * THE GREEN LEAF — about.js
 * Renders the about / contact section with map
 */

const AboutRenderer = (() => {
  function init({ config }) {
    const b = config.business;

    // Phone link
    const phoneEl = document.getElementById('about-phone-value');
    if (phoneEl) {
      phoneEl.innerHTML = `<a href="tel:${b.phone.replace(/\s/g,'')}">${b.phone}</a>`;
    }

    // Maps link
    const mapsLinkEl = document.getElementById('about-maps-link');
    if (mapsLinkEl) {
      mapsLinkEl.href = b.googleMapsUrl;
      mapsLinkEl.target = '_blank';
      mapsLinkEl.rel = 'noopener noreferrer';
    }

    // Map iframe / placeholder
    renderMap(b);
  }

  function renderMap(b) {
    const mapEl = document.getElementById('about-map');
    if (!mapEl) return;

    // Use a placeholder with link (embed needs API key for production)
    mapEl.innerHTML = `
      <div class="map-placeholder">
        <span class="map-icon">📍</span>
        <p><strong>${b.address}</strong></p>
        <a href="${b.googleMapsUrl}" target="_blank" rel="noopener noreferrer">
          Open in Google Maps →
        </a>
      </div>`;
  }

  return { init };
})();
