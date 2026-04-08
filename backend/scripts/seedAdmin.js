const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');
const User = require('../models/User');

// Load env vars explicitly from the backend folder
dotenv.config({ path: path.join(__dirname, '../.env') });

const connectDB = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('MongoDB Connected for Admin Seeding...');
    } catch (error) {
        console.error('Database connection failed:', error);
        process.exit(1);
    }
};

const seedAdmin = async () => {
    try {
        await connectDB();

        // Check if argument provided
        const emailToPromote = process.argv[2];

        if (!emailToPromote) {
            console.log('Usage: node seedAdmin.js <user-email>');
            console.log('Example: node seedAdmin.js admin@muthwii.com');
            process.exit(1);
        }

        let user = await User.findOne({ email: emailToPromote });

        if (!user) {
            console.log(`User with email ${emailToPromote} not found. Creating a new admin account...`);
            user = new User({
                username: 'Super Admin',
                email: emailToPromote,
                password: 'admin123456', // Default password meeting 8 char requirement
                role: 'ADMIN'
            });
            await user.save();
            console.log(`✅ Success! Created new ADMIN: ${user.email} (Password: admin123456)`);
        } else {
            user.role = 'ADMIN';
            await user.save();
            console.log(`✅ Success! User ${user.email} was promoted to ADMIN.`);
        }
        process.exit(0);
    } catch (error) {
        console.error('Error seeding admin:', error);
        process.exit(1);
    }
};

seedAdmin();
