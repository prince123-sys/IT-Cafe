// js/confirmation.js - Displays confirmed order details
document.addEventListener('DOMContentLoaded', () => {
  const container = document.getElementById('confirm-container');
  const order = safeParseJSON('lastOrder', null);

  if (!order) {
    if (container) {
      container.innerHTML = `
        <i class="fas fa-receipt" style="font-size:3rem;color:var(--muted);margin-bottom:1rem;"></i>
        <h2>No Recent Order Found</h2>
        <p style="color:var(--muted);margin:0.5rem 0 1.5rem;">Start by exploring our menu and placing an order.</p>
        <a href="menu.html" class="btn primary">Browse Menu</a>
      `;
    }
    return;
  }

  document.getElementById('cust-name').textContent = order.customer.fullName;
  document.getElementById('cust-phone').textContent = order.customer.phone;
  document.getElementById('cust-address').textContent =
    order.delivery.type === 'home'
      ? `${order.customer.address}, ${order.customer.city}`
      : 'Restaurant Pickup (IT Cafe)';
  document.getElementById('order-id').textContent = order.id;
  document.getElementById('order-date').textContent = new Date(order.date).toLocaleString();
  document.getElementById('delivery-method').textContent =
    order.delivery.type === 'home' ? 'Home Delivery (NPR 50)' : 'Restaurant Pickup (Free)';
  document.getElementById('payment-method').textContent =
    order.payment ? `${order.payment.method} (${order.payment.status})` : 'Cash on Delivery';
  document.getElementById('order-total').textContent = formatNPR(order.total);

  const itemsList = document.getElementById('confirmed-items');
  if (itemsList && Array.isArray(order.items)) {
    itemsList.innerHTML = order.items
      .map(
        item => `
        <div class="summary-item">
          <span>${item.name} &times; ${item.quantity}</span>
          <span>${formatNPR(item.price * item.quantity)}</span>
        </div>`
      )
      .join('');
  }
});
