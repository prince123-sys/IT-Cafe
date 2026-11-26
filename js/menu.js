// js/menu.js - Menu page rendering, filtering, search, sort, wishlist, and add-to-cart
// Uses global `products` from js/products.js and helpers from js/main.js

let currentCategory = 'All';
let currentSearch = '';
let currentSort = 'default';

function renderProducts(list) {
  const gridEl = document.getElementById('product-grid');
  if (!gridEl) return;

  gridEl.innerHTML = '';
  if (!list || list.length === 0) {
    gridEl.innerHTML = `
      <div class="empty-menu">
        <i class="fas fa-utensils" style="font-size:2.5rem;color:var(--muted);margin-bottom:0.75rem;"></i>
        <h3>No dishes found</h3>
        <p style="color:var(--muted);margin-top:0.35rem;">Try clearing your search or selecting another category.</p>
      </div>
    `;
    return;
  }

  const wishlist = getWishlist();
  const fragment = document.createDocumentFragment();

  list.forEach(p => {
    const card = document.createElement('article');
    card.className = 'product-card fade-up';
    const isWish = wishlist.includes(p.id);
    const availBadge = p.available
      ? '<span class="availability">Available</span>'
      : '<span class="availability out">Out of Stock</span>';

    card.innerHTML = `
      <div class="product-img-wrap">
        ${availBadge}
        <span class="category-tag">${p.category}</span>
        <img src="${p.image}" alt="${p.name}" loading="lazy" />
      </div>
      <div class="card-body">
        <div class="card-meta">
          <span class="card-rating"><i class="fas fa-star"></i> ${p.rating.toFixed(1)}</span>
        </div>
        <h3 class="card-title">${p.name}</h3>
        <p class="card-desc">${p.description}</p>
        <div class="card-footer">
          <div class="card-price">${formatNPR(p.price)}</div>
          <div class="card-actions">
            <i class="fa${isWish ? 's' : 'r'} fa-heart wishlist ${isWish ? 'active' : ''}" data-id="${p.id}" title="Toggle wishlist" role="button" tabindex="0"></i>
            <button class="add-cart" data-id="${p.id}" ${p.available ? '' : 'disabled'}>
              <i class="fas fa-cart-plus"></i> Add
            </button>
          </div>
        </div>
      </div>
    `;
    fragment.appendChild(card);
  });

  gridEl.appendChild(fragment);
  attachCardEvents();
}

function attachCardEvents() {
  document.querySelectorAll('.wishlist').forEach(el => {
    el.addEventListener('click', () => {
      const id = parseInt(el.dataset.id, 10);
      const list = getWishlist();
      const idx = list.indexOf(id);
      if (idx === -1) {
        list.push(id);
        el.classList.add('active', 'fas');
        el.classList.remove('far');
        showToast('Added to wishlist');
      } else {
        list.splice(idx, 1);
        el.classList.remove('active', 'fas');
        el.classList.add('far');
        showToast('Removed from wishlist');
      }
      saveWishlist(list);
    });
  });

  document.querySelectorAll('.add-cart').forEach(btn => {
    btn.addEventListener('click', () => {
      addToCartById(btn.dataset.id, 1);
    });
  });
}

function applyFilters() {
  if (typeof products === 'undefined') {
    console.error('Products data is not loaded.');
    return;
  }

  let filtered = products.slice();
  if (currentCategory !== 'All') {
    filtered = filtered.filter(p => p.category.toLowerCase() === currentCategory.toLowerCase());
  }

  if (currentSearch.trim() !== '') {
    const term = currentSearch.trim().toLowerCase();
    filtered = filtered.filter(
      p =>
        p.name.toLowerCase().includes(term) ||
        p.description.toLowerCase().includes(term) ||
        p.category.toLowerCase().includes(term)
    );
  }

  if (currentSort === 'price-asc') {
    filtered.sort((a, b) => a.price - b.price);
  } else if (currentSort === 'price-desc') {
    filtered.sort((a, b) => b.price - a.price);
  } else if (currentSort === 'popularity') {
    filtered.sort((a, b) => b.popularity - a.popularity);
  }

  renderProducts(filtered);
}

document.addEventListener('DOMContentLoaded', () => {
  // Check URL query parameter for pre-selected category
  const params = new URLSearchParams(window.location.search);
  const urlCat = params.get('category');
  if (urlCat) {
    currentCategory = urlCat;
    document.querySelectorAll('.category-btn').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.category.toLowerCase() === urlCat.toLowerCase());
    });
  }

  document.querySelectorAll('.category-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.category-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      currentCategory = btn.dataset.category;
      applyFilters();
    });
  });

  const searchInput = document.getElementById('search-input');
  if (searchInput) {
    searchInput.addEventListener('input', e => {
      currentSearch = e.target.value;
      applyFilters();
    });
  }

  const sortSelect = document.getElementById('sort-select');
  if (sortSelect) {
    sortSelect.addEventListener('change', e => {
      currentSort = e.target.value;
      applyFilters();
    });
  }

  applyFilters();
});
