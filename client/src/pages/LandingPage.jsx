import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';


import { Lock, Menu, X, ArrowRight, Shield, Zap, Target, BookOpen, BarChart2, Ban, Power, Flame, AreaChart, CheckCircle, Activity, Twitter, Image as ImageIcon } from 'lucide-react';
import WaitlistModal from '../components/WaitlistModal';

const LandingPage = () => {
    const [isScrolled, setIsScrolled] = useState(false);
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const [isWaitlistOpen, setIsWaitlistOpen] = useState(false);

    useEffect(() => {
        const handleScroll = () => {
            setIsScrolled(window.scrollY > 20);
        };
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    return (
        <div className="min-h-screen bg-slate-950 text-white font-sans selection:bg-emerald-500/30">

            {/* Navbar */}
            <nav
                className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${isScrolled ? 'bg-slate-950/80 backdrop-blur-md border-b border-white/5' : 'bg-transparent'
                    }`}
            >
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex items-center justify-between h-20">
                        {/* Logo */}
                        <Link to="/" className="flex items-center space-x-2 group">
                            <div className="w-8 h-8 rounded bg-gradient-to-br from-emerald-400 to-cyan-500 flex items-center justify-center">
                                <Lock className="w-4 h-4 text-slate-950" strokeWidth={3} />
                            </div>
                            <span className="text-xl font-bold tracking-tight text-white group-hover:text-emerald-400 transition-colors">
                                TRADELOCK
                            </span>
                        </Link>

                        {/* Desktop Links */}
                        <div className="hidden md:flex items-center space-x-8">
                            <a href="#features" className="text-slate-300 hover:text-white transition-colors text-sm font-medium">Features</a>
                            <a href="#pricing" className="text-slate-300 hover:text-white transition-colors text-sm font-medium">Pricing</a>
                            <Link to="/login" className="text-slate-300 hover:text-white transition-colors text-sm font-medium">Login</Link>
                            <Link
                                to="/signup"
                                className="px-5 py-2.5 rounded-full bg-gradient-to-r from-emerald-500 to-cyan-500 text-slate-950 font-bold text-sm hover:shadow-[0_0_20px_-5px_rgba(16,185,129,0.5)] transition-all transform hover:scale-105"
                            >
                                Get Started
                            </Link>
                        </div>

                        {/* Mobile Menu Button */}
                        <div className="md:hidden">
                            <button
                                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                                className="text-slate-300 hover:text-white"
                            >
                                {isMobileMenuOpen ? <X /> : <Menu />}
                            </button>
                        </div>
                    </div>
                </div>

                {/* Mobile Menu */}
                {isMobileMenuOpen && (
                    <div className="md:hidden bg-slate-900 border-b border-white/5 px-4 pt-2 pb-6 space-y-4">
                        <a href="#features" className="block text-slate-300 hover:text-white py-2">Features</a>
                        <a href="#pricing" className="block text-slate-300 hover:text-white py-2">Pricing</a>
                        <Link to="/login" className="block text-slate-300 hover:text-white py-2">Login</Link>
                        <Link to="/signup" className="block w-full text-center px-4 py-3 rounded-lg bg-emerald-500 text-slate-950 font-bold">
                            Get Started
                        </Link>
                    </div>
                )}
            </nav>

            {/* Hero Section */}
            <section className="relative pt-32 pb-20 lg:pt-48 lg:pb-32 overflow-hidden">

                {/* Background Elements */}
                {/* Aurora Background Elements */}
                <motion.div
                    animate={{
                        x: [0, 100, 0],
                        y: [0, -50, 0],
                    }}
                    transition={{
                        duration: 20,
                        repeat: Infinity,
                        repeatType: "reverse",
                        ease: "easeInOut"
                    }}
                    className="absolute top-0 left-0 w-[500px] h-[500px] bg-emerald-500/30 blur-3xl rounded-full opacity-40 pointer-events-none -z-10"
                />
                <motion.div
                    animate={{
                        x: [0, -100, 0],
                        y: [0, 50, 0],
                    }}
                    transition={{
                        duration: 25,
                        repeat: Infinity,
                        repeatType: "reverse",
                        ease: "easeInOut"
                    }}
                    className="absolute bottom-0 right-0 w-[600px] h-[600px] bg-rose-500/20 blur-3xl rounded-full opacity-30 pointer-events-none -z-10"
                />

                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
                    <div className="flex flex-col lg:flex-row items-center gap-16">

                        {/* Text Content */}
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.8, ease: "easeOut" }}
                            className="flex-1 text-center lg:text-left"
                        >
                            <motion.div
                                initial={{ opacity: 0, scale: 0.9 }}
                                animate={{ opacity: 1, scale: 1 }}
                                transition={{ delay: 0.1, duration: 0.5 }}
                                className="inline-flex items-center space-x-2 bg-white/5 border border-white/10 rounded-full px-4 py-1.5 mb-8"
                            >
                                <span className="flex h-2 w-2 rounded-full bg-emerald-500 animate-pulse"></span>
                                <span className="text-emerald-400 text-xs font-semibold uppercase tracking-wider">Early Access Live</span>
                            </motion.div>

                            <h1 className="text-5xl lg:text-7xl font-bold tracking-tight leading-1.1 mb-6 text-transparent bg-clip-text bg-gradient-to-br from-white via-slate-200 to-slate-400">
                                Stop Gambling. <br />
                                <span className="text-emerald-400">Start Trading.</span>
                            </h1>

                            <p className="text-lg lg:text-xl text-slate-400 mb-8 max-w-2xl mx-auto lg:mx-0 leading-relaxed">
                                The only Trading Operating System with a built-in <span className="text-white font-semibold">Kill Switch</span>.
                                Force discipline, automate journaling, and master your psychology.
                            </p>

                            <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start space-y-4 sm:space-y-0 sm:space-x-4">
                                <Link
                                    to="/signup"
                                    className="w-full sm:w-auto px-8 py-4 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-lg transition-all transform hover:translate-y-[-2px] hover:shadow-[0_10px_30px_-10px_rgba(16,185,129,0.5)] flex items-center justify-center group"
                                >
                                    Start for Free
                                    <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
                                </Link>
                                <Link
                                    to="/dashboard"
                                    className="w-full sm:w-auto px-8 py-4 rounded-xl bg-slate-900 border border-slate-700 hover:border-slate-500 text-white font-medium text-lg transition-all hover:bg-slate-800 flex items-center justify-center"
                                >
                                    <span className="mr-2">▶</span> View Demo
                                </Link>
                            </div>

                            <div className="mt-10 flex items-center justify-center lg:justify-start space-x-6 text-slate-500 text-sm">
                                <div className="flex items-center">
                                    <Shield className="w-4 h-4 mr-2 text-emerald-500" />
                                    Bank-Grade Security
                                </div>
                                <div className="flex items-center">
                                    <Zap className="w-4 h-4 mr-2 text-cyan-500" />
                                    Real-time Sync
                                </div>
                            </div>
                        </motion.div>

                        {/* Hero Image / 3D Container */}
                        <motion.div
                            initial={{ opacity: 0, x: 20, rotateY: -10 }}
                            animate={{ opacity: 1, x: 0, rotateY: 0 }}
                            transition={{ delay: 0.3, duration: 1, ease: "easeOut" }}
                            className="flex-1 w-full max-w-[600px] perspective-1000"
                        >
                            <div
                                className="relative z-10 rounded-xl bg-slate-900 border border-slate-800 p-2 shadow-2xl transform rotate-y-[-5deg] hover:rotate-y-0 transition-transform duration-500 ease-out preserve-3d group"
                                style={{ transformStyle: 'preserve-3d', transform: 'perspective(1000px) rotateY(-5deg) rotateX(2deg)' }}
                            >
                                {/* Glow Effect behind */}
                                <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/20 to-cyan-500/20 blur-xl opacity-50 -z-10 transform translate-z-[-20px]" />

                                {/* Image Placeholder */}
                                <div className="rounded-lg overflow-hidden bg-slate-950 aspect-[16/10] relative border border-slate-800/50">
                                    <div className="absolute inset-0 flex items-center justify-center group-hover:scale-105 transition-transform duration-700">
                                        <div className="text-center">
                                            <BarChart2 className="w-16 h-16 text-slate-700 mx-auto mb-4" />
                                            <p className="text-slate-600 font-mono text-sm">Dashboard Preview</p>
                                        </div>
                                    </div>

                                    {/* Mock UI Elements to make it look like a dashboard */}
                                    <div className="absolute top-0 left-0 right-0 h-8 bg-slate-900 border-b border-slate-800 flex items-center px-4 space-x-2">
                                        <div className="w-3 h-3 rounded-full bg-red-500/20 border border-red-500/50" />
                                        <div className="w-3 h-3 rounded-full bg-yellow-500/20 border border-yellow-500/50" />
                                        <div className="w-3 h-3 rounded-full bg-green-500/20 border border-green-500/50" />
                                    </div>
                                    <div className="absolute top-12 left-4 w-1/4 h-24 bg-slate-800/50 rounded animate-pulse" />
                                    <div className="absolute top-12 left-[30%] right-4 h-64 bg-slate-800/30 rounded border border-slate-700/50" />
                                </div>
                            </div>
                        </motion.div>

                    </div>
                </div>
            </section>

            {/* Features Section - Bento Grid */}
            <section id="features" className="py-24 bg-slate-950 relative">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

                    <div className="mb-16 text-center">
                        <h2 className="text-3xl md:text-5xl font-bold mb-4 bg-clip-text text-transparent bg-gradient-to-r from-emerald-400 to-cyan-500">
                            Battle-Tested Features
                        </h2>
                        <p className="text-slate-400 max-w-2xl mx-auto">
                            Everything you need to stop losing money and start building wealth.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 auto-rows-[minmax(180px,auto)]">

                        {/* 1. The Gatekeeper (Large Box) */}
                        <FeatureCard
                            className="md:col-span-2 md:row-span-2 bg-gradient-to-br from-slate-900 to-slate-900/50"
                            delay={0.1}
                        >
                            <div className="h-full flex flex-col justify-between relative overflow-hidden group-hover:bg-slate-800/50 transition-colors">
                                <div className="absolute top-0 right-0 p-6 opacity-10 group-hover:opacity-20 transition-opacity">
                                    <Lock className="w-48 h-48 text-emerald-500" />
                                </div>
                                <div className="relative z-10">
                                    <div className="w-12 h-12 rounded-lg bg-emerald-500/20 flex items-center justify-center mb-6 text-emerald-500">
                                        <Lock className="w-6 h-6" />
                                    </div>
                                    <h3 className="text-2xl font-bold text-white mb-2">Protocol Lock</h3>
                                    <p className="text-slate-400 text-lg">
                                        You cannot trade until you check in. The dashboard stays locked until you accept the risk and review your plan.
                                    </p>
                                </div>
                                <div className="mt-8 bg-slate-950/50 rounded-lg p-4 border border-white/5 backdrop-blur-sm">
                                    <div className="flex items-center space-x-3 text-sm text-slate-300">
                                        <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
                                        <span>Dashboard Locked</span>
                                        <ArrowRight className="w-4 h-4 text-slate-600" />
                                        <span className="text-emerald-400 font-medium">Complete Review</span>
                                    </div>
                                </div>
                            </div>
                        </FeatureCard>

                        {/* 2. The Kill Switch (Medium Box) */}
                        <FeatureCard
                            className="md:col-span-1 md:row-span-1 from-red-950/20 to-slate-900"
                            delay={0.2}
                        >
                            <div className="absolute top-0 right-0 p-4 opacity-10">
                                <Ban className="w-24 h-24 text-red-500" />
                            </div>
                            <div className="w-10 h-10 rounded-lg bg-red-500/20 flex items-center justify-center mb-4 text-red-500">
                                <Power className="w-5 h-5" />
                            </div>
                            <h3 className="text-xl font-bold text-white mb-2">P&L Hard Stop</h3>
                            <p className="text-slate-400 text-sm">
                                Hit your daily loss limit? The app locks you out. No more blown accounts.
                            </p>
                        </FeatureCard>

                        {/* 3. Gamification (Small Box) */}
                        <FeatureCard
                            className="md:col-span-1 md:row-span-1 from-orange-900/20 to-slate-900"
                            delay={0.3}
                        >
                            <div className="flex items-center justify-between mb-4">
                                <div className="w-10 h-10 rounded-lg bg-orange-500/20 flex items-center justify-center text-orange-500">
                                    <Flame className="w-5 h-5" />
                                </div>
                                <div className="px-3 py-1 rounded-full bg-slate-800 border border-slate-700 text-xs font-mono text-emerald-400">
                                    Streak: 12
                                </div>
                            </div>
                            <h3 className="text-xl font-bold text-white mb-2">Streak & Score</h3>
                            <p className="text-slate-400 text-sm">
                                Build your fire 🔥. Earn your shield 🛡️. Make discipline a game.
                            </p>
                        </FeatureCard>

                        {/* 4. Analytics (Wide Box) */}
                        <FeatureCard
                            className="md:col-span-2 md:row-span-1 from-blue-900/20 to-slate-900"
                            delay={0.4}
                        >
                            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                                <div>
                                    <div className="w-10 h-10 rounded-lg bg-blue-500/20 flex items-center justify-center mb-4 text-blue-500">
                                        <AreaChart className="w-5 h-5" />
                                    </div>
                                    <h3 className="text-xl font-bold text-white mb-1">Deep Dive Analytics</h3>
                                    <p className="text-slate-400 text-sm">
                                        Hourly & Daily performance heatmaps. Know exactly when you lose.
                                    </p>
                                </div>
                                {/* Mini Chart Visual */}
                                <div className="flex items-end space-x-1 h-16 opacity-50">
                                    <div className="w-2 bg-emerald-500 h-[40%]" />
                                    <div className="w-2 bg-emerald-500 h-[70%]" />
                                    <div className="w-2 bg-red-500 h-[30%]" />
                                    <div className="w-2 bg-emerald-500 h-[60%]" />
                                    <div className="w-2 bg-emerald-500 h-[80%]" />
                                    <div className="w-2 bg-red-500 h-[20%]" />
                                    <div className="w-2 bg-emerald-500 h-[90%]" />
                                </div>
                            </div>
                        </FeatureCard>

                        {/* 5. Evidence (Medium Box) */}
                        <FeatureCard
                            className="md:col-span-1 md:row-span-1 from-purple-900/20 to-slate-900"
                            delay={0.5}
                        >
                            <div className="w-10 h-10 rounded-lg bg-purple-500/20 flex items-center justify-center mb-4 text-purple-500">
                                <ImageIcon className="w-5 h-5" />
                            </div>
                            <h3 className="text-xl font-bold text-white mb-2">Chart Uploads</h3>
                            <p className="text-slate-400 text-sm">
                                Visual proof for every trade. Cloud-synced screenshots.
                            </p>
                        </FeatureCard>

                    </div>
                </div>
            </section>

            {/* Workflow Section - Timeline */}
            <section className="py-24 bg-slate-900 border-y border-white/5 relative overflow-hidden">
                <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-slate-800/20 via-slate-900 to-slate-900 pointer-events-none" />

                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
                    <div className="text-center mb-20">
                        <h2 className="text-3xl md:text-5xl font-bold mb-4">The Daily Routine</h2>
                        <p className="text-slate-400">Systematize your success in 3 steps.</p>
                    </div>

                    <div className="relative">
                        {/* Connecting Line (Desktop) */}
                        <div className="hidden md:block absolute top-[60px] left-[15%] right-[15%] h-0.5 border-t-2 border-dashed border-slate-700/50" />

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-12">

                            {/* Step 1 */}
                            <div className="relative flex flex-col items-center text-center">
                                <div className="w-32 h-32 rounded-full bg-slate-800 border-4 border-slate-950 flex items-center justify-center relative z-10 mb-6 group hover:border-emerald-500/50 transition-colors">
                                    <div className="w-24 h-24 rounded-full bg-emerald-500/10 flex items-center justify-center">
                                        <CheckCircle className="w-10 h-10 text-emerald-500" />
                                    </div>
                                    <div className="absolute -top-2 -right-2 w-8 h-8 rounded-full bg-slate-900 border border-slate-700 flex items-center justify-center font-bold text-slate-400">1</div>
                                </div>
                                <h3 className="text-xl font-bold text-white mb-2">Pre-Flight</h3>
                                <p className="text-slate-400 text-sm max-w-xs">
                                    Complete your checklist. Verify market conditions. Set your risk.
                                </p>
                            </div>

                            {/* Step 2 */}
                            <div className="relative flex flex-col items-center text-center">
                                <div className="w-32 h-32 rounded-full bg-slate-800 border-4 border-slate-950 flex items-center justify-center relative z-10 mb-6 group hover:border-cyan-500/50 transition-colors">
                                    <div className="w-24 h-24 rounded-full bg-cyan-500/10 flex items-center justify-center">
                                        <Activity className="w-10 h-10 text-cyan-500" />
                                    </div>
                                    <div className="absolute -top-2 -right-2 w-8 h-8 rounded-full bg-slate-900 border border-slate-700 flex items-center justify-center font-bold text-slate-400">2</div>
                                </div>
                                <h3 className="text-xl font-bold text-white mb-2">Execution</h3>
                                <p className="text-slate-400 text-sm max-w-xs">
                                    Trade with the Risk Gauge. Respect the Kill Switch. Stay in flow.
                                </p>
                            </div>

                            {/* Step 3 */}
                            <div className="relative flex flex-col items-center text-center">
                                <div className="w-32 h-32 rounded-full bg-slate-800 border-4 border-slate-950 flex items-center justify-center relative z-10 mb-6 group hover:border-purple-500/50 transition-colors">
                                    <div className="w-24 h-24 rounded-full bg-purple-500/10 flex items-center justify-center">
                                        <BookOpen className="w-10 h-10 text-purple-500" />
                                    </div>
                                    <div className="absolute -top-2 -right-2 w-8 h-8 rounded-full bg-slate-900 border border-slate-700 flex items-center justify-center font-bold text-slate-400">3</div>
                                </div>
                                <h3 className="text-xl font-bold text-white mb-2">Review</h3>
                                <p className="text-slate-400 text-sm max-w-xs">
                                    Grade your session. Upload charts. Analyze your performance.
                                </p>
                            </div>

                        </div>
                    </div>
                </div>
            </section>

            {/* Pricing Section */}
            <section id="pricing" className="py-24 bg-slate-950">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center mb-16">
                        <h2 className="text-3xl md:text-5xl font-bold mb-4">Choose Your Path</h2>
                        <p className="text-slate-400">Invest in your discipline.</p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">

                        {/* Free Tier */}
                        <div className="p-8 rounded-3xl border border-white/5 bg-slate-900/50 hover:bg-slate-900 transition-colors">
                            <h3 className="text-2xl font-bold text-white mb-2">The Rookie</h3>
                            <div className="text-4xl font-bold text-white mb-6">$0<span className="text-lg font-normal text-slate-500">/mo</span></div>
                            <ul className="space-y-4 mb-8 text-slate-300">
                                <li className="flex items-center"><CheckCircle className="w-5 h-5 mr-3 text-slate-500" /> Manual Trade Entry</li>
                                <li className="flex items-center"><CheckCircle className="w-5 h-5 mr-3 text-slate-500" /> 50 Trades / Month</li>
                                <li className="flex items-center"><CheckCircle className="w-5 h-5 mr-3 text-slate-500" /> Basic Journaling</li>
                                <li className="flex items-center text-slate-600"><X className="w-5 h-5 mr-3" /> No Kill Switch</li>
                                <li className="flex items-center text-slate-600"><X className="w-5 h-5 mr-3" /> No Advanced Analytics</li>
                            </ul>
                            <Link to="/signup" className="block w-full text-center py-3 rounded-xl bg-slate-800 text-white font-medium hover:bg-slate-700 transition-colors">
                                Start Free
                            </Link>
                        </div>

                        {/* Pro Tier */}
                        <div className="p-8 rounded-3xl border border-emerald-500/30 bg-gradient-to-br from-slate-900 to-emerald-900/10 relative overflow-hidden group">
                            <div className="absolute top-0 right-0 bg-emerald-500 text-slate-950 text-xs font-bold px-3 py-1 rounded-bl-lg">
                                RECOMMENDED
                            </div>
                            <h3 className="text-2xl font-bold text-white mb-2">The Disciplined</h3>
                            <div className="text-4xl font-bold text-white mb-6">$15<span className="text-lg font-normal text-slate-500">/mo</span></div>
                            <ul className="space-y-4 mb-8 text-slate-200">
                                <li className="flex items-center"><CheckCircle className="w-5 h-5 mr-3 text-emerald-500" /> <strong>Unlimited Trades</strong></li>
                                <li className="flex items-center"><CheckCircle className="w-5 h-5 mr-3 text-emerald-500" /> <strong>Kill Switch Enabled</strong></li>
                                <li className="flex items-center"><CheckCircle className="w-5 h-5 mr-3 text-emerald-500" /> Advanced Analytics</li>
                                <li className="flex items-center"><CheckCircle className="w-5 h-5 mr-3 text-emerald-500" /> Dark Mode & Chart Uploads</li>
                                <li className="flex items-center"><CheckCircle className="w-5 h-5 mr-3 text-emerald-500" /> Priority Support</li>
                            </ul>
                            <button
                                onClick={() => setIsWaitlistOpen(true)}
                                className="block w-full text-center py-3 rounded-xl bg-gradient-to-r from-emerald-500 to-cyan-500 text-slate-950 font-bold hover:shadow-[0_0_20px_-5px_rgba(16,185,129,0.5)] transition-all"
                            >
                                Get Pro Access
                            </button>
                        </div>

                    </div>
                </div>
            </section >

            <WaitlistModal
                isOpen={isWaitlistOpen}
                onClose={() => setIsWaitlistOpen(false)}
            />

            {/* Footer */}
            <footer className="py-12 bg-slate-950 border-t border-white/5 text-slate-500 text-sm">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row justify-between items-center">
                    <div className="mb-4 md:mb-0">
                        <p>&copy; 2026 Tradelock OS. All rights reserved.</p>
                    </div>
                    <div className="flex space-x-6">
                        <a href="#" className="hover:text-white transition-colors">Privacy Policy</a>
                        <a href="#" className="hover:text-white transition-colors">Terms of Service</a>
                        <a href="#" className="hover:text-white transition-colors flex items-center">
                            <Twitter className="w-4 h-4 mr-1" /> Twitter
                        </a>
                    </div>
                </div>
            </footer>
        </div >
    );
};

const FeatureCard = ({ children, className, delay }) => {
    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-50px" }}
            transition={{ duration: 0.5, delay, ease: "easeOut" }}
            whileHover={{ scale: 1.02, boxShadow: "0 20px 40px -20px rgba(16,185,129,0.15)" }}
            className={`p-8 rounded-3xl border border-white/5 bg-gradient-to-br hover:border-white/10 transition-all duration-300 relative overflow-hidden group ${className}`}
        >
            {children}
        </motion.div>
    );
};

export default LandingPage;
