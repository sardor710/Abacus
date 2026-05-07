"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

export function Preloader() {
    const [isLoading, setIsLoading] = useState(true);
    const [progress, setProgress] = useState(0);

    useEffect(() => {
        // Simulate loading progress
        const interval = setInterval(() => {
            setProgress((prev) => {
                if (prev >= 100) {
                    clearInterval(interval);
                    setTimeout(() => setIsLoading(false), 300);
                    return 100;
                }
                return prev + Math.random() * 30;
            });
        }, 100);

        return () => clearInterval(interval);
    }, []);

    return (
        <AnimatePresence>
            {isLoading && (
                <motion.div
                    initial={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.6, ease: [0.25, 0.1, 0.25, 1] }}
                    className="fixed inset-0 z-[100] flex items-center justify-center"
                    style={{ backgroundColor: '#0A0A0B' }}
                >
                    {/* Animated mesh background */}
                    <div className="absolute inset-0 overflow-hidden">
                        <motion.div
                            className="absolute top-1/3 left-1/4 w-[600px] h-[600px] rounded-full blur-[150px] opacity-30"
                            style={{ background: 'linear-gradient(135deg, #007AFF, #34C759)' }}
                            animate={{
                                scale: [1, 1.2, 1],
                                rotate: [0, 180, 360],
                            }}
                            transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
                        />
                    </div>

                    <div className="relative z-10 flex flex-col items-center">
                        {/* Logo with glow */}
                        <motion.div
                            initial={{ opacity: 0, scale: 0.8 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ duration: 0.5, ease: "backOut" }}
                            className="relative mb-12"
                        >
                            {/* Glow effect */}
                            <div className="absolute inset-0 blur-3xl opacity-60">
                                <div className="w-full h-full bg-gradient-to-r from-[#007AFF] to-[#34C759]" />
                            </div>
                            
                            {/* Logo text */}
                            <motion.span 
                                className="relative text-5xl md:text-6xl font-bold font-display"
                                style={{
                                    background: 'linear-gradient(135deg, #007AFF, #34C759)',
                                    WebkitBackgroundClip: 'text',
                                    WebkitTextFillColor: 'transparent',
                                }}
                                animate={{
                                    textShadow: [
                                        "0 0 20px rgba(0,122,255,0.5)",
                                        "0 0 40px rgba(52,199,89,0.5)",
                                        "0 0 20px rgba(0,122,255,0.5)",
                                    ],
                                }}
                                transition={{ duration: 2, repeat: Infinity }}
                            >
                                actra
                            </motion.span>
                        </motion.div>

                        {/* Progress bar */}
                        <div className="w-48 h-1 bg-white/10 rounded-full overflow-hidden">
                            <motion.div
                                className="h-full bg-gradient-to-r from-[#007AFF] to-[#34C759] rounded-full"
                                initial={{ width: 0 }}
                                animate={{ width: `${Math.min(progress, 100)}%` }}
                                transition={{ duration: 0.2 }}
                            />
                        </div>

                        {/* Loading text */}
                        <motion.p
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ delay: 0.3 }}
                            className="mt-4 text-sm text-white/40 tracking-widest uppercase"
                        >
                            Loading experience
                        </motion.p>
                    </div>

                    {/* Animated lines */}
                    <div className="absolute inset-0 pointer-events-none">
                        {[...Array(5)].map((_, i) => (
                            <motion.div
                                key={i}
                                className="absolute h-px bg-gradient-to-r from-transparent via-white/10 to-transparent"
                                style={{
                                    top: `${20 + i * 20}%`,
                                    left: 0,
                                    right: 0,
                                }}
                                initial={{ scaleX: 0, opacity: 0 }}
                                animate={{ 
                                    scaleX: 1, 
                                    opacity: [0, 0.5, 0],
                                }}
                                transition={{ 
                                    duration: 2,
                                    delay: i * 0.2,
                                    repeat: Infinity,
                                    repeatDelay: 1,
                                }}
                            />
                        ))}
                    </div>
                </motion.div>
            )}
        </AnimatePresence>
    );
}



