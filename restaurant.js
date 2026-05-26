let activeRestaurantId = 1;
let activeCategory = 'all';

document.addEventListener('DOMContentLoaded', () => {
    // Parse URL parameter
    const urlParams = new URLSearchParams(window.location.search);
    activeRestaurantId = parseInt(urlParams.get('id')) || 1;

    // Fetch active restaurant
    const restaurant = RESTAURANTS.find(r => r.id === activeRestaurantId) || RESTAURANTS[0];
    activeRestaurantId = restaurant.id; // Sync if default fallback used

    // Update UI elements
    updateRestaurantDetails(restaurant);

    // Initialize Menu Tabs & Render Dishes
    initMenu(restaurant);

    // Re-render menu buttons if cart changes
    window.addEventListener('cartUpdated', () => {
        renderMenuItems(activeCategory);
    });
});

// --- UPDATE HEADER INFO ---
function updateRestaurantDetails(r) {
    document.title = `FoodRush - ${r.name} Menu`;
    const nameEl = document.getElementById('restaurant-name');
    const cuisinesEl = document.getElementById('restaurant-cuisines');
    const ratingEl = document.getElementById('restaurant-rating-lbl');
    const reviewsEl = document.getElementById('restaurant-reviews-count');
    const timeEl = document.getElementById('restaurant-time');
    const priceEl = document.getElementById('restaurant-price-two');
    const bannerEl = document.getElementById('restaurant-hero-banner');
    const promoEl = document.getElementById('restaurant-promo-text');

    if (nameEl) nameEl.innerText = r.name;
    if (cuisinesEl) cuisinesEl.innerText = r.cuisines;
    if (ratingEl) ratingEl.innerHTML = `<i class="fas fa-star" style="color: var(--primary);"></i> ${r.rating}`;
    if (reviewsEl) reviewsEl.innerText = r.reviewsCount;
    if (timeEl) timeEl.innerText = r.deliveryTime;
    if (priceEl) priceEl.innerText = r.priceForTwo;
    if (bannerEl) bannerEl.style.backgroundImage = `url('${r.image}')`;
    if (promoEl) {
        if (r.promo) {
            promoEl.innerText = `Special Offer: ${r.promo}! Use code FOODRUSH50.`;
        } else {
            promoEl.innerText = "Order online for fast hot delivery at your doorstep!";
        }
    }
}

// --- INIT TABS & MENU ---
function initMenu(r) {
    const tabsContainer = document.getElementById('menu-tabs-container');
    if (!tabsContainer) return;

    // Get all categories that this restaurant actually has items for
    const items = FOOD_ITEMS.filter(item => item.restaurantId === r.id);
    const categories = ['all', ...new Set(items.map(item => item.category))];

    const prettyNames = {
        'all': 'All Dishes',
        'pizza': 'Pizzas',
        'burger': 'Burgers',
        'biryani': 'Biryanis',
        'desserts': 'Desserts',
        'drinks': 'Beverages'
    };

    tabsContainer.innerHTML = categories.map((cat, idx) => {
        const isActive = idx === 0 ? 'active' : '';
        return `
            <button class="menu-tab ${isActive}" data-category="${cat}">
                ${prettyNames[cat] || cat.charAt(0).toUpperCase() + cat.slice(1)}
            </button>
        `;
    }).join('');

    // Tab Clicks
    const tabs = document.querySelectorAll('.menu-tab');
    tabs.forEach(tab => {
        tab.addEventListener('click', () => {
            tabs.forEach(t => t.classList.remove('active'));
            tab.classList.add('active');

            activeCategory = tab.getAttribute('data-category');
            
            const titleEl = document.getElementById('active-category-title');
            if (titleEl) titleEl.innerText = prettyNames[activeCategory] || activeCategory;

            renderMenuItems(activeCategory);
        });
    });

    // Initial render
    renderMenuItems('all');
}

// --- RENDER MENU ITEMS ---
function renderMenuItems(category) {
    const container = document.getElementById('menu-items-container');
    if (!container) return;

    let items = FOOD_ITEMS.filter(item => item.restaurantId === activeRestaurantId);
    if (category !== 'all') {
        items = items.filter(item => item.category === category);
    }

    if (items.length === 0) {
        container.innerHTML = `<div class="card" style="padding: 30px; text-align: center; color: var(--text-secondary);">No menu dishes found.</div>`;
        return;
    }

    const cart = getCart();

    container.innerHTML = items.map(item => {
        // Find if this item is in the cart
        const cartItem = cart.find(c => c.id === item.id);
        const actionHtml = cartItem 
            ? `
                <div class="btn-qty-control">
                    <button onclick="adjustMenuQty(${item.id}, -1)">-</button>
                    <span>${cartItem.quantity}</span>
                    <button onclick="adjustMenuQty(${item.id}, 1)">+</button>
                </div>
              `
            : `
                <button class="btn btn-primary" onclick="addMenuToCart(${item.id})">Add +</button>
              `;

        return `
            <div class="menu-item-row">
                <div class="menu-item-info">
                    <h3>
                        ${item.name}
                        <span class="badge-diet ${item.veg ? '' : 'non-veg'}" title="${item.veg ? 'Veg' : 'Non-Veg'}"></span>
                    </h3>
                    <div class="menu-item-price">₹${item.price}</div>
                    <p class="menu-item-desc">${item.description}</p>
                </div>
                <div class="menu-item-action">
                    <img src="${item.image}" alt="${item.name}" class="menu-item-img" loading="lazy" onclick="location.href='food-details.html?id=${item.id}'" style="cursor: pointer;">
                    ${actionHtml}
                </div>
            </div>
        `;
    }).join('');
}

// --- ADD MENU TO CART ---
function addMenuToCart(itemId) {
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

// --- ADJUST QUANTITY ---
function adjustMenuQty(itemId, change) {
    let cart = getCart();
    // Since menu page uses simple default item matches
    const index = cart.findIndex(c => c.id === itemId);
    if (index === -1) return;

    cart[index].quantity += change;

    if (cart[index].quantity <= 0) {
        cart.splice(index, 1);
        showToast("Item removed from cart", "info");
    }

    saveCart(cart);
}
