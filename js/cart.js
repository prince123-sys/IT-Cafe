// js/cart.js - Shopping cart page logic
// Uses global `products` from js/products.js and helpers from js/main.js

function renderCart() {
  const cart = getCart();
  const cartItemsDiv = document.getElementById('cart-items');
  const summaryDiv = document.getElementById('cart-summary');
  if (!cartItemsDiv || !summaryDiv) return;

  if (typeof products === 'undefined') {
    cartItemsDiv.innerHTML = '<div class="empty-cart"><p>Unable to load product data.</p></div>';
    return;
  }

  // Clean up any invalid/non-existent product IDs or invalid quantities
  let cleaned = false;
  const validEntries = [];
  for (const pid in cart) {
    const qty = parseInt(cart[pid], 10);
    const product = products.find(p => p.id === parseInt(pid, 10));
    if (!product || Number.isNaN(qty) || qty < 1) {
      delete cart[pid];
      cleaned = true;
    } else {
      validEntries.push({ product, quantity: qty });
    }
  }
  if (cleaned) saveCart(cart);

  if (validEntries.length === 0) {
    cartItemsDiv.innerHTML = `
      <div class="empty-cart">
        <i class="fas fa-shopping-basket"></i>
        <h3>Your cart is currently empty</h3>
        <p style="color:var(--muted);margin:0.5rem 0 1.5rem;">Looks like you haven't added any delicious food yet.</p>
        <a href="menu.html" class="btn primary">Explore Our Menu</a>
      </div>
    `;
    summaryDiv.style.display = 'none';
    summaryDiv.innerHTML = '';
    return;
  }

  summaryDiv.style.display = 'block';
  let subtotal = 0;

  let itemsHTML = `
    <div class="cart-items-header">
      <h3 style="margin:0;">Cart Items (${validEntries.reduce((acc, i) => acc + i.quantity, 0)})</h3>
      <button type="button" class="btn outline btn-sm" id="clear-cart-btn">
        <i class="fas fa-trash-alt"></i> Clear Cart
      </button>
    </div>
  `;

  validEntries.forEach(({ product, quantity }) => {
    const lineTotal = product.price * quantity;
    subtotal += lineTotal;
    itemsHTML += `
      <div class="cart-item">
        <div class="cart-item-info">
          <img src="${product.image}" alt="${product.name}" />
          <div>
            <h4 class="cart-item-title">${product.name}</h4>
            <p class="cart-item-price">${formatNPR(product.price)} each</p>
          </div>
        </div>
        <div class="cart-item-controls">
          <button type="button" class="qty-btn" data-id="${product.id}" data-action="decrease" aria-label="Decrease quantity">-</button>
          <span class="qty-value">${quantity}</span>
          <button type="button" class="qty-btn" data-id="${product.id}" data-action="increase" aria-label="Increase quantity">+</button>
          <div class="cart-item-subtotal">${formatNPR(lineTotal)}</div>
          <button type="button" class="remove-btn" data-id="${product.id}" title="Remove item" aria-label="Remove item">
            <i class="fas fa-trash"></i>
          </button>
        </div>
      </div>
    `;
  });

  cartItemsDiv.innerHTML = itemsHTML;

  const estimatedDelivery = 50;
  const estimatedTotal = subtotal + estimatedDelivery;

  summaryDiv.innerHTML = `
    <h3>Order Summary</h3>
    <div class="summary-row">
      <span>Subtotal</span>
      <strong>${formatNPR(subtotal)}</strong>
    </div>
    <div class="summary-row">
      <span>Home Delivery (Pickup: Free)</span>
      <strong>${formatNPR(estimatedDelivery)}</strong>
    </div>
    <div class="summary-row total">
      <span>Estimated Total</span>
      <span>${formatNPR(estimatedTotal)}</span>
    </div>
    <p style="font-size:0.8rem;color:var(--muted);margin-bottom:1.25rem;">
      Final delivery charge (NPR 50 for Home Delivery, NPR 0 for Pickup) is confirmed at checkout.
    </p>
    <a href="checkout.html" class="btn primary" style="width:100%;">
      Proceed to Checkout <i class="fas fa-arrow-right"></i>
    </a>
    <a href="menu.html" class="btn outline" style="width:100%;margin-top:0.75rem;">
      Continue Shopping
    </a>
  `;

  attachCartEvents();
}

function attachCartEvents() {
  const clearBtn = document.getElementById('clear-cart-btn');
  if (clearBtn) {
    clearBtn.addEventListener('click', () => {
      clearCartStorage();
      renderCart();
      showToast('Cart cleared');
    });
  }

  document.querySelectorAll('.qty-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.id;
      const action = btn.dataset.action;
      const cart = getCart();
      const current = parseInt(cart[id], 10) || 0;

      if (action === 'increase') {
        cart[id] = current + 1;
        showToast('Quantity updated');
      } else if (action === 'decrease') {
        if (current > 1) {
          cart[id] = current - 1;
          showToast('Quantity updated');
        } else {
          delete cart[id];
          showToast('Item removed from cart');
        }
      }
      saveCart(cart);
      renderCart();
    });
  });

  document.querySelectorAll('.remove-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.id;
      const cart = getCart();
      delete cart[id];
      saveCart(cart);
      renderCart();
      showToast('Item removed from cart');
    });
  });
}

document.addEventListener('DOMContentLoaded', () => {
  renderCart();
});
