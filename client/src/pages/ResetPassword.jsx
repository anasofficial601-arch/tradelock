import { useState, useEffect } from 'react';
import { useSearchParams, useNavigate, Link } from 'react-router-dom';
import { confirmPasswordReset, verifyPasswordResetCode } from "firebase/auth";
import { auth } from "../firebase";
import { ShieldCheck, Lock, CheckCircle, AlertCircle, Terminal } from 'lucide-react';

const ResetPassword = () => {
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();
    const oobCode = searchParams.get('oobCode');

    const [newPassword, setNewPassword] = useState('');
    const [email, setEmail] = useState(''); // Just for display if code is valid
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [status, setStatus] = useState('verifying'); // verifying, valid, invalid, success, error
    const [errorMessage, setErrorMessage] = useState('');

    useEffect(() => {
        if (!oobCode) {
            setStatus('invalid');
            setErrorMessage('Invalid password reset link. No code provided.');
            return;
        }

        // Verify the code logic
        const verifyCode = async () => {
            try {
                const userEmail = await verifyPasswordResetCode(auth, oobCode);
                setEmail(userEmail);
                setStatus('valid');
            } catch (error) {
                console.error("Invalid Code:", error);
                setStatus('invalid');
                setErrorMessage('This password reset link is invalid or has expired.');
            }
        };

        verifyCode();
    }, [oobCode]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (newPassword.length < 6) {
            setErrorMessage("Password must be at least 6 characters.");
            // We set status to 'valid' but show error message? Or handling form errors separately?
            // Let's just create a temporary form error UI or use the main error state but keep form visible
            // Ideally, simple error message near input. 
            // Reuse setErrorMessage for simplicity but keep status 'valid'.
            return;
        }

        setIsSubmitting(true);
        setErrorMessage(''); // Clear previous submission errors

        try {
            await confirmPasswordReset(auth, oobCode, newPassword);
            setStatus('success');
            setTimeout(() => {
                navigate('/login');
            }, 3000);
        } catch (error) {
            console.error("Reset Failed:", error);
            setErrorMessage(error.message || "Failed to reset password. Please try again.");
            setIsSubmitting(false);
        }
    };

    return (
        <div className="flex flex-col items-center justify-center min-h-screen bg-black text-gray-100 p-4 font-sans selection:bg-emerald-500/30">
            {/* Header / Logo */}
            <div className="mb-8 text-center">
                <div className="inline-flex p-3 rounded-full bg-emerald-600/10 ring-1 ring-emerald-500/50 mb-4 shadow-lg shadow-emerald-900/20">
                    <ShieldCheck className="w-8 h-8 text-emerald-500" />
                </div>
                <h1 className="text-3xl font-extrabold tracking-tight bg-gradient-to-r from-emerald-400 to-cyan-500 bg-clip-text text-transparent">
                    Tradelock Security
                </h1>
                <p className="text-gray-500 mt-2 text-sm font-mono">Password Recovery Protocol</p>
            </div>

            {/* Card */}
            <div className="w-full max-w-md bg-gray-900 border border-gray-800 rounded-2xl shadow-2xl overflow-hidden backdrop-blur-sm p-8">

                {status === 'verifying' && (
                    <div className="flex flex-col items-center justify-center py-8 gap-4">
                        <div className="w-10 h-10 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
                        <p className="text-gray-400 font-mono text-sm">Verifying secure link...</p>
                    </div>
                )}

                {status === 'invalid' && (
                    <div className="text-center py-4">
                        <div className="inline-flex p-3 rounded-full bg-red-500/10 text-red-500 mb-4">
                            <AlertCircle size={32} />
                        </div>
                        <h2 className="text-xl font-bold text-white mb-2">Link Expired</h2>
                        <p className="text-gray-400 mb-6">{errorMessage}</p>
                        <Link
                            to="/login"
                            className="inline-flex items-center gap-2 px-6 py-2 rounded-lg bg-gray-800 hover:bg-gray-700 text-white font-bold transition-all border border-gray-700 hover:border-gray-600"
                        >
                            Return to Login
                        </Link>
                    </div>
                )}

                {status === 'success' && (
                    <div className="text-center py-4">
                        <div className="inline-flex p-3 rounded-full bg-emerald-500/10 text-emerald-500 mb-4">
                            <CheckCircle size={32} />
                        </div>
                        <h2 className="text-xl font-bold text-white mb-2">Password Updated</h2>
                        <p className="text-gray-400 mb-6">Your security credentials have been successfully reset.</p>
                        <p className="text-sm text-gray-500 font-mono">Redirecting to terminal...</p>
                    </div>
                )}

                {(status === 'valid' || (status === 'error' && !isSubmitting)) && ( // Keep form if there was a submit error
                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div className="text-center mb-6">
                            <h2 className="text-lg font-bold text-white">Create New Password</h2>
                            {email && <p className="text-xs text-gray-500 mt-1 font-mono">Account: {email}</p>}
                        </div>

                        {errorMessage && (
                            <div className="p-3 rounded-lg bg-red-900/30 border border-red-500/30 flex items-center gap-2 text-red-400 text-sm animate-pulse">
                                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                                <span>{errorMessage}</span>
                            </div>
                        )}

                        <div className="space-y-1">
                            <label className="text-xs font-bold text-gray-400 uppercase tracking-wider font-mono">New Password</label>
                            <div className="relative">
                                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
                                <input
                                    type="password"
                                    value={newPassword}
                                    onChange={(e) => {
                                        setNewPassword(e.target.value);
                                        // Reset concise error if they start typing again?
                                        if (errorMessage && status === 'valid') setErrorMessage('');
                                    }}
                                    className="w-full bg-gray-950/50 border border-gray-700 text-gray-100 text-sm rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent block p-3 pl-10 transition-all placeholder-gray-600 focus:bg-gray-900 font-mono"
                                    placeholder="Min 6 characters"
                                    required
                                />
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={isSubmitting}
                            className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-3 rounded-lg transition-all duration-200 flex items-center justify-center gap-2 shadow-lg shadow-emerald-900/20 disabled:opacity-50 disabled:cursor-not-allowed mt-2 border border-emerald-500/50"
                        >
                            {isSubmitting ? (
                                <span className="animate-pulse font-mono">Updating Protocol...</span>
                            ) : (
                                <>
                                    <Terminal className="w-5 h-5" />
                                    <span className="font-mono">Reset Password</span>
                                </>
                            )}
                        </button>
                    </form>
                )}
            </div>
        </div>
    );
};

export default ResetPassword;
