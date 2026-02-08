import { startRegistration, startAuthentication } from '@simplewebauthn/browser';
import axios from 'axios';

const API_URL = 'http://localhost:5000/api/auth';

/**
 * Check if WebAuthn is supported in the browser
 */
export const isWebAuthnSupported = (): boolean => {
    return window?.PublicKeyCredential !== undefined &&
        typeof window.PublicKeyCredential === 'function';
};

/**
 * Check if platform authenticator (fingerprint/face) is available
 */
export const isPlatformAuthenticatorAvailable = async (): Promise<boolean> => {
    if (!isWebAuthnSupported()) return false;

    try {
        return await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable();
    } catch (error) {
        console.error('Error checking platform authenticator:', error);
        return false;
    }
};

/**
 * Register biometric credentials
 */
export const registerBiometric = async (
    userId: string,
    userType: 'patient' | 'doctor',
    authenticatorType: 'fingerprint' | 'face' | 'other' = 'other'
) => {
    try {
        // Get registration options from server
        const { data } = await axios.post(`${API_URL}/biometric/register-challenge`, {
            userId,
            userType
        });

        if (!data.success) {
            throw new Error(data.message || 'Failed to get registration options');
        }

        // Start WebAuthn registration
        const attResp = await startRegistration(data.options);

        // Verify registration with server
        const verifyResponse = await axios.post(`${API_URL}/biometric/register-verify`, {
            userId,
            userType,
            response: attResp,
            authenticatorType
        });

        return verifyResponse.data;
    } catch (error: any) {
        console.error('Biometric registration error:', error);
        throw new Error(error.response?.data?.message || error.message || 'Biometric registration failed');
    }
};

/**
 * Authenticate using biometric credentials
 */
export const authenticateBiometric = async (userType: 'patient' | 'doctor') => {
    try {
        // Get authentication options from server
        const { data } = await axios.post(`${API_URL}/biometric/login-challenge`, {
            userType
        });

        if (!data.success) {
            throw new Error(data.message || 'Failed to get authentication options');
        }

        // Start WebAuthn authentication
        const asseResp = await startAuthentication(data.options);

        // Verify authentication with server
        const verifyResponse = await axios.post(`${API_URL}/biometric/login-verify`, {
            userType,
            response: asseResp
        });

        return verifyResponse.data;
    } catch (error: any) {
        console.error('Biometric authentication error:', error);
        throw new Error(error.response?.data?.message || error.message || 'Biometric authentication failed');
    }
};

export const biometricService = {
    isWebAuthnSupported,
    isPlatformAuthenticatorAvailable,
    registerBiometric,
    authenticateBiometric
};
