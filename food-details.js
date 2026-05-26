let activeFood = null;
let selectedSize = null;
let selectedCrust = "";
let selectedToppings = [];
let quantity = 1;

document.addEventListener('DOMContentLoaded', () => {
    // Parse URL parameter
    const urlParams = new URLSearchParams(window.location.search);
    const foodId = parseInt(urlParams.get('id')) || 101;

    // Fetch food details
    activeFood = FOOD_ITEMS.find(f => f.id === foodId) || FOOD_ITEMS[0];

    // Initialize Page Details
    initFoodDetails();
    
    // Bind Qty Buttons
    initQtyControls();
    
    // Bind Add to Cart
    const addBtn = document.getElementById('btn-add-detail-cart');
    if (addBtn) {
        addBtn.addEventListener('click', addCustomizedToCart);
    }
});

// --- RENDER FOOD DETAILS ---
function initFoodDetails() {
    if (!activeFood) return;

    // Title, description, image
    document.title = `FoodRush - Buy ${activeFood.name}`;
    document.getElementById('food-title').innerText = activeFood.name;
    document.getElementById('food-desc-text').innerText = activeFood.description;
    document.getElementById('food-detail-img').src = activeFood.image;
    document.getElementById('food-detail-img').alt = activeFood.name;
    
    // Diet badge
    const dietBadge = document.getElementById('food-diet-badge');
    if (dietBadge) {
        dietBadge.className = `badge-diet ${activeFood.veg ? '' : 'non-veg'}`;
        dietBadge.title = activeFood.veg ? 'Veg' : 'Non-Veg';
    }

    // Rating
    const ratingEl = document.getElementById('food-rating-badge');
    if (ratingEl) {
        ratingEl.innerHTML = `<i class="fas fa-star"></i> ${activeFood.rating} (${activeFood.reviewsCount})`;
    }

    // Setup Customizers
    initSizes();
    initCrusts();
    initToppings();

    // Final price math update
    updateFinalPrice();
}

// --- INITIALIZE SIZE TOGGLES ---
function initSizes() {
    const section = document.getElementById('size-options-section');
    const container = document.getElementById('size-options-container');
    if (!container) return;

    if (!activeFood.sizes || activeFood.sizes.length === 0) {
        section.style.display = 'none';
        selectedSize = { name: 'Standard', extraPrice: 0 };
        return;
    }

    selectedSize = activeFood.sizes[0];

    container.innerHTML = activeFood.sizes.map((s, idx) => {
        const isActive = idx === 0 ? 'active' : '';
        return `
            <div class="cust-option size-opt ${isActive}" data-index="${idx}">
                <span>${s.name}</span>
                <small>${s.extraPrice > 0 ? `+₹${s.extraPrice}` : 'Base Price'}</small>
            </div>
        `;
    }).join('');

    // Sizing click events
    const options = container.querySelectorAll('.size-opt');
    options.forEach(opt => {
        opt.addEventListener('click', () => {
            options.forEach(o => o.classList.remove('active'));
            opt.classList.add('active');

            const idx = parseInt(opt.getAttribute('data-index'));
            selectedSize = activeFood.sizes[idx];
            updateFinalPrice();
        });
    });
}

// --- INITIALIZE CRUST SELECTORS ---
function initCrusts() {
    const section = document.getElementById('crust-options-section');
    const container = document.getElementById('crust-options-container');
    if (!container) return;

    if (!activeFood.crusts || activeFood.crusts.length === 0) {
        section.style.display = 'none';
        selectedCrust = 'Standard';
        return;
    }

    selectedCrust = activeFood.crusts[0];

    container.innerHTML = activeFood.crusts.map((c, idx) => {
        const isActive = idx === 0 ? 'active' : '';
        return `
            <div class="cust-option crust-opt ${isActive}" data-crust="${c}">
                <span>${c}</span>
            </div>
        `;
    }).join('');

    // Crust click events
    const options = container.querySelectorAll('.crust-opt');
    options.forEach(opt => {
        opt.addEventListener('click', () => {
            options.forEach(o => o.classList.remove('active'));
            opt.classList.add('active');

            selectedCrust = opt.getAttribute('data-crust');
        });
    });
}

// --- INITIALIZE TOPPINGS CHECKBOXES ---
function initToppings() {
    const section = document.getElementById('toppings-section');
    const container = document.getElementById('toppings-container');
    if (!container) return;

    if (!activeFood.toppings || activeFood.toppings.length === 0) {
        section.style.display = 'none';
        selectedToppings = [];
        return;
    }

    selectedToppings = [];

    container.innerHTML = activeFood.toppings.map((t, idx) => {
        return `
            <div class="topping-option" data-index="${idx}">
                <span>${t.name}</span>
                <strong>+₹${t.price}</strong>
            </div>
        `;
    }).join('');

    // Toppings click events
    const options = container.querySelectorAll('.topping-option');
    options.forEach(opt => {
        opt.addEventListener('click', () => {
            const idx = parseInt(opt.getAttribute('data-index'));
            const topping = activeFood.toppings[idx];
            const isSelectedIndex = selectedToppings.findIndex(t => t.name === topping.name);

            if (isSelectedIndex > -1) {
                // Remove
                selectedToppings.splice(isSelectedIndex, 1);
                opt.classList.remove('active');
            } else {
                // Add
                selectedToppings.push(topping);
                opt.classList.add('active');
            }
            updateFinalPrice();
        });
    });
}

// --- QUANTITY CONTROLS ---
function initQtyControls() {
    const minusBtn = document.getElementById('qty-minus-btn');
    const plusBtn = document.getElementById('qty-plus-btn');
    const valueLbl = document.getElementById('qty-value-lbl');

    if (minusBtn && plusBtn && valueLbl) {
        minusBtn.addEventListener('click', () => {
            if (quantity > 1) {
                quantity--;
                valueLbl.innerText = quantity;
                updateFinalPrice();
            }
        });

        plusBtn.addEventListener('click', () => {
            quantity++;
            valueLbl.innerText = quantity;
            updateFinalPrice();
        });
    }
}

// --- UPDATE FINAL PRICE ---
function updateFinalPrice() {
    if (!activeFood) return;

    const base = activeFood.price;
    const sizeExtra = selectedSize ? selectedSize.extraPrice : 0;
    const toppingsExtra = selectedToppings.reduce((sum, t) => sum + t.price, 0);

    const unitPrice = base + sizeExtra + toppingsExtra;
    const total = unitPrice * quantity;

    // Set text elements
    const priceTag = document.getElementById('food-price-tag');
    const finalLbl = document.getElementById('final-price-lbl');

    if (priceTag) priceTag.innerText = `₹${unitPrice}`;
    if (finalLbl) finalLbl.innerText = `₹${total}`;
}

// --- ADD CUSTOMIZED ITEM TO CART ---
function addCustomizedToCart() {
    if (!activeFood) return;

    const base = activeFood.price;
    const sizeExtra = selectedSize ? selectedSize.extraPrice : 0;
    const toppingsExtra = selectedToppings.reduce((sum, t) => sum + t.price, 0);
    const itemPrice = base + sizeExtra + toppingsExtra;

    addToCart({
        id: activeFood.id,
        name: activeFood.name,
        price: itemPrice,
        image: activeFood.image,
        quantity: quantity,
        options: {
            size: selectedSize ? selectedSize.name : "Standard",
            crust: selectedCrust || "Standard",
            toppings: selectedToppings.map(t => t.name)
        }
    });

    // Redirect back to restaurant menu after short delay
    setTimeout(() => {
        window.location.href = `restaurant.html?id=${activeFood.restaurantId}`;
    }, 1200);
}
