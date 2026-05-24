/**
 * Authentication Module (auth.js)
 * 
 * Handles user login functionality:
 * - Validates form input
 * - Mocks authentication (no real backend yet)
 * - Stores user session in localStorage (role + fake token)
 * - Redirects to appropriate dashboard based on role
 * 
 * Mock Credentials (for demo purposes):
 * - Username: demo
 * - Password: password
 * - Any role selection will work
 */

/**
 * Handle login form submission
 * @param {Event} event - Form submit event
 */
function handleLogin(event) {
    event.preventDefault();

    // Get form elements
    const form = document.getElementById('loginForm');
    const username = document.getElementById('username').value.trim();
    const password = document.getElementById('password').value.trim();
    const role = document.getElementById('role').value;
    const errorAlert = document.getElementById('errorAlert');
    const errorMessage = document.getElementById('errorMessage');
    const btnText = document.querySelector('.btn-text');
    const spinner = document.querySelector('.spinner');
    const loginBtn = document.querySelector('.btn-login');

    // Hide any previous error messages
    errorAlert.style.display = 'none';

    // Basic validation
    if (!username || !password || !role) {
        showError('Please fill in all fields');
        return;
    }

    // Show loading state
    loginBtn.disabled = true;
    btnText.style.display = 'none';
    spinner.style.display = 'inline';

    // Simulate API call delay (200ms)
    setTimeout(() => {
        // Mock authentication - accepts demo/password, any role
        if (username === 'demo' && password === 'password') {
            // Authentication successful
            authenticateUser(username, role);
        } else {
            // Authentication failed
            showError('Invalid username or password');
            loginBtn.disabled = false;
            btnText.style.display = 'inline';
            spinner.style.display = 'none';
        }
    }, 200);
}

/**
 * Mock authentication: Save user session and redirect
 * @param {string} username - Authenticated username
 * @param {string} role - User role
 */
function authenticateUser(username, role) {
    // Generate a fake JWT token (for demo purposes)
    const fakeToken = generateFakeToken(username, role);

    // Create user session object
    const userSession = {
        username: username,
        role: role,
        token: fakeToken,
        loginTime: new Date().toISOString(),
        isAuthenticated: true
    };

    // Save to localStorage
    localStorage.setItem('userSession', JSON.stringify(userSession));
    localStorage.setItem('userRole', role);
    localStorage.setItem('authToken', fakeToken);

    console.log('✅ Login successful!', {
        user: username,
        role: role,
        token: fakeToken
    });

    // Redirect based on role
    redirectByRole(role);
}

/**
 * Generate a fake JWT token for demo purposes
 * Structure: header.payload.signature
 * @param {string} username - Username
 * @param {string} role - User role
 * @returns {string} Fake JWT token
 */
function generateFakeToken(username, role) {
    const header = btoa(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
    const payload = btoa(JSON.stringify({
        sub: username,
        role: role,
        iat: Math.floor(Date.now() / 1000),
        exp: Math.floor(Date.now() / 1000) + 86400 // 24 hours
    }));
    // Fake signature (not cryptographically valid, just for demo)
    const signature = 'fake_signature_' + Math.random().toString(36).substr(2, 9);

    return `${header}.${payload}.${signature}`;
}

/**
 * Redirect user to appropriate dashboard based on role
 * @param {string} role - User role
 */
function redirectByRole(role) {
    let redirectUrl = '';

    switch (role.toUpperCase()) {
        case 'MANAGER':
            redirectUrl = '../views/manager.html';
            break;
        case 'STAFF':
            redirectUrl = '../views/staff.html';
            break;
        case 'TECHNICIAN':
            redirectUrl = '../views/technician.html';
            break;
        case 'CUSTOMER':
            redirectUrl = '../views/customer.html';
            break;
        default:
            showError('Invalid role selection');
            return;
    }

    console.log('🔀 Redirecting to:', redirectUrl);
    
    // Redirect after a short delay for UX
    setTimeout(() => {
        window.location.href = redirectUrl;
    }, 500);
}

/**
 * Display error message
 * @param {string} message - Error message to display
 */
function showError(message) {
    const errorAlert = document.getElementById('errorAlert');
    const errorMessage = document.getElementById('errorMessage');
    errorMessage.textContent = message;
    errorAlert.style.display = 'block';
}

/**
 * Check if user is authenticated
 * @returns {boolean} True if user has valid session
 */
function isAuthenticated() {
    const userSession = localStorage.getItem('userSession');
    return userSession !== null;
}

/**
 * Get current user session
 * @returns {Object|null} User session object or null if not authenticated
 */
function getUserSession() {
    const userSession = localStorage.getItem('userSession');
    return userSession ? JSON.parse(userSession) : null;
}

/**
 * Get user role
 * @returns {string|null} User role or null if not authenticated
 */
function getUserRole() {
    return localStorage.getItem('userRole');
}

/**
 * Get authentication token
 * @returns {string|null} Auth token or null if not authenticated
 */
function getAuthToken() {
    return localStorage.getItem('authToken');
}

/**
 * Logout user - Clear session from localStorage
 */
function logout() {
    localStorage.removeItem('userSession');
    localStorage.removeItem('userRole');
    localStorage.removeItem('authToken');
    console.log('👋 User logged out');
    window.location.href = '../views/login.html';
}

/**
 * Verify if user has required role(s)
 * Use this on dashboard pages to prevent unauthorized access
 * @param {string|Array} requiredRoles - Required role(s)
 * @returns {boolean} True if user has required role
 */
function hasRole(requiredRoles) {
    const userRole = getUserRole();

    if (!userRole) {
        return false; // Not authenticated
    }

    if (Array.isArray(requiredRoles)) {
        return requiredRoles.includes(userRole);
    }

    return userRole === requiredRoles;
}

/**
 * Enforce role-based access control
 * Call this at the top of each dashboard page
 * @param {string|Array} requiredRoles - Required role(s) for this page
 */
function enforceRoleAccess(requiredRoles) {
    if (!isAuthenticated()) {
        console.warn('⚠️ Unauthorized: User not authenticated. Redirecting to login...');
        window.location.href = '../views/login.html';
        return;
    }

    if (!hasRole(requiredRoles)) {
        const userRole = getUserRole();
        console.error(`⚠️ Unauthorized: User role "${userRole}" is not allowed on this page. Required: ${Array.isArray(requiredRoles) ? requiredRoles.join(', ') : requiredRoles}`);
        alert('Access Denied: You do not have permission to access this page.');
        window.location.href = '../views/login.html';
        return;
    }

    console.log('✅ Access granted for role:', getUserRole());
}
