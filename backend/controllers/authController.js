const User = require('../models/User');
const jwt = require('jsonwebtoken');

// Generate JWT
const generateToken = (id, role = 'USER') => {
    return jwt.sign({ id, role }, process.env.JWT_SECRET || 'muthwii-fallback-secret-key-1234', {
        expiresIn: '30d',
    });
};

// Generate 6 Digit OTP
const generateOtp = () => Math.floor(100000 + Math.random() * 900000).toString();

// @desc    Register a new user
// @route   POST /api/auth/register
// @access  Public
const registerUser = async (req, res) => {
    try {
        const { username, email, password } = req.body;

        if (!username || !email || !password) {
            return res.status(400).json({ message: 'Please provide all required fields' });
        }

        // Check if user exists
        const userExists = await User.findOne({ email });
        if (userExists) {
            return res.status(400).json({ message: 'User with this email already exists' });
        }

        // Create user
        const user = await User.create({
            username,
            email,
            password,
        });

        if (user) {
            // Generate OTP
            const otp = generateOtp();
            user.otpCode = otp;
            user.otpExpiry = new Date(Date.now() + 10 * 60 * 1000); // 10 mins
            await user.save();

            console.log(`\n==========================================`);
            console.log(`[MUTHWII SECURE-OTP] New Registration`);
            console.log(`Email: ${user.email}`);
            console.log(`Code:  ${otp}`);
            console.log(`==========================================\n`);

            res.status(201).json({
                requiresOtp: true,
                email: user.email
            });
        } else {
            res.status(400).json({ message: 'Invalid user data' });
        }
    } catch (error) {
        console.error('Register Error:', error);
        res.status(500).json({ message: 'Server error during registration' });
    }
};

// @desc    Authenticate a user
// @route   POST /api/auth/login
// @access  Public
const loginUser = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ message: 'Please provide email and password' });
        }

        // Check for user email
        const user = await User.findOne({ email });

        // Check password matching
        if (user && (await user.matchPassword(password))) {
            if (user.status === 'SUSPENDED') {
                return res.status(403).json({ message: 'Account is suspended' });
            }

            // Generate OTP
            const otp = generateOtp();
            user.otpCode = otp;
            user.otpExpiry = new Date(Date.now() + 10 * 60 * 1000); // 10 mins
            await user.save();

            console.log(`\n==========================================`);
            console.log(`[MUTHWII SECURE-OTP] Login Request`);
            console.log(`Email: ${user.email}`);
            console.log(`Code:  ${otp}`);
            console.log(`==========================================\n`);

            res.json({
                requiresOtp: true,
                email: user.email
            });
        } else {
            res.status(401).json({ message: 'Invalid email or password' });
        }
    } catch (error) {
        console.error('Login Error:', error);
        res.status(500).json({ message: 'Server error during login' });
    }
};

// @desc    Get user data
// @route   GET /api/auth/me
// @access  Private
const getMe = async (req, res) => {
    try {
        const user = await User.findById(req.user.id).select('-password');
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }
        res.json(user);
    } catch (error) {
        console.error('Get Me Error:', error);
        res.status(500).json({ message: 'Server error retrieving profile' });
    }
};

// @desc    Verify OTP and return token
// @route   POST /api/auth/verify-otp
// @access  Public
const verifyOtp = async (req, res) => {
    try {
        const { email, code } = req.body;

        const user = await User.findOne({ email });

        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        if (user.otpCode !== code) {
            return res.status(400).json({ message: 'Invalid OTP code' });
        }

        if (user.otpExpiry < new Date()) {
            return res.status(400).json({ message: 'OTP code has expired' });
        }

        // Clear OTP
        user.otpCode = null;
        user.otpExpiry = null;
        await user.save();

        res.json({
            _id: user.id,
            username: user.username,
            email: user.email,
            role: user.role,
            token: generateToken(user.id, user.role),
        });

    } catch (error) {
        console.error('Verify OTP Error:', error);
        res.status(500).json({ message: 'Server error during OTP verification' });
    }
};

// @desc    Update user profile
// @route   PUT /api/auth/profile
// @access  Private
const updateProfile = async (req, res) => {
    try {
        const user = await User.findById(req.user.id);
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        const { username, password } = req.body;

        if (username) user.username = username.trim();
        if (password) {
            if (password.length < 8) {
                return res.status(400).json({ message: 'Password must be at least 8 characters' });
            }
            user.password = password; // Will be hashed by pre-save middleware
        }

        const updatedUser = await user.save();
        res.json({
            _id: updatedUser.id,
            username: updatedUser.username,
            email: updatedUser.email,
            role: updatedUser.role,
            token: generateToken(updatedUser.id, updatedUser.role),
        });
    } catch (error) {
        console.error('Update Profile Error:', error);
        res.status(500).json({ message: 'Server error updating profile' });
    }
};

module.exports = {
    registerUser,
    loginUser,
    verifyOtp,
    getMe,
    updateProfile,
};
