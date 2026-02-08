import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { biometricService } from '@/services/biometricService';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { toast } from 'sonner';
import { Fingerprint, Scan, User, Stethoscope, AlertCircle } from 'lucide-react';

const BiometricLogin = () => {
    const navigate = useNavigate();
    const { login } = useAuth();
    const [loading, setLoading] = useState(false);
    const [selectedRole, setSelectedRole] = useState<'patient' | 'doctor' | null>(null);
    const [isSupported, setIsSupported] = useState(false);
    const [isPlatformAvailable, setIsPlatformAvailable] = useState(false);

    useEffect(() => {
        checkBiometricSupport();
    }, []);

    const checkBiometricSupport = async () => {
        const supported = biometricService.isWebAuthnSupported();
        setIsSupported(supported);

        if (supported) {
            const platformAvailable = await biometricService.isPlatformAuthenticatorAvailable();
            setIsPlatformAvailable(platformAvailable);
        }
    };

    const handleBiometricLogin = async (type: 'fingerprint' | 'face') => {
        if (!selectedRole) {
            toast.error('Please select your role first');
            return;
        }

        setLoading(true);

        try {
            const response = await biometricService.authenticateBiometric(selectedRole);

            if (response.success) {
                login(response.token, response.data, selectedRole);
                toast.success(`Welcome back, ${response.data.name}!`);
                navigate(selectedRole === 'patient' ? '/patient/dashboard' : '/doctor/dashboard');
            }
        } catch (error: any) {
            toast.error(error.message || 'Biometric authentication failed');
        } finally {
            setLoading(false);
        }
    };

    if (!isSupported) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-[#eef9ff] via-[#f0f9ff] to-[#e6f4ff] flex items-center justify-center p-4">
                <Card className="max-w-md w-full">
                    <CardHeader className="text-center">
                        <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
                        <CardTitle>Biometric Login Not Supported</CardTitle>
                        <CardDescription>
                            Your browser doesn't support biometric authentication. Please use password login instead.
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Link to="/">
                            <Button className="w-full">Back to Home</Button>
                        </Link>
                    </CardContent>
                </Card>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-[#eef9ff] via-[#f0f9ff] to-[#e6f4ff] flex items-center justify-center p-4 relative overflow-hidden">
            {/* Background decorative elements */}
            <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-white/40 rounded-full blur-3xl -z-10"></div>
            <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-blue-100/40 rounded-full blur-3xl -z-10"></div>

            <div className="w-full max-w-md">
                {/* Header */}
                <div className="text-center mb-8">
                    <div className="flex items-center justify-center mb-4">
                        <span className="text-4xl font-bold text-[#15558d] tracking-tight">EHR</span>
                        <span className="text-4xl font-bold text-[#09e5ab] tracking-tight ml-2">NOW</span>
                    </div>
                    <h1 className="text-3xl font-bold text-[#272b41] mb-2">Biometric Login</h1>
                    <p className="text-gray-600">Secure access with fingerprint or face recognition</p>
                </div>

                <Card className="shadow-[0_10px_60px_rgba(0,0,0,0.1)] border-gray-100">
                    <CardHeader className="bg-gradient-to-r from-[#15558d] to-[#0092d6] text-white rounded-t-lg">
                        <CardTitle className="text-2xl">Select Your Role</CardTitle>
                        <CardDescription className="text-blue-100">
                            Choose how you want to login
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="pt-6 space-y-6">
                        {/* Role Selection */}
                        <div className="grid grid-cols-2 gap-4">
                            <button
                                onClick={() => setSelectedRole('patient')}
                                className={`p-6 rounded-xl border-2 transition-all ${selectedRole === 'patient'
                                        ? 'border-[#09e5ab] bg-[#09e5ab]/10 shadow-lg'
                                        : 'border-gray-200 hover:border-[#09e5ab]/50'
                                    }`}
                            >
                                <User className="w-12 h-12 mx-auto mb-2 text-[#09e5ab]" />
                                <p className="font-bold text-gray-900">Patient</p>
                            </button>
                            <button
                                onClick={() => setSelectedRole('doctor')}
                                className={`p-6 rounded-xl border-2 transition-all ${selectedRole === 'doctor'
                                        ? 'border-[#15558d] bg-[#15558d]/10 shadow-lg'
                                        : 'border-gray-200 hover:border-[#15558d]/50'
                                    }`}
                            >
                                <Stethoscope className="w-12 h-12 mx-auto mb-2 text-[#15558d]" />
                                <p className="font-bold text-gray-900">Doctor</p>
                            </button>
                        </div>

                        {/* Biometric Options */}
                        {selectedRole && (
                            <div className="space-y-4 animate-in fade-in duration-300">
                                <div className="border-t border-gray-200 pt-4">
                                    <p className="text-sm text-gray-600 mb-4 text-center">
                                        Choose your authentication method
                                    </p>
                                </div>

                                <Button
                                    onClick={() => handleBiometricLogin('fingerprint')}
                                    disabled={loading || !isPlatformAvailable}
                                    className="w-full bg-[#09e5ab] hover:bg-[#07c593] text-white rounded-full px-8 py-6 text-lg font-bold transition-all shadow-lg shadow-[#09e5ab]/20 flex items-center justify-center gap-3"
                                >
                                    <Fingerprint className="w-6 h-6" />
                                    {loading ? 'Authenticating...' : 'Login with Fingerprint'}
                                </Button>

                                <Button
                                    onClick={() => handleBiometricLogin('face')}
                                    disabled={loading || !isPlatformAvailable}
                                    className="w-full bg-[#15558d] hover:bg-[#104470] text-white rounded-full px-8 py-6 text-lg font-bold transition-all shadow-lg shadow-[#15558d]/20 flex items-center justify-center gap-3"
                                >
                                    <Scan className="w-6 h-6" />
                                    {loading ? 'Authenticating...' : 'Login with Face Recognition'}
                                </Button>

                                {!isPlatformAvailable && (
                                    <p className="text-sm text-amber-600 text-center">
                                        ⚠️ Platform authenticator not available on this device
                                    </p>
                                )}
                            </div>
                        )}

                        {/* Fallback Options */}
                        <div className="text-center space-y-2 pt-4 border-t border-gray-200">
                            <p className="text-gray-600 text-sm">
                                Prefer password login?
                            </p>
                            <div className="flex gap-2 justify-center">
                                <Link to="/patient/login" className="text-[#09e5ab] hover:text-[#07c593] font-semibold text-sm hover:underline">
                                    Patient Login
                                </Link>
                                <span className="text-gray-400">|</span>
                                <Link to="/doctor/login" className="text-[#15558d] hover:text-[#104470] font-semibold text-sm hover:underline">
                                    Doctor Login
                                </Link>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* Back to home */}
                <div className="text-center mt-6">
                    <Link to="/" className="text-[#15558d] hover:text-[#0092d6] font-semibold hover:underline">
                        ← Back to Home
                    </Link>
                </div>
            </div>
        </div>
    );
};

export default BiometricLogin;
