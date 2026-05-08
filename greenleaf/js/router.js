/**
 * THE GREEN LEAF — router.js
 * Tiny hash-based router that swaps full pages.
 * Routes: #/home  #/menu  #/why  #/about
 */
(function () {
  const ROUTES = ['home', 'menu', 'why', 'about'];
  const DEFAULT = 'home';

  function currentRoute() {
    const h = (location.hash || '').replace(/^#\/?/, '').split('?')[0];
    return ROUTES.includes(h) ? h : DEFAULT;
  }

  function show(route) {
    document.querySelectorAll('.page').forEach((p) => {
      p.classList.toggle('page-active', p.dataset.page === route);
    });
    // Update active states on every route-aware link
    document.querySelectorAll('[data-route]').forEach((el) => {
      el.classList.toggle('active', el.dataset.route === route);
    });
    // Sync bottom nav
    document.querySelectorAll('.bnav-btn[data-bnav]').forEach((b) => {
      b.classList.toggle('active', b.dataset.bnav === route);
    });
    // Close drawer on route change
    const drawer = document.getElementById('mobile-drawer');
    const scrim = document.getElementById('mobile-drawer-scrim');
    if (drawer && drawer.classList.contains('open')) {
      drawer.classList.remove('open');
      scrim && scrim.classList.remove('open');
      document.body.style.overflow = '';
    }
    // Scroll to top on page change
    window.scrollTo({ top: 0, behavior: 'instant' in window ? 'instant' : 'auto' });
  }

  function go(route) {
    if (!ROUTES.includes(route)) route = DEFAULT;
    if (location.hash !== '#/' + route) location.hash = '#/' + route;
    else show(route);
  }

  window.addEventListener('hashchange', () => show(currentRoute()));

  document.addEventListener('DOMContentLoaded', () => {
    // Normalise legacy hashes (#hero, #menu, #about, #benefits)
    const legacy = { '#hero': '#/home', '#menu': '#/menu', '#about': '#/about', '#benefits': '#/why' };
    if (legacy[location.hash]) location.hash = legacy[location.hash];
    show(currentRoute());

    // Intercept clicks on internal anchor links so we don't smooth-scroll across pages
    document.body.addEventListener('click', (e) => {
      const a = e.target.closest('a[href^="#"]');
      if (!a) return;
      const href = a.getAttribute('href');
      // Direct route link — let hashchange handle it
      if (/^#\/(home|menu|why|about)$/.test(href)) return;
      // Legacy intra-page anchor → map to a route
      const map = { '#hero': 'home', '#menu': 'menu', '#about': 'about', '#benefits': 'why', '#intro': 'home' };
      if (map[href]) {
        e.preventDefault();
        go(map[href]);
      }
    });
  });

  window.GLRouter = { go, currentRoute };
})();
