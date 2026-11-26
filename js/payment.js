// js/payment.js - Payment method selection and simulated frontend payment workflow
// Ready for future backend payment gateway integration (eSewa, Khalti, Fonepay)

let isProcessingPayment = false;

function getPendingOrder() {
  return safeParseJSON('pendingOrder', null);
}

function renderOrderSummary() {
  const order = getPendingOrder();
  const summaryDiv = document.getElementById('summary-items');
  const payBtn = document.getElementById('pay-now');

  if (!order) {
    if (summaryDiv) {
      summaryDiv.innerHTML = `
        <p style="color:var(--muted);">No pending order found. Please complete checkout first.</p>
        <a href="checkout.html" class="btn outline btn-sm" style="margin-top:0.75rem;">Go to Checkout</a>
      `;
    }
    if (payBtn) payBtn.disabled = true;
    return;
  }

  summaryDiv.innerHTML = '';
  order.items.forEach(item => {
    const line = document.createElement('div');
    line.className = 'summary-item';
    line.innerHTML = `<span>${item.name} &times; ${item.quantity}</span><span>${formatNPR(item.price * item.quantity)}</span>`;
    summaryDiv.appendChild(line);
  });

  const subtotalEl = document.getElementById('summary-subtotal');
  const deliveryEl = document.getElementById('summary-delivery');
  const totalEl = document.getElementById('summary-total');
  const payAmountEl = document.getElementById('pay-amount-display');

  if (subtotalEl) subtotalEl.textContent = formatNPR(order.subtotal);
  if (deliveryEl) deliveryEl.textContent = formatNPR(order.delivery.charge);
  if (totalEl) totalEl.textContent = formatNPR(order.total);
  if (payAmountEl) payAmountEl.textContent = formatNPR(order.total);
}

function initPaymentOptions() {
  const cards = document.querySelectorAll('.payment-methods .card-select');
  cards.forEach(card => {
    const radio = card.querySelector('input[type="radio"]');
    card.addEventListener('click', () => {
      cards.forEach(c => c.classList.remove('active'));
      card.classList.add('active');
      if (radio) radio.checked = true;
    });
  });
}

function finalizeOrder(methodName, paymentStatus) {
  const order = getPendingOrder();
  if (!order) return;

  order.payment = {
    method: methodName,
    status: paymentStatus,
    simulated: true,
    paidAt: new Date().toISOString(),
  };
  order.status = 'Order Placed';
  order.statusIndex = 0;

  const orders = safeParseJSON('orders', []);
  orders.push(order);
  localStorage.setItem('orders', JSON.stringify(orders));
  localStorage.setItem('lastOrder', JSON.stringify(order));
  localStorage.removeItem('pendingOrder');
  clearCartStorage();

  window.location.href = 'order-confirmation.html';
}

function openSimulatedGateway(methodLabel, orderTotal) {
  const overlay = document.createElement('div');
  overlay.id = 'payment-sim-overlay';
  overlay.style.cssText =
    'position:fixed;inset:0;background:rgba(36,21,15,0.7);display:flex;align-items:center;justify-content:center;z-index:2500;padding:1rem;';

  overlay.innerHTML = `
    <div style="background:#fff;padding:2rem;border-radius:12px;max-width:420px;width:100%;text-align:center;box-shadow:0 12px 32px rgba(0,0,0,0.2);">
      <span class="section-badge" style="margin-bottom:0.75rem;">Frontend Demo Simulation</span>
      <h3 style="margin-bottom:0.5rem;">${methodLabel} Payment</h3>
      <p style="color:var(--muted);font-size:0.9rem;margin-bottom:1rem;">
        Amount to pay: <strong style="color:var(--secondary);">${formatNPR(orderTotal)}</strong>
      </p>
      <p style="font-size:0.82rem;color:var(--muted);background:var(--background);padding:0.75rem;border-radius:6px;margin-bottom:1.25rem;">
        Note: Real ${methodLabel} merchant API integration requires a backend server. Choose an outcome below to test the workflow:
      </p>
      <div id="sim-actions" style="display:flex;flex-direction:column;gap:0.65rem;">
        <button type="button" id="sim-success-btn" class="btn primary" style="width:100%;">
          <i class="fas fa-check-circle"></i> Simulate Successful Payment
        </button>
        <button type="button" id="sim-fail-btn" class="btn outline" style="width:100%;border-color:#dc2626;color:#dc2626;">
          <i class="fas fa-times-circle"></i> Simulate Failed Payment
        </button>
        <button type="button" id="sim-cancel-btn" class="btn btn-sm" style="background:transparent;color:var(--muted);">
          Cancel
        </button>
      </div>
    </div>
  `;

  document.body.appendChild(overlay);

  document.getElementById('sim-success-btn').addEventListener('click', () => {
    overlay.remove();
    finalizeOrder(methodLabel, 'Demo Paid (Simulated)');
  });

  document.getElementById('sim-fail-btn').addEventListener('click', () => {
    overlay.innerHTML = `
      <div style="background:#fff;padding:2rem;border-radius:12px;max-width:400px;width:100%;text-align:center;">
        <i class="fas fa-exclamation-triangle" style="font-size:2.5rem;color:#dc2626;margin-bottom:0.75rem;"></i>
        <h3 style="margin-bottom:0.5rem;">Payment Failed</h3>
        <p style="color:var(--muted);font-size:0.9rem;margin-bottom:1.25rem;">
          The simulated ${methodLabel} transaction was declined or cancelled. Your order has not been placed.
        </p>
        <button type="button" id="sim-retry-btn" class="btn primary" style="width:100%;">Try Another Method</button>
      </div>
    `;
    document.getElementById('sim-retry-btn').addEventListener('click', () => {
      overlay.remove();
      isProcessingPayment = false;
      showToast('Payment failed. Please try again.');
    });
  });

  document.getElementById('sim-cancel-btn').addEventListener('click', () => {
    overlay.remove();
    isProcessingPayment = false;
  });
}

function placeOrder() {
  if (isProcessingPayment) return;
  const order = getPendingOrder();
  if (!order) {
    showToast('No pending order found');
    return;
  }

  const selectedCard = document.querySelector('.payment-methods .card-select.active');
  if (!selectedCard) {
    showToast('Please select a payment method');
    return;
  }

  isProcessingPayment = true;
  const method = selectedCard.dataset.method;
  const labels = {
    esewa: 'eSewa',
    khalti: 'Khalti',
    fonepay: 'Fonepay',
    cod: 'Cash on Delivery',
  };
  const methodLabel = labels[method] || method;

  if (method === 'cod') {
    finalizeOrder('Cash on Delivery', 'Pay on Delivery');
  } else {
    openSimulatedGateway(methodLabel, order.total);
  }
}

document.addEventListener('DOMContentLoaded', () => {
  renderOrderSummary();
  initPaymentOptions();
  const payBtn = document.getElementById('pay-now');
  if (payBtn) payBtn.addEventListener('click', placeOrder);
});
