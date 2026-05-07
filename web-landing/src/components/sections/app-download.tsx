"use client";

import { useRef } from "react";
import { motion, useInView, useScroll, useTransform } from "framer-motion";
import { Apple, Play, QrCode, Smartphone, Shield, Zap, Download } from "lucide-react";
import Image from "next/image";

const features = [
    {
        icon: Zap,
        title: "Lightning Fast",
        description: "Book courts in under 10 seconds",
    },
    {
        icon: Shield,
        title: "Secure Payments",
        description: "Bank-grade encryption",
    },
    {
        icon: Smartphone,
        title: "Works Offline",
        description: "View bookings without internet",
    },
];

export function AppDownload() {
    const ref = useRef<HTMLDivElement>(null);
    const isInView = useInView(ref, { once: true, margin: "-100px" });
    const { scrollYProgress } = useScroll({
        target: ref,
        offset: ["start end", "end start"],
    });

    const y = useTransform(scrollYProgress, [0, 1], [100, -100]);
    const rotate = useTransform(scrollYProgress, [0, 1], [-5, 5]);

    return (
        <section ref={ref} className="relative py-28 overflow-hidden" style={{ backgroundColor: 'var(--color-background-alt)' }}>
            {/* Mesh gradient */}
            <div className="absolute inset-0">
                <motion.div
                    className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] rounded-full blur-[200px] opacity-20"
                    style={{ background: 'linear-gradient(135deg, var(--mesh-blue), var(--mesh-green))' }}
                    animate={{
                        scale: [1, 1.1, 1],
                        rotate: [0, 180, 360],
                    }}
                    transition={{ duration: 30, repeat: Infinity, ease: "linear" }}
                />
            </div>

            {/* Top border gradient */}
            <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-[#007AFF]/30 to-transparent" />

            <div className="relative z-10 max-w-7xl mx-auto px-6">
                <div className="grid lg:grid-cols-2 gap-16 items-center">
                    {/* Left content */}
                    <motion.div
                        initial={{ opacity: 0, x: -50 }}
                        animate={isInView ? { opacity: 1, x: 0 } : {}}
                        transition={{ duration: 0.6 }}
                    >
                        <motion.div
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={isInView ? { opacity: 1, scale: 1 } : {}}
                            transition={{ delay: 0.1 }}
                            className="inline-flex items-center gap-2.5 px-5 py-2.5 rounded-full glass-card mb-6"
                        >
                            <Download className="w-4 h-4 text-[#007AFF]" />
                            <span className="text-sm font-medium text-white/80">Available on iOS & Android</span>
                        </motion.div>

                        <h2 className="text-h2 text-white mb-6">
                            Download{" "}
                            <span className="gradient-text">Actra</span>
                            <br />
                            Start Playing Today
                        </h2>

                        <p className="text-lg text-white/45 mb-10 max-w-lg leading-relaxed">
                            Join thousands of athletes across Uzbekistan. Book courts, find partners, and never miss a game again.
                        </p>

                        {/* App store buttons */}
                        <div className="flex flex-wrap gap-4 mb-10">
                            <motion.a
                                href="#"
                                whileHover={{ scale: 1.03, y: -2 }}
                                whileTap={{ scale: 0.98 }}
                                className="flex items-center gap-3 px-6 py-4 bg-white rounded-xl text-black hover:bg-white/90 transition-colors"
                                data-cursor-text="App Store"
                            >
                                <Apple className="w-7 h-7" />
                                <div className="text-left">
                                    <div className="text-[10px] uppercase tracking-wider opacity-60">Download on the</div>
                                    <div className="text-lg font-semibold -mt-0.5">App Store</div>
                                </div>
                            </motion.a>

                            <motion.a
                                href="#"
                                whileHover={{ scale: 1.03, y: -2 }}
                                whileTap={{ scale: 0.98 }}
                                className="flex items-center gap-3 px-6 py-4 bg-white rounded-xl text-black hover:bg-white/90 transition-colors"
                                data-cursor-text="Play Store"
                            >
                                <Play className="w-7 h-7 fill-current" />
                                <div className="text-left">
                                    <div className="text-[10px] uppercase tracking-wider opacity-60">Get it on</div>
                                    <div className="text-lg font-semibold -mt-0.5">Google Play</div>
                                </div>
                            </motion.a>
                        </div>

                        {/* Features */}
                        <div className="flex flex-wrap gap-6">
                            {features.map((feature, i) => (
                                <motion.div
                                    key={feature.title}
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={isInView ? { opacity: 1, y: 0 } : {}}
                                    transition={{ delay: 0.3 + i * 0.1 }}
                                    className="flex items-center gap-3"
                                >
                                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#007AFF]/20 to-[#34C759]/10 flex items-center justify-center">
                                        <feature.icon className="w-5 h-5 text-[#007AFF]" />
                                    </div>
                                    <div>
                                        <div className="text-sm font-semibold text-white">{feature.title}</div>
                                        <div className="text-xs text-white/40">{feature.description}</div>
                                    </div>
                                </motion.div>
                            ))}
                        </div>
                    </motion.div>

                    {/* Right side - Phone mockup */}
                    <motion.div
                        initial={{ opacity: 0, x: 50 }}
                        animate={isInView ? { opacity: 1, x: 0 } : {}}
                        transition={{ duration: 0.6, delay: 0.2 }}
                        className="relative flex justify-center lg:justify-end"
                        style={{ y, rotateZ: rotate }}
                    >
                        <div className="relative">
                            {/* Phone glow */}
                            <div className="absolute -inset-20 bg-gradient-to-br from-[#007AFF]/30 to-[#34C759]/20 rounded-full blur-[100px] opacity-50" />

                            {/* Phone frame */}
                            <motion.div
                                whileHover={{ rotateY: 5, rotateX: -5 }}
                                transition={{ type: "spring", stiffness: 200 }}
                                className="relative w-[280px] bg-gradient-to-b from-[#2a2a2c] to-[#1a1a1c] rounded-[3rem] p-2 shadow-2xl shadow-black/50"
                                style={{ transformStyle: "preserve-3d", perspective: "1000px" }}
                            >
                                {/* Side buttons */}
                                <div className="absolute -left-0.5 top-28 w-0.5 h-10 bg-[#3a3a3c] rounded-l" />
                                <div className="absolute -left-0.5 top-44 w-0.5 h-14 bg-[#3a3a3c] rounded-l" />
                                <div className="absolute -right-0.5 top-36 w-0.5 h-14 bg-[#3a3a3c] rounded-r" />

                                {/* Inner frame */}
                                <div className="bg-black rounded-[2.5rem] overflow-hidden">
                                    {/* Dynamic Island */}
                                    <div className="absolute top-4 left-1/2 -translate-x-1/2 w-24 h-7 bg-black rounded-full z-20 flex items-center justify-center gap-2">
                                        <div className="w-2 h-2 rounded-full bg-[#1a1a1c]" />
                                    </div>

                                    {/* Screen content */}
                                    <div className="relative h-[560px] bg-gradient-to-b from-[#1a1a1c] to-[#0f0f10] overflow-hidden">
                                        {/* Status bar */}
                                        <div className="flex items-center justify-between px-7 pt-3 text-[10px] text-white/60">
                                            <span>9:41</span>
                                            <div className="flex items-center gap-1">
                                                <span>●●●●</span>
                                                <span>📶</span>
                                                <span>🔋</span>
                                            </div>
                                        </div>

                                        {/* App content mockup */}
                                        <div className="p-4 pt-12">
                                            <div className="text-xs text-white/40 mb-1">📍 Tashkent</div>
                                            <div className="text-xl font-bold text-white mb-4 font-display">Good morning, Rustam!</div>

                                            {/* Quick actions */}
                                            <div className="flex gap-2 mb-6">
                                                <div className="flex-1 p-3 rounded-2xl bg-gradient-to-br from-[#007AFF]/20 to-[#007AFF]/5 border border-[#007AFF]/20">
                                                    <div className="text-2xl mb-1">🎾</div>
                                                    <div className="text-xs font-medium text-white">Tennis</div>
                                                </div>
                                                <div className="flex-1 p-3 rounded-2xl bg-white/[0.03] border border-white/5">
                                                    <div className="text-2xl mb-1">⚽</div>
                                                    <div className="text-xs font-medium text-white/60">Football</div>
                                                </div>
                                                <div className="flex-1 p-3 rounded-2xl bg-white/[0.03] border border-white/5">
                                                    <div className="text-2xl mb-1">🏀</div>
                                                    <div className="text-xs font-medium text-white/60">Basketball</div>
                                                </div>
                                            </div>

                                            {/* Featured venue */}
                                            <div className="p-4 rounded-2xl bg-gradient-to-br from-white/[0.05] to-white/[0.02] border border-white/5">
                                                <div className="flex items-center gap-3 mb-3">
                                                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#007AFF] to-[#34C759] flex items-center justify-center text-xl">
                                                        🎾
                                                    </div>
                                                    <div>
                                                        <div className="text-sm font-semibold text-white">Sport Plaza</div>
                                                        <div className="text-xs text-white/40">2 courts available</div>
                                                    </div>
                                                </div>
                                                <div className="h-9 bg-gradient-to-r from-[#007AFF] to-[#34C759] rounded-xl flex items-center justify-center text-xs font-semibold text-white">
                                                    Book Now
                                                </div>
                                            </div>

                                            {/* Upcoming booking */}
                                            <div className="mt-4 p-4 rounded-2xl bg-[#34C759]/10 border border-[#34C759]/20">
                                                <div className="flex items-center justify-between mb-2">
                                                    <span className="text-xs font-medium text-[#34C759]">Upcoming</span>
                                                    <span className="text-xs text-white/40">Tomorrow</span>
                                                </div>
                                                <div className="text-sm font-semibold text-white">Tennis at 10:00 AM</div>
                                                <div className="text-xs text-white/40">FitZone Arena • Court 3</div>
                                            </div>
                                        </div>

                                        {/* Bottom nav */}
                                        <div className="absolute bottom-0 left-0 right-0 h-16 bg-black/80 backdrop-blur-xl border-t border-white/5">
                                            <div className="flex items-center justify-around h-full px-4">
                                                {["🏠", "🔍", "📅", "👤"].map((icon, i) => (
                                                    <div
                                                        key={i}
                                                        className={`w-10 h-10 rounded-full flex items-center justify-center ${i === 0 ? "bg-[#007AFF]/20" : ""}`}
                                                    >
                                                        <span className="text-lg">{icon}</span>
                                                    </div>
                                                ))}
                                            </div>
                                            {/* Home indicator */}
                                            <div className="absolute bottom-1.5 left-1/2 -translate-x-1/2 w-28 h-1 bg-white/20 rounded-full" />
                                        </div>
                                    </div>
                                </div>

                                {/* Phone reflection */}
                                <div className="absolute inset-0 bg-gradient-to-tr from-white/10 via-transparent to-transparent rounded-[3rem] pointer-events-none" />
                            </motion.div>

                            {/* QR Code floating card */}
                            <motion.div
                                initial={{ opacity: 0, scale: 0.8, x: 20 }}
                                animate={isInView ? { opacity: 1, scale: 1, x: 0 } : {}}
                                transition={{ delay: 0.5, type: "spring" }}
                                whileHover={{ scale: 1.05, rotate: -5 }}
                                className="absolute -left-24 bottom-20 p-4 rounded-2xl bg-white shadow-xl shadow-black/20"
                            >
                                <div className="text-center mb-2">
                                    <div className="text-[10px] font-medium text-gray-500 uppercase tracking-wider">Scan to</div>
                                    <div className="text-sm font-bold text-gray-900">Download</div>
                                </div>
                                <div className="w-24 h-24 bg-gray-100 rounded-xl p-2">
                                    {/* Fake QR code pattern */}
                                    <div className="w-full h-full grid grid-cols-7 gap-0.5">
                                        {Array(49).fill(0).map((_, i) => {
                                            const isCorner = (i < 14 && i % 7 < 2) || (i >= 35 && i % 7 < 2) || (i < 14 && i % 7 >= 5);
                                            return (
                                                <div 
                                                    key={i} 
                                                    className={`rounded-sm ${
                                                        isCorner || Math.random() > 0.5 ? 'bg-gray-900' : 'bg-gray-100'
                                                    }`} 
                                                />
                                            );
                                        })}
                                    </div>
                                </div>
                            </motion.div>
                        </div>
                    </motion.div>
                </div>
            </div>
        </section>
    );
}



