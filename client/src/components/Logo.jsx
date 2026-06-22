import React from 'react';
import { motion } from 'framer-motion';

const Logo = ({ size = 'md', showText = true, className = "" }) => {
    // Size mapping for the SVG container and typography
    const sizeMap = {
        sm: { h: 24, w: 24, text: 'text-lg', os: 'text-[10px]' },
        md: { h: 40, w: 40, text: 'text-2xl', os: 'text-sm' },
        lg: { h: 64, w: 64, text: 'text-4xl', os: 'text-xl' },
        xl: { h: 96, w: 96, text: 'text-6xl', os: 'text-3xl' }
    };

    const { h, w, text, os } = sizeMap[size] || sizeMap.md;

    return (
        <div className={`flex flex-row items-center gap-3 select-none w-fit max-w-full ${className}`}>
            {/* Geometric SVG Logo */}
            <motion.svg
                width={w}
                height={h}
                viewBox="0 0 100 100"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                whileHover={{ scale: 1.1, rotate: 5 }}
                className="drop-shadow-[0_0_15px_rgba(16,185,129,0.3)]"
            >
                <defs>
                    <linearGradient id="logo-gradient" x1="0%" y1="100%" x2="100%" y2="0%">
                        <stop offset="0%" stopColor="#10B981" /> {/* Cyan/Emerald */}
                        <stop offset="100%" stopColor="#3B82F6" /> {/* Bright Blue */}
                    </linearGradient>

                    <filter id="glow-logo">
                        <feGaussianBlur stdDeviation="3" result="coloredBlur" />
                        <feMerge>
                            <feMergeNode in="coloredBlur" />
                            <feMergeNode in="SourceGraphic" />
                        </feMerge>
                    </filter>
                </defs>

                {/* Sharp Geometric Shield Outline */}
                <motion.path
                    d="M50 10 L85 25 V55 L50 90 L15 55 V25 Z"
                    stroke="url(#logo-gradient)"
                    strokeWidth="6"
                    strokeLinejoin="miter"
                    initial={{ pathLength: 0, opacity: 0 }}
                    animate={{ pathLength: 1, opacity: 1 }}
                    transition={{ duration: 1.5, ease: "easeOut" }}
                />

                {/* Digital Candlestick (Integrated into vertical center) */}
                <motion.g
                    filter="url(#glow-logo)"
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.5, duration: 0.8 }}
                >
                    {/* Wick Top */}
                    <line
                        x1="50" y1="28" x2="50" y2="36"
                        stroke="url(#logo-gradient)"
                        strokeWidth="4"
                        strokeLinecap="round"
                    />

                    {/* Body */}
                    <motion.rect
                        x="40" y="36" width="20" height="28"
                        rx="4"
                        fill="url(#logo-gradient)"
                        animate={{
                            opacity: [0.7, 1, 0.7],
                            filter: ["brightness(1) saturate(1)", "brightness(1.5) saturate(1.2)", "brightness(1) saturate(1)"]
                        }}
                        transition={{
                            duration: 3,
                            repeat: Infinity,
                            ease: "easeInOut"
                        }}
                    />

                    {/* Wick Bottom */}
                    <line
                        x1="50" y1="64" x2="50" y2="72"
                        stroke="url(#logo-gradient)"
                        strokeWidth="4"
                        strokeLinecap="round"
                    />
                </motion.g>
            </motion.svg>

            {/* Typography */}
            {showText && (
                <div className="flex items-baseline leading-none">
                    <span className={`font-sans font-bold tracking-[-0.05em] text-white ${text}`}>
                        TRADELOCK
                    </span>
                    <span className={`font-sans font-thin text-cyan-400/80 ml-1.5 ${os}`}>
                        OS
                    </span>
                </div>
            )}
        </div>
    );
};

export default Logo;
