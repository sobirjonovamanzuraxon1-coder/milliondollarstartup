// api.js - Add to your project
const API_BASE = 'http://localhost:5000/api';

export const api = {
    // Businesses
    async getBusinesses() {
        const response = await fetch(`${API_BASE}/businesses`);
        return await response.json();
    },
    
    async searchBusinesses(query) {
        const response = await fetch(`${API_BASE}/businesses/search`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ query })
        });
        return await response.json();
    },
    
    async getBusiness(id) {
        const response = await fetch(`${API_BASE}/businesses/${id}`);
        return await response.json();
    },
    
    // Bookings
    async createBooking(bookingData) {
        const response = await fetch(`${API_BASE}/bookings`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(bookingData)
        });
        return await response.json();
    },
    
    async getUserBookings(phone) {
        const response = await fetch(`${API_BASE}/bookings/${phone}`);
        return await response.json();
    },
    
    // Categories
    async getCategories() {
        const response = await fetch(`${API_BASE}/categories`);
        return await response.json();
    },
    
    // Business Registration
    async registerBusiness(businessData) {
        const response = await fetch(`${API_BASE}/businesses/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(businessData)
        });
        return await response.json();
    }
};
