const express = require('express');
const router = express.Router();
const fs = require('fs').promises;
const path = require('path');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

// File paths - FIXED for proper structure
const dataDir = path.join(__dirname, '..', 'data');
const USERS_FILE = path.join(dataDir, 'users.json');

// Debug: Log file paths
console.log('=== AUTH MODULE INIT ===');
console.log('Current directory:', __dirname);
console.log('Data directory:', dataDir);
console.log('Users file:', USERS_FILE);

const JWT_SECRET = 'servicebook-fergana-secret-2024';

// ============================================
// HELPER FUNCTIONS WITH ERROR HANDLING
// ============================================

async function readUsers() {
    try {
        console.log('Reading users from:', USERS_FILE);
        
        // Ensure data directory exists
        try {
            await fs.access(dataDir);
        } catch {
            console.log('Creating data directory:', dataDir);
            await fs.mkdir(dataDir, { recursive: true });
        }
        
        // Ensure users file exists
        try {
            await fs.access(USERS_FILE);
        } catch {
            console.log('Creating empty users file');
            await fs.writeFile(USERS_FILE, JSON.stringify([]));
        }
        
        const data = await fs.readFile(USERS_FILE, 'utf8');
        console.log('Users file content length:', data.length);
        
        // Handle empty file
        if (!data.trim()) {
            console.log('Users file is empty, returning empty array');
            return [];
        }
        
        const users = JSON.parse(data);
        console.log('Found users:', users.length);
        return users;
    } catch (error) {
        console.error('ERROR reading users:', error.message);
        console.error('Stack:', error.stack);
        return []; // Return empty array instead of throwing
    }
}

async function writeUsers(users) {
    try {
        console.log('Writing users:', users.length);
        await fs.writeFile(USERS_FILE, JSON.stringify(users, null, 2));
        console.log('Users saved successfully');
    } catch (error) {
        console.error('ERROR writing users:', error.message);
        throw error;
    }
}

function generateToken(user) {
    try {
        return jwt.sign(
            { 
                userId: user.id, 
                username: user.username,
                phone: user.phone 
            },
            JWT_SECRET,
            { expiresIn: '30d' }
        );
    } catch (error) {
        console.error('ERROR generating token:', error.message);
        return 'temp-token-' + Date.now();
    }
}

// ============================================
// ROUTES WITH COMPLETE DEBUGGING
// ============================================

// 1. CHECK USERNAME AVAILABILITY
router.get('/check-username/:username', async (req, res) => {
    console.log('\n=== CHECK USERNAME ===');
    console.log('Username:', req.params.username);
    
    try {
        const users = await readUsers();
        const exists = users.some(user => user.username === req.params.username);
        
        console.log('Username exists:', exists);
        
        res.json({
            available: !exists,
            message: exists ? 'Username already taken' : 'Username available'
        });
        
    } catch (error) {
        console.error('ERROR in check-username:', error.message);
        res.status(500).json({ 
            error: 'Server error',
            details: error.message 
        });
    }
});

// 2. REGISTER
router.post('/register', async (req, res) => {
    console.log('\n=== REGISTER REQUEST ===');
    console.log('Request body:', req.body);
    
    try {
        const { name, username, phone, password } = req.body;
        
        // Validation
        if (!name || !username || !phone || !password) {
            console.log('Validation failed: Missing fields');
            return res.status(400).json({
                success: false,
                error: 'All fields are required'
            });
        }
        
        if (password.length < 4) {
            console.log('Validation failed: Password too short');
            return res.status(400).json({
                success: false,
                error: 'Password must be at least 4 characters'
            });
        }
        
        // Clean phone number
        const cleanPhone = phone.replace(/\D/g, '');
        console.log('Cleaned phone:', cleanPhone);
        
        if (!cleanPhone.startsWith('998') || cleanPhone.length !== 12) {
            console.log('Validation failed: Invalid phone format');
            return res.status(400).json({
                success: false,
                error: 'Invalid Uzbekistan phone number (must start with 998 and be 12 digits)'
            });
        }
        
        const users = await readUsers();
        console.log('Current users count:', users.length);
        
        // Check duplicates
        if (users.some(user => user.username === username)) {
            console.log('Username already exists:', username);
            return res.status(400).json({
                success: false,
                error: 'Username already taken'
            });
        }
        
        if (users.some(user => user.phone === cleanPhone)) {
            console.log('Phone already exists:', cleanPhone);
            return res.status(400).json({
                success: false,
                error: 'Phone number already registered'
            });
        }
        
        // Hash password
        console.log('Hashing password...');
        const hashedPassword = await bcrypt.hash(password, 10);
        
        // Create user
        const newUser = {
            id: Date.now().toString(),
            name,
            username: username.toLowerCase(),
            phone: cleanPhone,
            password: hashedPassword,
            role: 'customer',
            createdAt: new Date().toISOString(),
            lastLogin: null,
            stats: { bookings: 0, favorites: 0 }
        };
        
        console.log('New user created:', { 
            id: newUser.id, 
            name: newUser.name,
            username: newUser.username 
        });
        
        users.push(newUser);
        await writeUsers(users);
        
        // Generate token
        const token = generateToken(newUser);
        
        // Don't send password back
        const userResponse = { ...newUser };
        delete userResponse.password;
        
        console.log('Registration successful!');
        
        res.status(201).json({
            success: true,
            message: 'Account created successfully!',
            token,
            user: userResponse
        });
        
    } catch (error) {
        console.error('=== REGISTRATION ERROR ===');
        console.error('Error:', error.message);
        console.error('Stack:', error.stack);
        console.error('Error type:', error.constructor.name);
        
        res.status(500).json({
            success: false,
            error: 'Server error during registration',
            details: error.message
        });
    }
});

// 3. LOGIN
router.post('/login', async (req, res) => {
    console.log('\n=== LOGIN REQUEST ===');
    console.log('Login attempt:', req.body.username);
    
    try {
        const { username, password } = req.body;
        
        if (!username || !password) {
            return res.status(400).json({
                success: false,
                error: 'Username and password required'
            });
        }
        
        const users = await readUsers();
        console.log('Searching in', users.length, 'users');
        
        // Find user
        const user = users.find(u => 
            u.username === username.toLowerCase() || 
            u.phone === username.replace(/\D/g, '')
        );
        
        if (!user) {
            console.log('User not found:', username);
            return res.status(401).json({
                success: false,
                error: 'Invalid username or password'
            });
        }
        
        console.log('User found:', user.username);
        
        // Check password
        const isValid = await bcrypt.compare(password, user.password);
        if (!isValid) {
            console.log('Invalid password for user:', user.username);
            return res.status(401).json({
                success: false,
                error: 'Invalid username or password'
            });
        }
        
        // Update last login
        user.lastLogin = new Date().toISOString();
        await writeUsers(users);
        
        // Generate token
        const token = generateToken(user);
        
        // Don't send password back
        const userResponse = { ...user };
        delete userResponse.password;
        
        console.log('Login successful for:', user.username);
        
        res.json({
            success: true,
            message: 'Login successful!',
            token,
            user: userResponse
        });
        
    } catch (error) {
        console.error('=== LOGIN ERROR ===');
        console.error('Error:', error.message);
        
        res.status(500).json({
            success: false,
            error: 'Server error during login'
        });
    }
});

// 4. TEST ROUTE
router.get('/test', (req, res) => {
    console.log('=== AUTH TEST ENDPOINT ===');
    res.json({ 
        status: 'OK', 
        message: 'Auth routes are working!',
        timestamp: new Date().toISOString()
    });
});

console.log('=== AUTH ROUTES SETUP COMPLETE ===');

module.exports = router;
