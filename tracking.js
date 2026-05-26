document.addEventListener('DOMContentLoaded', () => {
    // 1. Get Order ID
    const urlParams = new URLSearchParams(window.location.search);
    const orderId = urlParams.get('id') || `FR-${Math.floor(Math.random() * 900000) + 100000}`;
    
    document.getElementById('tracking-order-id').innerText = orderId;

    // Load order data
    let history = JSON.parse(localStorage.getItem('foodrush_order_history')) || [];
    let order = history.find(o => o.orderId === orderId);
    
    if (!order) {
        // Mock a temporary active order
        order = {
            orderId: orderId,
            date: new Date().toLocaleDateString(),
            items: "1 x Margherita Pizza, 1 x Tropical Mint Mojito",
            amount: "₹338",
            status: "Preparing",
            address: "123 Main St, Apartment 4B"
        };
        history.unshift(order);
        localStorage.setItem('foodrush_order_history', JSON.stringify(history));
    }

    // Initialize Simulator
    startTrackingSimulation(orderId);
});

// --- DEFINE PATH SEGMENTS ---
// Sourced from SVG map path: M 120 320 L 250 320 L 250 180 L 450 180 L 450 290 L 680 290
const PATH_POINTS = [
    { x: 120, y: 320 }, // Restaurant
    { x: 250, y: 320 },
    { x: 250, y: 180 },
    { x: 450, y: 180 },
    { x: 450, y: 290 },
    { x: 680, y: 290 }  // Home Address
];

// Recalculate totals of segments to find distance percentages
function getPointOnPath(ratio) {
    if (ratio <= 0) return PATH_POINTS[0];
    if (ratio >= 1) return PATH_POINTS[PATH_POINTS.length - 1];

    // Total distance calculations
    let segments = [];
    let totalLen = 0;
    for (let i = 0; i < PATH_POINTS.length - 1; i++) {
        let p1 = PATH_POINTS[i];
        let p2 = PATH_POINTS[i + 1];
        let len = Math.sqrt((p2.x - p1.x) ** 2 + (p2.y - p1.y) ** 2);
        segments.push({ p1, p2, start: totalLen, len });
        totalLen += len;
    }

    let targetDist = ratio * totalLen;
    for (let seg of segments) {
        if (targetDist >= seg.start && targetDist <= seg.start + seg.len) {
            let segRatio = (targetDist - seg.start) / seg.len;
            return {
                x: seg.p1.x + segRatio * (seg.p2.x - seg.p1.x),
                y: seg.p1.y + segRatio * (seg.p2.y - seg.p1.y)
            };
        }
    }
    return PATH_POINTS[PATH_POINTS.length - 1];
}

// --- TRACKING SIMULATION ENGINE ---
function startTrackingSimulation(orderId) {
    const marker = document.getElementById('rider-marker-el');
    const pathProgress = document.getElementById('route-progress');
    const etaLabel = document.getElementById('tracking-eta');
    
    if (!marker) return;

    let progress = 0; // 0 to 100
    const duration = 25000; // 25 seconds simulation
    const intervalTime = 100; // Update every 100ms
    const stepCount = duration / intervalTime;
    const progressStep = 100 / stepCount;

    // Timeline elements
    const steps = {
        confirmed: document.getElementById('step-confirmed'),
        preparing: document.getElementById('step-preparing'),
        pickedup: document.getElementById('step-pickedup'),
        ontheway: document.getElementById('step-ontheway'),
        delivered: document.getElementById('step-delivered')
    };

    const timeLabels = {
        confirmed: document.getElementById('time-confirmed'),
        preparing: document.getElementById('time-preparing'),
        pickedup: document.getElementById('time-pickedup'),
        ontheway: document.getElementById('time-ontheway'),
        delivered: document.getElementById('time-delivered')
    };

    let timer = setInterval(() => {
        progress += progressStep;
        if (progress >= 100) {
            progress = 100;
            clearInterval(timer);
        }

        // 1. Move Marker Position
        const point = getPointOnPath(progress / 100);
        marker.style.left = `${point.x}px`;
        marker.style.top = `${point.y}px`;

        // 2. Animate SVG Path Stroke Offset (800 total stroke dasharray)
        if (pathProgress) {
            const offset = 800 - (800 * (progress / 100));
            pathProgress.style.strokeDashoffset = offset;
        }

        // 3. Update Timeline States based on Progress threshold
        let activeStatus = "Confirmed";
        
        // Reset all steps classes
        Object.keys(steps).forEach(key => {
            steps[key].classList.remove('active', 'completed');
        });

        steps.confirmed.classList.add('completed');

        if (progress < 25) {
            // Stage: Kitchen Preparing
            steps.preparing.classList.add('active');
            activeStatus = "Preparing";
            etaLabel.innerText = `⚡ 25 - 28 Mins`;
        } else if (progress >= 25 && progress < 45) {
            // Stage: Picked up
            steps.preparing.classList.add('completed');
            steps.pickedup.classList.add('active');
            activeStatus = "Picked Up";
            timeLabels.preparing.innerText = "Food prepared by chef!";
            etaLabel.innerText = `⚡ 18 - 20 Mins`;
        } else if (progress >= 45 && progress < 90) {
            // Stage: On the Way
            steps.preparing.classList.add('completed');
            steps.pickedup.classList.add('completed');
            steps.ontheway.classList.add('active');
            activeStatus = "On The Way";
            timeLabels.pickedup.innerText = "Picked up by Ramesh!";
            etaLabel.innerText = `⚡ ${Math.max(2, Math.round(15 * (1 - (progress - 45) / 45)))} Mins`;
        } else {
            // Stage: Delivered
            steps.preparing.classList.add('completed');
            steps.pickedup.classList.add('completed');
            steps.ontheway.classList.add('completed');
            steps.delivered.classList.add('completed');
            activeStatus = "Delivered";
            timeLabels.ontheway.innerText = "Arrived at destination!";
            etaLabel.innerText = `⚡ Arrived`;
            
            // Custom toast on completion
            showToast("Your order has been delivered! Enjoy your meal. 🍽️", "success");
        }

        // 4. Update status in local storage history
        updateLocalStorageOrderStatus(orderId, activeStatus);

    }, intervalTime);
}

function updateLocalStorageOrderStatus(orderId, status) {
    let history = JSON.parse(localStorage.getItem('foodrush_order_history')) || [];
    let index = history.findIndex(o => o.orderId === orderId);
    if (index > -1) {
        if (history[index].status !== status) {
            history[index].status = status;
            localStorage.setItem('foodrush_order_history', JSON.stringify(history));
            // Trigger cart refresh listener on index or profile
            window.dispatchEvent(new Event('orderStatusUpdated'));
        }
    }
}

// --- OPEN CHAT MOCK WINDOW ---
window.openChatMock = function() {
    const text = prompt("Send a message to rider Ramesh Kumar:", "Please bring extra napkins.");
    if (text) {
        showToast("Message sent to Ramesh! 'Sending...'", "info");
        setTimeout(() => {
            showToast("Ramesh replied: 'Okay sir, sure! 👍'", "success");
        }, 1500);
    }
};
