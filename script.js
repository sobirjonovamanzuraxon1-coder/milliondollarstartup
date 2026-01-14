// Mock database of businesses in Fergana
const businesses = [
    {
        id: 1,
        name: "Pro Auto Wash",
        type: "Car Wash",
        address: "Avtomobil yuvish markazi, 12",
        phone: "+998 78 123-45-67",
        hours: "8:00 AM - 8:00 PM",
        rating: 4.7,
        logo: "🚗",
        services: [
            { id: 1, name: "Basic Wash", duration: 30, price: "25,000" },
            { id: 2, name: "Premium Wash", duration: 60, price: "50,000" },
            { id: 3, name: "Interior Cleaning", duration: 45, price: "40,000" },
            { id: 4, name: "Full Detailing", duration: 120, price: "100,000" }
        ]
    },
    {
        id: 2,
        name: "Elite Barber House",
        type: "Barber",
        address: "Markaziy ko'cha, 45",
        phone: "+998 78 234-56-78",
        hours: "9:00 AM - 7:00 PM",
        rating: 4.8,
        logo: "✂️",
        services: [
            { id: 5, name: "Haircut", duration: 30, price: "30,000" },
            { id: 6, name: "Beard Trim", duration: 20, price: "15,000" },
            { id: 7, name: "Haircut + Beard", duration: 45, price: "40,000" },
            { id: 8, name: "Royal Shave", duration: 40, price: "35,000" }
        ]
    }
];

// Global state
let currentBusiness = null;
let selectedService = null;
let selectedDate = null;
let selectedTime = null;
let bookingStep = 1;

// API Configuration
const API_BASE = 'http://localhost:5000/api';

// ===== USER AUTHENTICATION FUNCTIONS =====
// Function to update the navigation based on user login state
function updateNavigation(user) {
    const isMember = user && user.isVerified === true;
    
    // Update sidebar user info
    updateSidebarUserInfo(user);
    
    // Handle locked items in sidebar
    const lockedItems = ['nav-bookings', 'nav-favorites', 'nav-profile'];
    
    lockedItems.forEach(itemId => {
        const item = document.getElementById(itemId);
        if (!item) return;
        
        const link = item.querySelector('a');
        
        if (isMember) {
            // USER IS LOGGED IN: Unlock the item
            item.classList.remove('locked');
            const lockIcon = item.querySelector('.lock-icon');
            if (lockIcon) lockIcon.remove();
            
            // Remove click handler (will use item's onclick)
            link.onclick = null;
        } else {
            // USER IS GUEST: Ensure item is locked
            item.classList.add('locked');
            
            // Ensure lock emoji exists
            if (!item.querySelector('.lock-icon')) {
                const lockSpan = document.createElement('span');
                lockSpan.className = 'lock-icon';
                lockSpan.textContent = '🔒';
                link.appendChild(lockSpan);
            }
            
            // Clear onclick (handled by parent li)
            link.onclick = null;
        }
    });
    
    // Update the Auth Button text in sidebar
    const authText = document.getElementById('auth-text');
    if (authText) {
        authText.textContent = isMember ? 'Log Out' : 'Sign Up / Login';
    }
}

// Function when user clicks a locked item
function handleLockedClick(event) {
    event.preventDefault();
    event.stopPropagation();
    
    showModal(
        'Member Feature 🔒',
        'Create a free account to access your booking history, save favorites, and earn rewards.',
        'Sign Up Now', 
        handleSignup,
        'Maybe Later',
        () => closeAuthModal()
    );
}

// Function to map menu items to their real handlers
function getClickHandlerForItem(itemId) {
    const handlers = {
        'nav-bookings': () => showMyBookingsPage(),
        'nav-favorites': () => showFavoritesPage(),
        'nav-profile': () => showProfilePage()
    };
    return handlers[itemId] || (() => console.log('No handler for:', itemId));
}

// Example of a real handler
function showMyBookingsPage() {
    // 1. Hide other sections (like home search)
    // 2. Show the "My Bookings" container
    // 3. Fetch bookings from API (endpoint should check user.isVerified)
    console.log('Showing My Bookings page...');
    // Implement this later
}

// Call this when user logs in/out
function onUserLoggedIn(userData) {
    // Save user to session/local storage
    localStorage.setItem('servicebook_user', JSON.stringify(userData));
    // Update the navigation
    updateNavigation(userData);
}

// ===== SIDEBAR MENU FUNCTIONS =====

// Toggle sidebar open/close
function toggleSidebar() {
    const sidebar = document.getElementById('sidebar-nav');
    const overlay = document.getElementById('sidebar-overlay');
    const hamburger = document.getElementById('hamburger-btn');
    
    sidebar.classList.toggle('open');
    overlay.classList.toggle('active');
    
    // Animate hamburger to X when open
    if (sidebar.classList.contains('open')) {
        hamburger.style.transform = 'rotate(90deg)';
        document.body.style.overflow = 'hidden';
    } else {
        hamburger.style.transform = 'rotate(0deg)';
        document.body.style.overflow = 'auto';
    }
}

// Handle menu item clicks
function handleMenuItemClick(item) {
    const user = JSON.parse(localStorage.getItem('servicebook_user') || '{}');
    const isMember = user && user.isVerified === true;
    
    switch(item) {
        case 'bookings':
            if (!isMember) {
                handleLockedClick(new Event('click'));
            } else {
                showMyBookingsPage();
                toggleSidebar();
            }
            break;
            
        case 'favorites':
            if (!isMember) {
                handleLockedClick(new Event('click'));
            } else {
                showFavoritesPage();
                toggleSidebar();
            }
            break;
            
        case 'profile':
            if (!isMember) {
                handleLockedClick(new Event('click'));
            } else {
                showProfilePage();
                toggleSidebar();
            }
            break;
            
        case 'auth':
            if (isMember) {
                handleLogout();
            } else {
                handleSignup();
            }
            toggleSidebar();
            break;
    }
}

// Update sidebar user info
function updateSidebarUserInfo(user) {
    const userName = document.getElementById('user-name');
    const userStatus = document.getElementById('user-status');
    
    if (user && user.isVerified) {
        userName.textContent = user.name || 'Member User';
        userStatus.textContent = 'Verified Member';
        userStatus.style.color = '#10b981';
    } else {
        userName.textContent = 'Guest User';
        userStatus.textContent = 'Sign in to access features';
        userStatus.style.color = 'rgba(255, 255, 255, 0.7)';
    }
}

// Close sidebar when clicking outside
document.addEventListener('click', function(event) {
    const sidebar = document.getElementById('sidebar-nav');
    const hamburger = document.getElementById('hamburger-btn');
    const overlay = document.getElementById('sidebar-overlay');
    
    if (sidebar && sidebar.classList.contains('open') && 
        !sidebar.contains(event.target) && 
        !hamburger.contains(event.target) &&
        event.target !== hamburger) {
        toggleSidebar();
    }
});

// ===== MODAL FUNCTIONS =====
function showModal(title, message, primaryBtnText, primaryBtnAction, secondaryBtnText, secondaryBtnAction) {
    const modal = document.getElementById('auth-modal');
    if (!modal) {
        alert(`${title}\n\n${message}`); // Fallback
        return;
    }
    
    document.getElementById('modal-title').textContent = title;
    document.getElementById('modal-message').textContent = message;
    
    const primaryBtn = document.getElementById('modal-primary-btn');
    primaryBtn.textContent = primaryBtnText;
    primaryBtn.onclick = primaryBtnAction;
    
    const secondaryBtn = document.getElementById('modal-secondary-btn');
    secondaryBtn.textContent = secondaryBtnText;
    secondaryBtn.onclick = secondaryBtnAction;
    
    modal.style.display = 'flex';
    document.body.style.overflow = 'hidden';
}

function closeAuthModal() {
    const modal = document.getElementById('auth-modal');
    if (modal) {
        modal.style.display = 'none';
        document.body.style.overflow = 'auto';
    }
}

// ===== AUTH ACTION FUNCTIONS =====
function handleSignup() {
    closeAuthModal();
    console.log('Sign up clicked - Implement signup logic');
    // TODO: Implement actual signup flow
    alert('Sign up feature coming soon!');
}

function handleLogout() {
    localStorage.removeItem('servicebook_user');
    updateNavigation(null);
    console.log('User logged out');
    alert('Successfully logged out');
}

function showFavoritesPage() {
    console.log('Show favorites page');
    alert('Favorites page coming soon!');
}

function showProfilePage() {
    console.log('Show profile page');
    alert('Profile page coming soon!');
}

function showHomePage() {
    // Hide search results if visible
    hideResults();
    console.log('Show home page');
}

// ===== END OF AUTHENTICATION FUNCTIONS =====

// API Helper Functions
async function apiSearchBusinesses(query) {
    try {
        const response = await fetch(`${API_BASE}/businesses/search`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ query: query })
        });
        
        if (!response.ok) {
            throw new Error('Search failed');
        }
        
        return await response.json();
    } catch (error) {
        console.error('API Search Error:', error);
        // Fallback to local data if API fails
        return businesses.filter(business => 
            business.name.toLowerCase().includes(query.toLowerCase()) ||
            business.type.toLowerCase().includes(query.toLowerCase()) ||
            business.services.some(service => service.name.toLowerCase().includes(query.toLowerCase()))
        );
    }
}

async function apiCreateBooking(bookingData) {
    try {
        const response = await fetch(`${API_BASE}/bookings`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(bookingData)
        });
        
        if (!response.ok) {
            throw new Error('Booking creation failed');
        }
        
        return await response.json();
    } catch (error) {
        console.error('API Booking Error:', error);
        // Fallback: Return mock success response
        return {
            success: true,
            bookingId: 'SB' + Date.now().toString().slice(-8),
            message: 'Booking confirmed (offline mode)'
        };
    }
}

// Initialize when page loads
document.addEventListener('DOMContentLoaded', function() {
    console.log('ServiceBook Fergana initialized');
    
    // Set today as default date
    const today = new Date().toISOString().split('T')[0];
    const datePicker = document.getElementById('booking-date');
    if (datePicker) {
        datePicker.value = today;
        datePicker.min = today;
        selectedDate = today;
    }
    
    // Generate initial time slots
    generateTimeSlots();
    
    // Setup event listeners
    setupEventListeners();
    
    // Initialize navigation based on user state
    const savedUser = localStorage.getItem('servicebook_user');
    if (savedUser) {
        updateNavigation(JSON.parse(savedUser));
    } else {
        updateNavigation(null);
    }
});

// Setup all event listeners
function setupEventListeners() {
    // Search functionality
    const searchBtn = document.getElementById('search-btn');
    const searchInput = document.getElementById('search-input');
    
    if (searchBtn) {
        searchBtn.addEventListener('click', performSearch);
    }
    
    if (searchInput) {
        searchInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') performSearch();
        });
    }
    
    // Search suggestions
    document.querySelectorAll('.suggestion-tag').forEach(tag => {
        tag.addEventListener('click', function() {
            const searchTerm = this.getAttribute('data-search');
            if (searchInput) searchInput.value = searchTerm;
            performSearch();
        });
    });
    
    // Category cards
    document.querySelectorAll('.category-card').forEach(card => {
        card.addEventListener('click', function() {
            const category = this.getAttribute('data-category');
            if (searchInput) searchInput.value = category;
            performSearch();
        });
    });
    
    // Phone input formatting
    const phoneInput = document.getElementById('customer-phone');
    if (phoneInput) {
        phoneInput.addEventListener('input', formatPhoneNumber);
    }
    
    // Date change handler
    const bookingDateInput = document.getElementById('booking-date');
    if (bookingDateInput) {
        bookingDateInput.addEventListener('change', function(e) {
            selectedDate = e.target.value;
            selectedTime = null;
            document.querySelectorAll('.time-slot').forEach(slot => {
                slot.classList.remove('selected');
            });
            updateSummary();
        });
    }
    
    // Close modals when clicking outside
    window.addEventListener('click', function(event) {
        const businessModal = document.getElementById('business-modal');
        const bookingModal = document.getElementById('booking-modal');
        const authModal = document.getElementById('auth-modal');
        
        if (event.target === businessModal) {
            closeBusinessModal();
        }
        if (event.target === bookingModal) {
            closeBookingModal();
        }
        if (event.target === authModal) {
            closeAuthModal();
        }
    });
}

// SEARCH BAR ERROR FUNCTION
function showSearchError(message) {
    // Remove any existing error
    const existingError = document.querySelector('.search-error-message');
    if (existingError) {
        existingError.remove();
    }
    
    // Create error message
    const errorEl = document.createElement('div');
    errorEl.className = 'search-error-message';
    errorEl.innerHTML = `
        <div class="search-error-content">
            <i class="fas fa-exclamation-circle"></i>
            <span>${message}</span>
        </div>
    `;
    
    // Add after search container
    const searchContainer = document.querySelector('.search-container');
    if (searchContainer) {
        searchContainer.appendChild(errorEl);
        
        // Auto-remove after 3 seconds
        setTimeout(() => {
            if (errorEl.parentNode) {
                errorEl.remove();
            }
        }, 3000);
    }
}

// Search for businesses
async function performSearch() {
    const searchInput = document.getElementById('search-input');
    if (!searchInput) return;
    
    const searchTerm = searchInput.value.trim().toLowerCase();
    
    if (!searchTerm) {
        // CUSTOM ERROR MESSAGE - NO BROWSER ALERT
        showSearchError('Please enter what service you are looking for');
        return;
    }
    
    // Show loading state in search results
    const searchResults = document.getElementById('search-results');
    const resultsContainer = document.getElementById('results-container');
    
    if (searchResults) {
        searchResults.style.display = 'block';
    }
    
    // Show results section, hide others
    document.querySelector('.hero-search').style.display = 'none';
    document.querySelectorAll('.section').forEach(section => {
        section.style.display = 'none';
    });
    
    const searchTermSpan = document.getElementById('search-term');
    if (searchTermSpan) {
        searchTermSpan.textContent = searchTerm;
    }
    
    if (resultsContainer) {
        resultsContainer.innerHTML = `
            <div class="loading-search">
                <i class="fas fa-spinner fa-spin"></i>
                <p>Searching for "${searchTerm}"...</p>
            </div>
        `;
    }
    
    try {
        // Use API for search
        const filteredBusinesses = await apiSearchBusinesses(searchTerm);
        
        // Display results
        displaySearchResults(filteredBusinesses);
    } catch (error) {
        console.error('Search error:', error);
        // Fallback to local search if API fails
        const filteredBusinesses = businesses.filter(business => 
            business.name.toLowerCase().includes(searchTerm) ||
            business.type.toLowerCase().includes(searchTerm) ||
            business.services.some(service => service.name.toLowerCase().includes(searchTerm))
        );
        
        displaySearchResults(filteredBusinesses);
    }
}

// Display search results
function displaySearchResults(businessesList) {
    const resultsContainer = document.getElementById('results-container');
    if (!resultsContainer) return;
    
    resultsContainer.innerHTML = '';
    
    if (businessesList.length === 0) {
        resultsContainer.innerHTML = `
            <div class="no-results">
                <i class="fas fa-search" style="font-size: 3rem; color: #94a3b8; margin-bottom: 20px;"></i>
                <h3>No businesses found</h3>
                <p>Try searching for: car wash, barber, salon, repair, tailor</p>
            </div>
        `;
        return;
    }
    
    businessesList.forEach(business => {
        const businessCard = document.createElement('div');
        businessCard.className = 'business-card';
        businessCard.innerHTML = `
            <div class="business-logo">${business.logo}</div>
            <div class="business-info">
                <h4>${business.name}</h4>
                <span class="business-type">${business.type}</span>
                <div class="business-meta">
                    <span><i class="fas fa-map-marker-alt"></i> ${business.address}</span>
                    <span><i class="fas fa-star"></i> ${business.rating}</span>
                </div>
            </div>
        `;
        
        businessCard.addEventListener('click', () => showBusinessDetails(business));
        resultsContainer.appendChild(businessCard);
    });
}

// Show business details modal
function showBusinessDetails(business) {
    currentBusiness = business;
    
    // Update modal content
    document.getElementById('modal-business-name').textContent = business.name;
    document.getElementById('modal-business-type').textContent = business.type;
    document.getElementById('modal-business-rating').textContent = business.rating;
    document.getElementById('modal-business-address').textContent = business.address;
    document.getElementById('modal-business-hours').textContent = business.hours;
    document.getElementById('modal-business-phone').textContent = business.phone;
    
    // Populate services list
    const servicesList = document.getElementById('modal-services-list');
    if (servicesList) {
        servicesList.innerHTML = '';
        
        business.services.forEach(service => {
            const serviceItem = document.createElement('div');
            serviceItem.className = 'service-item';
            serviceItem.innerHTML = `
                <div>
                    <div class="service-name">${service.name}</div>
                    <div class="service-duration">${service.duration} minutes</div>
                </div>
                <div class="service-price">${service.price} UZS</div>
            `;
            
            serviceItem.addEventListener('click', function() {
                // Clear previous selection
                document.querySelectorAll('#modal-services-list .service-item').forEach(item => {
                    item.classList.remove('selected');
                });
                // Select this item
                this.classList.add('selected');
                // Store selected service
                selectedService = service;
                console.log('Selected service in business modal:', service.name);
            });
            
            servicesList.appendChild(serviceItem);
        });
    }
    
    // Show modal
    const businessModal = document.getElementById('business-modal');
    if (businessModal) {
        businessModal.style.display = 'flex';
        document.body.style.overflow = 'hidden';
    }
}

// Start booking process (called from business modal)
function startBooking() {
    // Check if service is selected
    if (!selectedService) {
        alert('Please select a service first');
        return;
    }
    
    console.log('Starting booking for:', selectedService.name);
    
    // Close business modal
    closeBusinessModal();
    
    // Open booking modal
    openBookingModal();
}

// Open booking modal
function openBookingModal() {
    console.log('Opening booking modal with service:', selectedService?.name);
    
    // Reset booking step
    bookingStep = 1;
    
    // Show modal
    const bookingModal = document.getElementById('booking-modal');
    if (bookingModal) {
        bookingModal.style.display = 'flex';
        document.body.style.overflow = 'hidden';
    }
    
    // Populate services in booking modal (with the selected one pre-selected)
    populateBookingServices();
    
    // Update summary
    updateSummary();
    
    // Show first step
    showBookingStep(1);
}

// Populate services in booking modal
function populateBookingServices() {
    const bookingServicesList = document.getElementById('booking-services-list');
    if (!bookingServicesList || !currentBusiness) return;
    
    bookingServicesList.innerHTML = '';
    
    currentBusiness.services.forEach(service => {
        const serviceItem = document.createElement('div');
        serviceItem.className = 'service-item';
        
        // Mark as selected if this is the chosen service
        if (selectedService && service.id === selectedService.id) {
            serviceItem.classList.add('selected');
        }
        
        serviceItem.innerHTML = `
            <div>
                <div class="service-name">${service.name}</div>
                <div class="service-duration">${service.duration} minutes</div>
            </div>
            <div class="service-price">${service.price} UZS</div>
        `;
        
        serviceItem.addEventListener('click', function() {
            // Clear other selections
            document.querySelectorAll('#booking-services-list .service-item').forEach(item => {
                item.classList.remove('selected');
            });
            // Select this one
            this.classList.add('selected');
            // Update selected service
            selectedService = service;
            // Update summary
            updateSummary();
        });
        
        bookingServicesList.appendChild(serviceItem);
    });
}

// Update booking summary
function updateSummary() {
    // Update business name
    const summaryBusiness = document.getElementById('summary-business');
    if (summaryBusiness && currentBusiness) {
        summaryBusiness.textContent = currentBusiness.name;
    }
    
    // Update service name
    const summaryService = document.getElementById('summary-service');
    if (summaryService && selectedService) {
        summaryService.textContent = selectedService.name;
    }
    
    // Update date
    const summaryDate = document.getElementById('summary-date');
    if (summaryDate && selectedDate) {
        const dateObj = new Date(selectedDate);
        const formattedDate = dateObj.toLocaleDateString('en-US', {
            weekday: 'short',
            month: 'short',
            day: 'numeric'
        });
        summaryDate.textContent = formattedDate;
    }
    
    // Update time
    const summaryTime = document.getElementById('summary-time');
    if (summaryTime && selectedTime) {
        summaryTime.textContent = formatTime(selectedTime);
    }
}

// Show specific booking step
function showBookingStep(step) {
    // Hide all steps
    document.querySelectorAll('.booking-step').forEach(stepEl => {
        stepEl.classList.remove('active');
    });
    
    // Show requested step
    const stepElement = document.getElementById(`booking-step-${step}`);
    if (stepElement) {
        stepElement.classList.add('active');
    }
    
    bookingStep = step;
}

// Navigate to next booking step
function nextBookingStep() {
    // Validate current step
    if (!validateCurrentStep()) return;
    
    // Move to next step
    if (bookingStep < 4) {
        showBookingStep(bookingStep + 1);
    }
}

// Navigate to previous booking step
function prevBookingStep() {
    if (bookingStep > 1) {
        showBookingStep(bookingStep - 1);
    }
}

// Validate current booking step
function validateCurrentStep() {
    switch(bookingStep) {
        case 1: // Service selection
            if (!selectedService) {
                alert('Please select a service');
                return false;
            }
            return true;
            
        case 2: // Time selection
            if (!selectedTime) {
                alert('Please select a time slot');
                return false;
            }
            return true;
            
        case 3: // Customer details
            const name = document.getElementById('customer-name')?.value.trim();
            const phone = document.getElementById('customer-phone')?.value.replace(/\D/g, '');
            
            // Clear previous errors
            const nameError = document.getElementById('name-error');
            const phoneError = document.getElementById('phone-error');
            if (nameError) nameError.textContent = '';
            if (phoneError) phoneError.textContent = '';
            
            let isValid = true;
            
            // Validate name
            if (!name) {
                if (nameError) nameError.textContent = 'Please enter your name';
                isValid = false;
            }
            
            // Validate phone
            if (!phone || phone.length < 12 || !phone.startsWith('998')) {
                if (phoneError) phoneError.textContent = 'Please enter a valid Uzbekistan phone number';
                isValid = false;
            }
            
            return isValid;
            
        default:
            return true;
    }
}

// Submit booking
async function submitBooking() {
    if (!validateCurrentStep()) return;
    
    // Show loading state
    const submitBtn = document.querySelector('#booking-step-3 .btn-primary');
    if (submitBtn) {
        const originalText = submitBtn.innerHTML;
        submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Processing...';
        submitBtn.disabled = true;
        
        try {
            // Prepare booking data
            const bookingData = {
                businessId: currentBusiness.id,
                businessName: currentBusiness.name,
                serviceId: selectedService.id,
                serviceName: selectedService.name,
                date: selectedDate,
                time: selectedTime,
                customerName: document.getElementById('customer-name')?.value.trim(),
                customerPhone: document.getElementById('customer-phone')?.value,
                price: selectedService.price,
                status: 'confirmed'
            };
            
            // Send to API
            const result = await apiCreateBooking(bookingData);
            
            if (result.success) {
                // Generate booking confirmation
                const bookingId = result.bookingId || ('SB' + Date.now().toString().slice(-8));
                const customerName = document.getElementById('customer-name')?.value.trim();
                
                // Format date for display
                const dateObj = new Date(selectedDate);
                const formattedDate = dateObj.toLocaleDateString('en-US', {
                    weekday: 'long',
                    month: 'long',
                    day: 'numeric',
                    year: 'numeric'
                });
                
                // Update confirmation details
                document.getElementById('confirmation-id').textContent = bookingId;
                document.getElementById('confirmation-business').textContent = currentBusiness.name;
                document.getElementById('confirmation-service').textContent = selectedService.name;
                document.getElementById('confirmation-datetime').textContent = `${formattedDate} at ${formatTime(selectedTime)}`;
                document.getElementById('confirmation-customer').textContent = customerName;
                
                // Show confirmation step
                showBookingStep(4);
                
                // Log booking
                console.log('Booking Created:', {
                    bookingId,
                    business: currentBusiness.name,
                    service: selectedService.name,
                    date: selectedDate,
                    time: selectedTime,
                    customerName,
                    customerPhone: bookingData.customerPhone
                });
            } else {
                throw new Error(result.error || 'Booking failed');
            }
            
        } catch (error) {
            console.error('Booking error:', error);
            // Fallback to local success if API fails
            const bookingId = 'SB' + Date.now().toString().slice(-8);
            const customerName = document.getElementById('customer-name')?.value.trim();
            
            // Format date for display
            const dateObj = new Date(selectedDate);
            const formattedDate = dateObj.toLocaleDateString('en-US', {
                weekday: 'long',
                month: 'long',
                day: 'numeric',
                year: 'numeric'
            });
            
            // Update confirmation details
            document.getElementById('confirmation-id').textContent = bookingId;
            document.getElementById('confirmation-business').textContent = currentBusiness.name;
            document.getElementById('confirmation-service').textContent = selectedService.name;
            document.getElementById('confirmation-datetime').textContent = `${formattedDate} at ${formatTime(selectedTime)}`;
            document.getElementById('confirmation-customer').textContent = customerName;
            
            // Show confirmation step
            showBookingStep(4);
            
            console.log('Booking Created (Offline Mode):', {
                bookingId,
                business: currentBusiness.name,
                service: selectedService.name,
                date: selectedDate,
                time: selectedTime,
                customerName
            });
        } finally {
            // Reset button
            submitBtn.innerHTML = originalText;
            submitBtn.disabled = false;
        }
    }
}

// Generate time slots (9 AM to 6 PM, every 30 minutes)
function generateTimeSlots() {
    const timeSlotsList = document.getElementById('time-slots-list');
    if (!timeSlotsList) return;
    
    timeSlotsList.innerHTML = '';
    
    for (let hour = 9; hour < 18; hour++) {
        for (let minute of [0, 30]) {
            const timeString = `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`;
            const timeSlot = document.createElement('div');
            timeSlot.className = 'time-slot';
            timeSlot.textContent = formatTime(timeString);
            timeSlot.setAttribute('data-time', timeString);
            
            timeSlot.addEventListener('click', function() {
                // Clear previous selection
                document.querySelectorAll('.time-slot').forEach(slot => {
                    slot.classList.remove('selected');
                });
                // Select this slot
                this.classList.add('selected');
                // Store selected time
                selectedTime = timeString;
                // Update summary
                updateSummary();
            });
            
            timeSlotsList.appendChild(timeSlot);
        }
    }
}

// Format time for display (e.g., "09:00" -> "9:00 AM")
function formatTime(timeString) {
    const [hours, minutes] = timeString.split(':');
    const hour = parseInt(hours);
    const ampm = hour >= 12 ? 'PM' : 'AM';
    const displayHour = hour % 12 || 12;
    return `${displayHour}:${minutes} ${ampm}`;
}

// Format phone number as user types
function formatPhoneNumber(event) {
    let value = event.target.value.replace(/\D/g, '');
    
    // Remove Uzbekistan country code if present
    if (value.startsWith('998')) {
        value = value.slice(3);
    }
    
    if (value.length > 0) {
        let formatted = '+998 ';
        
        // Format based on length: +998 XX XXX-XX-XX
        if (value.length <= 2) {
            formatted += value;
        } else if (value.length <= 5) {
            formatted += value.slice(0, 2) + ' ' + value.slice(2);
        } else if (value.length <= 8) {
            formatted += value.slice(0, 2) + ' ' + value.slice(2, 5) + '-' + value.slice(5);
        } else {
            formatted += value.slice(0, 2) + ' ' + value.slice(2, 5) + '-' + value.slice(5, 7) + '-' + value.slice(7, 9);
        }
        
        event.target.value = formatted;
    }
}

// Close business modal
function closeBusinessModal() {
    const businessModal = document.getElementById('business-modal');
    if (businessModal) {
        businessModal.style.display = 'none';
        document.body.style.overflow = 'auto';
    }
}

// Close booking modal
function closeBookingModal() {
    const bookingModal = document.getElementById('booking-modal');
    if (bookingModal) {
        bookingModal.style.display = 'none';
        document.body.style.overflow = 'auto';
    }
    
    // If booking was completed, reset everything
    if (bookingStep === 4) {
        currentBusiness = null;
        selectedService = null;
        selectedDate = new Date().toISOString().split('T')[0];
        selectedTime = null;
        bookingStep = 1;
        
        // Reset form
        const customerName = document.getElementById('customer-name');
        const customerPhone = document.getElementById('customer-phone');
        if (customerName) customerName.value = '';
        if (customerPhone) customerPhone.value = '';
    }
}

// Hide search results and show main page
function hideResults() {
    const searchResults = document.getElementById('search-results');
    if (searchResults) {
        searchResults.style.display = 'none';
    }
    
    document.querySelector('.hero-search').style.display = 'block';
    document.querySelectorAll('.section').forEach(section => {
        section.style.display = 'block';
    });
    
    const searchInput = document.getElementById('search-input');
    if (searchInput) {
        searchInput.value = '';
    }
}

// Make functions available globally for HTML onclick attributes
window.showBusinessDetails = showBusinessDetails;
window.closeBusinessModal = closeBusinessModal;
window.startBooking = startBooking;
window.closeBookingModal = closeBookingModal;
window.nextBookingStep = nextBookingStep;
window.prevBookingStep = prevBookingStep;
window.submitBooking = submitBooking;
window.hideResults = hideResults;

// Make hamburger menu functions available globally
window.toggleSidebar = toggleSidebar;
window.handleMenuItemClick = handleMenuItemClick;
window.handleLockedClick = handleLockedClick;
window.handleSignup = handleSignup;
window.handleLogout = handleLogout;
window.showHomePage = showHomePage;
window.closeAuthModal = closeAuthModal;
window.showModal = showModal;
window.onUserLoggedIn = onUserLoggedIn;
