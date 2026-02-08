const express = require('express');
const {
    patientSignup,
    patientLogin,
    doctorSignup,
    doctorLogin
} = require('../controllers/authController');

const {
    generateBiometricRegistrationChallenge,
    verifyBiometricRegistration,
    generateBiometricLoginChallenge,
    verifyBiometricLogin
} = require('../controllers/biometricAuthController');

const router = express.Router();

// Patient routes
router.post('/patient/signup', patientSignup);
router.post('/patient/login', patientLogin);

// Doctor routes
router.post('/doctor/signup', doctorSignup);
router.post('/doctor/login', doctorLogin);

// Biometric authentication routes
router.post('/biometric/register-challenge', generateBiometricRegistrationChallenge);
router.post('/biometric/register-verify', verifyBiometricRegistration);
router.post('/biometric/login-challenge', generateBiometricLoginChallenge);
router.post('/biometric/login-verify', verifyBiometricLogin);

module.exports = router;
