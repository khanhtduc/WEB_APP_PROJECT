/**
 * Staff Dashboard Module (staff.js)
 * 
 * Handles staff-specific workflows:
 * - Enforce STAFF role access
 * - Manage Pending Pickups (PRE_ORDERED cars)
 * - Manage Active Rentals (RENTED cars)
 * - Check-in workflow: Collect customer info and mark car as RENTED
 * - Return workflow: Mark car as UNDER_CHECK for technician inspection
 * - Maintain rental contracts with customer information
 * - Real-time table rendering based on car status
 */

// ============================================================================
// 1. ROLE-BASED ACCESS CONTROL
// ============================================================================

/**
 * Enforce role-based access - only STAFF role can access this page
 */
enforceRoleAccess('STAFF');

// ============================================================================
// 2. MOCK DATA - CARS & RENTAL CONTRACTS
// ============================================================================

/**
 * Global array of all cars in the system
 * Extended from customer.js with additional rental tracking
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
        status: 'PRE_ORDERED',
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
        status: 'PRE_ORDERED',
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
 * Global array of rental contracts
 * Tracks customer information, deposits, and rental history
 */
let rentalContracts = [
    {
        id: 1,
        carId: 3,
        customerName: 'John Smith',
        customerPhone: '09123456789',
        pickupDate: '2026-05-25',
        returnDate: '2026-05-27',
        idCardKept: true,
        depositAsset: 'Driver License + Passport',
        checkinTime: '2026-05-25 10:30',
        status: 'ACTIVE',
        odometerAtCheckin: 45230,
        odometerAtReturn: null,
        damageNotes: ''
    }
];

// Variable to store currently selected car for modal operations
let selectedCarForModal = null;

// ============================================================================
// 3. INITIALIZATION
// ============================================================================

/**
 * Initialize the staff dashboard
 * Called when page loads
 */
function initializeStaffDashboard() {
    console.log('🎯 Initializing Staff Dashboard...');

    // Display user greeting
    const userSession = getUserSession();
    if (userSession) {
        document.getElementById('userGreeting').textContent = `Welcome, ${userSession.username}!`;
    }

    // Render initial data
    renderPendingPickups();
    renderActiveRentals();

    console.log('✅ Staff Dashboard Initialized');
}

// ============================================================================
// 4. DATA FILTERING & RETRIEVAL
// ============================================================================

/**
 * Get all cars with PRE_ORDERED status (Pending Pickups)
 * @returns {Array} Array of pending pickup cars
 */
function getPendingPickups() {
    return allCars.filter(car => car.status === 'PRE_ORDERED');
}

/**
 * Get all cars with RENTED status (Active Rentals)
 * @returns {Array} Array of active rental cars
 */
function getActiveRentals() {
    return allCars.filter(car => car.status === 'RENTED');
}

/**
 * Get rental contract for a specific car
 * @param {number} carId - Car ID
 * @returns {Object|null} Rental contract or null if not found
 */
function getRentalContract(carId) {
    return rentalContracts.find(contract => contract.carId === carId && contract.status === 'ACTIVE');
}

/**
 * Get car details by ID
 * @param {number} carId - Car ID
 * @returns {Object|null} Car object or null
 */
function getCarById(carId) {
    return allCars.find(car => car.id === carId);
}

// ============================================================================
// 5. PENDING PICKUPS TAB - RENDERING
// ============================================================================

/**
 * Render Pending Pickups table
 */
function renderPendingPickups() {
    const pendingPickups = getPendingPickups();
    const container = document.getElementById('pendingContainer');
    const badge = document.getElementById('pendingCount');

    // Update badge count
    badge.textContent = pendingPickups.length;

    // Show empty state if no pending pickups
    if (pendingPickups.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <div class="empty-state-icon">
                    <i class="fas fa-check-circle"></i>
                </div>
                <div class="empty-state-title">No Pending Pickups</div>
                <div class="empty-state-text">All customers have been checked in or no pre-orders available</div>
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
                        <th>Car Model</th>
                        <th>License Plate</th>
                        <th>Price/Day</th>
                        <th>Pickup Date</th>
                        <th>Return Date</th>
                        <th>Action</th>
                    </tr>
                </thead>
                <tbody>
                    ${pendingPickups.map(car => createPendingPickupRow(car)).join('')}
                </tbody>
            </table>
        </div>
    `;

    container.innerHTML = tableHTML;
    console.log(`📊 Rendered ${pendingPickups.length} Pending Pickups`);
}

/**
 * Create HTML for a pending pickup row
 * @param {Object} car - Car object
 * @returns {string} HTML row string
 */
function createPendingPickupRow(car) {
    // Mock data for pickup/return dates (in real app, this comes from pre-order)
    const pickupDate = '2026-05-25';
    const returnDate = '2026-05-27';

    return `
        <tr>
            <td>
                <div class="car-model-cell">${car.brand} ${car.model}</div>
                <div class="car-plate-cell">${car.licensePlate}</div>
            </td>
            <td><span class="badge badge-preorder">PRE-ORDER</span></td>
            <td><strong>$${car.pricePerDay}</strong>/day</td>
            <td>${pickupDate}</td>
            <td>${returnDate}</td>
            <td>
                <div class="action-buttons">
                    <button class="btn-action btn-checkin" onclick="openCheckinModal(${car.id})">
                        <i class="fas fa-check"></i> Check-in
                    </button>
                </div>
            </td>
        </tr>
    `;
}

// ============================================================================
// 6. ACTIVE RENTALS TAB - RENDERING
// ============================================================================

/**
 * Render Active Rentals table
 */
function renderActiveRentals() {
    const activeRentals = getActiveRentals();
    const container = document.getElementById('activeContainer');
    const badge = document.getElementById('activeCount');

    // Update badge count
    badge.textContent = activeRentals.length;

    // Show empty state if no active rentals
    if (activeRentals.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <div class="empty-state-icon">
                    <i class="fas fa-car"></i>
                </div>
                <div class="empty-state-title">No Active Rentals</div>
                <div class="empty-state-text">No customers currently have rented cars</div>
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
                        <th>Car Model</th>
                        <th>Customer Name</th>
                        <th>Phone</th>
                        <th>Check-in Date</th>
                        <th>Return Date</th>
                        <th>Deposit</th>
                        <th>Action</th>
                    </tr>
                </thead>
                <tbody>
                    ${activeRentals.map(car => createActiveRentalRow(car)).join('')}
                </tbody>
            </table>
        </div>
    `;

    container.innerHTML = tableHTML;
    console.log(`📊 Rendered ${activeRentals.length} Active Rentals`);
}

/**
 * Create HTML for an active rental row
 * @param {Object} car - Car object
 * @returns {string} HTML row string
 */
function createActiveRentalRow(car) {
    const contract = getRentalContract(car.id);

    if (!contract) {
        return '';
    }

    return `
        <tr>
            <td>
                <div class="car-model-cell">${car.brand} ${car.model}</div>
                <div class="car-plate-cell">${car.licensePlate}</div>
            </td>
            <td><strong>${contract.customerName}</strong></td>
            <td>${contract.customerPhone}</td>
            <td>${contract.checkinTime}</td>
            <td>${contract.returnDate}</td>
            <td>
                <small>
                    ${contract.idCardKept ? '🆔 ID Card' : ''}<br>
                    <span style="font-size: 11px;">${contract.depositAsset}</span>
                </small>
            </td>
            <td>
                <div class="action-buttons">
                    <button class="btn-action btn-return" onclick="openReturnModal(${car.id})">
                        <i class="fas fa-undo"></i> Return
                    </button>
                </div>
            </td>
        </tr>
    `;
}

// ============================================================================
// 7. CHECK-IN WORKFLOW (WORKFLOW 1)
// ============================================================================

/**
 * Open check-in modal for a pending pickup car
 * @param {number} carId - Car ID to check in
 */
function openCheckinModal(carId) {
    const car = getCarById(carId);

    if (!car) {
        console.error(`❌ Car with ID ${carId} not found`);
        return;
    }

    // Store selected car
    selectedCarForModal = car;

    // Update modal with car info
    document.getElementById('checkinCarInfo').textContent = 
        `${car.brand} ${car.model} (${car.licensePlate})`;

    // Clear form
    document.getElementById('checkinForm').reset();

    // Show modal
    const modal = new bootstrap.Modal(document.getElementById('checkinModal'));
    modal.show();

    console.log(`📝 Opening check-in modal for car ID: ${carId}`);
}

/**
 * WORKFLOW 1: Handle car check-in
 * Collects customer info, deposit details, and marks car as RENTED
 * @param {Event} event - Form submit event
 */
function handleCheckin(event) {
    event.preventDefault();

    if (!selectedCarForModal) {
        console.error('❌ No car selected for check-in');
        return;
    }

    // Get form data
    const customerName = document.getElementById('customerName').value.trim();
    const customerPhone = document.getElementById('customerPhone').value.trim();
    const idCardKept = document.getElementById('idCardKept').checked;
    const depositAsset = document.getElementById('depositAsset').value.trim();

    // Validate inputs
    if (!customerName || !customerPhone || !depositAsset) {
        alert('❌ Please fill in all required fields');
        return;
    }

    // Create rental contract
    const contract = {
        id: rentalContracts.length + 1,
        carId: selectedCarForModal.id,
        customerName: customerName,
        customerPhone: customerPhone,
        pickupDate: new Date().toISOString().split('T')[0],
        returnDate: '2026-05-27', // Mock return date
        idCardKept: idCardKept,
        depositAsset: depositAsset,
        checkinTime: new Date().toLocaleString('en-US', { 
            year: 'numeric', 
            month: '2-digit', 
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit'
        }),
        status: 'ACTIVE',
        odometerAtCheckin: Math.floor(Math.random() * 100000) + 1000,
        odometerAtReturn: null,
        damageNotes: ''
    };

    // Add contract to database
    rentalContracts.push(contract);

    // Update car status to RENTED
    selectedCarForModal.status = 'RENTED';

    // Success message
    const successMessage = `
✅ Check-in Successful!

Car: ${selectedCarForModal.brand} ${selectedCarForModal.model}
License Plate: ${selectedCarForModal.licensePlate}
Customer: ${customerName}
Phone: ${customerPhone}
Deposit: ${depositAsset}
ID Card Kept: ${idCardKept ? 'Yes' : 'No'}

Car status changed to RENTED
    `.trim();

    alert(successMessage);

    console.log('✅ Check-in completed', {
        car: selectedCarForModal.model,
        customer: customerName,
        contract: contract
    });

    // Close modal
    const modal = bootstrap.Modal.getInstance(document.getElementById('checkinModal'));
    modal.hide();

    // Re-render tables
    renderPendingPickups();
    renderActiveRentals();
}

// ============================================================================
// 8. RETURN WORKFLOW (WORKFLOW 2)
// ============================================================================

/**
 * Open return modal for an active rental car
 * @param {number} carId - Car ID to return
 */
function openReturnModal(carId) {
    const car = getCarById(carId);

    if (!car) {
        console.error(`❌ Car with ID ${carId} not found`);
        return;
    }

    // Store selected car
    selectedCarForModal = car;

    // Update modal with car info
    document.getElementById('returnCarInfo').textContent = 
        `${car.brand} ${car.model} (${car.licensePlate})`;

    // Clear form
    document.getElementById('returnForm').reset();

    // Show modal
    const modal = new bootstrap.Modal(document.getElementById('returnModal'));
    modal.show();

    console.log(`📝 Opening return modal for car ID: ${carId}`);
}

/**
 * WORKFLOW 2: Handle car return
 * Logs car return and marks status as UNDER_CHECK for technician inspection
 * @param {Event} event - Form submit event
 */
function handleReturn(event) {
    event.preventDefault();

    if (!selectedCarForModal) {
        console.error('❌ No car selected for return');
        return;
    }

    // Get form data
    const odometerReading = document.getElementById('odometerReading').value;
    const damageNotes = document.getElementById('damageNotes').value.trim();

    // Get rental contract
    const contract = getRentalContract(selectedCarForModal.id);

    if (!contract) {
        console.error('❌ No active rental contract found for this car');
        return;
    }

    // Update contract
    contract.odometerAtReturn = odometerReading ? parseInt(odometerReading) : null;
    contract.damageNotes = damageNotes;
    contract.status = 'RETURNED';

    // Update car status to UNDER_CHECK
    selectedCarForModal.status = 'UNDER_CHECK';

    // Success message
    const successMessage = `
✅ Car Return Processed!

Car: ${selectedCarForModal.brand} ${selectedCarForModal.model}
License Plate: ${selectedCarForModal.licensePlate}
Customer: ${contract.customerName}

📋 Status Update:
- Previous: RENTED
- New: UNDER_CHECK
- Assigned to: Technician (for inspection)

${odometerReading ? `\nOdometer Reading: ${odometerReading} km` : ''}
${damageNotes ? `\nDamage/Notes: ${damageNotes}` : ''}

The car is now waiting for technician inspection.
    `.trim();

    alert(successMessage);

    console.log('✅ Car return processed', {
        car: selectedCarForModal.model,
        customer: contract.customerName,
        newStatus: 'UNDER_CHECK',
        odometerReading: odometerReading,
        damageNotes: damageNotes
    });

    // Close modal
    const modal = bootstrap.Modal.getInstance(document.getElementById('returnModal'));
    modal.hide();

    // Re-render tables
    renderPendingPickups();
    renderActiveRentals();
}

// ============================================================================
// 9. PAGE INITIALIZATION
// ============================================================================

/**
 * Initialize when DOM is fully loaded
 */
document.addEventListener('DOMContentLoaded', function() {
    console.log('🚀 Staff Dashboard Loading...');
    initializeStaffDashboard();
});
