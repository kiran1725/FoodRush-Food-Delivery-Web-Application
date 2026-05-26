let activeAddress = 'home';
let activePayment = 'cod';
let activeTip = 0;

document.addEventListener('DOMContentLoaded', () => {
    const cart = getCart();
    if (cart.length === 0) {
        showToast("Your cart is empty! Redirecting...", "error");
        setTimeout(() => { window.location.href = 'index.html'; }, 1000);
        return;
    }

    renderCheckoutSummary(cart);
    initPaymentFormFormatters();
});

// --- RENDER ORDER SUMMARY LIST & BILL ---
function renderCheckoutSummary(cart) {
    // 1. Items Summary List
    const itemsList = document.getElementById('checkout-items-summary');
    if (itemsList) {
        itemsList.innerHTML = cart.map(item => `
            <div style="display: flex; justify-content: space-between; font-size: 13px; color: var(--text-secondary);">
                <span>${item.quantity} x ${item.name} <small style="display: block; font-size: 10px;">${item.options.size || 'Standard'}</small></span>
                <span style="font-weight: 500; color: var(--text-primary);">₹${item.price * item.quantity}</span>
            </div>
        `).join('');
    }

    recalculateCheckoutTotals();
}

// --- RECALCULATE BILL WITH TIP AND PLATFORM FEE ---
function recalculateCheckoutTotals() {
    const cart = getCart();
    const totalsStr = sessionStorage.getItem('foodrush_checkout_totals');
    
    let subtotal = 0;
    let delivery = 30;
    let platformFee = 5;
    let taxes = 0;
    let discount = 0;
    
    if (totalsStr) {
        const t = JSON.parse(totalsStr);
        subtotal = parseInt(t.subtotal) || 0;
        delivery = parseInt(t.delivery) || 0;
        platformFee = parseInt(t.platformFee) || 5;
        taxes = parseInt(t.taxes) || 0;
        discount = parseInt(t.discount) || 0;
    } else {
        subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        delivery = subtotal >= 499 ? 0 : 30;
        taxes = Math.round(subtotal * 0.05);
    }
    
    const grand = subtotal + delivery + platformFee + taxes + activeTip - discount;
    
    document.getElementById('check-subtotal').innerText = `₹${subtotal}`;
    document.getElementById('check-delivery').innerText = delivery === 0 ? "FREE" : `₹${delivery}`;
    
    const platEl = document.getElementById('check-platform');
    if (platEl) platEl.innerText = `₹${platformFee}`;
    
    const tipRow = document.getElementById('check-tip-row');
    const tipVal = document.getElementById('check-tip');
    if (activeTip > 0) {
        if (tipRow) tipRow.style.display = 'flex';
        if (tipVal) tipVal.innerText = `₹${activeTip}`;
    } else {
        if (tipRow) tipRow.style.display = 'none';
    }
    
    document.getElementById('check-taxes').innerText = `₹${taxes}`;
    
    const discRow = document.getElementById('check-discount-row');
    if (discount > 0) {
        if (discRow) discRow.style.display = 'flex';
        document.getElementById('check-discount').innerText = `-₹${discount}`;
    } else {
        if (discRow) discRow.style.display = 'none';
    }
    
    document.getElementById('check-grandtotal').innerText = `₹${grand}`;
}

// --- TIP DELIVERY PARTNER ---
window.addTip = function(amount) {
    activeTip = amount;
    
    // Toggle active state in buttons
    const buttons = document.querySelectorAll('.tip-btn');
    buttons.forEach(btn => {
        btn.classList.remove('active');
        btn.style.borderColor = 'var(--border-color)';
    });
    
    const activeBtn = document.getElementById(`btn-tip-${amount}`);
    if (activeBtn) {
        activeBtn.classList.add('active');
        activeBtn.style.borderColor = 'var(--primary)';
    }
    
    const msg = document.getElementById('tip-msg');
    if (msg) {
        msg.innerText = amount > 0 ? `Thank you for tipping ₹${amount}! ❤️` : '';
    }
    
    recalculateCheckoutTotals();
};

// --- SELECT ADDRESS CARD ---
function selectAddress(cardElement, addressType) {
    const cards = document.querySelectorAll('.address-card');
    cards.forEach(c => c.classList.remove('active'));
    cardElement.classList.add('active');
    activeAddress = addressType;
}

// --- SELECT PAYMENT OPTION ---
function selectPayment(optionElement, paymentType) {
    // Set active class on options
    const options = document.querySelectorAll('.payment-option');
    options.forEach(o => {
        o.classList.remove('active');
        const radio = o.querySelector('input[type="radio"]');
        if (radio) radio.checked = false;
    });

    optionElement.classList.add('active');
    const activeRadio = optionElement.querySelector('input[type="radio"]');
    if (activeRadio) activeRadio.checked = true;

    // Toggle details boxes
    const detailsBoxes = document.querySelectorAll('.payment-details');
    detailsBoxes.forEach(box => box.classList.remove('active'));

    activePayment = paymentType;

    if (paymentType === 'upi') {
        document.getElementById('upi-details-box').classList.add('active');
    } else if (paymentType === 'card') {
        document.getElementById('card-details-box').classList.add('active');
    }
}

// --- CREDIT CARD & EXPIRE FORMATTERS ---
function initPaymentFormFormatters() {
    const cardInput = document.getElementById('card-num');
    if (cardInput) {
        cardInput.addEventListener('input', (e) => {
            let val = e.target.value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
            let matches = val.match(/\d{4,16}/g);
            let match = matches && matches[0] || '';
            let parts = [];

            for (let i = 0, len = match.length; i < len; i += 4) {
                parts.push(match.substring(i, i + 4));
            }

            if (parts.length > 0) {
                e.target.value = parts.join(' ');
            } else {
                e.target.value = val;
            }
        });
    }

    const expiryInput = document.getElementById('card-expiry');
    if (expiryInput) {
        expiryInput.addEventListener('input', (e) => {
            let val = e.target.value.replace(/\//g, '').replace(/[^0-9]/gi, '');
            if (val.length >= 2) {
                e.target.value = val.substring(0, 2) + '/' + val.substring(2, 4);
            } else {
                e.target.value = val;
            }
        });
    }
}

// --- PLACE ORDER SUBMIT ---
function placeOrderSubmit() {
    const cart = getCart();
    
    // 1. Validation
    if (activePayment === 'upi') {
        const upiVal = document.getElementById('upi-vpa').value.trim();
        if (!upiVal.includes('@')) {
            showToast("Please enter a valid UPI ID (e.g. name@bank)", "error");
            return;
        }
    } else if (activePayment === 'card') {
        const num = document.getElementById('card-num').value.replace(/\s/g, '');
        const expiry = document.getElementById('card-expiry').value.trim();
        const cvv = document.getElementById('card-cvv').value.trim();
        const name = document.getElementById('card-name').value.trim();

        if (num.length < 16 || expiry.length < 5 || cvv.length < 3 || name === '') {
            showToast("Please enter valid Credit Card details", "error");
            return;
        }
    }

    // Load checkout total price
    let grandTotalStr = "₹0";
    let subtotalVal = 0;
    const totalsStr = sessionStorage.getItem('foodrush_checkout_totals');
    if (totalsStr) {
        const t = JSON.parse(totalsStr);
        subtotalVal = parseInt(t.subtotal);
        const grandTotal = parseInt(t.grandTotal) + activeTip;
        grandTotalStr = `₹${grandTotal}`;
    } else {
        const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        subtotalVal = subtotal;
        const delivery = subtotal >= 499 ? 0 : 30;
        const platformFee = 5;
        const taxes = Math.round(subtotal * 0.05);
        const grandTotal = subtotal + delivery + platformFee + taxes + activeTip;
        grandTotalStr = `₹${grandTotal}`;
    }

    // 2. Build mock order details with 'Preparing' status
    const orderId = `FR-${Math.floor(Math.random() * 900000) + 100000}`;
    const newOrder = {
        orderId: orderId,
        date: new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }),
        items: cart.map(c => `${c.quantity} x ${c.name}`).join(', '),
        amount: grandTotalStr,
        status: 'Preparing', // Starting status
        address: activeAddress === 'home' ? '123 Main St, Apartment 4B' : '456 Corporate Blvd, Suite 100'
    };

    // Prepend new order to user order history
    let history = JSON.parse(localStorage.getItem('foodrush_order_history')) || [];
    history.unshift(newOrder);
    localStorage.setItem('foodrush_order_history', JSON.stringify(history));

    // Swiggy Reward Points addition: e.g. 1 point for every ₹10 spent
    const rewardPointsAdded = Math.round(subtotalVal / 10);
    let userPoints = parseInt(localStorage.getItem('foodrush_user_points')) || 250;
    userPoints += rewardPointsAdded;
    localStorage.setItem('foodrush_user_points', userPoints);

    // Wallet balance deduction if activePayment were wallet (mock cod/upi/card for now)

    // Clear cart and calculations
    saveCart([]);
    sessionStorage.removeItem('foodrush_checkout_totals');

    // Save success information
    sessionStorage.setItem('foodrush_success_order', JSON.stringify({
        id: orderId,
        amount: grandTotalStr,
        deliveryTime: '25 - 30 Mins',
        address: newOrder.address
    }));

    showToast("Processing Payment...", "info");
    
    setTimeout(() => {
        showToast("Order Placed Successfully!", "success");
        setTimeout(() => {
            window.location.href = 'order-success.html';
        }, 800);
    }, 1500);
}
