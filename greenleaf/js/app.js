/**
 * THE GREEN LEAF — app.js
 * Core application bootstrap: loads all JSON data and initialises modules
 */

const App = (() => {
  // ── State ───────────────────────────────────────────────────
  const state = {
    config: null,
    menu: null,
    ui: null,
    ready: false
  };

  // ── Data Loading ────────────────────────────────────────────
  const DATA_FILES = {
    config: './data/config.json',
    menu:   './data/menu.json',
    ui:     './data/ui.json'
  };

  async function fetchJSON(url) {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`Failed to load ${url}: ${res.status}`);
    return res.json();
  }

  async function loadAllData() {
    const [config, menu, ui] = await Promise.all([
      fetchJSON(DATA_FILES.config),
      fetchJSON(DATA_FILES.menu),
      fetchJSON(DATA_FILES.ui)
    ]);
    state.config = config;
    state.menu   = menu;
    state.ui     = ui;
    state.ready  = true;
  }

  // ── Bootstrap ───────────────────────────────────────────────
  async function init() {
    try {
      await loadAllData();
      // Initialise all modules in order
      UI.init(state);
      Cart.init(state);
      MenuRenderer.init(state);
      Checkout.init(state);
      Navbar.init(state);
      AboutRenderer.init(state);
      // Hide loader, show content
      document.getElementById('app-loader').classList.add('hidden');
      document.getElementById('main-content').classList.add('visible');
      // Start intersection observer for animations
      initScrollAnimations();
    } catch (err) {
      console.error('App init error:', err);
      document.getElementById('app-loader').innerHTML =
        `<div style="color:#f87171;font-family:monospace;text-align:center;padding:2rem">
          <p style="font-size:2rem">⚠️</p>
          <p>Failed to load app data.</p>
          <p style="font-size:0.8rem;opacity:0.7;margin-top:0.5rem">${err.message}</p>
        </div>`;
    }
  }

  function initScrollAnimations() {
    const els = document.querySelectorAll('.fade-up');
    const obs = new IntersectionObserver((entries) => {
      entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('visible'); });
    }, { threshold: 0.12 });
    els.forEach(el => obs.observe(el));
  }

  // ── Public API ──────────────────────────────────────────────
  return { init, getState: () => state };
})();

document.addEventListener('DOMContentLoaded', App.init);
