document.addEventListener('DOMContentLoaded', () => {
    initAdminNavigation();
    initAdminDatabase();
    
    // Initial renders
    renderDashboardStats();
    renderOrdersTable();
    renderMenuTable();
    renderUsersTable();
});

// --- ADMIN SIDEBAR NAVIGATION ---
function initAdminNavigation() {
    const navItems = document.querySelectorAll('.admin-nav-item[data-target]');
    const panels = document.querySelectorAll('.admin-panel');

    navItems.forEach(item => {
        item.addEventListener('click', () => {
            navItems.forEach(n => n.classList.remove('active'));
            panels.forEach(p => p.classList.remove('active'));

            item.classList.add('active');
            const targetId = item.getAttribute('data-target');
            const targetPanel = document.getElementById(targetId);
            if (targetPanel) targetPanel.classList.add('active');
            
            // Re-render relevant tables
            if (targetId === 'panel-dashboard') renderDashboardStats();
            if (targetId === 'panel-orders') renderOrdersTable();
            if (targetId === 'panel-menu') renderMenuTable();
            if (targetId === 'panel-users') renderUsersTable();
            
            // Close mobile menu if active
            const sidebar = document.querySelector('.admin-sidebar');
            if (sidebar) sidebar.classList.remove('active');
        });
    });
}

window.toggleAdminSidebar = function() {
    const sidebar = document.querySelector('.admin-sidebar');
    if (sidebar) sidebar.classList.toggle('active');
};

// --- DATABASE SEEDING IN LOCALSTORAGE ---
function initAdminDatabase() {
    // 1. Seed food items database
    if (!localStorage.getItem('foodrush_food_items')) {
        localStorage.setItem('foodrush_food_items', JSON.stringify(FOOD_ITEMS));
    }
    // 2. Seed mock user accounts database
    if (!localStorage.getItem('foodrush_users_list')) {
        const mockUsers = [
            { id: 1, name: "John Doe", email: "john@doe.com", phone: "9876543210", joined: "May 10, 2026", status: "Active" },
            { id: 2, name: "Sarah Miller", email: "sarah@miller.com", phone: "9988776655", joined: "May 15, 2026", status: "Active" },
            { id: 3, name: "Marcus Thompson", email: "marcus@thompson.com", phone: "9000088888", joined: "May 18, 2026", status: "Active" },
            { id: 4, name: "Alisha Roy", email: "alisha@roy.com", phone: "9123456789", joined: "May 20, 2026", status: "Suspended" }
        ];
        
        // Add currently logged in user if exists
        const activeUser = JSON.parse(localStorage.getItem('foodrush_user'));
        if (activeUser) {
            mockUsers.unshift({
                id: Date.now(),
                name: activeUser.name,
                email: activeUser.email,
                phone: activeUser.phone || "9876543210",
                joined: activeUser.joinedDate || "May 2026",
                status: "Active"
            });
        }
        localStorage.setItem('foodrush_users_list', JSON.stringify(mockUsers));
    }
}

// Helper to get items
function getAdminFoodItems() {
    return JSON.parse(localStorage.getItem('foodrush_food_items')) || FOOD_ITEMS;
}
function saveAdminFoodItems(items) {
    localStorage.setItem('foodrush_food_items', JSON.stringify(items));
}

// --- RENDER KPI STATS ---
function renderDashboardStats() {
    const history = JSON.parse(localStorage.getItem('foodrush_order_history')) || [];
    const users = JSON.parse(localStorage.getItem('foodrush_users_list')) || [];
    
    // Calculate total revenue from clean digits
    const totalRev = history.reduce((sum, o) => {
        const cleanAmt = parseInt(o.amount.replace(/[^0-9]/g, '')) || 0;
        return sum + cleanAmt;
    }, 0);

    document.getElementById('kpi-revenue').innerText = `₹${totalRev.toLocaleString('en-IN')}`;
    document.getElementById('kpi-orders').innerText = history.length;
    document.getElementById('kpi-users').innerText = users.length;
}

// --- RENDER ORDERS DISPATCH TICKER ---
function renderOrdersTable() {
    const container = document.getElementById('admin-orders-rows');
    const lbl = document.getElementById('orders-count-lbl');
    if (!container) return;

    let history = JSON.parse(localStorage.getItem('foodrush_order_history')) || [];
    
    if (lbl) lbl.innerText = `Showing ${history.length} orders`;

    if (history.length === 0) {
        container.innerHTML = `<tr><td colspan="7" style="text-align: center; color: var(--text-secondary);">No orders received yet. Try placing an order!</td></tr>`;
        return;
    }

    container.innerHTML = history.map(o => {
        const statusClass = o.status.toLowerCase().replace(/\s+/g, '-');
        
        // Dynamic action buttons to advance status
        let actionBtn = '';
        if (o.status === 'Preparing') {
            actionBtn = `<button class="btn btn-primary" style="padding: 6px 12px; font-size: 11px;" onclick="advanceOrderStatus('${o.orderId}', 'Picked Up')">Dispatch 🚚</button>`;
        } else if (o.status === 'Picked Up') {
            actionBtn = `<button class="btn btn-secondary" style="padding: 6px 12px; font-size: 11px; background-color: var(--primary); color: white;" onclick="advanceOrderStatus('${o.orderId}', 'On The Way')">Out for Delivery 🛵</button>`;
        } else if (o.status === 'On The Way') {
            actionBtn = `<button class="btn btn-primary" style="padding: 6px 12px; font-size: 11px; background: var(--success);" onclick="advanceOrderStatus('${o.orderId}', 'Delivered')">Deliver ✔</button>`;
        } else {
            actionBtn = `<span style="font-size: 11px; color: var(--text-secondary); font-weight: 500;">None (Delivered)</span>`;
        }

        return `
            <tr>
                <td><strong>${o.orderId}</strong></td>
                <td>${o.date}</td>
                <td>
                    <div style="font-weight: 600;">Customer Order</div>
                    <div style="font-size: 11px; color: var(--text-secondary); max-width: 160px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">${o.address}</div>
                </td>
                <td><div style="max-width: 200px; text-overflow: ellipsis; overflow: hidden; white-space: nowrap;">${o.items}</div></td>
                <td><strong style="color: var(--primary);">${o.amount}</strong></td>
                <td><span class="order-status ${statusClass}">${o.status}</span></td>
                <td>${actionBtn}</td>
            </tr>
        `;
    }).join('');
}

window.advanceOrderStatus = function(orderId, nextStatus) {
    let history = JSON.parse(localStorage.getItem('foodrush_order_history')) || [];
    let idx = history.findIndex(o => o.orderId === orderId);
    if (idx > -1) {
        history[idx].status = nextStatus;
        localStorage.setItem('foodrush_order_history', JSON.stringify(history));
        showToast(`Order ${orderId} shifted to '${nextStatus}'!`, "success");
        renderOrdersTable();
    }
};

// --- RENDER FOOD MENU DIRECTORY ---
function renderMenuTable() {
    const container = document.getElementById('admin-menu-rows');
    if (!container) return;

    const items = getAdminFoodItems();

    container.innerHTML = items.map(item => `
        <tr>
            <td>
                <div style="display: flex; align-items: center; gap: 10px;">
                    <img src="${item.image}" alt="${item.name}" style="width: 36px; height: 36px; border-radius: 4px; object-fit: cover;">
                    <strong>${item.name}</strong>
                </div>
            </td>
            <td style="text-transform: capitalize;">${item.category}</td>
            <td><strong>₹${item.price}</strong></td>
            <td><span class="badge-diet ${item.veg ? '' : 'non-veg'}" style="position: static; display: inline-block;"></span></td>
            <td>
                <div style="display: flex; gap: 8px;">
                    <button class="btn btn-secondary" style="padding: 6px 10px; font-size: 11px;" onclick="editMenuItem(${item.id})"><i class="fas fa-edit"></i></button>
                    <button class="btn-icon" style="width: 28px; height: 28px; background: none; border-color: rgba(239, 68, 68, 0.2); color: #ef4444;" onclick="deleteMenuItem(${item.id})"><i class="fas fa-trash-alt"></i></button>
                </div>
            </td>
        </tr>
    `).join('');
}

window.deleteMenuItem = function(id) {
    if (!confirm("Are you sure you want to delete this menu dish?")) return;
    
    let items = getAdminFoodItems();
    items = items.filter(item => item.id !== id);
    saveAdminFoodItems(items);
    showToast("Menu dish deleted successfully", "info");
    renderMenuTable();
};

window.editMenuItem = function(id) {
    const items = getAdminFoodItems();
    const item = items.find(i => i.id === id);
    if (!item) return;

    document.getElementById('edit-item-id').value = item.id;
    document.getElementById('form-item-name').value = item.name;
    document.getElementById('form-item-category').value = item.category;
    document.getElementById('form-item-price').value = item.price;
    document.getElementById('form-item-veg').checked = item.veg;
    document.getElementById('form-item-desc').value = item.description;

    document.getElementById('menu-form-title').innerText = "Edit Food Item";
    document.getElementById('menu-editor-card').scrollIntoView({ behavior: 'smooth' });
};

window.openAddMenuForm = function() {
    resetMenuEditor();
    document.getElementById('menu-form-title').innerText = "Add New Food Item";
    document.getElementById('menu-editor-card').scrollIntoView({ behavior: 'smooth' });
};

window.resetMenuEditor = function() {
    document.getElementById('edit-item-id').value = '';
    document.getElementById('menu-editor-form').reset();
    document.getElementById('menu-form-title').innerText = "Add New Food Item";
};

window.handleSaveMenuItem = function(e) {
    e.preventDefault();
    const idVal = document.getElementById('edit-item-id').value;
    const name = document.getElementById('form-item-name').value.trim();
    const category = document.getElementById('form-item-category').value;
    const price = parseInt(document.getElementById('form-item-price').value);
    const veg = document.getElementById('form-item-veg').checked;
    const desc = document.getElementById('form-item-desc').value.trim();

    let items = getAdminFoodItems();

    if (idVal !== '') {
        // Edit Mode
        const idx = items.findIndex(item => item.id === parseInt(idVal));
        if (idx > -1) {
            items[idx].name = name;
            items[idx].category = category;
            items[idx].price = price;
            items[idx].veg = veg;
            items[idx].description = desc;
            showToast("Food item updated successfully!", "success");
        }
    } else {
        // Add Mode
        const newItem = {
            id: Date.now(),
            restaurantId: 1, // Defaulting to Restaurant 1
            name: name,
            category: category,
            price: price,
            rating: 4.5,
            reviewsCount: "1 review",
            deliveryTime: "20m",
            image: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=600", // Default platter
            description: desc,
            veg: veg,
            sizes: [
                { name: "Regular", extraPrice: 0 }
            ],
            crusts: ["Standard"],
            toppings: []
        };
        items.unshift(newItem);
        showToast("New food item added to menu!", "success");
    }

    saveAdminFoodItems(items);
    resetMenuEditor();
    renderMenuTable();
};

// --- RENDER USER ACCOUNTS ---
function renderUsersTable() {
    const container = document.getElementById('admin-users-rows');
    const lbl = document.getElementById('users-count-lbl');
    if (!container) return;

    const users = JSON.parse(localStorage.getItem('foodrush_users_list')) || [];
    if (lbl) lbl.innerText = `Showing ${users.length} accounts`;

    container.innerHTML = users.map(user => `
        <tr>
            <td><strong>${user.name}</strong></td>
            <td>${user.email}</td>
            <td>${user.phone}</td>
            <td>${user.joined}</td>
            <td><span class="order-status ${user.status === 'Active' ? 'delivered' : 'preparing'}">${user.status}</span></td>
            <td>
                <button class="btn-icon" style="width: 28px; height: 28px; background: none; border-color: rgba(239, 68, 68, 0.2); color: #ef4444;" onclick="deleteUserAccount(${user.id})" title="Suspend User"><i class="fas fa-user-slash"></i></button>
            </td>
        </tr>
    `).join('');
}

window.deleteUserAccount = function(id) {
    if (!confirm("Are you sure you want to suspend / delete this user account?")) return;
    
    let users = JSON.parse(localStorage.getItem('foodrush_users_list')) || [];
    users = users.filter(u => u.id !== id);
    localStorage.setItem('foodrush_users_list', JSON.stringify(users));
    showToast("User account status suspended", "info");
    renderUsersTable();
};
