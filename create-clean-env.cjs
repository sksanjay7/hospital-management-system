const fs = require('fs');
const path = require('path');

const envPath = path.join(__dirname, 'server', '.env');

console.log('🔧 Creating clean server/.env file...\n');

// Read current MongoDB URI
let mongoUri = '';
if (fs.existsSync(envPath)) {
    const currentContent = fs.readFileSync(envPath, 'utf8');
    const match = currentContent.match(/MONGODB_URI=(.+)/);
    if (match) {
        mongoUri = match[1].trim();
        console.log('✅ Found existing MongoDB URI');
    }
}

// Create clean .env content with proper line endings
const cleanEnvContent = `NODE_ENV=development
PORT=5000
MONGODB_URI=${mongoUri}
JWT_SECRET=hospital_management_super_secret_key_2024
JWT_EXPIRE=30d
`;

// Write the clean file
fs.writeFileSync(envPath, cleanEnvContent, 'utf8');

console.log('✅ Created clean server/.env file');
console.log('\n📝 Configuration:');
console.log('   NODE_ENV=development');
console.log('   PORT=5000');
console.log('   MONGODB_URI=[configured]');
console.log('   JWT_SECRET=[configured]');
console.log('   JWT_EXPIRE=30d');
console.log('\n✨ Done! Please restart the server.');
