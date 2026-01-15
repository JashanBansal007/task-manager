// Auth page script
document.addEventListener('DOMContentLoaded', () => {
    // Check if already logged in
    if (Auth.isAuthenticated()) {
        window.location.href = 'pages/dashboard.html';
        return;
    }

    // Tab switching
    const tabBtns = document.querySelectorAll('.tab-btn');
    const loginForm = document.getElementById('loginForm');
    const registerForm = document.getElementById('registerForm');

    tabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            tabBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            if (btn.dataset.tab === 'login') {
                loginForm.classList.add('active');
                registerForm.classList.remove('active');
            } else {
                registerForm.classList.add('active');
                loginForm.classList.remove('active');
            }
        });
    });

    // Login form submission
    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const email = document.getElementById('loginEmail').value;
        const password = document.getElementById('loginPassword').value;

        try {
            const data = await api.post('/auth/login', { email, password });
            Auth.setToken(data.token);
            Auth.setUser(data.user);
            window.location.href = 'pages/dashboard.html';
        } catch (error) {
            Utils.showMessage('authMessage', error.message, 'error');
        }
    });

    // Register form submission
    registerForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const name = document.getElementById('registerName').value;
        const email = document.getElementById('registerEmail').value;
        const password = document.getElementById('registerPassword').value;

        try {
            const data = await api.post('/auth/register', { name, email, password });
            Auth.setToken(data.token);
            Auth.setUser(data.user);
            window.location.href = 'pages/dashboard.html';
        } catch (error) {
            Utils.showMessage('authMessage', error.message, 'error');
        }
    });
});
