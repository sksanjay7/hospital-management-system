const Patient = require('../models/Patient');
const Doctor = require('../models/Doctor');
const BiometricCredential = require('../models/BiometricCredential');
const { generateToken } = require('../middleware/auth');
const { generatePatientId, generateDoctorId } = require('../utils/generateId');
const biometricService = require('../services/biometricService');

// Store challenges temporarily (in production, use Redis or similar)
const challenges = new Map();

// @desc    Generate biometric registration challenge
// @route   POST /api/auth/biometric/register-challenge
// @access  Private (after initial signup)
exports.generateBiometricRegistrationChallenge = async (req, res, next) => {
    try {
        const { userId, userType } = req.body;

        if (!userId || !userType) {
            return res.status(400).json({
                success: false,
                message: 'User ID and type are required'
            });
        }

        // Find user
        const Model = userType === 'patient' ? Patient : Doctor;
        const user = await Model.findById(userId);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        // Generate registration options
        const options = await biometricService.generateRegistrationChallenge(user, userType);

        // Store challenge temporarily
        challenges.set(userId, options.challenge);

        res.status(200).json({
            success: true,
            options
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Verify and store biometric registration
// @route   POST /api/auth/biometric/register-verify
// @access  Private
exports.verifyBiometricRegistration = async (req, res, next) => {
    try {
        const { userId, userType, response, authenticatorType } = req.body;

        if (!userId || !userType || !response) {
            return res.status(400).json({
                success: false,
                message: 'Missing required fields'
            });
        }

        // Get stored challenge
        const expectedChallenge = challenges.get(userId);
        if (!expectedChallenge) {
            return res.status(400).json({
                success: false,
                message: 'Challenge not found or expired'
            });
        }

        // Verify registration
        const verification = await biometricService.verifyRegistration(response, expectedChallenge);

        if (!verification.verified) {
            return res.status(400).json({
                success: false,
                message: 'Biometric registration verification failed'
            });
        }

        // Store credential
        const { credentialID, credentialPublicKey, counter } = verification.registrationInfo;

        await BiometricCredential.create({
            userId,
            userType: userType === 'patient' ? 'Patient' : 'Doctor',
            credentialId: Buffer.from(credentialID).toString('base64'),
            publicKey: Buffer.from(credentialPublicKey).toString('base64'),
            counter,
            transports: response.response.transports || [],
            authenticatorType: authenticatorType || 'other'
        });

        // Clear challenge
        challenges.delete(userId);

        res.status(201).json({
            success: true,
            message: 'Biometric authentication registered successfully'
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Generate biometric login challenge
// @route   POST /api/auth/biometric/login-challenge
// @access  Public
exports.generateBiometricLoginChallenge = async (req, res, next) => {
    try {
        const { userType } = req.body;

        if (!userType) {
            return res.status(400).json({
                success: false,
                message: 'User type is required'
            });
        }

        // Get all credentials for this user type
        const credentials = await BiometricCredential.find({
            userType: userType === 'patient' ? 'Patient' : 'Doctor'
        });

        if (credentials.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'No biometric credentials found'
            });
        }

        // Generate authentication options
        const options = await biometricService.generateAuthenticationChallenge(credentials);

        // Store challenge
        challenges.set(`login_${userType}`, options.challenge);

        res.status(200).json({
            success: true,
            options
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Verify biometric login
// @route   POST /api/auth/biometric/login-verify
// @access  Public
exports.verifyBiometricLogin = async (req, res, next) => {
    try {
        const { userType, response } = req.body;

        if (!userType || !response) {
            return res.status(400).json({
                success: false,
                message: 'Missing required fields'
            });
        }

        // Get stored challenge
        const expectedChallenge = challenges.get(`login_${userType}`);
        if (!expectedChallenge) {
            return res.status(400).json({
                success: false,
                message: 'Challenge not found or expired'
            });
        }

        // Find credential
        const credentialId = Buffer.from(response.rawId).toString('base64');
        const credential = await BiometricCredential.findOne({ credentialId });

        if (!credential) {
            return res.status(404).json({
                success: false,
                message: 'Credential not found'
            });
        }

        // Verify authentication
        const verification = await biometricService.verifyAuthentication(
            response,
            credential,
            expectedChallenge
        );

        if (!verification.verified) {
            return res.status(401).json({
                success: false,
                message: 'Biometric authentication failed'
            });
        }

        // Update counter
        credential.counter = verification.authenticationInfo.newCounter;
        await credential.save();

        // Get user
        const Model = credential.userType === 'Patient' ? Patient : Doctor;
        const user = await Model.findById(credential.userId);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        // Generate token
        const token = generateToken(user._id);

        // Clear challenge
        challenges.delete(`login_${userType}`);

        res.status(200).json({
            success: true,
            token,
            data: {
                id: user._id,
                name: user.name,
                ...(credential.userType === 'Patient' ? {
                    patientId: user.patientId,
                    age: user.age,
                    bloodGroup: user.bloodGroup
                } : {
                    doctorId: user.doctorId,
                    email: user.email,
                    specialization: user.specialization
                })
            }
        });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    ...require('./authController'),
    generateBiometricRegistrationChallenge: exports.generateBiometricRegistrationChallenge,
    verifyBiometricRegistration: exports.verifyBiometricRegistration,
    generateBiometricLoginChallenge: exports.generateBiometricLoginChallenge,
    verifyBiometricLogin: exports.verifyBiometricLogin
};
