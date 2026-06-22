import { useState, useEffect } from 'react';
import { createUserWithEmailAndPassword, signInWithPopup, GoogleAuthProvider } from "firebase/auth";
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { auth } from "../firebase";
import api from '../api';
import { ShieldCheck, UserPlus, AlertCircle, Smartphone } from 'lucide-react';
import Logo from '../components/Logo';
import { getDetectedCurrency } from '../utils/currencyDetector';

const Signup = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [error, setError] = useState(null);
    const [loading, setLoading] = useState(false);

    // Read URL Params (e.g. ?plan=pro)
    const [searchParams] = useSearchParams();
    const plan = searchParams.get('plan');

    const navigate = useNavigate();

    const handleGoogleLogin = async () => {
        setError(null);
        setLoading(true);
        try {
            const provider = new GoogleAuthProvider();
            await signInWithPopup(auth, provider);
            // Sync user to MongoDB (Upsert/Create) with DETECTED CURRENCY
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

    const handleSignup = async (e) => {
        e.preventDefault();
        setError(null);
        console.log("Signing up with plan:", plan); // Ready for payment integration

        if (password !== confirmPassword) {
            setError("Passwords do not match");
            return;
        }

        if (password.length < 6) {
            setError("Password should be at least 6 characters");
            return;
        }

        setLoading(true);
        try {
            await createUserWithEmailAndPassword(auth, email, password);
            // Sync/Create user in DB with DETECTED CURRENCY
            const { currency, timezone } = getDetectedCurrency();
            console.log(`🌍 Auto-Detect: ${timezone} -> ${currency}`);

            const res = await api.put('/users/me', { currency, timezone });
            const userObj = { uid: auth.currentUser?.uid, emailVerified: auth.currentUser?.emailVerified, ...res.data };
            localStorage.setItem('tradelock_user', JSON.stringify(userObj));
            navigate('/dashboard');
        } catch (err) {
            console.error(err);
            let msg = "Failed to create account.";
            if (err.code === 'auth/email-already-in-use') msg = "Email already in use.";
            if (err.code === 'auth/weak-password') msg = "Password is too weak.";
            setError(msg);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="w-full min-h-screen flex flex-col items-center justify-center px-4 bg-slate-950 selection:bg-blue-500/30">

            {/* Logo/Brand */}
            <div className="w-full flex flex-col items-center mb-6">
                <div className="flex justify-center w-full mb-4 px-6">
                    <Logo size="xl" />
                </div>
                <p className="text-gray-500 text-sm font-mono tracking-widest uppercase">Begin your disciplined trading journey</p>
            </div>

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

                    <form onSubmit={handleSignup} className="space-y-5">
                        <div className="space-y-1">
                            <label className="text-xs font-bold text-gray-400 uppercase tracking-widest font-mono block text-left">Email Address</label>
                            <input
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                className="w-full bg-gray-950/50 border border-gray-700 text-gray-100 text-sm rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent block p-3 transition-all placeholder-gray-600 focus:bg-gray-900 font-mono"
                                placeholder="name@example.com"
                                required
                            />
                        </div>

                        <div className="space-y-1">
                            <label className="text-xs font-bold text-gray-400 uppercase tracking-widest font-mono block text-left">Password</label>
                            <input
                                type="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                className="w-full bg-gray-950/50 border border-gray-700 text-gray-100 text-sm rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent block p-3 transition-all placeholder-gray-600 focus:bg-gray-900 font-mono"
                                placeholder="••••••••"
                                required
                            />
                        </div>

                        <div className="space-y-1">
                            <label className="text-xs font-bold text-gray-400 uppercase tracking-widest font-mono block text-left">Confirm Password</label>
                            <input
                                type="password"
                                value={confirmPassword}
                                onChange={(e) => setConfirmPassword(e.target.value)}
                                className="w-full bg-gray-950/50 border border-gray-700 text-gray-100 text-sm rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent block p-3 transition-all placeholder-gray-600 focus:bg-gray-900 font-mono"
                                placeholder="••••••••"
                                required
                            />
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-3 rounded-lg transition-all duration-200 flex items-center justify-center gap-2 shadow-lg shadow-blue-900/20 disabled:opacity-50 disabled:cursor-not-allowed mt-2 border border-blue-500/50"
                        >
                            {loading ? (
                                <span className="animate-pulse font-mono">Creating Account...</span>
                            ) : (
                                <>
                                    <UserPlus className="w-5 h-5" />
                                    <span className="font-mono">Create Account</span>
                                </>
                            )}
                        </button>
                    </form>

                    <div className="mt-4 text-center">
                        <Link
                            to="/login"
                            className="text-sm text-blue-400 hover:text-blue-300 font-medium transition-colors hover:underline flex items-center justify-center gap-2"
                        >
                            <Smartphone className="w-4 h-4" />
                            Sign up with Mobile Number (OTP)
                        </Link>
                    </div>

                </div>

                <div className="p-4 bg-gray-950/30 border-t border-white/5 text-center">
                    <p className="text-sm text-gray-500">
                        Already have an account?{' '}
                        <Link to="/login" className="text-blue-400 hover:text-blue-300 font-medium transition-colors">
                            Login
                        </Link>
                    </p>
                </div>
            </div>
        </div>
    );
};

export default Signup;
