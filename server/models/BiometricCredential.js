const mongoose = require('mongoose');

const biometricCredentialSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        required: true,
        refPath: 'userType'
    },
    userType: {
        type: String,
        required: true,
        enum: ['Patient', 'Doctor']
    },
    credentialId: {
        type: String,
        required: true,
        unique: true
    },
    publicKey: {
        type: String,
        required: true
    },
    counter: {
        type: Number,
        default: 0
    },
    transports: [{
        type: String,
        enum: ['usb', 'nfc', 'ble', 'internal', 'hybrid']
    }],
    authenticatorType: {
        type: String,
        enum: ['fingerprint', 'face', 'other'],
        default: 'other'
    }
}, {
    timestamps: true
});

// Index for faster lookups
biometricCredentialSchema.index({ userId: 1, userType: 1 });
biometricCredentialSchema.index({ credentialId: 1 });

module.exports = mongoose.model('BiometricCredential', biometricCredentialSchema);
