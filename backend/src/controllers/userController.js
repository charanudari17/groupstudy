const User = require('../models/User');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

// Register user
const register = async (req, res) => {
    try {
        const { username, email, password, fullName, preferredMode } = req.body;

        // Validation
        if (!email || !password || !username) {
            return res.status(400).json({ error: 'Missing required fields' });
        }

        // Check if user exists
        const existingUser = await User.findByEmail(email);
        if (existingUser) {
            return res.status(400).json({ error: 'Email already registered' });
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);

        // Create user
        const user = await User.create({
            username,
            email,
            password: hashedPassword,
            full_name: fullName,
            preferred_mode: preferredMode || 'hybrid'
        });

        res.status(201).json({
            message: 'User registered successfully',
            user: {
                id: user.id,
                username: user.username,
                email: user.email,
                fullName: user.full_name
            }
        });
    } catch (error) {
        console.error('Register error:', error);
        res.status(500).json({ error: 'Error registering user' });
    }
};

// Login user
const login = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ error: 'Email and password required' });
        }

        const user = await User.findByEmail(email);
        if (!user) {
            return res.status(401).json({ error: 'Invalid credentials' });
        }

        const passwordMatch = await bcrypt.compare(password, user.password);
        if (!passwordMatch) {
            return res.status(401).json({ error: 'Invalid credentials' });
        }

        const token = jwt.sign(
            { userId: user.id, email: user.email },
            process.env.JWT_SECRET || 'your_secret_key',
            { expiresIn: process.env.JWT_EXPIRY || '7d' }
        );

        res.json({
            message: 'Login successful',
            token,
            user: {
                id: user.id,
                username: user.username,
                email: user.email,
                fullName: user.full_name
            }
        });
    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ error: 'Error logging in' });
    }
};

// Get user profile
const getProfile = async (req, res) => {
    try {
        const userId = req.userId;
        const user = await User.findById(userId);

        if (!user) {
            return res.status(404).json({ error: 'User not found' });
        }

        const skills = await User.getSkills(userId);

        res.json({
            user: {
                ...user,
                skills
            }
        });
    } catch (error) {
        console.error('Get profile error:', error);
        res.status(500).json({ error: 'Error fetching profile' });
    }
};

// Update user profile
const updateProfile = async (req, res) => {
    try {
        const userId = req.userId;
        const { fullName, bio, preferredMode } = req.body;

        const user = await User.update(userId, {
            full_name: fullName,
            bio,
            preferred_mode: preferredMode
        });

        res.json({
            message: 'Profile updated successfully',
            user
        });
    } catch (error) {
        console.error('Update profile error:', error);
        res.status(500).json({ error: 'Error updating profile' });
    }
};

// Add user skill
const addSkill = async (req, res) => {
    try {
        const userId = req.userId;
        const { skillName, proficiency } = req.body;

        if (!skillName || !proficiency) {
            return res.status(400).json({ error: 'Missing required fields' });
        }

        const skill = await User.addSkill(userId, skillName, proficiency);

        res.status(201).json({
            message: 'Skill added successfully',
            skill
        });
    } catch (error) {
        console.error('Add skill error:', error);
        res.status(500).json({ error: 'Error adding skill' });
    }
};

// Get user skills
const getSkills = async (req, res) => {
    try {
        const userId = req.userId;
        const skills = await User.getSkills(userId);

        res.json({ skills });
    } catch (error) {
        console.error('Get skills error:', error);
        res.status(500).json({ error: 'Error fetching skills' });
    }
};

module.exports = {
    register,
    login,
    getProfile,
    updateProfile,
    addSkill,
    getSkills
};
