const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs').promises;

const authRoutes = require('./routes/auth');  // ← LINE 6-7

const app = express();
const PORT = 5002;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ========== ADD THIS HERE ==========
app.use('/api/auth', authRoutes);  // ← LINE 18-19 (AFTER CORS, BEFORE OTHER ROUTES)
// ===================================

// Your existing routes
app.get('/api/businesses', async (req, res) => {
    // ... your existing code
});

app.get('/api/businesses/:id', async (req, res) => {
    // ... your existing code
});

app.post('/api/businesses/search', async (req, res) => {
    // ... your existing code
});

app.post('/api/bookings', async (req, res) => {
    // ... your existing code
});

app.get('/api/bookings/:phone', async (req, res) => {
    // ... your existing code
});

app.get('/api/categories', async (req, res) => {
    // ... your existing code
});

app.post('/api/businesses/register', async (req, res) => {
    // ... your existing code
});

// Ensure data directory exists
const dataDir = path.join(__dirname, 'data');
async function ensureDataDir() {
    try {
        await fs.access(dataDir);
    } catch {
        await fs.mkdir(dataDir);
        // Create initial data files
        await Promise.all([
            fs.writeFile(path.join(dataDir, 'businesses.json'), JSON.stringify([], null, 2)),
            fs.writeFile(path.join(dataDir, 'bookings.json'), JSON.stringify([], null, 2)),
            fs.writeFile(path.join(dataDir, 'users.json'), JSON.stringify([], null, 2)),
            fs.writeFile(path.join(dataDir, 'categories.json'), JSON.stringify([
                { id: 1, name: 'Car Wash', name_uz: 'Avtomobil yuvish', name_ru: 'Мойка авто', icon: '🚗' },
                { id: 2, name: 'Barber', name_uz: 'Sartarosh', name_ru: 'Парикмахер', icon: '✂️' },
                { id: 3, name: 'Beauty Salon', name_uz: 'Go\'zallik salon', name_ru: 'Салон красоты', icon: '💇' },
                { id: 4, name: 'Phone Repair', name_uz: 'Telefon ta\'miri', name_ru: 'Ремонт телефонов', icon: '🔧' },
                { id: 5, name: 'Tailor', name_uz: 'Tikuvchi', name_ru: 'Ателье', icon: '🧵' }
            ], null, 2))
        ]);
    }
}

// File storage helper
async function readData(file) {
    try {
        const data = await fs.readFile(path.join(dataDir, `${file}.json`), 'utf8');
        return JSON.parse(data);
    } catch (error) {
        return [];
    }
}

async function writeData(file, data) {
    await fs.writeFile(path.join(dataDir, `${file}.json`), JSON.stringify(data, null, 2));
}

// API Routes
app.get('/api/businesses', async (req, res) => {
    try {
        const businesses = await readData('businesses');
        res.json(businesses);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.get('/api/businesses/:id', async (req, res) => {
    try {
        const businesses = await readData('businesses');
        const business = businesses.find(b => b.id == req.params.id);
        if (!business) return res.status(404).json({ error: 'Business not found' });
        res.json(business);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.post('/api/businesses/search', async (req, res) => {
    try {
        const { query } = req.body;
        const businesses = await readData('businesses');
        
        const results = businesses.filter(business => 
            business.name.toLowerCase().includes(query.toLowerCase()) ||
            business.type.toLowerCase().includes(query.toLowerCase()) ||
            business.services?.some(service => 
                service.name.toLowerCase().includes(query.toLowerCase())
            )
        );
        
        res.json(results);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.post('/api/bookings', async (req, res) => {
    try {
        const booking = req.body;
        const bookings = await readData('bookings');
        
        // Generate ID
        booking.id = Date.now().toString();
        booking.createdAt = new Date().toISOString();
        booking.status = 'confirmed';
        booking.bookingId = 'SB' + Date.now().toString().slice(-8);
        
        bookings.push(booking);
        await writeData('bookings', bookings);
        
        res.json({ 
            success: true, 
            bookingId: booking.bookingId,
            message: 'Booking confirmed successfully' 
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.get('/api/bookings/:phone', async (req, res) => {
    try {
        const phone = req.params.phone.replace(/\D/g, '');
        const bookings = await readData('bookings');
        
        const userBookings = bookings.filter(booking => 
            booking.customerPhone.replace(/\D/g, '') === phone
        );
        
        res.json(userBookings);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.get('/api/categories', async (req, res) => {
    try {
        const categories = await readData('categories');
        res.json(categories);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Admin endpoints (for business owners)
app.post('/api/businesses/register', async (req, res) => {
    try {
        const business = req.body;
        const businesses = await readData('businesses');
        
        business.id = Date.now().toString();
        business.createdAt = new Date().toISOString();
        business.isVerified = false; // Admin needs to verify
        
        businesses.push(business);
        await writeData('businesses', businesses);
        
        res.json({ 
            success: true, 
            businessId: business.id,
            message: 'Business registered successfully. Awaiting verification.' 
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Initialize and start server
async function startServer() {
    await ensureDataDir();
    
    // Add sample data if empty
    const businesses = await readData('businesses');
    if (businesses.length === 0) {
        const sampleBusinesses = [
            {
                id: "1",
                name: "Pro Auto Wash",
                name_uz: "Pro Avtomobil Yuvish",
                name_ru: "Про Мойка Авто",
                type: "Car Wash",
                address: "Avtomobil yuvish markazi, 12, Farg'ona",
                phone: "+998781234567",
                hours: "8:00 - 20:00",
                rating: 4.7,
                logo: "🚗",
                services: [
                    { id: 1, name: "Basic Wash", name_uz: "Oddiy yuvish", name_ru: "Обычная мойка", duration: 30, price: 25000 },
                    { id: 2, name: "Premium Wash", name_uz: "Premium yuvish", name_ru: "Премиум мойка", duration: 60, price: 50000 }
                ],
                availableSlots: ["09:00", "09:30", "10:00", "14:00", "15:00"],
                createdAt: new Date().toISOString(),
                isVerified: true
            },
            {
                id: "2",
                name: "Elite Barber House",
                name_uz: "Elite Sartarosh",
                name_ru: "Элит Парикмахер",
                type: "Barber",
                address: "Markaziy ko'cha, 45, Farg'ona",
                phone: "+998782345678",
                hours: "9:00 - 19:00",
                rating: 4.8,
                logo: "✂️",
                services: [
                    { id: 3, name: "Haircut", name_uz: "Soch olish", name_ru: "Стрижка", duration: 30, price: 30000 },
                    { id: 4, name: "Beard Trim", name_uz: "Soqol olish", name_ru: "Бритье бороды", duration: 20, price: 15000 }
                ],
                availableSlots: ["10:00", "11:00", "15:00", "16:00", "17:00"],
                createdAt: new Date().toISOString(),
                isVerified: true
            }
        ];
        await writeData('businesses', sampleBusinesses);
    }

    app.use((err, req, res, next) => {
        console.error('=== SERVER ERROR ===');
        console.error(err.stack);
        res.status(500).json({
            error: 'Internal server error',
            message: err.message
        });
    });    

    
    
    app.listen(PORT, () => {
        console.log(`🚀 Server running at http://localhost:${PORT}`);
        console.log(`📁 Data stored in: ${dataDir}`);
        console.log(`✅ API Endpoints:`);
        console.log(`   GET  /api/businesses`);
        console.log(`   POST /api/businesses/search`);
        console.log(`   POST /api/bookings`);
        console.log(`   GET  /api/bookings/:phone`);
        console.log(`   POST /api/businesses/register`);
    });
}

startServer();
