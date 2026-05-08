/**
 * THE GREEN LEAF — checkout.js
 * Order flow: summary, UPI QR, WhatsApp confirmation
 */

const Checkout = (() => {
  let _state = null;
  let _currentOrderId = null;

  // ── Init ─────────────────────────────────────────────────────
  function init(appState) {
    _state = appState;
    bindEvents();
  }

  // ── Order ID ──────────────────────────────────────────────────
  function generateOrderId() {
    const ts = Date.now().toString(36).toUpperCase();
    const rand = Math.random().toString(36).substring(2, 5).toUpperCase();
    return `GL-${ts}-${rand}`;
  }

  // ── UPI Link ──────────────────────────────────────────────────
  function buildUPILink(orderId, total) {
    const { upiId, name, currencySymbol } = _state.config.business;
    const cartItems = Cart.getCart();
    const orderNote = buildOrderNote(cartItems, orderId, total);
    const params = new URLSearchParams({
      pa:  upiId,
      pn:  name,
      am:  total.toString(),
      cu:  'INR',
      tn:  orderNote
    });
    return `upi://pay?${params.toString()}`;
  }

  function buildOrderNote(cartItems, orderId, total) {
    const lines = cartItems.map(i => `${i.name}(x${i.qty})`).join(', ');
    return `Order ${orderId}: ${lines}. Total: INR ${total}`;
  }

  // ── WhatsApp Message ──────────────────────────────────────────
  function buildWhatsAppURL(orderId, total) {
    const { whatsappNumber, name, currencySymbol } = _state.config.business;
    const cartItems = Cart.getCart();

    let msg = `🌿 *New Order — ${name}*\n\n`;
    msg += `📋 *Order ID:* ${orderId}\n`;
    msg += `━━━━━━━━━━━━━━━━━━━\n`;
    msg += `*Items Ordered:*\n`;
    cartItems.forEach(item => {
      const lineTotal = item.price * item.qty;
      msg += `• ${item.name}\n  Qty: ${item.qty}  ×  ${currencySymbol}${item.price}  =  ${currencySymbol}${lineTotal}\n`;
    });
    msg += `━━━━━━━━━━━━━━━━━━━\n`;
    msg += `💰 *Total Amount: ${currencySymbol}${total}*\n\n`;
    msg += `✅ *Payment:* Please complete UPI payment of ${currencySymbol}${total} to confirm your order.\n`;
    msg += `📌 Use Order ID *${orderId}* as the payment note.\n\n`;
    msg += `Thank you for ordering from ${name}! 🙏`;

    return `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(msg)}`;
  }

  // ── QR Code Generation ────────────────────────────────────────
  function generateQRCode(link) {
    const qrEl = document.getElementById('qr-code');
    if (!qrEl) return;
    qrEl.innerHTML = '';

    if (typeof QRCode === 'undefined') {
      qrEl.innerHTML = `
        <div style="width:160px;height:160px;background:#f3f4f6;border-radius:8px;display:flex;align-items:center;justify-content:center;font-size:0.8rem;color:#6b7280;text-align:center;padding:1rem;">
          QR Code<br>(open UPI app directly)
        </div>`;
      return;
    }

    new QRCode(qrEl, {
      text: link,
      width:  160,
      height: 160,
      colorDark:  '#2D4A32',
      colorLight: '#FDFAF5',
      correctLevel: QRCode.CorrectLevel.M
    });
  }

  // ── Render Checkout Modal ─────────────────────────────────────
  function open() {
    const cartItems = Cart.getCart();
    if (!cartItems.length) return;

    _currentOrderId = generateOrderId();
    const total     = Cart.getTotal();
    const sym       = _state.config.business.currencySymbol;
    const uiT       = _state.ui.checkout;

    // Order ID
    setInner('checkout-order-id', `${uiT.orderIdLabel}: ${_currentOrderId}`);
    setInner('checkout-total-amount', `${sym}${total}`);

    // Items list
    const itemsEl = document.getElementById('checkout-items');
    if (itemsEl) {
      itemsEl.innerHTML = cartItems.map(item => `
        <div class="checkout-item">
          <div>
            <div class="checkout-item-name">${item.name}</div>
            <div class="checkout-item-detail">Qty: ${item.qty} × ${sym}${item.price}</div>
          </div>
          <div class="checkout-item-total">${sym}${item.price * item.qty}</div>
        </div>`).join('');
    }

    // UPI / WhatsApp buttons
    const upiLink = buildUPILink(_currentOrderId, total);
    const waLink  = buildWhatsAppURL(_currentOrderId, total);

    const upiBtn = document.getElementById('btn-upi');
    const waBtn  = document.getElementById('btn-whatsapp');
    if (upiBtn) upiBtn.href = upiLink;
    if (waBtn)  waBtn.href  = waLink;

    // QR Code
    generateQRCode(upiLink);

    // Show modal
    const overlay = document.getElementById('checkout-overlay');
    if (overlay) {
      overlay.classList.add('open');
      document.body.style.overflow = 'hidden';
    }
  }

  function close() {
    const overlay = document.getElementById('checkout-overlay');
    if (overlay) {
      overlay.classList.remove('open');
      document.body.style.overflow = '';
    }
  }

  // ── Event Binding ──────────────────────────────────────────
  function bindEvents() {
    const overlay = document.getElementById('checkout-overlay');
    const backBtn = document.getElementById('checkout-back-btn');

    if (backBtn) backBtn.addEventListener('click', close);
    if (overlay) overlay.addEventListener('click', (e) => {
      if (e.target === overlay) close();
    });

    // WhatsApp click: optional cart clear after confirm
    const waBtn = document.getElementById('btn-whatsapp');
    if (waBtn) {
      waBtn.addEventListener('click', () => {
        setTimeout(() => {
          if (confirm('Order sent via WhatsApp! Clear your cart?')) {
            Cart.clearCart();
            close();
          }
        }, 500);
      });
    }
  }

  function setInner(id, html) {
    const el = document.getElementById(id);
    if (el) el.innerHTML = html;
  }

  return { init, open, close };
})();
