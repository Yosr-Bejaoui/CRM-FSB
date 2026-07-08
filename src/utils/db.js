const mongoose = require('mongoose');

const connectDB = async () => {
    try {
        const mongoUri = process.env.MONGO_URI || process.env.MONGODB_URI || 'mongodb://localhost:27017/crm_fsb';
        const conn = await mongoose.connect(mongoUri);
        
        console.log(`✅ MongoDB Connected successfully: ${conn.connection.host}`);
        return conn;
    } catch (error) {
        console.error(`❌ Database connection failed: ${error.message}`);
        console.error('The backend will continue running, but data endpoints will be unavailable until MongoDB is reachable.');
        return null;
    }
};

module.exports = connectDB;
