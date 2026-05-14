// Handle Login
document.addEventListener('DOMContentLoaded', () => {
    const loginForm = document.getElementById('loginForm');
    
    // Check if already logged in
    const user = JSON.parse(localStorage.getItem('ssms_user'));
    const isLoginPage = window.location.pathname.endsWith('index.html') || window.location.pathname === '/';
    
    if (user && isLoginPage) {
        if (user.role === 'admin') window.location.href = 'admin.html';
        else if (user.role === 'student') window.location.href = 'student.html';
    }

    if (loginForm) {
        loginForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const username = document.getElementById('username').value;
            const password = document.getElementById('password').value;
            const alertBox = document.getElementById('loginAlert');

            try {
                const response = await fetch('/api/auth/login', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({ username, password })
                });

                const data = await response.json();

                if (data.success) {
                    // Store user data
                    localStorage.setItem('ssms_user', JSON.stringify(data.user));
                    
                    // Redirect based on role
                    if (data.user.role === 'admin') {
                        window.location.href = 'admin.html';
                    } else {
                        window.location.href = 'student.html';
                    }
                } else {
                    alertBox.textContent = data.message || "Login failed!";
                    alertBox.style.display = 'block';
                }
            } catch (err) {
                alertBox.textContent = "Server error. Please try again later.";
                alertBox.style.display = 'block';
                console.error(err);
            }
        });
    }

    const signupForm = document.getElementById('signupForm');
    const showSignupBtn = document.getElementById('showSignup');
    const showLoginBtn = document.getElementById('showLogin');

    if (showSignupBtn && showLoginBtn) {
        showSignupBtn.addEventListener('click', (e) => {
            e.preventDefault();
            loginForm.style.display = 'none';
            signupForm.style.display = 'block';
            document.querySelector('.auth-card h2').textContent = 'Create Account';
            document.getElementById('loginAlert').style.display = 'none';
        });

        showLoginBtn.addEventListener('click', (e) => {
            e.preventDefault();
            signupForm.style.display = 'none';
            loginForm.style.display = 'block';
            document.querySelector('.auth-card h2').textContent = 'Welcome Back';
            document.getElementById('loginAlert').style.display = 'none';
        });
    }

    if (signupForm) {
        signupForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const name = document.getElementById('regName').value;
            const username = document.getElementById('regUsername').value;
            const password = document.getElementById('regPassword').value;
            const role = document.getElementById('regRole').value;
            const alertBox = document.getElementById('loginAlert');

            try {
                const response = await fetch('/api/auth/signup', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ name, username, password, role })
                });

                const data = await response.json();

                if (data.success) {
                    // Auto login after signup
                    localStorage.setItem('ssms_user', JSON.stringify(data.user));
                    if (data.user.role === 'admin') {
                        window.location.href = 'admin.html';
                    } else {
                        window.location.href = 'student.html';
                    }
                } else {
                    alertBox.textContent = data.message || "Signup failed!";
                    alertBox.style.display = 'block';
                }
            } catch (err) {
                alertBox.textContent = "Server error. Please try again later.";
                alertBox.style.display = 'block';
            }
        });
    }
});

// Logout function
function logout() {
    localStorage.removeItem('ssms_user');
    window.location.href = 'index.html';
}

// Global theme toggle (can be used across pages)
function setupThemeToggle() {
    const themeToggleBtn = document.getElementById('themeToggle');
    if (!themeToggleBtn) return;
    
    // Load saved theme
    const savedTheme = localStorage.getItem('ssms_theme') || 'light';
    document.documentElement.setAttribute('data-theme', savedTheme);
    themeToggleBtn.textContent = savedTheme === 'dark' ? '☀️' : '🌙';

    themeToggleBtn.addEventListener('click', () => {
        const currentTheme = document.documentElement.getAttribute('data-theme');
        const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
        
        document.documentElement.setAttribute('data-theme', newTheme);
        localStorage.setItem('ssms_theme', newTheme);
        themeToggleBtn.textContent = newTheme === 'dark' ? '☀️' : '🌙';
    });
}
