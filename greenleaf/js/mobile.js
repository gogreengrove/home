/**
 * THE GREEN LEAF — mobile.js
 * Wires up the mobile slide-in drawer and the bottom navigation bar.
 * Loads after all other scripts.
 */
(function () {
  // Sync cart overlay hidden attr (legacy)
  const co = document.getElementById('cart-overlay');
  if (co) co.removeAttribute('hidden');

  // ── Mobile drawer ─────────────────────────────────────────
  const drawer = document.getElementById('mobile-drawer');
  const scrim = document.getElementById('mobile-drawer-scrim');
  const hamburger = document.getElementById('nav-hamburger');
  const closeBtn = document.getElementById('mdrawer-close');
  const drawerCart = document.getElementById('mdrawer-cart');
  const bnavMenu = document.getElementById('bnav-menu');
  const bnavCart = document.getElementById('bnav-cart');

  function openDrawer() {
    drawer.classList.add('open');
    scrim.classList.add('open');
    drawer.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    if (hamburger) hamburger.setAttribute('aria-expanded', 'true');
  }
  function closeDrawer() {
    drawer.classList.remove('open');
    scrim.classList.remove('open');
    drawer.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    if (hamburger) hamburger.setAttribute('aria-expanded', 'false');
  }

  if (hamburger) hamburger.addEventListener('click', (e) => { e.preventDefault(); openDrawer(); });
  if (bnavMenu) bnavMenu.addEventListener('click', openDrawer);
  if (closeBtn) closeBtn.addEventListener('click', closeDrawer);
  if (scrim) scrim.addEventListener('click', closeDrawer);

  // Close drawer on link tap (after smooth-scroll handler runs)
  document.querySelectorAll('[data-mdrawer-link]').forEach((a) => {
    a.addEventListener('click', () => setTimeout(closeDrawer, 60));
  });

  // Drawer cart button
  if (drawerCart) {
    drawerCart.addEventListener('click', () => {
      closeDrawer();
      const cd = document.getElementById('cart-drawer');
      if (cd) {
        cd.classList.add('open');
        document.getElementById('cart-overlay').classList.add('open');
        document.body.style.overflow = 'hidden';
      }
    });
  }

  // Bottom nav cart button
  if (bnavCart) {
    bnavCart.addEventListener('click', () => {
      const cd = document.getElementById('cart-drawer');
      if (cd) {
        cd.classList.add('open');
        document.getElementById('cart-overlay').classList.add('open');
        document.body.style.overflow = 'hidden';
      }
    });
  }

  // Mode pills (purely cosmetic — single visual state)
  document.querySelectorAll('.mdrawer-mode-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.mdrawer-mode-btn').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
    });
  });

  // Bottom-nav active state is now driven by router.js (route changes).

  // ── Sync cart count into drawer + bottom nav ──────────────
  function syncCartBadge() {
    const src = document.getElementById('cart-count');
    if (!src) return;
    const n = src.textContent || '0';
    const visible = src.classList.contains('visible') || (parseInt(n, 10) > 0);
    [document.getElementById('mdrawer-cart-count'), document.getElementById('bnav-cart-count')].forEach((el) => {
      if (!el) return;
      el.textContent = n;
      el.classList.toggle('visible', visible);
    });
  }
  // Watch for changes on the canonical cart-count node
  const target = document.getElementById('cart-count');
  if (target) {
    new MutationObserver(syncCartBadge).observe(target, {
      childList: true, characterData: true, subtree: true, attributes: true,
    });
    syncCartBadge();
  }

  // ── Esc to close drawer ───────────────────────────────────
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && drawer && drawer.classList.contains('open')) closeDrawer();
  });
})();
