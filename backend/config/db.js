const mongoose = require('mongoose');

const connectDB = async () => {
    try {
        if (!process.env.MONGO_URI) {
            console.warn("⚠️  MONGO_URI is not defined in .env. Skipping DB Connection for now.");
            return;
        }
        
        const conn = await mongoose.connect(process.env.MONGO_URI);

        console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
    } catch (error) {
        console.error(`❌ MongoDB Connection fallback: Running memory mode instead of crashing...`);
        delete process.env.MONGO_URI;
    }
};

module.exports = connectDB;
