// Script to clear ALL demo data from MongoDB (Patients and Doctors)
// This will prepare the database for real-time data entry

require('dotenv').config({ path: './server/.env' });
const mongoose = require('mongoose');

const clearAllData = async () => {
    try {
        console.log('🔌 Connecting to MongoDB...');
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('✅ Connected to MongoDB\n');

        // Define schemas (minimal, just for deletion)
        const Patient = mongoose.model('Patient', new mongoose.Schema({}, { strict: false }));
        const Doctor = mongoose.model('Doctor', new mongoose.Schema({}, { strict: false }));

        // Count existing records
        const patientCount = await Patient.countDocuments();
        const doctorCount = await Doctor.countDocuments();

        console.log('📊 Current Database Status:');
        console.log(`   - Patients: ${patientCount}`);
        console.log(`   - Doctors: ${doctorCount}\n`);

        // Clear patients
        if (patientCount > 0) {
            console.log('🗑️  Clearing patient data...');
            const patientResult = await Patient.deleteMany({});
            console.log(`   ✅ Deleted ${patientResult.deletedCount} patient record(s)`);
        } else {
            console.log('   ℹ️  No patient data to clear');
        }

        // Clear doctors
        if (doctorCount > 0) {
            console.log('🗑️  Clearing doctor data...');
            const doctorResult = await Doctor.deleteMany({});
            console.log(`   ✅ Deleted ${doctorResult.deletedCount} doctor record(s)`);
        } else {
            console.log('   ℹ️  No doctor data to clear');
        }

        console.log('\n✨ Database is now completely clean!');
        console.log('🎯 Ready for real-time data entry.');

    } catch (error) {
        console.error('❌ Error:', error.message);
    } finally {
        await mongoose.connection.close();
        console.log('\n🔌 Disconnected from MongoDB');
    }
};

clearAllData();
