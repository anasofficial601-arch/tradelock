import React from 'react';
import { motion } from 'framer-motion';
import Logo from './Logo';

const SplashScreen = () => {
    return (
        <div className="flex flex-col items-center justify-center min-h-screen bg-slate-950 selection:bg-emerald-500/30 overflow-hidden">
            {/* Logo Section with Breathing Glow */}
            <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 1, ease: "easeOut" }}
                className="flex flex-col items-center"
            >
                <div className="scale-75 sm:scale-100 flex justify-center items-center w-full">
                    <Logo size="xl" showText={true} />
                </div>
            </motion.div>

            {/* Bottom Loading Section (Bottom 20%) */}
            <div className="absolute bottom-[15%] sm:bottom-[20%] flex flex-col items-center">
                {/* Elegant Loading Bar */}
                <div className="w-48 h-0.5 bg-slate-800 rounded-full overflow-hidden relative">
                    <motion.div
                        className="absolute top-0 left-0 h-full bg-emerald-500/80 w-24"
                        animate={{
                            x: [-100, 200]
                        }}
                        transition={{
                            duration: 2,
                            repeat: Infinity,
                            ease: "linear"
                        }}
                    />
                </div>

                {/* Status Text */}
                <p className="text-[10px] tracking-[0.2em] uppercase text-slate-500 mt-4 font-mono select-none">
                    Establishing Secure Connection
                </p>
            </div>
        </div>
    );
};

export default SplashScreen;
