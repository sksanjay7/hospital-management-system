const fs = require('fs');
const path = require('path');

const envPath = path.join(__dirname, 'server', '.env');

console.log('🔧 Fixing JWT configuration in server/.env...\n');

if (fs.existsSync(envPath)) {
    let envContent = fs.readFileSync(envPath, 'utf8');

    // Fix JWT_EXPIRE format - ensure it's properly formatted
    if (envContent.includes('JWT_EXPIRE=')) {
        envContent = envContent.replace(/JWT_EXPIRE=.*/g, 'JWT_EXPIRE=30d');
        console.log('✅ Updated JWT_EXPIRE to: 30d');
    } else {
        envContent += '\nJWT_EXPIRE=30d\n';
        console.log('✅ Added JWT_EXPIRE: 30d');
    }

    // Ensure JWT_SECRET exists
    if (!envContent.includes('JWT_SECRET=')) {
        envContent += 'JWT_SECRET=hospital_management_super_secret_key_2024\n';
        console.log('✅ Added JWT_SECRET');
    } else {
        console.log('✅ JWT_SECRET already exists');
    }

    // Ensure NODE_ENV is set
    if (!envContent.includes('NODE_ENV=')) {
        envContent += 'NODE_ENV=development\n';
        console.log('✅ Added NODE_ENV=development');
    }

    fs.writeFileSync(envPath, envContent);
    console.log('\n✨ Configuration updated successfully!');
    console.log('🔄 Please restart the server for changes to take effect.');

} else {
    console.error('❌ server/.env file not found!');
}
