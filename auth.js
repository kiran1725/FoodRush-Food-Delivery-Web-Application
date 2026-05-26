document.addEventListener('DOMContentLoaded', () => {
    initPasswordToggles();
});

// --- PASSWORD SHOW/HIDE TOGGLE ---
function initPasswordToggles() {
    const mainToggle = document.getElementById('password-visibility-toggle');
    const mainPass = document.getElementById('password');

    if (mainToggle && mainPass) {
        mainToggle.addEventListener('click', () => {
            const isPassword = mainPass.type === 'password';
            mainPass.type = isPassword ? 'text' : 'password';
            mainToggle.className = isPassword ? 'fas fa-eye' : 'fas fa-eye-slash';
        });
    }

    const confirmToggle = document.getElementById('confirm-password-visibility-toggle');
    const confirmPass = document.getElementById('confirm-password');

    if (confirmToggle && confirmPass) {
        confirmToggle.addEventListener('click', () => {
            const isPassword = confirmPass.type === 'password';
            confirmPass.type = isPassword ? 'text' : 'password';
            confirmToggle.className = isPassword ? 'fas fa-eye' : 'fas fa-eye-slash';
        });
    }
}

// --- SUBMIT LOGIN ---
function handleLoginSubmit(e) {
    e.preventDefault();
    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value;

    if (!email || !password) {
        showToast('Please fill in all fields', 'error');
        return;
    }

    // Set mock user session
    const mockUser = {
        name: email.split('@')[0].toUpperCase(),
        email: email,
        phone: '9876543210',
        joinedDate: new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })
    };

    localStorage.setItem('foodrush_user', JSON.stringify(mockUser));
    showToast('Login Successful! Redirecting...', 'success');

    setTimeout(() => {
        window.location.href = 'index.html';
    }, 1200);
}

// --- SUBMIT REGISTER ---
function handleRegisterSubmit(e) {
    e.preventDefault();
    const fullname = document.getElementById('fullname').value.trim();
    const email = document.getElementById('email').value.trim();
    const phone = document.getElementById('phone').value.trim();
    const password = document.getElementById('password').value;
    const confirmPassword = document.getElementById('confirm-password').value;
    const termsAccept = document.getElementById('terms-accept').checked;

    if (password !== confirmPassword) {
        showToast('Passwords do not match!', 'error');
        return;
    }

    if (!termsAccept) {
        showToast('You must accept the Terms and Conditions', 'error');
        return;
    }

    // Set mock user session
    const mockUser = {
        name: fullname,
        email: email,
        phone: phone,
        joinedDate: new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })
    };

    localStorage.setItem('foodrush_user', JSON.stringify(mockUser));
    showToast('Account Created Successfully! Redirecting...', 'success');

    setTimeout(() => {
        window.location.href = 'index.html';
    }, 1500);
}

// --- SOCIAL MOCK AUTH ---
function mockSocialAuth(provider) {
    showToast(`Connecting to ${provider}...`, 'info');
    
    setTimeout(() => {
        const mockUser = {
            name: `${provider} User`,
            email: `${provider.toLowerCase()}user@foodrush.com`,
            phone: '9999988888',
            joinedDate: new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })
        };
        localStorage.setItem('foodrush_user', JSON.stringify(mockUser));
        showToast(`Signed in successfully with ${provider}!`, 'success');
        setTimeout(() => {
            window.location.href = 'index.html';
        }, 1200);
    }, 1000);
}
