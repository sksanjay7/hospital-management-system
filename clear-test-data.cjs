// Script to clear test patient data from MongoDB
// This will allow you to register with the same phone numbers again

require('dotenv').config({ path: './server/.env' });
const mongoose = require('mongoose');

const clearTestData = async () => {
    try {
        console.log('🔌 Connecting to MongoDB...');
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('✅ Connected to MongoDB');

        // Get the Patient model
        const Patient = mongoose.model('Patient', new mongoose.Schema({}, { strict: false }));

        // Count existing patients
        const count = await Patient.countDocuments();
        console.log(`\n📊 Found ${count} patient(s) in database`);

        if (count > 0) {
            console.log('\n🗑️  Clearing all patient data...');
            const result = await Patient.deleteMany({});
            console.log(`✅ Deleted ${result.deletedCount} patient record(s)`);
        } else {
            console.log('ℹ️  No patient data to clear');
        }

        console.log('\n✨ Database is now clean! You can register new patients.');

    } catch (error) {
        console.error('❌ Error:', error.message);
    } finally {
        await mongoose.connection.close();
        console.log('\n🔌 Disconnected from MongoDB');
    }
};

clearTestData();
