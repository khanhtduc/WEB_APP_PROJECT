/**
 * Technician Dashboard Module (technician.js)
 * 
 * Handles technician-specific workflows:
 * - Enforce TECHNICIAN role access
 * - Display cars with UNDER_CHECK status (waiting for inspection)
 * - Perform vehicle inspection with damage assessment
 * - Generate inspection reports
 * - Calculate penalty fees
 * - Return cars to AVAILABLE status after inspection
 * - Track inspection history
 */

// ============================================================================
// 1. ROLE-BASED ACCESS CONTROL
// ============================================================================

/**
 * Enforce role-based access - only TECHNICIAN role can access this page
 */
enforceRoleAccess('TECHNICIAN');

// ============================================================================
// 2. MOCK DATA - CARS & INSPECTION REPORTS
// ============================================================================

/**
 * Global array of all cars in the system
 * This will be shared with other modules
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
        status: 'UNDER_CHECK',
        emoji: '🚕'
    },
    {
        id: 4,
        brand: 'Mercedes-Benz',
        model: 'E-Class',
        licensePlate: 'MBZ-2024',
        pricePerDay: 150,
        status: 'UNDER_CHECK',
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
 * Global array of inspection reports
 * Tracks all inspections performed with damage and penalty details
 */
let inspectionReports = [
    {
        id: 1,
        carId: 1,
        inspectionDate: '2026-05-24 14:30',
        technicianName: 'Tech User',
        isDamaged: false,
        damageDescription: '',
        penaltyFee: 0,
        notes: 'Vehicle in perfect condition',
        status: 'COMPLETED'
    }
];

// Variable to store currently selected car for inspection
let selectedCarForInspection = null;

// ============================================================================
// 3. INITIALIZATION
// ============================================================================

/**
 * Initialize the technician dashboard
 * Called when page loads
 */
function initializeTechnicianDashboard() {
    console.log('🎯 Initializing Technician Dashboard...');

    // Display user greeting
    const userSession = getUserSession();
    if (userSession) {
        document.getElementById('userGreeting').textContent = `Welcome, ${userSession.username}!`;
    }

    // Render inspection data
    renderPendingInspections();
    renderInspectionHistory();
    updateInspectionStats();

    console.log('✅ Technician Dashboard Initialized');
}

// ============================================================================
// 4. DATA RETRIEVAL & STATISTICS
// ============================================================================

/**
 * Get all cars with UNDER_CHECK status (Pending Inspections)
 * @returns {Array} Array of cars awaiting inspection
 */
function getPendingInspections() {
    return allCars.filter(car => car.status === 'UNDER_CHECK');
}

/**
 * Get car details by ID
 * @param {number} carId - Car ID
 * @returns {Object|null} Car object or null
 */
function getCarById(carId) {
    return allCars.find(car => car.id === carId);
}

/**
 * Update inspection statistics
 */
function updateInspectionStats() {
    const pendingCount = getPendingInspections().length;
    const completedCount = inspectionReports.filter(r => r.status === 'COMPLETED').length;
    const damagedCount = inspectionReports.filter(r => r.isDamaged).length;

    document.getElementById('pendingInspectionsCount').textContent = pendingCount;
    document.getElementById('completedInspectionsCount').textContent = completedCount;
    document.getElementById('damagedCarsCount').textContent = damagedCount;

    console.log(`📊 Stats Updated: Pending=${pendingCount}, Completed=${completedCount}, Damaged=${damagedCount}`);
}

// ============================================================================
// 5. PENDING INSPECTIONS - RENDERING
// ============================================================================

/**
 * Render Pending Inspections table
 */
function renderPendingInspections() {
    const pendingInspections = getPendingInspections();
    const container = document.getElementById('inspectionContainer');

    // Show empty state if no pending inspections
    if (pendingInspections.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <div class="empty-state-icon">
                    <i class="fas fa-check-circle"></i>
                </div>
                <div class="empty-state-title">No Pending Inspections</div>
                <div class="empty-state-text">All cars have been inspected or no cars are waiting for inspection</div>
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
                        <th>Status</th>
                        <th>Last Rental</th>
                        <th>Action</th>
                    </tr>
                </thead>
                <tbody>
                    ${pendingInspections.map(car => createInspectionRow(car)).join('')}
                </tbody>
            </table>
        </div>
    `;

    container.innerHTML = tableHTML;
    console.log(`📊 Rendered ${pendingInspections.length} Pending Inspections`);
}

/**
 * Create HTML for an inspection row
 * @param {Object} car - Car object
 * @returns {string} HTML row string
 */
function createInspectionRow(car) {
    return `
        <tr>
            <td>
                <div class="car-model-cell">${car.brand} ${car.model}</div>
                <div class="car-plate-cell">${car.licensePlate}</div>
            </td>
            <td><span class="badge badge-check">UNDER CHECK</span></td>
            <td><strong>$${car.pricePerDay}</strong>/day</td>
            <td>2026-05-25</td>
            <td>
                <div class="action-buttons">
                    <button class="btn-action btn-inspect" onclick="openInspectionModal(${car.id})">
                        <i class="fas fa-magnifying-glass"></i> Inspect
                    </button>
                </div>
            </td>
        </tr>
    `;
}

// ============================================================================
// 6. INSPECTION WORKFLOW
// ============================================================================

/**
 * Toggle damage description and penalty fee fields
 * Show/hide based on "Is Damaged" checkbox
 */
function toggleDamageFields() {
    const isDamaged = document.getElementById('isDamaged').checked;
    const damageDescriptionField = document.getElementById('damageDescriptionField');
    const penaltyFeeField = document.getElementById('penaltyFeeField');

    if (isDamaged) {
        damageDescriptionField.style.display = 'block';
        penaltyFeeField.style.display = 'block';
        document.getElementById('damageDescription').required = true;
        document.getElementById('penaltyFee').required = true;
    } else {
        damageDescriptionField.style.display = 'none';
        penaltyFeeField.style.display = 'none';
        document.getElementById('damageDescription').required = false;
        document.getElementById('penaltyFee').required = false;
        document.getElementById('damageDescription').value = '';
        document.getElementById('penaltyFee').value = '';
    }
}

/**
 * Open inspection modal for a car
 * @param {number} carId - Car ID to inspect
 */
function openInspectionModal(carId) {
    const car = getCarById(carId);

    if (!car) {
        console.error(`❌ Car with ID ${carId} not found`);
        return;
    }

    // Store selected car
    selectedCarForInspection = car;

    // Update modal with car info
    document.getElementById('inspectionCarInfo').textContent = 
        `${car.brand} ${car.model} (${car.licensePlate})`;

    // Clear form
    document.getElementById('inspectionForm').reset();
    document.getElementById('isDamaged').checked = false;
    toggleDamageFields();

    // Show modal
    const modal = new bootstrap.Modal(document.getElementById('inspectionModal'));
    modal.show();

    console.log(`📝 Opening inspection modal for car ID: ${carId}`);
}

/**
 * MAIN WORKFLOW: Handle car inspection
 * Generates inspection report, calculates penalty, returns car to AVAILABLE
 * @param {Event} event - Form submit event
 */
function handleInspection(event) {
    event.preventDefault();

    if (!selectedCarForInspection) {
        console.error('❌ No car selected for inspection');
        return;
    }

    // Get form data
    const isDamaged = document.getElementById('isDamaged').checked;
    const damageDescription = document.getElementById('damageDescription').value.trim();
    const penaltyFee = isDamaged ? parseFloat(document.getElementById('penaltyFee').value) || 0 : 0;
    const inspectionNotes = document.getElementById('inspectionNotes').value.trim();

    // Validate inputs
    if (isDamaged && (!damageDescription || !penaltyFee)) {
        alert('❌ Please fill in damage description and penalty fee');
        return;
    }

    // Get user session
    const userSession = getUserSession();
    const technicianName = userSession ? userSession.username : 'Unknown';

    // Create inspection report
    const inspectionReport = {
        id: inspectionReports.length + 1,
        carId: selectedCarForInspection.id,
        inspectionDate: new Date().toLocaleString('en-US', {
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit'
        }),
        technicianName: technicianName,
        isDamaged: isDamaged,
        damageDescription: damageDescription,
        penaltyFee: penaltyFee,
        notes: inspectionNotes || 'No additional notes',
        status: 'COMPLETED'
    };

    // Add report to database
    inspectionReports.push(inspectionReport);

    // Update car status to AVAILABLE
    selectedCarForInspection.status = 'AVAILABLE';

    // Success message with details
    const successMessage = `
✅ Inspection Completed!

Car: ${selectedCarForInspection.brand} ${selectedCarForInspection.model}
License Plate: ${selectedCarForInspection.licensePlate}
Inspection Time: ${inspectionReport.inspectionDate}

🔍 Inspection Results:
- Damaged: ${isDamaged ? 'Yes' : 'No'}
${isDamaged ? `- Damage: ${damageDescription}\n- Penalty: $${penaltyFee.toFixed(2)}` : '- Status: No damage found'}

📋 Technician: ${technicianName}

✅ Car returned to AVAILABLE status
    `.trim();

    alert(successMessage);

    console.log('✅ Inspection completed', {
        car: selectedCarForInspection.model,
        isDamaged: isDamaged,
        penaltyFee: penaltyFee,
        report: inspectionReport
    });

    // Close modal
    const modal = bootstrap.Modal.getInstance(document.getElementById('inspectionModal'));
    modal.hide();

    // Re-render data
    renderPendingInspections();
    renderInspectionHistory();
    updateInspectionStats();
}

// ============================================================================
// 7. INSPECTION HISTORY - RENDERING
// ============================================================================

/**
 * Render Inspection History table
 */
function renderInspectionHistory() {
    const container = document.getElementById('historyContainer');
    const completedReports = inspectionReports.filter(r => r.status === 'COMPLETED');

    // Show empty state if no history
    if (completedReports.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <div class="empty-state-icon">
                    <i class="fas fa-history"></i>
                </div>
                <div class="empty-state-title">No Inspection History</div>
                <div class="empty-state-text">Inspections will appear here after they are completed</div>
            </div>
        `;
        return;
    }

    // Generate table HTML - Show most recent first
    const tableHTML = `
        <div class="table-responsive">
            <table class="table">
                <thead>
                    <tr>
                        <th>Car Model</th>
                        <th>Inspection Date</th>
                        <th>Technician</th>
                        <th>Damaged</th>
                        <th>Penalty Fee</th>
                        <th>Notes</th>
                    </tr>
                </thead>
                <tbody>
                    ${completedReports.reverse().map(report => createHistoryRow(report)).join('')}
                </tbody>
            </table>
        </div>
    `;

    container.innerHTML = tableHTML;
    console.log(`📊 Rendered ${completedReports.length} Inspection Reports`);
}

/**
 * Create HTML for an inspection history row
 * @param {Object} report - Inspection report object
 * @returns {string} HTML row string
 */
function createHistoryRow(report) {
    const car = getCarById(report.carId);

    if (!car) {
        return '';
    }

    const damagedBadge = report.isDamaged 
        ? '<span class="badge bg-danger">Damaged</span>' 
        : '<span class="badge bg-success">OK</span>';

    return `
        <tr>
            <td>
                <div class="car-model-cell">${car.brand} ${car.model}</div>
                <div class="car-plate-cell">${car.licensePlate}</div>
            </td>
            <td><small>${report.inspectionDate}</small></td>
            <td><strong>${report.technicianName}</strong></td>
            <td>${damagedBadge}</td>
            <td>
                ${report.penaltyFee > 0 
                    ? `<strong style="color: var(--danger-color);">$${report.penaltyFee.toFixed(2)}</strong>` 
                    : '<span style="color: #999;">$0.00</span>'
                }
            </td>
            <td>
                <small>${report.damageDescription || report.notes}</small>
            </td>
        </tr>
    `;
}

// ============================================================================
// 8. PAGE INITIALIZATION
// ============================================================================

/**
 * Initialize when DOM is fully loaded
 */
document.addEventListener('DOMContentLoaded', function() {
    console.log('🚀 Technician Dashboard Loading...');
    initializeTechnicianDashboard();
});
