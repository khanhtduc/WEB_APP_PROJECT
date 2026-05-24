/**
 * Manager Dashboard Module (manager.js)
 * 
 * Handles manager-specific functionality:
 * - Enforce MANAGER role access
 * - Display business analytics and KPIs
 * - Track fleet statistics
 * - Show completed contracts with revenue tracking
 * - Manage system users (Staff/Technicians)
 * - Add/Delete user functionality
 */

// ============================================================================
// 1. ROLE-BASED ACCESS CONTROL
// ============================================================================

/**
 * Enforce role-based access - only MANAGER role can access this page
 */
enforceRoleAccess('MANAGER');

// ============================================================================
// 2. MOCK DATA - CARS, CONTRACTS & USERS
// ============================================================================

/**
 * Global array of all cars in the system
 */
let allCars = [
    {
        id: 1,
        brand: 'Toyota',
        model: 'Camry',
        licensePlate: 'ABC-1234',
        pricePerDay: 50,
        status: 'AVAILABLE',
        emoji: '🚗'
    },
    {
        id: 2,
        brand: 'Honda',
        model: 'Civic',
        licensePlate: 'XYZ-5678',
        pricePerDay: 45,
        status: 'AVAILABLE',
        emoji: '🚙'
    },
    {
        id: 3,
        brand: 'BMW',
        model: 'X5',
        licensePlate: 'BMW-9999',
        pricePerDay: 100,
        status: 'RENTED',
        emoji: '🚕'
    },
    {
        id: 4,
        brand: 'Mercedes-Benz',
        model: 'E-Class',
        licensePlate: 'MBZ-2024',
        pricePerDay: 150,
        status: 'AVAILABLE',
        emoji: '🚗'
    },
    {
        id: 5,
        brand: 'Ford',
        model: 'Mustang',
        licensePlate: 'MST-0001',
        pricePerDay: 120,
        status: 'AVAILABLE',
        emoji: '🏎️'
    }
];

/**
 * Global array of completed rental contracts
 * These contracts have been returned and processed
 */
let completedContracts = [
    {
        id: 1,
        carId: 1,
        carModel: 'Toyota Camry',
        customerName: 'Alice Johnson',
        pickupDate: '2026-05-15',
        returnDate: '2026-05-18',
        rentalDays: 3,
        pricePerDay: 50,
        rentalFee: 150,
        penaltyFee: 0,
        totalFee: 150,
        completionDate: '2026-05-18'
    },
    {
        id: 2,
        carId: 2,
        carModel: 'Honda Civic',
        customerName: 'Bob Smith',
        pickupDate: '2026-05-12',
        returnDate: '2026-05-14',
        rentalDays: 2,
        pricePerDay: 45,
        rentalFee: 90,
        penaltyFee: 25,
        totalFee: 115,
        completionDate: '2026-05-14'
    },
    {
        id: 3,
        carId: 3,
        carModel: 'BMW X5',
        customerName: 'Carol Davis',
        pickupDate: '2026-05-10',
        returnDate: '2026-05-12',
        rentalDays: 2,
        pricePerDay: 100,
        rentalFee: 200,
        penaltyFee: 50,
        totalFee: 250,
        completionDate: '2026-05-12'
    }
];

/**
 * Global array of system users
 * Includes all staff and technician users
 */
let systemUsers = [
    {
        id: 1,
        username: 'john_staff',
        email: 'john@company.com',
        role: 'STAFF',
        phone: '09123456789',
        status: 'ACTIVE',
        createdDate: '2026-05-01'
    },
    {
        id: 2,
        username: 'jane_tech',
        email: 'jane@company.com',
        role: 'TECHNICIAN',
        phone: '09987654321',
        status: 'ACTIVE',
        createdDate: '2026-05-02'
    },
    {
        id: 3,
        username: 'mike_staff',
        email: 'mike@company.com',
        role: 'STAFF',
        phone: '09111111111',
        status: 'ACTIVE',
        createdDate: '2026-05-05'
    }
];

// ============================================================================
// 3. INITIALIZATION
// ============================================================================

/**
 * Initialize the manager dashboard
 * Called when page loads
 */
function initializeManagerDashboard() {
    console.log('🎯 Initializing Manager Dashboard...');

    // Display user greeting
    const userSession = getUserSession();
    if (userSession) {
        document.getElementById('userGreeting').textContent = `Welcome, ${userSession.username}!`;
    }

    // Render all data
    updateAnalytics();
    renderCompletedContracts();
    renderSystemUsers();

    console.log('✅ Manager Dashboard Initialized');
}

// ============================================================================
// 4. ANALYTICS & STATISTICS
// ============================================================================

/**
 * Calculate and update all analytics
 */
function updateAnalytics() {
    // Calculate statistics
    const totalCars = allCars.length;
    const activeRentals = allCars.filter(car => car.status === 'RENTED').length;
    const availableCars = allCars.filter(car => car.status === 'AVAILABLE').length;
    const totalRevenue = calculateTotalRevenue();

    // Update UI
    document.getElementById('totalCarsValue').textContent = totalCars;
    document.getElementById('totalCarsSubtext').textContent = 
        `${availableCars} available, ${activeRentals} rented`;

    document.getElementById('activeRentalsValue').textContent = activeRentals;
    document.getElementById('activeRentalsSubtext').textContent = 
        `${activeRentals} out of ${totalCars} cars`;

    document.getElementById('totalRevenueValue').textContent = `$${totalRevenue.toFixed(2)}`;
    document.getElementById('totalRevenueSubtext').textContent = 
        `from ${completedContracts.length} completed contracts`;

    document.getElementById('availableCarsValue').textContent = availableCars;
    document.getElementById('availableCarsSubtext').textContent = 
        `ready to rent (${((availableCars / totalCars) * 100).toFixed(0)}% utilization)`;

    console.log(`📊 Analytics Updated:`, {
        totalCars: totalCars,
        activeRentals: activeRentals,
        availableCars: availableCars,
        totalRevenue: totalRevenue
    });
}

/**
 * Calculate total revenue from all completed contracts
 * @returns {number} Total revenue
 */
function calculateTotalRevenue() {
    return completedContracts.reduce((sum, contract) => sum + contract.totalFee, 0);
}

// ============================================================================
// 5. COMPLETED CONTRACTS - RENDERING
// ============================================================================

/**
 * Render completed contracts table
 */
function renderCompletedContracts() {
    const container = document.getElementById('contractsContainer');

    // Show empty state if no contracts
    if (completedContracts.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <div class="empty-state-icon">
                    <i class="fas fa-file-contract"></i>
                </div>
                <div class="empty-state-title">No Completed Contracts</div>
                <div class="empty-state-text">Completed rental contracts will appear here</div>
            </div>
        `;
        return;
    }

    // Generate table HTML
    const tableHTML = `
        <div class="table-responsive">
            <table class="table">
                <thead>
                    <tr>
                        <th>Contract ID</th>
                        <th>Car</th>
                        <th>Customer</th>
                        <th>Rental Period</th>
                        <th>Rental Fee</th>
                        <th>Penalty Fee</th>
                        <th>Total Revenue</th>
                    </tr>
                </thead>
                <tbody>
                    ${completedContracts.map(contract => createContractRow(contract)).join('')}
                </tbody>
                <tfoot>
                    <tr style="background-color: #f8f9fa; font-weight: 700;">
                        <td colspan="5" style="text-align: right;">Total Revenue:</td>
                        <td colspan="2" class="revenue-highlight">
                            $${calculateTotalRevenue().toFixed(2)}
                        </td>
                    </tr>
                </tfoot>
            </table>
        </div>
    `;

    container.innerHTML = tableHTML;
    console.log(`📊 Rendered ${completedContracts.length} Completed Contracts`);
}

/**
 * Create HTML for a contract row
 * @param {Object} contract - Contract object
 * @returns {string} HTML row string
 */
function createContractRow(contract) {
    const rentalFeeColor = contract.rentalFee > 0 ? '#333' : '#bbb';
    const penaltyColor = contract.penaltyFee > 0 ? 'var(--danger-color)' : '#bbb';

    return `
        <tr>
            <td><strong>#${contract.id}</strong></td>
            <td>${contract.carModel}</td>
            <td>${contract.customerName}</td>
            <td><small>${contract.pickupDate} → ${contract.returnDate}<br>(${contract.rentalDays} days)</small></td>
            <td><span style="color: ${rentalFeeColor};">$${contract.rentalFee.toFixed(2)}</span></td>
            <td>
                <span style="color: ${penaltyColor};">
                    ${contract.penaltyFee > 0 ? `$${contract.penaltyFee.toFixed(2)}` : '$0.00'}
                </span>
            </td>
            <td><strong style="color: var(--success-color);">$${contract.totalFee.toFixed(2)}</strong></td>
        </tr>
    `;
}

// ============================================================================
// 6. SYSTEM USERS MANAGEMENT - RENDERING
// ============================================================================

/**
 * Render system users management table
 */
function renderSystemUsers() {
    const container = document.getElementById('usersContainer');

    // Show empty state if no users
    if (systemUsers.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <div class="empty-state-icon">
                    <i class="fas fa-users"></i>
                </div>
                <div class="empty-state-title">No Users Found</div>
                <div class="empty-state-text">Click "Add User" to create new system users</div>
            </div>
        `;
        return;
    }

    // Generate table HTML
    const tableHTML = `
        <div class="table-responsive">
            <table class="table">
                <thead>
                    <tr>
                        <th>Username</th>
                        <th>Email</th>
                        <th>Role</th>
                        <th>Phone</th>
                        <th>Status</th>
                        <th>Created Date</th>
                        <th>Action</th>
                    </tr>
                </thead>
                <tbody>
                    ${systemUsers.map(user => createUserRow(user)).join('')}
                </tbody>
            </table>
        </div>
    `;

    container.innerHTML = tableHTML;
    console.log(`📊 Rendered ${systemUsers.length} System Users`);
}

/**
 * Create HTML for a user row
 * @param {Object} user - User object
 * @returns {string} HTML row string
 */
function createUserRow(user) {
    const statusBadge = user.status === 'ACTIVE' 
        ? '<span class="badge badge-active">Active</span>'
        : '<span class="badge badge-inactive">Inactive</span>';

    const roleBadge = user.role === 'STAFF'
        ? '<span class="badge" style="background: #bee3f8; color: #2c5282;">Staff</span>'
        : '<span class="badge" style="background: #fbd38d; color: #7c2d12;">Technician</span>';

    return `
        <tr>
            <td><strong>${user.username}</strong></td>
            <td>${user.email}</td>
            <td>${roleBadge}</td>
            <td>${user.phone}</td>
            <td>${statusBadge}</td>
            <td><small>${user.createdDate}</small></td>
            <td>
                <div class="action-buttons">
                    <button class="btn-action btn-delete" onclick="handleDeleteUser(${user.id}, '${user.username}')">
                        <i class="fas fa-trash"></i> Delete
                    </button>
                </div>
            </td>
        </tr>
    `;
}

// ============================================================================
// 7. USER MANAGEMENT WORKFLOWS
// ============================================================================

/**
 * Open add user modal
 */
function openAddUserModal() {
    // Clear form
    document.getElementById('addUserForm').reset();

    // Show modal
    const modal = new bootstrap.Modal(document.getElementById('addUserModal'));
    modal.show();

    console.log('📝 Opening add user modal');
}

/**
 * Handle add new user
 * @param {Event} event - Form submit event
 */
function handleAddUser(event) {
    event.preventDefault();

    // Get form data
    const username = document.getElementById('newUsername').value.trim();
    const email = document.getElementById('newEmail').value.trim();
    const role = document.getElementById('newRole').value;
    const phone = document.getElementById('newPhone').value.trim();

    // Validate inputs
    if (!username || !email || !role) {
        alert('❌ Please fill in all required fields');
        return;
    }

    // Check if username already exists
    if (systemUsers.some(u => u.username === username)) {
        alert('❌ Username already exists');
        return;
    }

    // Create new user
    const newUser = {
        id: Math.max(...systemUsers.map(u => u.id), 0) + 1,
        username: username,
        email: email,
        role: role,
        phone: phone,
        status: 'ACTIVE',
        createdDate: new Date().toISOString().split('T')[0]
    };

    // Add to database
    systemUsers.push(newUser);

    // Success message
    const successMessage = `
✅ User Created Successfully!

Username: ${username}
Email: ${email}
Role: ${role}
Phone: ${phone || 'Not provided'}

User status: ACTIVE
    `.trim();

    alert(successMessage);

    console.log('✅ User created', newUser);

    // Close modal
    const modal = bootstrap.Modal.getInstance(document.getElementById('addUserModal'));
    modal.hide();

    // Re-render table
    renderSystemUsers();
}

/**
 * Handle delete user
 * @param {number} userId - User ID to delete
 * @param {string} username - Username for confirmation
 */
function handleDeleteUser(userId, username) {
    // Confirm deletion
    if (!confirm(`Are you sure you want to delete user "${username}"? This action cannot be undone.`)) {
        return;
    }

    // Find and remove user
    const userIndex = systemUsers.findIndex(u => u.id === userId);

    if (userIndex === -1) {
        alert('❌ User not found');
        return;
    }

    // Remove user
    const deletedUser = systemUsers.splice(userIndex, 1)[0];

    // Success message
    alert(`✅ User "${username}" has been deleted successfully.`);

    console.log('✅ User deleted', deletedUser);

    // Re-render table
    renderSystemUsers();
}

// ============================================================================
// 8. PAGE INITIALIZATION
// ============================================================================

/**
 * Initialize when DOM is fully loaded
 */
document.addEventListener('DOMContentLoaded', function() {
    console.log('🚀 Manager Dashboard Loading...');
    initializeManagerDashboard();
});
