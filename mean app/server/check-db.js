const mongoose = require('mongoose');
require('dotenv').config();

const checkDatabase = async () => {
  try {
    // Connect to MongoDB
    const mongoURI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/skillbridge';
    await mongoose.connect(mongoURI);
    console.log('✅ Connected to MongoDB');
    
    // Get database instance
    const db = mongoose.connection.db;
    
    // List all collections
    const collections = await db.listCollections().toArray();
    console.log('\n📋 Collections in database:');
    collections.forEach(collection => {
      console.log(`  - ${collection.name}`);
    });
    
    // Check Users collection specifically
    if (collections.some(col => col.name === 'users')) {
      const User = mongoose.model('User', new mongoose.Schema({}, { strict: false }));
      const userCount = await User.countDocuments();
      console.log(`\n👥 Total users in database: ${userCount}`);
      
      if (userCount > 0) {
        console.log('\n📄 User documents:');
        const users = await User.find({}).limit(10);
        users.forEach((user, index) => {
          console.log(`\n  User ${index + 1}:`);
          console.log(`    ID: ${user._id}`);
          console.log(`    Email: ${user.email}`);
          console.log(`    Username: ${user.username}`);
          console.log(`    Role: ${user.role}`);
          console.log(`    Email Verified: ${user.isEmailVerified}`);
          console.log(`    Created: ${user.createdAt}`);
        });
      } else {
        console.log('  No users found in database');
      }
    } else {
      console.log('\n❌ Users collection not found');
    }
    
    // Check Applications collection if exists
    if (collections.some(col => col.name === 'applications')) {
      const Application = mongoose.model('Application', new mongoose.Schema({}, { strict: false }));
      const appCount = await Application.countDocuments();
      console.log(`\n📝 Total applications in database: ${appCount}`);
    }
    
    // Show database stats
    const stats = await db.stats();
    console.log('\n📊 Database Statistics:');
    console.log(`  Database: ${stats.db}`);
    console.log(`  Collections: ${stats.collections}`);
    console.log(`  Data Size: ${(stats.dataSize / 1024).toFixed(2)} KB`);
    console.log(`  Storage Size: ${(stats.storageSize / 1024).toFixed(2)} KB`);
    
  } catch (error) {
    console.error('❌ Error checking database:', error.message);
  } finally {
    await mongoose.disconnect();
    console.log('\n🔌 Disconnected from MongoDB');
  }
};

// Run the check
console.log('🔍 Checking MongoDB database...\n');
checkDatabase();