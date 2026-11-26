// js/home.js - Renders popular food items on the homepage
document.addEventListener('DOMContentLoaded', () => {
  const popularGrid = document.getElementById('popular-grid');
  if (!popularGrid || typeof products === 'undefined') return;

  const topItems = products
    .slice()
    .sort((a, b) => b.popularity - a.popularity)
    .slice(0, 4);

  const wishlist = getWishlist();
  const fragment = document.createDocumentFragment();

  topItems.forEach(p => {
    const card = document.createElement('article');
    card.className = 'product-card fade-up';
    const isWish = wishlist.includes(p.id);
    card.innerHTML = `
      <div class="product-img-wrap">
        <span class="availability">Popular</span>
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
            <i class="fa${isWish ? 's' : 'r'} fa-heart wishlist ${isWish ? 'active' : ''}" data-id="${p.id}" title="Toggle wishlist"></i>
            <button class="add-cart" data-id="${p.id}"><i class="fas fa-cart-plus"></i> Add</button>
          </div>
        </div>
      </div>
    `;
    fragment.appendChild(card);
  });

  popularGrid.appendChild(fragment);

  popularGrid.querySelectorAll('.add-cart').forEach(btn => {
    btn.addEventListener('click', () => addToCartById(btn.dataset.id, 1));
  });

  popularGrid.querySelectorAll('.wishlist').forEach(el => {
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
});
