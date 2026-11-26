// js/tracking.js - Order tracking page with controlled status simulation
// Uses helpers from js/main.js

function getOrderStages(deliveryType) {
  const fourthStage = deliveryType === 'pickup' ? 'Ready for Pickup' : 'Out for Delivery';
  return [
    'Order Placed',
    'Order Confirmed',
    'Preparing Food',
    fourthStage,
    'Delivered',
  ];
}

function getLastOrder() {
  return safeParseJSON('lastOrder', null);
}

function getAllOrders() {
  const list = safeParseJSON('orders', []);
  return Array.isArray(list) ? list : [];
}

function saveUpdatedOrder(updatedOrder) {
  localStorage.setItem('lastOrder', JSON.stringify(updatedOrder));
  const orders = getAllOrders();
  const idx = orders.findIndex(o => o.id === updatedOrder.id);
  if (idx !== -1) {
    orders[idx] = updatedOrder;
    localStorage.setItem('orders', JSON.stringify(orders));
  }
}

function renderOrderDetails(order) {
  const summaryCard = document.getElementById('order-summary');
  if (!order) {
    if (summaryCard) {
      summaryCard.innerHTML = `
        <h2>No Active Order</h2>
        <p style="color:var(--muted);margin:0.5rem 0 1rem;">Place an order from our menu to track it here.</p>
        <a href="menu.html" class="btn primary btn-sm">Browse Menu</a>
      `;
    }
    const simBtn = document.getElementById('advance-status-btn');
    if (simBtn) simBtn.style.display = 'none';
    return;
  }

  const stages = getOrderStages(order.delivery.type);
  const currentIdx = Math.min(Math.max(parseInt(order.statusIndex, 10) || 0, 0), stages.length - 1);

  document.getElementById('order-id').textContent = order.id;
  document.getElementById('cust-name').textContent = order.customer.fullName;
  document.getElementById('order-date').textContent = new Date(order.date).toLocaleString();
  document.getElementById('order-total').textContent = formatNPR(order.total);
  document.getElementById('delivery-method').textContent =
    order.delivery.type === 'home' ? 'Home Delivery' : 'Restaurant Pickup';
  document.getElementById('current-status-label').textContent = stages[currentIdx];

  const fourthLabel = document.getElementById('stage-4-label');
  if (fourthLabel) {
    fourthLabel.textContent = stages[3];
  }

  updateTimeline(currentIdx);

  const simBtn = document.getElementById('advance-status-btn');
  if (simBtn) {
    if (currentIdx >= stages.length - 1) {
      simBtn.disabled = true;
      simBtn.textContent = 'Order Delivered';
    } else {
      simBtn.disabled = false;
      simBtn.textContent = `Simulate Next Stage: ${stages[currentIdx + 1]}`;
    }
  }
}

function updateTimeline(statusIndex) {
  const steps = document.querySelectorAll('.timeline .step');
  steps.forEach((step, idx) => {
    step.classList.remove('completed', 'active');
    if (idx < statusIndex) step.classList.add('completed');
    else if (idx === statusIndex) step.classList.add('active');
  });
}

function renderOrderHistory() {
  const orders = getAllOrders();
  const container = document.getElementById('history-items');
  if (!container) return;

  container.innerHTML = '';
  if (orders.length === 0) {
    container.innerHTML = '<p style="color:var(--muted);">No previous orders yet.</p>';
    return;
  }

  orders.slice().reverse().forEach(order => {
    const div = document.createElement('div');
    div.className = 'history-item';
    const date = new Date(order.date);
    const stages = getOrderStages(order.delivery.type);
    const stageLabel = stages[order.statusIndex || 0] || order.status;

    div.innerHTML = `
      <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:0.75rem;">
        <div>
          <strong>${order.id}</strong> &bull; ${date.toLocaleDateString()} &bull;
          <span style="color:var(--secondary);font-weight:600;">${formatNPR(order.total)}</span> &bull;
          <span>${stageLabel}</span>
        </div>
        <div style="display:flex;gap:0.5rem;">
          <button type="button" class="btn outline btn-sm view-order-btn" data-id="${order.id}">Track</button>
          <button type="button" class="btn secondary btn-sm reorder-btn" data-id="${order.id}">Reorder</button>
        </div>
      </div>
    `;
    container.appendChild(div);
  });

  container.querySelectorAll('.view-order-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const target = getAllOrders().find(o => o.id === btn.dataset.id);
      if (target) {
        localStorage.setItem('lastOrder', JSON.stringify(target));
        renderOrderDetails(target);
        showToast(`Tracking ${target.id}`);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    });
  });

  container.querySelectorAll('.reorder-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const src = getAllOrders().find(o => o.id === btn.dataset.id);
      if (!src) {
        showToast('Order not found');
        return;
      }
      const cart = {};
      src.items.forEach(item => {
        cart[item.id] = item.quantity;
      });
      saveCart(cart);
      showToast('Items added to cart');
      setTimeout(() => {
        window.location.href = 'cart.html';
      }, 900);
    });
  });
}

document.addEventListener('DOMContentLoaded', () => {
  const order = getLastOrder();
  renderOrderDetails(order);
  renderOrderHistory();

  const simBtn = document.getElementById('advance-status-btn');
  if (simBtn) {
    simBtn.addEventListener('click', () => {
      const currentOrder = getLastOrder();
      if (!currentOrder) return;
      const stages = getOrderStages(currentOrder.delivery.type);
      const currentIdx = parseInt(currentOrder.statusIndex, 10) || 0;
      if (currentIdx < stages.length - 1) {
        currentOrder.statusIndex = currentIdx + 1;
        currentOrder.status = stages[currentOrder.statusIndex];
        saveUpdatedOrder(currentOrder);
        renderOrderDetails(currentOrder);
        renderOrderHistory();
        showToast(`Order status updated: ${currentOrder.status}`);
      }
    });
  }
});
