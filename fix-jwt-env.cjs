const fs = require('fs');
const path = require('path');

const envPath = path.join(__dirname, 'server', '.env');

if (fs.existsSync(envPath)) {
    let envContent = fs.readFileSync(envPath, 'utf8');
    let changed = false;

    // Check and add JWT_SECRET
    if (!envContent.includes('JWT_SECRET=')) {
        console.log('⚠️  JWT_SECRET missing. Adding it...');
        envContent += '\n# JWT Configuration\nJWT_SECRET=super_secret_hospital_key_change_me_123\n';
        changed = true;
    }

    // Check and add JWT_EXPIRE
    if (!envContent.includes('JWT_EXPIRE=')) {
        console.log('⚠️  JWT_EXPIRE missing. Adding it...');
        envContent += 'JWT_EXPIRE=30d\n';
        changed = true;
    }

    if (changed) {
        fs.writeFileSync(envPath, envContent);
        console.log('✅ Successfully updated server/.env with JWT configuration!');
    } else {
        console.log('ℹ️  JWT configuration already exists in server/.env');
        console.log('Current content snippet:');
        const lines = envContent.split('\n');
        lines.forEach(line => {
            if (line.includes('JWT')) console.log(line);
        });
    }
} else {
    console.error('❌ server/.env file not found!');
}
