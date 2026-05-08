/**
 * THE GREEN LEAF — cart.js
 * Cart state management with localStorage persistence
 */

const Cart = (() => {
  const STORAGE_KEY = 'greenleaf_cart';
  let _state = { config: null, ui: null };
  let _cart = [];         // [{ id, name, price, image, qty }]
  let _onChangeCallbacks = [];

  // ── Init ─────────────────────────────────────────────────────
  function init(appState) {
    _state = appState;
    _cart  = loadFromStorage();
    bindEvents();
    renderCart();
    updateCartBadge();
  }

  // ── Storage ───────────────────────────────────────────────────
  function loadFromStorage() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
    } catch { return []; }
  }
  function saveToStorage() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(_cart));
  }

  // ── Cart Operations ───────────────────────────────────────────
  function addItem(item) {
    const existing = _cart.find(c => c.id === item.id);
    if (existing) {
      existing.qty++;
    } else {
      _cart.push({ id: item.id, name: item.name, price: item.price, image: item.image, qty: 1 });
    }
    saveToStorage();
    notifyChange();
    renderCart();
    updateCartBadge();
    showToast(`${item.name} added to cart 🌿`);
  }

  function removeItem(itemId) {
    _cart = _cart.filter(c => c.id !== itemId);
    saveToStorage();
    notifyChange();
    renderCart();
    updateCartBadge();
  }

  function updateQty(itemId, delta) {
    const item = _cart.find(c => c.id === itemId);
    if (!item) return;
    item.qty += delta;
    if (item.qty <= 0) removeItem(itemId);
    else {
      saveToStorage();
      notifyChange();
      renderCart();
      updateCartBadge();
    }
  }

  function clearCart() {
    _cart = [];
    saveToStorage();
    notifyChange();
    renderCart();
    updateCartBadge();
  }

  // ── Computed ──────────────────────────────────────────────────
  function getTotal() {
    return _cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  }
  function getTotalItems() {
    return _cart.reduce((sum, item) => sum + item.qty, 0);
  }
  function getCart() { return [..._cart]; }
  function hasItem(id) { return _cart.some(c => c.id === id); }
  function isEmpty() { return _cart.length === 0; }

  // ── Render ─────────────────────────────────────────────────
  function renderCart() {
    const itemsEl  = document.getElementById('cart-items');
    const emptyEl  = document.getElementById('cart-empty');
    const footerEl = document.getElementById('cart-footer');
    if (!itemsEl) return;

    if (isEmpty()) {
      itemsEl.innerHTML = '';
      if (emptyEl) emptyEl.style.display = 'flex';
      if (footerEl) footerEl.style.display = 'none';
      return;
    }

    if (emptyEl) emptyEl.style.display = 'none';
    if (footerEl) footerEl.style.display = 'block';

    const sym = _state.config?.business?.currencySymbol || '₹';
    itemsEl.innerHTML = _cart.map(item => `
      <div class="cart-item" data-id="${item.id}">
        <img src="${item.image}" alt="${item.name}" class="cart-item-img" loading="lazy"
             onerror="this.src='https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=100&q=60'">
        <div class="cart-item-info">
          <div class="cart-item-name">${item.name}</div>
          <div class="cart-item-price">${sym}${item.price} each</div>
        </div>
        <div class="cart-item-controls">
          <button class="qty-btn" data-action="dec" data-id="${item.id}" aria-label="Decrease">−</button>
          <span class="qty-num">${item.qty}</span>
          <button class="qty-btn" data-action="inc" data-id="${item.id}" aria-label="Increase">+</button>
          <button class="cart-item-remove" data-id="${item.id}" aria-label="Remove">✕</button>
        </div>
      </div>
    `).join('');

    // Totals
    const subtotal = getTotal();
    const el = id => document.getElementById(id);
    if (el('cart-subtotal')) el('cart-subtotal').textContent = `${sym}${subtotal}`;
    if (el('cart-total'))    el('cart-total').textContent    = `${sym}${subtotal}`;
  }

  function updateCartBadge() {
    const badge = document.getElementById('cart-count');
    if (!badge) return;
    const count = getTotalItems();
    badge.textContent = count;
    badge.classList.toggle('visible', count > 0);
  }

  // ── Event Binding ──────────────────────────────────────────
  function bindEvents() {
    // Cart drawer open/close
    const cartBtn = document.getElementById('cart-toggle-btn');
    const overlay  = document.getElementById('cart-overlay');
    const drawer   = document.getElementById('cart-drawer');
    const closeBtn = document.getElementById('cart-close-btn');

    function openCart() {
      overlay.classList.add('open');
      drawer.classList.add('open');
      document.body.style.overflow = 'hidden';
    }
    function closeCart() {
      overlay.classList.remove('open');
      drawer.classList.remove('open');
      document.body.style.overflow = '';
    }

    if (cartBtn) cartBtn.addEventListener('click', openCart);
    if (closeBtn) closeBtn.addEventListener('click', closeCart);
    if (overlay) overlay.addEventListener('click', (e) => {
      if (e.target === overlay) closeCart();
    });

    // Cart item controls (delegated)
    const itemsEl = document.getElementById('cart-items');
    if (itemsEl) {
      itemsEl.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-action],[data-id]');
        if (!btn) return;
        const id = btn.dataset.id;
        const action = btn.dataset.action;
        if (action === 'inc') updateQty(id, +1);
        else if (action === 'dec') updateQty(id, -1);
        else if (btn.classList.contains('cart-item-remove')) removeItem(id);
      });
    }

    // Clear cart
    const clearBtn = document.getElementById('cart-clear-btn');
    if (clearBtn) clearBtn.addEventListener('click', () => {
      if (_cart.length === 0) return;
      if (confirm('Clear your entire cart?')) clearCart();
    });

    // Place order
    const orderBtn = document.getElementById('cart-order-btn');
    if (orderBtn) orderBtn.addEventListener('click', () => {
      if (isEmpty()) { showToast('Your cart is empty!', 'error'); return; }
      closeCart();
      Checkout.open();
    });
  }

  // ── Change notifications ───────────────────────────────────
  function onChange(cb) { _onChangeCallbacks.push(cb); }
  function notifyChange() { _onChangeCallbacks.forEach(cb => cb(_cart)); }

  // ── Public API ─────────────────────────────────────────────
  return { init, addItem, removeItem, updateQty, clearCart, getTotal, getTotalItems, getCart, hasItem, isEmpty, onChange };
})();

// ── Toast utility ─────────────────────────────────────────────
function showToast(msg, type = 'success') {
  const container = document.getElementById('toast-container');
  if (!container) return;
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.textContent = msg;
  container.appendChild(toast);
  setTimeout(() => { toast.style.opacity = '0'; toast.style.transform = 'translateX(20px)'; toast.style.transition = '0.3s'; }, 2200);
  setTimeout(() => toast.remove(), 2500);
}
