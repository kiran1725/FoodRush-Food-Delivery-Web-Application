document.addEventListener('DOMContentLoaded', () => {
    // Auth Guard
    const user = JSON.parse(localStorage.getItem('foodrush_user'));
    if (!user) {
        showToast("Please login to access your profile", "info");
        setTimeout(() => {
            window.location.href = 'login.html';
        }, 1000);
        return;
    }

    initProfilePage(user);
    initProfileTabs();
    initAvatarLoader();
});

// --- INITIALIZE PROFILE CARD & FORMS ---
function initProfilePage(user) {
    // Fill sidebar text
    document.getElementById('sidebar-user-name').innerText = user.name;
    document.getElementById('sidebar-user-joined').innerText = `Member since ${user.joinedDate || 'May 2026'}`;

    // Fill form inputs
    document.getElementById('prof-name').value = user.name;
    document.getElementById('prof-email').value = user.email;
    document.getElementById('prof-phone').value = user.phone || '';

    // Load Wallet and Reward points from localStorage
    const walletBal = localStorage.getItem('foodrush_wallet_balance') || '500';
    const rewardPts = localStorage.getItem('foodrush_user_points') || '1250';
    document.getElementById('wallet-balance-val').innerText = `₹${walletBal}`;
    document.getElementById('reward-points-val').innerText = `${rewardPts} pts`;

    // Load History and Addresses
    renderOrderHistory();
    renderSavedAddresses();
}

// --- TAB SWITCH NAVIGATION ---
function initProfileTabs() {
    const navItems = document.querySelectorAll('.profile-nav-item[data-target]');
    const panes = document.querySelectorAll('.profile-pane');

    navItems.forEach(item => {
        item.addEventListener('click', () => {
            navItems.forEach(nav => nav.classList.remove('active'));
            panes.forEach(p => p.classList.remove('active'));

            item.classList.add('active');
            const targetId = item.getAttribute('data-target');
            document.getElementById(targetId).classList.add('active');
        });
    });
}

// --- RENDER ORDER HISTORY ---
function renderOrderHistory() {
    const container = document.getElementById('order-history-container');
    if (!container) return;

    let history = JSON.parse(localStorage.getItem('foodrush_order_history'));

    // Populate mock history if empty
    if (!history || history.length === 0) {
        history = [
            {
                orderId: "FR-920485",
                date: "May 20, 2026",
                items: "1 x Margherita Pizza, 1 x Tropical Mint Mojito",
                amount: "₹338",
                status: "Delivered",
                address: "123 Main Street, Apartment 4B"
            },
            {
                orderId: "FR-124982",
                date: "May 15, 2026",
                items: "2 x Crispy Chicken Burger, 1 x Chocolate Lava Cake",
                amount: "₹457",
                status: "Delivered",
                address: "456 Corporate Blvd, Suite 100"
            }
        ];
        localStorage.setItem('foodrush_order_history', JSON.stringify(history));
    }

    container.innerHTML = history.map(o => {
        const isTrackable = (o.status === 'Preparing' || o.status === 'Out for Delivery' || o.status === 'Picked Up' || o.status === 'On The Way');
        const statusClass = o.status.toLowerCase().replace(/\s+/g, '-');
        const trackHtml = isTrackable 
            ? `<button class="btn btn-primary" style="padding: 6px 12px; font-size: 11px; margin-top: 8px;" onclick="location.href='tracking.html?id=${o.orderId}'"><i class="fas fa-motorcycle"></i> Track Order ⚡</button>` 
            : '';
        return `
            <div class="order-history-card">
                <div class="order-h-header">
                    <span>Order ID: <strong>${o.orderId}</strong></span>
                    <span>Date: ${o.date}</span>
                </div>
                <div class="order-h-body">
                    <div class="order-items-detail">
                        <h4>${o.items}</h4>
                        <p><i class="fas fa-map-marker-alt"></i> Delivered to: ${o.address || 'Home Address'}</p>
                        ${trackHtml}
                    </div>
                    <div style="text-align: right; min-width: 90px;">
                        <div style="font-weight: 700; color: var(--primary); margin-bottom: 6px;">${o.amount}</div>
                        <span class="order-status ${statusClass}">${o.status}</span>
                    </div>
                </div>
            </div>
        `;
    }).join('');
}

// --- RENDER SAVED ADDRESSES ---
function renderSavedAddresses() {
    const container = document.getElementById('saved-addresses-container');
    if (!container) return;

    const addresses = [
        {
            title: "Home",
            icon: "home",
            address: "123 Main Street, Apartment 4B, New York, NY 10001"
        },
        {
            title: "Work",
            icon: "briefcase",
            address: "456 Corporate Blvd, Suite 100, New York, NY 10022"
        }
    ];

    container.innerHTML = addresses.map(addr => `
        <div class="card" style="display: flex; justify-content: space-between; align-items: center; padding: 20px; border-radius: var(--border-radius-sm); margin: 0;">
            <div style="display: flex; gap: 16px; align-items: center;">
                <div class="contact-icon" style="width: 44px; height: 44px;"><i class="fas fa-${addr.icon}"></i></div>
                <div>
                    <h4 style="font-size: 15px; margin-bottom: 4px;">${addr.title}</h4>
                    <p style="font-size: 12px; color: var(--text-secondary);">${addr.address}</p>
                </div>
            </div>
            <div style="display: flex; gap: 8px;">
                <button class="btn btn-secondary" style="padding: 8px 14px; font-size: 12px;" onclick="showToast('Edit Address Modal Opened (Mock)', 'info')">Edit</button>
                <button class="btn-icon" style="width: 32px; height: 32px;" onclick="showToast('Cannot delete primary address', 'error')"><i class="fas fa-trash-alt"></i></button>
            </div>
        </div>
    `).join('');
}

// --- SAVE PROFILE DETAILS ---
function saveProfileChanges(e) {
    e.preventDefault();
    const name = document.getElementById('prof-name').value.trim();
    const email = document.getElementById('prof-email').value.trim();
    const phone = document.getElementById('prof-phone').value.trim();

    const user = JSON.parse(localStorage.getItem('foodrush_user'));
    user.name = name;
    user.email = email;
    user.phone = phone;

    localStorage.setItem('foodrush_user', JSON.stringify(user));
    
    // Update Sidebar name
    document.getElementById('sidebar-user-name').innerText = name;
    
    // Refresh navbar session name
    checkUserSession();
    
    showToast("Profile changes saved successfully!", "success");
}

// --- AVATAR UPLOADER ---
function initAvatarLoader() {
    const savedAvatar = localStorage.getItem('foodrush_user_avatar');
    if (savedAvatar) {
        document.getElementById('profile-avatar-img').src = savedAvatar;
    }
}

function handleAvatarChange(e) {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = function(evt) {
        const base64Data = evt.target.result;
        // Save base64 img in localStorage
        localStorage.setItem('foodrush_user_avatar', base64Data);
        // Set visual img src
        document.getElementById('profile-avatar-img').src = base64Data;
        showToast("Profile picture updated!", "success");
    };
    reader.readAsDataURL(file);
}

// --- LOGOUT SESSION ---
function handleLogout() {
    localStorage.removeItem('foodrush_user');
    localStorage.removeItem('foodrush_user_avatar');
    showToast("Logging out...", "info");

    setTimeout(() => {
        window.location.href = 'index.html';
    }, 1000);
}

// --- ADD WALLET MONEY (MOCK) ---
window.addWalletMoney = function() {
    const money = prompt("Enter amount to add to your FoodRush wallet (₹):", "500");
    if (!money) return;
    const amt = parseInt(money);
    if (isNaN(amt) || amt <= 0) {
        showToast("Invalid amount entered!", "error");
        return;
    }
    let walletBal = parseInt(localStorage.getItem('foodrush_wallet_balance')) || 500;
    walletBal += amt;
    localStorage.setItem('foodrush_wallet_balance', walletBal);
    document.getElementById('wallet-balance-val').innerText = `₹${walletBal}`;
    showToast(`Successfully added ₹${amt} to your wallet!`, "success");
};
