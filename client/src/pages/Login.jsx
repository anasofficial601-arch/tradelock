import { useState, useEffect } from 'react';
import { signInWithEmailAndPassword, signInWithPopup, GoogleAuthProvider, RecaptchaVerifier, signInWithPhoneNumber, sendPasswordResetEmail } from "firebase/auth";
import { Link, useNavigate } from 'react-router-dom';
import { auth } from "../firebase";
import api from '../api';
import { getDetectedCurrency } from '../utils/currencyDetector';
import { ShieldCheck, Mail, Smartphone, KeyRound, Terminal, AlertCircle } from 'lucide-react';
import Logo from '../components/Logo';

const Login = () => {
    // Email State
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');

    // Phone State
    const [isPhoneMode, setIsPhoneMode] = useState(false);
    const [phone, setPhone] = useState('');
    const [otp, setOtp] = useState('');
    const [confirmationResult, setConfirmationResult] = useState(null);
    const [otpSent, setOtpSent] = useState(false);

    // Common State
    const [error, setError] = useState(null);
    const [loading, setLoading] = useState(false);
    const [isResetOpen, setIsResetOpen] = useState(false);

    const navigate = useNavigate();

    const setupRecaptcha = () => {
        if (!window.recaptchaVerifier) {
            window.recaptchaVerifier = new RecaptchaVerifier(auth, 'recaptcha-container', {
                'size': 'invisible',
                'callback': (response) => {
                    // reCAPTCHA solved, allow signInWithPhoneNumber.
                },
                'expired-callback': () => {
                    setError("Recaptcha expired. Please try again.");
                }
            });
        }
    };

    const handleSendOtp = async (e) => {
        e.preventDefault();
        setError(null);
        setLoading(true);

        if (!phone || phone.length < 10) {
            setError("Please enter a valid phone number.");
            setLoading(false);
            return;
        }

        // Auto-prepend +91 if missing
        const formattedPhone = phone.startsWith('+') ? phone : `+91${phone}`;

        try {
            setupRecaptcha();
            const appVerifier = window.recaptchaVerifier;
            const confirmation = await signInWithPhoneNumber(auth, formattedPhone, appVerifier);
            setConfirmationResult(confirmation);
            setOtpSent(true);
        } catch (err) {
            console.error("OTP Error:", err);
            setError(err.message || "Failed to send OTP.");
            // Reset recaptcha on error so user can try again
            if (window.recaptchaVerifier) {
                window.recaptchaVerifier.clear();
                window.recaptchaVerifier = null;
            }
        } finally {
            setLoading(false);
        }
    };

    const handleVerifyOtp = async (e) => {
        e.preventDefault();
        setError(null);
        setLoading(true);
        try {
            await confirmationResult.confirm(otp);
            // Sync user to MongoDB (Upsert)
            const { currency, timezone } = getDetectedCurrency();
            console.log(`🌍 Auto-Detect: ${timezone} -> ${currency}`);

            const res = await api.put('/users/me', { currency, timezone });
            const userObj = { uid: auth.currentUser?.uid, emailVerified: auth.currentUser?.emailVerified, ...res.data };
            localStorage.setItem('tradelock_user', JSON.stringify(userObj));
            navigate('/dashboard');
        } catch (err) {
            console.error("Verify Error:", err);
            setError("Invalid OTP Code.");
        } finally {
            setLoading(false);
        }
    };

    const handleGoogleLogin = async () => {
        setError(null);
        setLoading(true);
        try {
            const provider = new GoogleAuthProvider();
            await signInWithPopup(auth, provider);

            // Sync user to MongoDB (Upsert)
            const { currency, timezone } = getDetectedCurrency();
            console.log(`🌍 Auto-Detect: ${timezone} -> ${currency}`);

            const res = await api.put('/users/me', { currency, timezone });
            const userObj = { uid: auth.currentUser?.uid, emailVerified: auth.currentUser?.emailVerified, ...res.data };
            localStorage.setItem('tradelock_user', JSON.stringify(userObj));
            navigate('/dashboard');
        } catch (err) {
            console.error(err);
            setError("Google Sign-In Failed");
            setLoading(false);
        }
    };

    const handleLogin = async (e) => {
        e.preventDefault();
        setError(null);
        setLoading(true);
        try {
            await signInWithEmailAndPassword(auth, email, password);

            // Sync user to MongoDB (Upsert) & Update Location
            const { currency, timezone } = getDetectedCurrency();
            console.log(`🌍 Auto-Detect: ${timezone} -> ${currency}`);

            const res = await api.put('/users/me', {
                // Don't overwrite currency for existing users (handled by backend logic), 
                // but ALWAYS send timezone to update location.
                currency,
                timezone
            });

            const userObj = { uid: auth.currentUser?.uid, emailVerified: auth.currentUser?.emailVerified, ...res.data };
            localStorage.setItem('tradelock_user', JSON.stringify(userObj));
            navigate('/dashboard');
        } catch (err) {
            console.error(err);
            setError("Invalid Credentials");
        } finally {
            setLoading(false);
        }
    };

    const handlePasswordReset = async (e) => {
        e.preventDefault();
        setError(null);
        // We'll use a separate loading state or just reuse loading if simpler, 
        // but let's reuse loading for uniformity in the modal button.
        setLoading(true);

        if (!email) {
            setError("Please enter your email address.");
            setLoading(false);
            return;
        }

        try {
            const actionCodeSettings = {
                // Use env variable in prod (tradelockos.com), fallback to origin (localhost)
                url: (import.meta.env.VITE_APP_URL || window.location.origin) + '/reset-password',
                handleCodeInApp: true,
            };
            await sendPasswordResetEmail(auth, email, actionCodeSettings);
            setIsResetOpen(false);
            alert("Check your inbox for the reset link!"); // Simple alert as requested
        } catch (err) {
            console.error("Reset Password Error:", err);
            setError(err.message || "Failed to send reset email.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="w-full min-h-screen flex flex-col items-center justify-center px-4 bg-slate-950 selection:bg-emerald-500/30">

            {/* Header / Logo */}
            <div className="w-full flex flex-col items-center mb-6">
                <div className="flex justify-center w-full mb-4 px-6">
                    <Logo size="xl" />
                </div>
                <p className="text-gray-500 text-sm font-mono tracking-widest uppercase">Secure Terminal Entry</p>
            </div>

            {/* Card */}
            <div className="w-full max-w-[400px] bg-slate-900/50 border border-white/10 rounded-2xl shadow-2xl overflow-hidden backdrop-blur-sm">
                <div className="p-6 sm:p-8">

                    {error && (
                        <div className="mb-6 p-4 rounded-lg bg-red-900/30 border border-red-500/30 flex items-center gap-3 text-red-400 text-sm animate-pulse">
                            <AlertCircle className="w-5 h-5 flex-shrink-0" />
                            <span>{error}</span>
                        </div>
                    )}

                    {/* Google Login */}
                    <button
                        onClick={handleGoogleLogin}
                        disabled={loading}
                        className="w-full bg-white hover:bg-gray-100 text-black font-bold py-3 rounded-lg transition-all duration-200 flex items-center justify-center gap-3 mb-6 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        <svg className="w-5 h-5" viewBox="0 0 24 24">
                            <path
                                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                                fill="#4285F4"
                            />
                            <path
                                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                                fill="#34A853"
                            />
                            <path
                                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                                fill="#FBBC05"
                            />
                            <path
                                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                                fill="#EA4335"
                            />
                        </svg>
                        <span>Continue with Google</span>
                    </button>

                    <div className="relative flex py-2 items-center mb-6">
                        <div className="flex-grow border-t border-gray-700"></div>
                        <span className="flex-shrink-0 mx-4 text-gray-500 text-xs font-mono">OR</span>
                        <div className="flex-grow border-t border-gray-700"></div>
                    </div>

                    {/* Login Form Switcher */}
                    {isPhoneMode ? (
                        /* PHONE LOGIN FORM */
                        <form onSubmit={otpSent ? handleVerifyOtp : handleSendOtp} className="space-y-6">
                            {/* Invisible Recaptcha Container */}
                            <div id="recaptcha-container"></div>

                            {!otpSent ? (
                                <div className="space-y-1">
                                    <label className="text-xs font-bold text-gray-400 uppercase tracking-widest font-mono block text-left">Mobile Number</label>
                                    <div className="relative">
                                        <Smartphone className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
                                        <input
                                            type="tel"
                                            value={phone}
                                            onChange={(e) => setPhone(e.target.value)}
                                            className="w-full bg-gray-950/50 border border-gray-700 text-gray-100 text-sm rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent block p-3 pl-10 transition-all placeholder-gray-600 focus:bg-gray-900 font-mono"
                                            placeholder="+91 98765 43210"
                                            required
                                        />
                                    </div>
                                    <p className="text-[10px] text-gray-500 mt-1">Enter number with country code (default +91)</p>
                                </div>
                            ) : (
                                <div className="space-y-1 animate-in fade-in">
                                    <label className="text-xs font-bold text-gray-400 uppercase tracking-widest font-mono block text-left">Enter OTP</label>
                                    <div className="relative">
                                        <KeyRound className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
                                        <input
                                            type="text"
                                            value={otp}
                                            onChange={(e) => setOtp(e.target.value)}
                                            className="w-full bg-gray-950/50 border border-gray-700 text-gray-100 text-sm rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent block p-3 pl-10 transition-all placeholder-gray-600 focus:bg-gray-900 font-mono tracking-[0.5em] text-center"
                                            placeholder="••••••"
                                            required
                                        />
                                    </div>
                                </div>
                            )}

                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-3 rounded-lg transition-all duration-200 flex items-center justify-center gap-2 shadow-lg shadow-emerald-900/20 disabled:opacity-50 disabled:cursor-not-allowed mt-4 border border-emerald-500/50"
                            >
                                {loading ? (
                                    <span className="animate-pulse font-mono">Processing...</span>
                                ) : (
                                    <>
                                        <Terminal className="w-5 h-5" />
                                        <span className="font-mono">{otpSent ? "Verify & Login" : "Send OTP"}</span>
                                    </>
                                )}
                            </button>
                        </form>
                    ) : (
                        /* EMAIL LOGIN FORM */
                        <form onSubmit={handleLogin} className="space-y-6">
                            <div className="space-y-1">
                                <label className="text-xs font-bold text-gray-400 uppercase tracking-widest font-mono block text-left">Email</label>
                                <div className="relative">
                                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
                                    <input
                                        type="email"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        className="w-full bg-gray-950/50 border border-gray-700 text-gray-100 text-sm rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent block p-3 pl-10 transition-all placeholder-gray-600 focus:bg-gray-900 font-mono"
                                        placeholder="trader@example.com"
                                        required
                                    />
                                </div>
                            </div>

                            <div className="space-y-1">
                                <div className="flex justify-between items-center">
                                    <label className="text-xs font-bold text-gray-400 uppercase tracking-widest font-mono block text-left">Password</label>
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setError(null);
                                            setIsResetOpen(true);
                                        }}
                                        className="text-xs text-emerald-400 hover:text-emerald-300 hover:underline transition-colors"
                                    >
                                        Forgot Password?
                                    </button>
                                </div>
                                <div className="relative">
                                    <KeyRound className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
                                    <input
                                        type="password"
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        className="w-full bg-gray-950/50 border border-gray-700 text-gray-100 text-sm rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent block p-3 pl-10 transition-all placeholder-gray-600 focus:bg-gray-900 font-mono"
                                        placeholder="••••••••"
                                        required
                                    />
                                </div>
                            </div>

                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-3 rounded-lg transition-all duration-200 flex items-center justify-center gap-2 shadow-lg shadow-emerald-900/20 disabled:opacity-50 disabled:cursor-not-allowed mt-4 border border-emerald-500/50"
                            >
                                {loading ? (
                                    <span className="animate-pulse font-mono">Authenticating...</span>
                                ) : (
                                    <>
                                        <Terminal className="w-5 h-5" />
                                        <span className="font-mono">Enter Terminal</span>
                                    </>
                                )}
                            </button>
                        </form>
                    )}

                    {/* Toggle Link */}
                    <div className="mt-6 text-center">
                        <button
                            type="button"
                            onClick={() => {
                                setIsPhoneMode(!isPhoneMode);
                                setError(null);
                                setOtpSent(false); // Reset flow
                            }}
                            className="text-sm text-emerald-400 hover:text-emerald-300 font-medium transition-colors hover:underline"
                        >
                            {isPhoneMode ? "Prefer Email? Login via Password" : "Prefer Mobile? Login via OTP"}
                        </button>
                    </div>

                </div>

                <div className="p-4 bg-gray-950/30 border-t border-white/5 text-center">
                    <p className="text-sm text-gray-500">
                        New Trader?{' '}
                        <Link to="/signup" className="text-emerald-400 hover:text-emerald-300 font-medium transition-colors">
                            Sign Up
                        </Link>
                    </p>
                </div>
            </div>
            {/* Password Reset Modal */}
            {isResetOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
                    <div className="bg-gray-900 border border-gray-800 rounded-2xl w-full max-w-md shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200 p-6">
                        <h2 className="text-xl font-bold text-white mb-2">Reset Password</h2>
                        <p className="text-gray-400 text-sm mb-6">Enter your email to receive a recovery link.</p>

                        {error && (
                            <div className="mb-4 p-3 rounded-lg bg-red-900/30 border border-red-500/30 flex items-center gap-2 text-red-400 text-sm">
                                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                                <span>{error}</span>
                            </div>
                        )}

                        <form onSubmit={handlePasswordReset} className="space-y-4">
                            <div className="relative">
                                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
                                <input
                                    type="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    className="w-full bg-gray-950/50 border border-gray-700 text-gray-100 text-sm rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent block p-3 pl-10 transition-all placeholder-gray-600 focus:bg-gray-900 font-mono"
                                    placeholder="trader@example.com"
                                    required
                                />
                            </div>

                            <div className="flex gap-3 mt-6">
                                <button
                                    type="button"
                                    onClick={() => {
                                        setIsResetOpen(false);
                                        setError(null);
                                    }}
                                    className="flex-1 px-4 py-2 rounded-lg bg-gray-800 hover:bg-gray-700 text-gray-300 font-medium transition-colors border border-gray-700"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={loading}
                                    className="flex-1 px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold transition-colors shadow-lg shadow-emerald-900/20 disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    {loading ? "Sending..." : "Send Recovery Email"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Login;
