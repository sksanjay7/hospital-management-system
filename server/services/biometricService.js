const {
    generateRegistrationOptions,
    verifyRegistrationResponse,
    generateAuthenticationOptions,
    verifyAuthenticationResponse,
} = require('@simplewebauthn/server');

const rpName = 'EHR NOW Hospital Management';
const rpID = 'localhost';
const origin = `http://${rpID}:8080`;

/**
 * Generate registration options for WebAuthn
 */
const generateRegistrationChallenge = async (user, userType) => {
    const options = await generateRegistrationOptions({
        rpName,
        rpID,
        userID: user._id.toString(),
        userName: userType === 'patient' ? user.patientId : user.doctorId,
        userDisplayName: user.name,
        attestationType: 'none',
        authenticatorSelection: {
            authenticatorAttachment: 'platform',
            userVerification: 'required',
            residentKey: 'preferred',
        },
    });

    return options;
};

/**
 * Verify registration response from WebAuthn
 */
const verifyRegistration = async (response, expectedChallenge) => {
    const verification = await verifyRegistrationResponse({
        response,
        expectedChallenge,
        expectedOrigin: origin,
        expectedRPID: rpID,
    });

    return verification;
};

/**
 * Generate authentication options for WebAuthn
 */
const generateAuthenticationChallenge = async (credentials) => {
    const options = await generateAuthenticationOptions({
        rpID,
        allowCredentials: credentials.map(cred => ({
            id: Buffer.from(cred.credentialId, 'base64'),
            type: 'public-key',
            transports: cred.transports,
        })),
        userVerification: 'required',
    });

    return options;
};

/**
 * Verify authentication response from WebAuthn
 */
const verifyAuthentication = async (response, credential, expectedChallenge) => {
    const verification = await verifyAuthenticationResponse({
        response,
        expectedChallenge,
        expectedOrigin: origin,
        expectedRPID: rpID,
        authenticator: {
            credentialID: Buffer.from(credential.credentialId, 'base64'),
            credentialPublicKey: Buffer.from(credential.publicKey, 'base64'),
            counter: credential.counter,
        },
    });

    return verification;
};

module.exports = {
    generateRegistrationChallenge,
    verifyRegistration,
    generateAuthenticationChallenge,
    verifyAuthentication,
};
