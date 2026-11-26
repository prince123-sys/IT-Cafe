// js/main.js - Shared UI and localStorage helpers for IT Cafe

function safeParseJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch (err) {
    console.error(`Error reading ${key} from localStorage:`, err);
    return fallback;
  }
}

function getCart() {
  const cart = safeParseJSON('cart', {});
  return cart && typeof cart === 'object' && !Array.isArray(cart) ? cart : {};
}

function saveCart(cart) {
  try {
    localStorage.setItem('cart', JSON.stringify(cart));
  } catch (err) {
    console.error('Error saving cart:', err);
  }
  updateCartCount();
}

function clearCartStorage() {
  localStorage.removeItem('cart');
  updateCartCount();
}

function getWishlist() {
  const list = safeParseJSON('wishlist', []);
  return Array.isArray(list) ? list : [];
}

function saveWishlist(list) {
  try {
    localStorage.setItem('wishlist', JSON.stringify(list));
  } catch (err) {
    console.error('Error saving wishlist:', err);
  }
}

function updateCartCount() {
  const cart = getCart();
  let totalItems = 0;
  for (const id in cart) {
    const qty = parseInt(cart[id], 10);
    if (!Number.isNaN(qty) && qty > 0) {
      totalItems += qty;
    }
  }
  const cntEl = document.getElementById('cart-count');
  if (cntEl) cntEl.textContent = totalItems;
}

function formatNPR(amount) {
  const num = Number(amount) || 0;
  return `NPR ${num.toLocaleString('en-NP')}`;
}

let toastTimer = null;
function showToast(message) {
  const toast = document.getElementById('toast');
  const msg = document.getElementById('toast-message');
  if (!toast || !msg) return;
  msg.textContent = message;
  toast.classList.add('show');
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 2500);
}

function addToCartById(productId, qtyToAdd = 1) {
  const id = parseInt(productId, 10);
  if (Number.isNaN(id)) return false;
  if (typeof products !== 'undefined') {
    const product = products.find(p => p.id === id);
    if (!product || !product.available) {
      showToast('This item is currently unavailable');
      return false;
    }
  }
  const cart = getCart();
  const currentQty = parseInt(cart[id], 10) || 0;
  cart[id] = currentQty + Math.max(1, parseInt(qtyToAdd, 10) || 1);
  saveCart(cart);
  showToast('Added to cart');
  return true;
}

document.addEventListener('DOMContentLoaded', () => {
  updateCartCount();

  // Hamburger menu toggle
  const hamburger = document.getElementById('hamburger');
  const navbar = document.getElementById('navbar');
  if (hamburger && navbar) {
    hamburger.addEventListener('click', () => {
      navbar.classList.toggle('active');
    });
  }

  // Close mobile menu when a link is clicked
  document.querySelectorAll('.nav-links a').forEach(link => {
    link.addEventListener('click', () => {
      if (navbar && navbar.classList.contains('active')) {
        navbar.classList.remove('active');
      }
    });
  });

  // Smooth scrolling for internal anchor links
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      const target = this.getAttribute('href');
      if (target && target.length > 1) {
        const element = document.querySelector(target);
        if (element) {
          e.preventDefault();
          element.scrollIntoView({ behavior: 'smooth' });
        }
      }
    });
  });
});
