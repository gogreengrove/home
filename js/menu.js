/**
 * THE GREEN LEAF — menu.js
 * Menu rendering, category filtering, and search
 */

const MenuRenderer = (() => {
  let _state = null;
  let _activeCategory = 'all';
  let _searchQuery = '';

  // ── Init ─────────────────────────────────────────────────────
  function init(appState) {
    _state = appState;
    renderCategoryTabs();
    renderMenuItems();
    bindEvents();
    // Re-render on cart changes to update button states
    Cart.onChange(() => updateAddButtons());
  }

  // ── Category Tabs (mobile row + desktop sidebar) ─────────────
  function renderCategoryTabs() {
    const { categories } = _state.menu;
    const uiLabels = _state.ui.menu;
    const allTab = (cls, sel) => `
      <button class="${cls}${sel ? ' active' : ''}" data-category="all" role="tab" aria-selected="${sel}">
        <span class="tab-icon">🍽️</span><span class="tab-label">${uiLabels.allCategories}</span>
      </button>`;
    const itemTab = (cls, cat, sel) => `
      <button class="${cls}${sel ? ' active' : ''}" data-category="${cat.id}" role="tab" aria-selected="${sel}">
        <span class="tab-icon">${cat.icon}</span><span class="tab-label">${cat.label}</span>
      </button>`;
    const pill = document.getElementById('category-tabs');
    if (pill) pill.innerHTML = allTab('tab-btn', _activeCategory === 'all') +
      categories.map(c => itemTab('tab-btn', c, _activeCategory === c.id)).join('');
    const side = document.getElementById('category-sidebar');
    if (side) side.innerHTML = allTab('cat-side-btn', _activeCategory === 'all') +
      categories.map(c => itemTab('cat-side-btn', c, _activeCategory === c.id)).join('');
  }
  function setCategory(id) {
    _activeCategory = id;
    document.querySelectorAll('#category-tabs .tab-btn, #category-sidebar .cat-side-btn').forEach(b => {
      const on = b.dataset.category === id;
      b.classList.toggle('active', on);
      b.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    renderMenuItems();
  }

  // ── Filtered Items ────────────────────────────────────────────
  function getFilteredItems() {
    return _state.menu.items.filter(item => {
      const matchCat = _activeCategory === 'all' || item.category === _activeCategory;
      const q = _searchQuery.toLowerCase().trim();
      const matchQ = !q ||
        item.name.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        (item.tags || []).some(t => t.includes(q));
      return matchCat && matchQ;
    });
  }

  // ── Menu Grid ─────────────────────────────────────────────────
  function renderMenuItems() {
    const grid = document.getElementById('menu-grid');
    if (!grid) return;

    const items = getFilteredItems();
    const sym = _state.config.business.currencySymbol;
    const ui  = _state.ui.menu;

    if (items.length === 0) {
      grid.innerHTML = `
        <div class="menu-empty">
          <span>🔍</span>
          <p>${ui.emptySearch}</p>
        </div>`;
      return;
    }

    grid.innerHTML = items.map(item => {
      const inCart = Cart.hasItem(item.id);
      return `
        <div class="menu-card fade-up" data-item-id="${item.id}">
          <div class="menu-card-img-wrap">
            <img class="menu-card-img" src="${item.image}" alt="${item.name}" loading="lazy"
                 onerror="this.src='https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=400&q=80'">
            <span class="menu-card-badge">${ui.vegBadge}</span>
          </div>
          <div class="menu-card-body">
            <h3 class="menu-card-name">${item.name}</h3>
            <p class="menu-card-desc">${item.description}</p>
            <div class="menu-card-footer">
              <span class="menu-card-price">${sym}${item.price}</span>
              <button class="add-to-cart-btn ${inCart ? 'in-cart' : ''}"
                      data-item-id="${item.id}"
                      aria-label="Add ${item.name} to cart">
                ${inCart ? `<span class="add-label">${ui.addedToCart || 'Added'}</span> ✓` : `<span class="add-icon">+</span> <span class="add-label">${ui.addToCart || 'Add'}</span>`}
              </button>
            </div>
          </div>
        </div>`;
    }).join('');

    // Re-attach scroll animations
    initCardAnimations();
  }

  function initCardAnimations() {
    const obs = new IntersectionObserver((entries) => {
      entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('visible'); });
    }, { threshold: 0.08 });
    document.querySelectorAll('.menu-card.fade-up').forEach(el => obs.observe(el));
  }

  function updateAddButtons() {
    const ui = _state.ui.menu;
    document.querySelectorAll('.add-to-cart-btn').forEach(btn => {
      const id = btn.dataset.itemId;
      const inCart = Cart.hasItem(id);
      btn.classList.toggle('in-cart', inCart);
      btn.innerHTML = inCart ? `<span class=\"add-label\">${ui.addedToCart || 'Added'}</span> ✓` : `<span class=\"add-icon\">+</span> <span class=\"add-label\">${ui.addToCart || 'Add'}</span>`;
    });
  }

  // ── Event Binding ──────────────────────────────────────────
  function bindEvents() {
    // Category tabs (mobile row + desktop sidebar)
    document.body.addEventListener('click', (e) => {
      const btn = e.target.closest('#category-tabs .tab-btn, #category-sidebar .cat-side-btn');
      if (!btn) return;
      setCategory(btn.dataset.category);
    });

    // Search
    const search = document.getElementById('menu-search');
    if (search) {
      let debounce;
      search.addEventListener('input', (e) => {
        clearTimeout(debounce);
        debounce = setTimeout(() => {
          _searchQuery = e.target.value;
          renderMenuItems();
        }, 250);
      });
    }

    // Add to cart (delegated)
    const grid = document.getElementById('menu-grid');
    if (grid) {
      grid.addEventListener('click', (e) => {
        const btn = e.target.closest('.add-to-cart-btn');
        if (!btn) return;
        const id = btn.dataset.itemId;
        const item = _state.menu.items.find(i => i.id === id);
        if (item) Cart.addItem(item);
      });
    }
  }

  return { init };
})();
