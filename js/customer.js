/**
 * Customer Dashboard Module (customer.js)
 * 
 * Handles customer-specific functionality:
 * - Enforce CUSTOMER role access
 * - Display available cars from mock database
 * - Live search/filter cars by model or license plate
 * - Pre-order functionality with date selection
 * - Update car status to PRE_ORDERED after booking
 * - Real-time rental days and price calculation
 */

// ============================================================================
// 1. ROLE-BASED ACCESS CONTROL
// ============================================================================

/**
 * Enforce role-based access - only CUSTOMER role can access this page
 * This prevents unauthorized access from other roles
 */
enforceRoleAccess('CUSTOMER');

// ============================================================================
// 2. MOCK DATA - CAR DATABASE
// ============================================================================

/**
 * Global array of all cars in the system
 * Each car object contains:
 * - id: Unique identifier
 * - brand: Car brand/manufacturer
 * - model: Car model name
 * - licensePlate: Vehicle registration number
 * - pricePerDay: Rental price per day (in USD)
 * - status: Current status (AVAILABLE, PRE_ORDERED, RENTED)
 * - emoji: Car emoji for visual representation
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
        status: 'AVAILABLE',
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

// Variable to store current search results
let filteredCars = [...allCars];

// Variable to store selected car for pre-order
let selectedCarForPreorder = null;

// ============================================================================
// 3. INITIALIZATION
// ============================================================================

/**
 * Initialize the customer dashboard
 * Called when page loads
 */
function initializeCustomerDashboard() {
    console.log('🎯 Initializing Customer Dashboard...');

    // Display user greeting
    const userSession = getUserSession();
    if (userSession) {
        document.getElementById('userGreeting').textContent = `Welcome, ${userSession.username}!`;
    }

    // Render initial car list
    renderCars(allCars);

    // Setup event listeners
    setupEventListeners();

    console.log('✅ Customer Dashboard Initialized');
}

/**
 * Setup all event listeners
 */
function setupEventListeners() {
    // Live search input
    const searchInput = document.getElementById('searchInput');
    searchInput.addEventListener('input', handleSearch);

    // Set minimum date to today for date inputs
    const today = new Date().toISOString().split('T')[0];
    document.getElementById('pickupDate').setAttribute('min', today);
    document.getElementById('returnDate').setAttribute('min', today);

    // Listen for date changes to update rental days and total price
    document.getElementById('pickupDate').addEventListener('change', updateRentalCalculation);
    document.getElementById('returnDate').addEventListener('change', updateRentalCalculation);
}

// ============================================================================
// 4. CAR RENDERING & DISPLAY
// ============================================================================

/**
 * Render car cards dynamically using Template Literals
 * @param {Array} carsToRender - Array of car objects to display
 */
function renderCars(carsToRender) {
    const carsContainer = document.getElementById('carsContainer');
    const emptyState = document.getElementById('emptyState');
    const resultsCount = document.getElementById('resultsCount');

    // Update results counter
    resultsCount.textContent = carsToRender.length;

    // Show/hide empty state
    if (carsToRender.length === 0) {
        carsContainer.innerHTML = '';
        emptyState.style.display = 'block';
        return;
    }

    emptyState.style.display = 'none';

    // Generate HTML for all cars using template literals
    carsContainer.innerHTML = carsToRender
        .map(car => createCarCardHTML(car))
        .join('');

    // Add event listeners to newly created buttons
    attachPreorderButtonListeners();

    console.log(`📊 Rendered ${carsToRender.length} cars`);
}

/**
 * Create HTML for a single car card using Template Literals
 * @param {Object} car - Car object
 * @returns {string} HTML string for car card
 */
function createCarCardHTML(car) {
    const isAvailable = car.status === 'AVAILABLE';
    const statusBadge = getStatusBadge(car.status);

    return `
        <div class="car-card" data-car-id="${car.id}">
            <!-- Car Image Section -->
            <div class="car-image">
                ${car.emoji}
            </div>

            <!-- Car Details Section -->
            <div class="car-body">
                <!-- Model Name -->
                <div class="car-model">${car.brand} ${car.model}</div>

                <!-- License Plate -->
                <div class="car-plate">${car.licensePlate}</div>

                <!-- Car Details -->
                <div class="car-details">
                    <div class="detail-row">
                        <span class="detail-label">Price/Day:</span>
                        <span class="price-tag">$${car.pricePerDay}</span>
                    </div>
                    <div class="detail-row">
                        <span class="detail-label">Status:</span>
                        <span class="${statusBadge.class}">${statusBadge.text}</span>
                    </div>
                </div>

                <!-- Pre-order Button -->
                <div class="car-actions">
                    <button 
                        class="btn-preorder" 
                        data-car-id="${car.id}"
                        onclick="openPreorderModal(${car.id})"
                        ${!isAvailable ? 'disabled' : ''}
                    >
                        <i class="fas fa-calendar-check"></i> 
                        ${isAvailable ? 'Pre-order' : 'Unavailable'}
                    </button>
                </div>
            </div>
        </div>
    `;
}

/**
 * Get status badge styling and text
 * @param {string} status - Car status
 * @returns {Object} Object with class and text properties
 */
function getStatusBadge(status) {
    const badges = {
        'AVAILABLE': { class: 'badge-status badge-available', text: '✓ Available' },
        'PRE_ORDERED': { class: 'badge-status badge-preordered', text: '◐ Pre-ordered' },
        'RENTED': { class: 'badge-status badge-rented', text: '✕ Rented' }
    };
    return badges[status] || badges['AVAILABLE'];
}

/**
 * Attach event listeners to pre-order buttons
 * (Called after re-rendering)
 */
function attachPreorderButtonListeners() {
    const preorderButtons = document.querySelectorAll('[data-car-id]');
    preorderButtons.forEach(button => {
        button.addEventListener('click', function(e) {
            if (!this.disabled) {
                const carId = this.getAttribute('data-car-id');
                openPreorderModal(parseInt(carId));
            }
        });
    });
}

// ============================================================================
// 5. SEARCH & FILTER
// ============================================================================

/**
 * Handle live search input
 * Filters cars by model or license plate in real-time
 * @param {Event} event - Input event
 */
function handleSearch(event) {
    const searchTerm = event.target.value.toLowerCase().trim();

    if (searchTerm === '') {
        // Show all cars if search is empty
        filteredCars = [...allCars];
    } else {
        // Filter cars by brand, model, or license plate
        filteredCars = allCars.filter(car => {
            const brand = car.brand.toLowerCase();
            const model = car.model.toLowerCase();
            const plate = car.licensePlate.toLowerCase();

            return (
                brand.includes(searchTerm) ||
                model.includes(searchTerm) ||
                plate.includes(searchTerm)
            );
        });
    }

    // Re-render with filtered results
    renderCars(filteredCars);

    console.log(`🔍 Search term: "${searchTerm}" | Results: ${filteredCars.length}`);
}

// ============================================================================
// 6. PRE-ORDER MODAL & FUNCTIONALITY
// ============================================================================

/**
 * Open pre-order modal for a specific car
 * @param {number} carId - Car ID to pre-order
 */
function openPreorderModal(carId) {
    // Find the car in the database
    const car = allCars.find(c => c.id === carId);

    if (!car) {
        console.error(`❌ Car with ID ${carId} not found`);
        return;
    }

    // Store selected car for later use
    selectedCarForPreorder = car;

    // Update modal title and car info
    document.getElementById('modalTitle').textContent = `Pre-order ${car.brand} ${car.model}`;
    document.getElementById('selectedCarInfo').textContent = `${car.brand} ${car.model} (${car.licensePlate})`;

    // Clear previous form data
    document.getElementById('preorderForm').reset();
    document.getElementById('rentalDays').textContent = '0';
    document.getElementById('totalPrice').textContent = '$0';

    // Show the modal
    const modal = new bootstrap.Modal(document.getElementById('preorderModal'));
    modal.show();

    console.log(`📝 Opening pre-order modal for car ID: ${carId}`);
}

/**
 * Update rental days and total price calculation
 * Called when pick-up or return date changes
 */
function updateRentalCalculation() {
    const pickupDateInput = document.getElementById('pickupDate').value;
    const returnDateInput = document.getElementById('returnDate').value;

    if (!pickupDateInput || !returnDateInput) {
        document.getElementById('rentalDays').textContent = '0';
        document.getElementById('totalPrice').textContent = '$0';
        return;
    }

    // Parse dates
    const pickupDate = new Date(pickupDateInput);
    const returnDate = new Date(returnDateInput);

    // Validate dates
    if (returnDate <= pickupDate) {
        document.getElementById('rentalDays').textContent = '0';
        document.getElementById('totalPrice').textContent = '$0';
        console.warn('⚠️ Return date must be after pick-up date');
        return;
    }

    // Calculate rental days
    const timeDiff = returnDate.getTime() - pickupDate.getTime();
    const rentalDays = Math.ceil(timeDiff / (1000 * 60 * 60 * 24));

    // Calculate total price
    const totalPrice = rentalDays * selectedCarForPreorder.pricePerDay;

    // Update UI
    document.getElementById('rentalDays').textContent = rentalDays;
    document.getElementById('totalPrice').textContent = `$${totalPrice}`;

    console.log(`📅 Rental Days: ${rentalDays} | Total Price: $${totalPrice}`);
}

/**
 * Handle pre-order form submission
 * @param {Event} event - Form submit event
 */
function handlePreorder(event) {
    event.preventDefault();

    if (!selectedCarForPreorder) {
        console.error('❌ No car selected for pre-order');
        return;
    }

    const pickupDate = document.getElementById('pickupDate').value;
    const returnDate = document.getElementById('returnDate').value;

    // Validate dates
    if (!pickupDate || !returnDate) {
        alert('❌ Please select both pick-up and return dates');
        return;
    }

    if (new Date(returnDate) <= new Date(pickupDate)) {
        alert('❌ Return date must be after pick-up date');
        return;
    }

    // Calculate rental details
    const rentalDays = Math.ceil((new Date(returnDate) - new Date(pickupDate)) / (1000 * 60 * 60 * 24));
    const totalPrice = rentalDays * selectedCarForPreorder.pricePerDay;

    // Display success message
    const carInfo = `${selectedCarForPreorder.brand} ${selectedCarForPreorder.model}`;
    const successMessage = `
✅ Pre-order Successful!

Car: ${carInfo}
License Plate: ${selectedCarForPreorder.licensePlate}
Pick-up: ${formatDate(pickupDate)}
Return: ${formatDate(returnDate)}
Rental Days: ${rentalDays}
Total Price: $${totalPrice}

Thank you for your booking!
    `.trim();

    alert(successMessage);

    // Update car status to PRE_ORDERED
    selectedCarForPreorder.status = 'PRE_ORDERED';

    console.log(`✅ Pre-order confirmed for car ID: ${selectedCarForPreorder.id}`);
    console.log(`📊 Booking details:`, {
        car: carInfo,
        pickupDate: pickupDate,
        returnDate: returnDate,
        rentalDays: rentalDays,
        totalPrice: totalPrice
    });

    // Close modal
    const modal = bootstrap.Modal.getInstance(document.getElementById('preorderModal'));
    modal.hide();

    // Re-render cars (status updated)
    renderCars(allCars);

    // Clear search to show updated list
    document.getElementById('searchInput').value = '';
    filteredCars = [...allCars];
}

/**
 * Format date string to readable format
 * @param {string} dateString - Date string (YYYY-MM-DD)
 * @returns {string} Formatted date (MM/DD/YYYY)
 */
function formatDate(dateString) {
    const date = new Date(dateString);
    const options = { year: 'numeric', month: '2-digit', day: '2-digit' };
    return date.toLocaleDateString('en-US', options);
}

// ============================================================================
// 7. PAGE INITIALIZATION
// ============================================================================

/**
 * Initialize when DOM is fully loaded
 */
document.addEventListener('DOMContentLoaded', function() {
    console.log('🚀 Customer Dashboard Loading...');
    initializeCustomerDashboard();
});
