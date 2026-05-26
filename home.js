document.addEventListener('DOMContentLoaded', () => {
    renderRestaurants(RESTAURANTS);
    renderFoodItems(FOOD_ITEMS);
    renderRecentlyOrdered();
    renderAiRecommendations();
    initCategoryFilters();
    initSearch();
    initFavorites();
});

// --- RENDER RESTAURANTS ---
function renderRestaurants(restaurants) {
    const grid = document.getElementById('restaurants-grid');
    if (!grid) return;

    if (restaurants.length === 0) {
        grid.innerHTML = `<div class="card" style="grid-column: 1/-1; text-align: center; padding: 40px; color: var(--text-secondary);">No restaurants found matching your query.</div>`;
        return;
    }

    const favs = JSON.parse(localStorage.getItem('foodrush_fav_restaurants')) || [];

    grid.innerHTML = restaurants.map(r => {
        const isFav = favs.includes(r.id) ? 'active' : '';
        const fastBadge = r.fastDelivery ? `<span class="badge-fast" style="position: absolute; bottom: 12px; left: 12px; background: var(--success); color: white; padding: 4px 8px; border-radius: 4px; font-size: 10px; font-weight: 700; display: inline-flex; align-items: center; gap: 4px; z-index: 2;"><i class="fas fa-bolt"></i> FAST</span>` : '';
        return `
            <div class="restaurant-card" onclick="location.href='restaurant.html?id=${r.id}'">
                <div class="card-img-wrapper">
                    <img src="${r.image}" alt="${r.name}" loading="lazy">
                    ${r.promo ? `<div class="card-badge-promo">${r.promo}</div>` : ''}
                    ${fastBadge}
                    <button class="card-btn-fav ${isFav}" data-id="${r.id}" onclick="toggleFavoriteRestaurant(event, ${r.id})">
                        <i class="fas fa-heart"></i>
                    </button>
                </div>
                <div class="restaurant-card-info">
                    <h3>${r.name}</h3>
                    <p class="cuisine-tags">${r.cuisines}</p>
                    <div class="restaurant-meta">
                        <span class="rating-badge"><i class="fas fa-star"></i> ${r.rating}</span>
                        <span class="delivery-time"><i class="fas fa-clock"></i> ${r.deliveryTime}</span>
                        <span>${r.priceForTwo}</span>
                    </div>
                </div>
            </div>
        `;
    }).join('');
}

// --- RENDER FOOD ITEMS ---
function renderFoodItems(items) {
    const grid = document.getElementById('trending-grid');
    if (!grid) return;

    if (items.length === 0) {
        grid.innerHTML = `<div class="card" style="grid-column: 1/-1; text-align: center; padding: 40px; color: var(--text-secondary);">No dishes found matching your query.</div>`;
        return;
    }

    const favs = JSON.parse(localStorage.getItem('foodrush_fav_foods')) || [];

    grid.innerHTML = items.map(item => {
        const isFav = favs.includes(item.id) ? 'active' : '';
        return `
            <div class="food-card">
                <div class="card-img-wrapper">
                    <img src="${item.image}" alt="${item.name}" loading="lazy" onclick="location.href='food-details.html?id=${item.id}'" style="cursor: pointer;">
                    <button class="card-btn-fav ${isFav}" data-id="${item.id}" onclick="toggleFavoriteFood(event, ${item.id})">
                        <i class="fas fa-heart"></i>
                    </button>
                </div>
                <div class="food-card-info">
                    <div class="food-card-header">
                        <h3 onclick="location.href='food-details.html?id=${item.id}'" style="cursor: pointer;">${item.name}</h3>
                        <span class="badge-diet ${item.veg ? '' : 'non-veg'}" title="${item.veg ? 'Veg' : 'Non-Veg'}"></span>
                    </div>
                    <p class="food-desc">${item.description}</p>
                    <div class="food-action">
                        <span class="food-price">₹${item.price}</span>
                        <button class="btn btn-primary" onclick="quickAddToCart(${item.id})">Add +</button>
                    </div>
                </div>
            </div>
        `;
    }).join('');
}

// --- CATEGORIES SORT ---
function initCategoryFilters() {
    const categories = document.querySelectorAll('.category-card');
    categories.forEach(card => {
        card.addEventListener('click', () => {
            categories.forEach(c => c.classList.remove('active'));
            card.classList.add('active');

            const category = card.getAttribute('data-category');
            if (category === 'all') {
                renderFoodItems(FOOD_ITEMS);
            } else {
                const filtered = FOOD_ITEMS.filter(item => item.category === category);
                renderFoodItems(filtered);
            }
        });
    });
}

// --- SEARCH FILTERING ---
function initSearch() {
    const searchInput = document.getElementById('main-search');
    const searchBtn = document.getElementById('search-submit');

    if (!searchInput) return;

    const performSearch = () => {
        const query = searchInput.value.toLowerCase().trim();
        if (query === '') {
            renderRestaurants(RESTAURANTS);
            renderFoodItems(FOOD_ITEMS);
            return;
        }

        const filteredRestaurants = RESTAURANTS.filter(r => 
            r.name.toLowerCase().includes(query) || 
            r.cuisines.toLowerCase().includes(query)
        );

        const filteredFoods = FOOD_ITEMS.filter(item => 
            item.name.toLowerCase().includes(query) || 
            item.description.toLowerCase().includes(query) ||
            item.category.toLowerCase().includes(query)
        );

        renderRestaurants(filteredRestaurants);
        renderFoodItems(filteredFoods);

        // Smooth scroll to results
        const scrollTarget = document.getElementById('restaurants-grid');
        if (scrollTarget) {
            scrollTarget.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    };

    searchBtn.addEventListener('click', performSearch);
    searchInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') performSearch();
    });
}

// --- QUICK ADD TO CART ---
function quickAddToCart(itemId) {
    const item = FOOD_ITEMS.find(i => i.id === itemId);
    if (!item) return;

    addToCart({
        id: item.id,
        name: item.name,
        price: item.price,
        image: item.image,
        quantity: 1,
        options: {
            size: item.sizes ? item.sizes[0].name : "Standard",
            crust: item.crusts ? item.crusts[0] : "Standard",
            toppings: []
        }
    });
}

// --- FAVORITES TOGGLES ---
function initFavorites() {
    // Check local storage init
    if (!localStorage.getItem('foodrush_fav_restaurants')) {
        localStorage.setItem('foodrush_fav_restaurants', JSON.stringify([]));
    }
    if (!localStorage.getItem('foodrush_fav_foods')) {
        localStorage.setItem('foodrush_fav_foods', JSON.stringify([]));
    }
}

function toggleFavoriteRestaurant(event, id) {
    event.stopPropagation(); // Prevent card navigation trigger
    let favs = JSON.parse(localStorage.getItem('foodrush_fav_restaurants')) || [];
    const index = favs.indexOf(id);
    const target = event.currentTarget;

    if (index > -1) {
        favs.splice(index, 1);
        target.classList.remove('active');
        showToast("Removed restaurant from favorites", "info");
    } else {
        favs.push(id);
        target.classList.add('active');
        showToast("Added restaurant to favorites!", "success");
    }
    localStorage.setItem('foodrush_fav_restaurants', JSON.stringify(favs));
}

function toggleFavoriteFood(event, id) {
    event.stopPropagation();
    let favs = JSON.parse(localStorage.getItem('foodrush_fav_foods')) || [];
    const index = favs.indexOf(id);
    const target = event.currentTarget;

    if (index > -1) {
        favs.splice(index, 1);
        target.classList.remove('active');
        showToast("Removed dish from favorites", "info");
    } else {
        favs.push(id);
        target.classList.add('active');
        showToast("Added dish to favorites!", "success");
    }
    localStorage.setItem('foodrush_fav_foods', JSON.stringify(favs));
}

// --- SMART SEARCH CHIPS CLICK ---
window.setSearchQuery = function(query) {
    const searchInput = document.getElementById('main-search');
    if (searchInput) {
        searchInput.value = query;
        // Trigger click event on search button to execute
        const searchBtn = document.getElementById('search-submit');
        if (searchBtn) searchBtn.click();
    }
};

// --- RENDER RECENTLY ORDERED SECTION ---
function renderRecentlyOrdered() {
    const container = document.getElementById('recently-ordered-container');
    const list = document.getElementById('recently-ordered-list');
    if (!container || !list) return;

    const history = JSON.parse(localStorage.getItem('foodrush_order_history')) || [];
    if (history.length === 0) {
        container.style.display = 'none';
        return;
    }

    // Extract names and details, filter unique items from last few orders
    container.style.display = 'block';
    
    // We display items from the very last order
    const lastOrder = history[0];
    const itemsText = lastOrder.items || "";
    const parsedItems = itemsText.split(', ').map(str => {
        const parts = str.split(' x ');
        return {
            name: parts[1] || str,
            qty: parts[0] || '1'
        };
    });

    list.innerHTML = parsedItems.map(pi => {
        // Find matching food item in mock database
        const food = FOOD_ITEMS.find(f => f.name.toLowerCase().includes(pi.name.toLowerCase())) || FOOD_ITEMS[0];
        return `
            <div class="card" style="display: flex; flex-direction: row; gap: 16px; align-items: center; padding: 16px; margin: 0; min-width: 280px; border-radius: var(--border-radius-sm); border: 1px solid var(--border-color); background-color: var(--bg-card);">
                <img src="${food.image}" alt="${pi.name}" style="width: 60px; height: 60px; border-radius: var(--border-radius-sm); object-fit: cover;">
                <div style="flex: 1;">
                    <h4 style="font-size: 14px; margin-bottom: 4px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 140px;">${pi.name}</h4>
                    <p style="font-size: 11px; color: var(--text-secondary); margin-bottom: 8px;">Ordered ${pi.qty} time(s)</p>
                    <button class="btn btn-primary" style="padding: 6px 12px; font-size: 11px;" onclick="quickAddToCart(${food.id})">Reorder ₹${food.price}</button>
                </div>
            </div>
        `;
    }).join('');
}

// --- RENDER AI RECOMMENDATIONS ---
function renderAiRecommendations() {
    const grid = document.getElementById('ai-recommended-grid');
    if (!grid) return;

    // AI recommended items (custom list)
    const recommendedIds = [101, 103, 104, 108];
    const recommendedFoods = FOOD_ITEMS.filter(f => recommendedIds.includes(f.id));
    const favs = JSON.parse(localStorage.getItem('foodrush_fav_foods')) || [];

    grid.innerHTML = recommendedFoods.map(item => {
        const isFav = favs.includes(item.id) ? 'active' : '';
        return `
            <div class="food-card">
                <div class="card-img-wrapper">
                    <img src="${item.image}" alt="${item.name}" loading="lazy" onclick="location.href='food-details.html?id=${item.id}'" style="cursor: pointer;">
                    <button class="card-btn-fav ${isFav}" data-id="${item.id}" onclick="toggleFavoriteFood(event, ${item.id})">
                        <i class="fas fa-heart"></i>
                    </button>
                    <span style="position: absolute; bottom: 10px; right: 10px; background: rgba(139, 92, 246, 0.9); color: white; font-size: 9px; font-weight: 700; padding: 4px 8px; border-radius: 4px; z-index: 2;"><i class="fas fa-wand-magic-sparkles"></i> AI Choice</span>
                </div>
                <div class="food-card-info">
                    <div class="food-card-header">
                        <h3 onclick="location.href='food-details.html?id=${item.id}'" style="cursor: pointer;">${item.name}</h3>
                        <span class="badge-diet ${item.veg ? '' : 'non-veg'}" title="${item.veg ? 'Veg' : 'Non-Veg'}"></span>
                    </div>
                    <p class="food-desc">${item.description}</p>
                    <div class="food-action">
                        <span class="food-price">₹${item.price}</span>
                        <button class="btn btn-primary" onclick="quickAddToCart(${item.id})">Add +</button>
                    </div>
                </div>
            </div>
        `;
    }).join('');
}
