let appliedCoupon = null;

document.addEventListener('DOMContentLoaded', () => {
    initCartPage();

    const applyCouponBtn = document.getElementById('btn-apply-coupon');
    if (applyCouponBtn) {
        applyCouponBtn.addEventListener('click', handleApplyCoupon);
    }
});

// --- RENDER CART LIST & CALCS ---
function initCartPage() {
    const cart = getCart();
    const emptyContainer = document.getElementById('empty-cart-container');
    const activeContainer = document.getElementById('active-cart-container');
    const listContainer = document.getElementById('cart-items-list');

    if (!emptyContainer || !activeContainer) return;

    if (cart.length === 0) {
        emptyContainer.style.display = 'block';
        activeContainer.style.display = 'none';
        return;
    }

    emptyContainer.style.display = 'none';
    activeContainer.style.display = 'grid';

    if (listContainer) {
        listContainer.innerHTML = cart.map((item, idx) => {
            const customizations = [];
            if (item.options.size) customizations.push(`Size: ${item.options.size}`);
            if (item.options.crust) customizations.push(`Choice: ${item.options.crust}`);
            if (item.options.toppings && item.options.toppings.length > 0) {
                customizations.push(`Toppings: ${item.options.toppings.join(', ')}`);
            }
            const custText = customizations.join(' | ');

            return `
                <div class="cart-item">
                    <img src="${item.image}" alt="${item.name}" class="cart-item-img">
                    <div class="cart-item-details">
                        <h4>${item.name}</h4>
                        <p class="cart-item-cust">${custText || 'Standard selection'}</p>
                        <div class="cart-item-price">₹${item.price}</div>
                    </div>
                    <div class="btn-qty-control" style="margin: 0 16px;">
                        <button onclick="updateCartItemQty(${idx}, -1)">-</button>
                        <span>${item.quantity}</span>
                        <button onclick="updateCartItemQty(${idx}, 1)">+</button>
                    </div>
                    <div style="font-weight: 700; min-width: 80px; text-align: right;">
                        ₹${item.price * item.quantity}
                    </div>
                    <button class="btn-remove-item" onclick="removeCartItem(${idx})" aria-label="Remove Item">
                        <i class="fas fa-trash-alt"></i>
                    </button>
                </div>
            `;
        }).join('');
    }

    calculateTotals(cart);
}

// --- QUANTITY MODIFIERS ---
function updateCartItemQty(index, change) {
    let cart = getCart();
    if (!cart[index]) return;

    cart[index].quantity += change;

    if (cart[index].quantity <= 0) {
        cart.splice(index, 1);
        showToast("Item removed from cart", "info");
    }

    saveCart(cart);
    initCartPage();
}

function removeCartItem(index) {
    let cart = getCart();
    cart.splice(index, 1);
    saveCart(cart);
    initCartPage();
    showToast("Item removed from cart", "info");
}

// --- CALCULATE BILL TOTALS ---
function calculateTotals(cart) {
    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    
    // Swiggy-like Platform Fee of ₹5
    const platformFee = 5;
    
    // Free delivery if subtotal >= 499 or coupon code triggers it
    let deliveryFee = 30;
    if (subtotal >= 499 || (appliedCoupon && appliedCoupon.code === 'FREEWEEKEND')) {
        deliveryFee = 0;
    }

    const taxes = Math.round(subtotal * 0.05); // 5% GST

    let discount = 0;
    const discountRow = document.getElementById('coupon-discount-row');
    const discountLbl = document.getElementById('summary-discount');

    if (appliedCoupon) {
        if (appliedCoupon.code === 'FOODRUSH50') {
            discount = Math.round(subtotal * 0.50);
            if (discount > 150) discount = 150; // Cap at ₹150
        } else if (appliedCoupon.code === 'WELCOME') {
            if (subtotal >= 299) {
                discount = 75; // Flat ₹75 discount
            } else {
                appliedCoupon = null;
                showToast("WELCOME coupon requires minimum ₹299 subtotal. Removed.", "error");
                document.getElementById('coupon-status-lbl').innerText = "";
            }
        }
    }

    if (discount > 0) {
        discountRow.style.display = 'flex';
        discountLbl.innerText = `-₹${discount}`;
    } else {
        discountRow.style.display = 'none';
    }

    const grandTotal = subtotal + deliveryFee + platformFee + taxes - discount;

    // Set UI Label values
    document.getElementById('summary-subtotal').innerText = `₹${subtotal}`;
    document.getElementById('summary-delivery').innerText = deliveryFee === 0 ? "FREE" : `₹${deliveryFee}`;
    
    const platEl = document.getElementById('summary-platform');
    if (platEl) platEl.innerText = `₹${platformFee}`;
    
    document.getElementById('summary-taxes').innerText = `₹${taxes}`;
    document.getElementById('summary-grandtotal').innerText = `₹${grandTotal}`;

    // Store calculated totals for checkout page
    const checkoutTotals = {
        subtotal: subtotal,
        delivery: deliveryFee,
        platformFee: platformFee,
        taxes: taxes,
        discount: discount,
        grandTotal: grandTotal,
        coupon: appliedCoupon ? appliedCoupon.code : null
    };
    sessionStorage.setItem('foodrush_checkout_totals', JSON.stringify(checkoutTotals));
}

// --- APPLY COUPON CODES ---
function handleApplyCoupon() {
    const input = document.getElementById('coupon-input');
    const statusLbl = document.getElementById('coupon-status-lbl');
    
    if (!input || !statusLbl) return;

    const code = input.value.toUpperCase().trim();
    if (code === "") {
        showToast("Please enter a coupon code", "error");
        return;
    }

    const cart = getCart();
    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);

    if (code === 'FOODRUSH50') {
        appliedCoupon = { code: 'FOODRUSH50' };
        statusLbl.style.color = 'var(--success)';
        statusLbl.innerText = "FOODRUSH50 applied successfully! 50% off (up to ₹150)";
        showToast("50% discount coupon applied!", "success");
    } else if (code === 'WELCOME') {
        if (subtotal >= 299) {
            appliedCoupon = { code: 'WELCOME' };
            statusLbl.style.color = 'var(--success)';
            statusLbl.innerText = "WELCOME applied successfully! Flat ₹75 off";
            showToast("Flat ₹75 discount applied!", "success");
        } else {
            statusLbl.style.color = 'var(--danger)';
            statusLbl.innerText = "WELCOME requires a minimum subtotal of ₹299";
            showToast("Subtotal is less than ₹299", "error");
            appliedCoupon = null;
        }
    } else if (code === 'FREEWEEKEND') {
        appliedCoupon = { code: 'FREEWEEKEND' };
        statusLbl.style.color = 'var(--success)';
        statusLbl.innerText = "FREEWEEKEND applied! Free delivery charges";
        showToast("Free delivery charges applied!", "success");
    } else {
        statusLbl.style.color = 'var(--danger)';
        statusLbl.innerText = "Invalid coupon code";
        showToast("Invalid coupon code", "error");
        appliedCoupon = null;
    }

    calculateTotals(cart);
}

// --- PROCEED ROUTE AUTH ---
function proceedToCheckout() {
    const user = localStorage.getItem('foodrush_user');
    if (!user) {
        showToast("Please login first to proceed to checkout!", "info");
        setTimeout(() => {
            window.location.href = 'login.html';
        }, 1200);
        return;
    }

    window.location.href = 'checkout.html';
}
