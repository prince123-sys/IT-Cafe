// js/checkout.js - Checkout page validation and order creation
// Uses global `products` from js/products.js and helpers from js/main.js

let isSubmittingOrder = false;

function getSelectedDeliveryCard() {
  return document.querySelector('.delivery-options .card-select.active');
}

function toggleAddressFields() {
  const selected = getSelectedDeliveryCard();
  const isHome = !selected || selected.dataset.type === 'home';
  const addressGroup = document.getElementById('address-group');
  const cityGroup = document.getElementById('city-group');
  if (addressGroup) addressGroup.classList.toggle('hidden-field', !isHome);
  if (cityGroup) cityGroup.classList.toggle('hidden-field', !isHome);
}

function renderSummary() {
  const cart = getCart();
  const summaryDiv = document.getElementById('summary-items');
  const subtotalEl = document.getElementById('summary-subtotal');
  const deliveryEl = document.getElementById('summary-delivery');
  const totalEl = document.getElementById('summary-total');
  const deliveryMethodLabel = document.getElementById('summary-method');
  const proceedBtn = document.getElementById('proceed-payment');

  if (!summaryDiv || typeof products === 'undefined') return;

  summaryDiv.innerHTML = '';
  let subtotal = 0;
  let itemCount = 0;

  for (const pid in cart) {
    const qty = parseInt(cart[pid], 10);
    const product = products.find(p => p.id === parseInt(pid, 10));
    if (!product || Number.isNaN(qty) || qty < 1) continue;

    const lineTotal = product.price * qty;
    subtotal += lineTotal;
    itemCount += qty;

    const itemDiv = document.createElement('div');
    itemDiv.className = 'summary-item';
    itemDiv.innerHTML = `
      <span>${product.name} &times; ${qty}</span>
      <span>${formatNPR(lineTotal)}</span>
    `;
    summaryDiv.appendChild(itemDiv);
  }

  if (itemCount === 0) {
    summaryDiv.innerHTML = `
      <p style="color:var(--muted);margin-bottom:1rem;">
        Your cart is empty. <a href="menu.html" style="color:var(--secondary);font-weight:600;">Browse menu</a> to add items.
      </p>
    `;
    if (proceedBtn) proceedBtn.disabled = true;
  } else if (proceedBtn) {
    proceedBtn.disabled = false;
  }

  const selectedDelivery = getSelectedDeliveryCard();
  const charge = selectedDelivery ? parseInt(selectedDelivery.dataset.charge, 10) : 50;
  const methodText = selectedDelivery && selectedDelivery.dataset.type === 'pickup' ? 'Restaurant Pickup' : 'Home Delivery';
  const total = subtotal + (itemCount > 0 ? charge : 0);

  if (subtotalEl) subtotalEl.textContent = formatNPR(subtotal);
  if (deliveryEl) deliveryEl.textContent = formatNPR(itemCount > 0 ? charge : 0);
  if (totalEl) totalEl.textContent = formatNPR(total);
  if (deliveryMethodLabel) deliveryMethodLabel.textContent = methodText;

  window.checkoutData = { subtotal, deliveryCharge: charge, total };
}

function initDeliveryOptions() {
  const cards = document.querySelectorAll('.delivery-options .card-select');
  cards.forEach(card => {
    const radio = card.querySelector('input[type="radio"]');
    card.addEventListener('click', () => {
      cards.forEach(c => c.classList.remove('active'));
      card.classList.add('active');
      if (radio) radio.checked = true;
      toggleAddressFields();
      renderSummary();
    });
  });
  toggleAddressFields();
}

function validateForm() {
  let valid = true;

  function setError(id, message) {
    const errEl = document.getElementById(`error-${id}`);
    if (errEl) {
      errEl.textContent = message;
      errEl.style.display = 'block';
    }
    valid = false;
  }

  function clearError(id) {
    const errEl = document.getElementById(`error-${id}`);
    if (errEl) errEl.style.display = 'none';
  }

  const name = document.getElementById('full-name').value.trim();
  if (name.length < 2) setError('name', 'Please enter your full name');
  else clearError('name');

  const phone = document.getElementById('phone').value.trim();
  const nepalPhoneRegex = /^(?:\+?977[-\s]?)?9[678]\d{8}$/;
  if (!nepalPhoneRegex.test(phone)) {
    setError('phone', 'Enter a valid 10-digit Nepal mobile number (e.g., 98XXXXXXXX)');
  } else {
    clearError('phone');
  }

  const email = document.getElementById('email').value.trim();
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) setError('email', 'Please enter a valid email address');
  else clearError('email');

  const deliveryCard = getSelectedDeliveryCard();
  const isHomeDelivery = !deliveryCard || deliveryCard.dataset.type === 'home';

  if (isHomeDelivery) {
    const address = document.getElementById('address').value.trim();
    if (address.length < 5) setError('address', 'Complete delivery address is required for Home Delivery');
    else clearError('address');

    const city = document.getElementById('city').value.trim();
    if (city.length < 2) setError('city', 'City is required for Home Delivery');
    else clearError('city');
  } else {
    clearError('address');
    clearError('city');
  }

  if (!deliveryCard) {
    showToast('Please select a delivery method');
    valid = false;
  }

  const cart = getCart();
  if (Object.keys(cart).length === 0) {
    showToast('Your cart is empty');
    valid = false;
  }

  return valid;
}

function proceedToPayment() {
  if (isSubmittingOrder) return;
  if (!validateForm()) return;

  isSubmittingOrder = true;
  const proceedBtn = document.getElementById('proceed-payment');
  if (proceedBtn) proceedBtn.disabled = true;

  const deliveryCard = getSelectedDeliveryCard();
  const deliveryType = deliveryCard.dataset.type;
  const deliveryCharge = parseInt(deliveryCard.dataset.charge, 10);

  const customer = {
    fullName: document.getElementById('full-name').value.trim(),
    phone: document.getElementById('phone').value.trim(),
    email: document.getElementById('email').value.trim(),
    address: deliveryType === 'home' ? document.getElementById('address').value.trim() : 'Restaurant Pickup (IT Cafe)',
    city: deliveryType === 'home' ? document.getElementById('city').value.trim() : 'Pickup',
    instructions: document.getElementById('instructions').value.trim(),
  };

  const cart = getCart();
  const items = [];
  for (const pid in cart) {
    const qty = parseInt(cart[pid], 10);
    const product = products.find(p => p.id === parseInt(pid, 10));
    if (!product || Number.isNaN(qty) || qty < 1) continue;
    items.push({ id: product.id, name: product.name, price: product.price, quantity: qty });
  }

  if (items.length === 0) {
    isSubmittingOrder = false;
    if (proceedBtn) proceedBtn.disabled = false;
    showToast('Your cart is empty');
    return;
  }

  const order = {
    id: 'ITC-' + Date.now().toString().slice(-6) + Math.floor(10 + Math.random() * 90),
    date: new Date().toISOString(),
    customer,
    delivery: {
      type: deliveryType,
      charge: deliveryCharge,
    },
    items,
    subtotal: window.checkoutData.subtotal,
    total: window.checkoutData.total,
    status: 'Order Placed',
    statusIndex: 0,
  };

  localStorage.setItem('pendingOrder', JSON.stringify(order));
  window.location.href = 'payment.html';
}

document.addEventListener('DOMContentLoaded', () => {
  initDeliveryOptions();
  renderSummary();
  const proceedBtn = document.getElementById('proceed-payment');
  if (proceedBtn) proceedBtn.addEventListener('click', proceedToPayment);
});
