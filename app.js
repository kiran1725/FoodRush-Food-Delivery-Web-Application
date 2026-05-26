// --- STATIC DATABASE (MOCK DATA) ---
const RESTAURANTS = [
    {
        id: 1,
        name: "Pizza Bella",
        cuisines: "Italian, Pizzas, Pasta",
        rating: 4.8,
        reviewsCount: "1.2k+ ratings",
        deliveryTime: "25 mins",
        priceForTwo: "₹500 for two",
        image: "https://images.unsplash.com/photo-1579751626657-72bc17010498?auto=format&fit=crop&w=600&q=80",
        promo: "Flat 50% Off",
        menuCategories: ["pizza", "drinks", "desserts"],
        nearby: true,
        fastDelivery: true
    },
    {
        id: 2,
        name: "Burger Craft",
        cuisines: "American, Burgers, Sides",
        rating: 4.6,
        reviewsCount: "800+ ratings",
        deliveryTime: "15 mins",
        priceForTwo: "₹350 for two",
        image: "https://images.unsplash.com/photo-1550547660-d9450f859349?auto=format&fit=crop&w=600&q=80",
        promo: "Free Delivery",
        menuCategories: ["burger", "drinks", "desserts"],
        nearby: true,
        fastDelivery: true
    },
    {
        id: 3,
        name: "Biryani Express",
        cuisines: "Indian, Biryani, Mughlai",
        rating: 4.7,
        reviewsCount: "2.4k+ ratings",
        deliveryTime: "30 mins",
        priceForTwo: "₹400 for two",
        image: "https://images.unsplash.com/photo-1626777552726-4a6b54c97e46?auto=format&fit=crop&w=600&q=80",
        promo: "Flat 20% Off",
        menuCategories: ["biryani", "drinks"],
        nearby: false,
        fastDelivery: false
    },
    {
        id: 4,
        name: "Sweet Treats Cafe",
        cuisines: "Desserts, Ice Cream, Beverages",
        rating: 4.5,
        reviewsCount: "500+ ratings",
        deliveryTime: "20 mins",
        priceForTwo: "₹250 for two",
        image: "https://images.unsplash.com/photo-1559622482-4f300fe22864?auto=format&fit=crop&w=600&q=80",
        promo: "Buy 1 Get 1 Free",
        menuCategories: ["desserts", "drinks"],
        nearby: true,
        fastDelivery: false
    }
];

let FOOD_ITEMS = [
    {
        id: 101,
        restaurantId: 1,
        name: "Margherita Pizza",
        category: "pizza",
        price: 249,
        rating: 4.8,
        reviewsCount: "120 reviews",
        deliveryTime: "25m",
        image: "https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=600&q=80",
        description: "Classic Italian pizza loaded with mozzarella cheese, rich tomato sauce, and garnished with fresh basil leaves.",
        veg: true,
        trending: true,
        sizes: [
            { name: "Small (8\")", extraPrice: 0 },
            { name: "Medium (10\")", extraPrice: 99 },
            { name: "Large (12\")", extraPrice: 149 }
        ],
        crusts: ["Classic Hand Tossed", "Cheese Burst (+ ₹99)", "Thin Crust"],
        toppings: [
            { name: "Extra Mozzarella", price: 49 },
            { name: "Mushrooms", price: 29 },
            { name: "Olives", price: 29 },
            { name: "Bell Peppers", price: 29 }
        ]
    },
    {
        id: 102,
        restaurantId: 2,
        name: "Crispy Chicken Burger",
        category: "burger",
        price: 179,
        rating: 4.7,
        reviewsCount: "250 reviews",
        deliveryTime: "15m",
        image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=600&q=80",
        description: "Golden crispy fried chicken breast fillet topped with fresh lettuce, melted cheese, and creamy chef's special mayonnaise in a toasted brioche bun.",
        veg: false,
        trending: true,
        sizes: [
            { name: "Single Patty", extraPrice: 0 },
            { name: "Double Patty (+ ₹59)", extraPrice: 59 }
        ],
        crusts: ["Standard Brioche", "Whole Wheat Bun", "Gluten Free Bun (+ ₹29)"],
        toppings: [
            { name: "Extra Cheese", price: 29 },
            { name: "Crispy Bacon", price: 49 },
            { name: "Jalapenos", price: 19 }
        ]
    },
    {
        id: 103,
        restaurantId: 3,
        name: "Hyderabadi Chicken Biryani",
        category: "biryani",
        price: 349,
        rating: 4.9,
        reviewsCount: "480 reviews",
        deliveryTime: "30m",
        image: "https://images.unsplash.com/photo-1633945274405-b6c8069047b0?auto=format&fit=crop&w=600&q=80",
        description: "Aromatic, rich, and flavorful basmati rice layered with tender spiced marinated chicken cooked on slow dum heat, garnished with fried onions, mint, and boiled eggs.",
        veg: false,
        trending: true,
        sizes: [
            { name: "Regular Serves 1", extraPrice: 0 },
            { name: "Jumbo Serves 2-3 (+ ₹149)", extraPrice: 149 }
        ],
        crusts: ["Mild Spicy", "Medium Spicy", "Extra Spicy"],
        toppings: [
            { name: "Extra Chicken Piece", price: 79 },
            { name: "Extra Boiled Egg", price: 15 },
            { name: "Extra Raita", price: 10 }
        ]
    },
    {
        id: 104,
        restaurantId: 4,
        name: "Chocolate Lava Cake",
        category: "desserts",
        price: 99,
        rating: 4.8,
        reviewsCount: "180 reviews",
        deliveryTime: "20m",
        image: "https://images.unsplash.com/photo-1551024601-bec78aea704b?auto=format&fit=crop&w=600&q=80",
        description: "Delicious chocolate cake with a liquid cocoa core that flows out warmly. Best served with vanilla ice cream.",
        veg: true,
        trending: true,
        sizes: [
            { name: "Single Serving", extraPrice: 0 },
            { name: "Pack of 2 (+ ₹79)", extraPrice: 79 }
        ],
        crusts: ["Warm Lava Cake", "Chilled Fudge style"],
        toppings: [
            { name: "Scoop of Vanilla Ice Cream", price: 39 },
            { name: "Chocolate Chips", price: 19 }
        ]
    },
    {
        id: 105,
        restaurantId: 1,
        name: "Tropical Mint Mojito",
        category: "drinks",
        price: 89,
        rating: 4.5,
        reviewsCount: "60 reviews",
        deliveryTime: "10m",
        image: "https://images.unsplash.com/photo-1497534446932-c925b458314e?auto=format&fit=crop&w=600&q=80",
        description: "A super refreshing mocktail combining fresh mint leaves, lime wedges, simple syrup, and sparkling soda with crushed ice.",
        veg: true,
        trending: false,
        sizes: [
            { name: "Regular 300ml", extraPrice: 0 },
            { name: "Large 500ml (+ ₹29)", extraPrice: 29 }
        ],
        crusts: ["Standard Ice", "Less Ice", "No Ice"],
        toppings: [
            { name: "Extra Mint", price: 10 },
            { name: "Lemon Slice", price: 5 }
        ]
    },
    {
        id: 106,
        restaurantId: 1,
        name: "Double Pepperoni Pizza",
        category: "pizza",
        price: 399,
        rating: 4.7,
        reviewsCount: "140 reviews",
        deliveryTime: "25m",
        image: "https://images.unsplash.com/photo-1628840042765-356cda07504e?auto=format&fit=crop&w=600&q=80",
        description: "Loaded pizza base topped with marinara sauce, double pepperoni slices, and loaded with extra premium mozzarella cheese.",
        veg: false,
        trending: true,
        sizes: [
            { name: "Small (8\")", extraPrice: 0 },
            { name: "Medium (10\")", extraPrice: 99 },
            { name: "Large (12\")", extraPrice: 169 }
        ],
        crusts: ["Classic Hand Tossed", "Cheese Burst (+ ₹99)", "Pan Crust"],
        toppings: [
            { name: "Extra Pepperoni", price: 69 },
            { name: "Mushrooms", price: 29 },
            { name: "Jalapenos", price: 19 }
        ]
    },
    {
        id: 107,
        restaurantId: 2,
        name: "Smokey BBQ Bacon Burger",
        category: "burger",
        price: 229,
        rating: 4.6,
        reviewsCount: "95 reviews",
        deliveryTime: "18m",
        image: "https://images.unsplash.com/photo-1553979459-d2229ba7433b?auto=format&fit=crop&w=600&q=80",
        description: "Flame-grilled beef patty with crispy smoked bacon, melted cheddar cheese, onion rings, and smokey sweet BBQ sauce.",
        veg: false,
        trending: false,
        sizes: [
            { name: "Single Patty", extraPrice: 0 },
            { name: "Double Patty (+ ₹69)", extraPrice: 69 }
        ],
        crusts: ["Standard Bun", "Cheese Bun (+ ₹29)"],
        toppings: [
            { name: "Extra Bacon", price: 49 },
            { name: "Fried Egg", price: 29 }
        ]
    },
    {
        id: 108,
        restaurantId: 4,
        name: "New York Strawberry Cheesecake",
        category: "desserts",
        price: 149,
        rating: 4.6,
        reviewsCount: "110 reviews",
        deliveryTime: "20m",
        image: "https://images.unsplash.com/photo-1524351199679-46cddf530c04?auto=format&fit=crop&w=600&q=80",
        description: "Rich, dense, and creamy vanilla cheesecake slice baked on a graham cracker crust and topped with sweet strawberry glaze and fresh strawberries.",
        veg: true,
        trending: false,
        sizes: [
            { name: "1 Slice", extraPrice: 0 },
            { name: "2 Slices (+ ₹99)", extraPrice: 99 }
        ],
        crusts: ["Graham Cracker Crust"],
        toppings: [
            { name: "Extra Strawberry Glaze", price: 29 },
            { name: "Whipped Cream", price: 19 }
        ]
    }
];

// Load customized items list from localStorage if initialized by admin
if (localStorage.getItem('foodrush_food_items')) {
    FOOD_ITEMS = JSON.parse(localStorage.getItem('foodrush_food_items'));
}

// --- GLOBALS & STATE INITIALIZATION ---
document.addEventListener('DOMContentLoaded', () => {
    initTheme();
    initStickyHeader();
    initMobileSidebar();
    updateCartBadges();
    initFloatCart();
    checkUserSession();
    initNotificationBell();
});

// --- THEME SWITCHING (DARK / LIGHT) ---
function initTheme() {
    const currentTheme = localStorage.getItem('theme') || 'light';
    document.documentElement.setAttribute('data-theme', currentTheme);
    updateThemeIcons(currentTheme);

    const themeSwitches = document.querySelectorAll('.theme-switch');
    themeSwitches.forEach(btn => {
        btn.addEventListener('click', () => {
            const activeTheme = document.documentElement.getAttribute('data-theme');
            const newTheme = activeTheme === 'dark' ? 'light' : 'dark';
            document.documentElement.setAttribute('data-theme', newTheme);
            localStorage.setItem('theme', newTheme);
            updateThemeIcons(newTheme);
            showToast(`${newTheme.charAt(0).toUpperCase() + newTheme.slice(1)} mode enabled!`, 'info');
        });
    });
}

function updateThemeIcons(theme) {
    const themeSwitches = document.querySelectorAll('.theme-switch i');
    themeSwitches.forEach(icon => {
        if (theme === 'dark') {
            icon.className = 'fas fa-sun';
        } else {
            icon.className = 'fas fa-moon';
        }
    });
}

// --- STICKY HEADER ---
function initStickyHeader() {
    const header = document.querySelector('header');
    if (!header) return;
    
    window.addEventListener('scroll', () => {
        if (window.scrollY > 20) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
    });
}

// --- MOBILE SIDEBAR ---
function initMobileSidebar() {
    const menuToggle = document.querySelector('.menu-toggle');
    const sidebar = document.querySelector('.sidebar');
    const sidebarClose = document.querySelector('.sidebar-close');
    const overlay = document.querySelector('.sidebar-overlay');

    if (!sidebar || !overlay) return;

    if (menuToggle) {
        menuToggle.addEventListener('click', () => {
            sidebar.classList.add('active');
            overlay.classList.add('active');
        });
    }

    const closeMenu = () => {
        sidebar.classList.remove('active');
        overlay.classList.remove('active');
    };

    if (sidebarClose) sidebarClose.addEventListener('click', closeMenu);
    overlay.addEventListener('click', closeMenu);
}

// --- LOCALSTORAGE CART SYSTEM ---
function getCart() {
    return JSON.parse(localStorage.getItem('foodrush_cart')) || [];
}

function saveCart(cart) {
    localStorage.setItem('foodrush_cart', JSON.stringify(cart));
    updateCartBadges();
    // Dispatch custom event for pages to update live
    window.dispatchEvent(new Event('cartUpdated'));
}

function addToCart(item) {
    let cart = getCart();
    // Check if item already exists with SAME options
    const existingIndex = cart.findIndex(i => 
        i.id === item.id && 
        JSON.stringify(i.options || {}) === JSON.stringify(item.options || {})
    );

    if (existingIndex > -1) {
        cart[existingIndex].quantity += (item.quantity || 1);
    } else {
        cart.push({
            id: item.id,
            name: item.name,
            price: item.price,
            image: item.image,
            quantity: item.quantity || 1,
            options: item.options || {}
        });
    }

    saveCart(cart);
    showToast(`Added ${item.name} to Cart!`, 'success');
}

function updateCartBadges() {
    const cart = getCart();
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    const badges = document.querySelectorAll('.cart-badge');
    badges.forEach(badge => {
        badge.innerText = totalItems;
        if (totalItems === 0) {
            badge.style.display = 'none';
        } else {
            badge.style.display = 'flex';
        }
    });
}

function initFloatCart() {
    // If not on cart or checkout pages, show floating cart if it has items
    const isCartOrCheckout = window.location.pathname.includes('cart.html') || window.location.pathname.includes('checkout.html');
    if (isCartOrCheckout) return;

    let floatCart = document.querySelector('.float-cart');
    if (!floatCart) {
        floatCart = document.createElement('a');
        floatCart.href = 'cart.html';
        floatCart.className = 'float-cart';
        floatCart.innerHTML = `
            <i class="fas fa-shopping-bag"></i>
            <span class="cart-badge" style="display: none;">0</span>
        `;
        document.body.appendChild(floatCart);
    }

    const updateFloatVisibility = () => {
        const cart = getCart();
        const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
        const badge = floatCart.querySelector('.cart-badge');
        
        if (badge) {
            badge.innerText = totalItems;
            badge.style.display = totalItems > 0 ? 'flex' : 'none';
        }
        
        // Show float cart only if cart is not empty
        floatCart.style.display = totalItems > 0 ? 'flex' : 'none';
    };

    updateFloatVisibility();
    window.addEventListener('cartUpdated', updateFloatVisibility);
}

// --- TOAST NOTIFICATIONS ---
function showToast(message, type = 'info') {
    let container = document.querySelector('.toast-container');
    if (!container) {
        container = document.createElement('div');
        container.className = 'toast-container';
        document.body.appendChild(container);
    }

    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    
    let iconClass = 'info-circle';
    if (type === 'success') iconClass = 'check-circle';
    if (type === 'error') iconClass = 'exclamation-circle';

    toast.innerHTML = `
        <i class="fas fa-${iconClass}"></i>
        <span>${message}</span>
        <i class="fas fa-times toast-close"></i>
    `;

    container.appendChild(toast);

    const removeToast = () => {
        toast.classList.add('fade-out');
        setTimeout(() => toast.remove(), 300);
    };

    toast.querySelector('.toast-close').addEventListener('click', removeToast);
    
    // Auto remove
    setTimeout(removeToast, 3500);
}

// --- USER SESSION CONTROL ---
function checkUserSession() {
    const user = JSON.parse(localStorage.getItem('foodrush_user'));
    const userNavAction = document.getElementById('user-nav-action');
    const mobileUserNavAction = document.getElementById('mobile-user-nav-action');

    if (userNavAction) {
        if (user) {
            userNavAction.innerHTML = `
                <a href="profile.html" class="btn btn-secondary">
                    <i class="fas fa-user-circle"></i> Hi, ${user.name.split(' ')[0]}
                </a>
            `;
        } else {
            userNavAction.innerHTML = `
                <a href="login.html" class="btn btn-primary">Login</a>
            `;
        }
    }

    if (mobileUserNavAction) {
        if (user) {
            mobileUserNavAction.innerHTML = `
                <a href="profile.html" class="sidebar-link">
                    <i class="fas fa-user-circle"></i> Profile
                </a>
            `;
        } else {
            mobileUserNavAction.innerHTML = `
                <a href="login.html" class="sidebar-link">Login / Register</a>
            `;
        }
    }
}

function initNotificationBell() {
    const notifyBtn = document.getElementById('notification-btn');
    if (notifyBtn) {
        notifyBtn.addEventListener('click', () => {
            showToast("You have 2 new coupon discounts available! Check your cart page.", "info");
        });
    }
}
