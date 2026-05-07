"use client";

import { useRef } from "react";
import { motion, useScroll, useTransform, useSpring } from "framer-motion";
import { MapPin, Clock, CreditCard, Check, ChevronRight, Star } from "lucide-react";

const steps = [
    {
        number: "01",
        title: "Find Your Venue",
        description: "Browse 100+ premium venues across Tashkent and major cities. Filter by sport, location, amenities, and price.",
        icon: MapPin,
        color: "from-[#007AFF] to-[#4DA3FF]",
    },
    {
        number: "02",
        title: "Select Time Slot",
        description: "View real-time availability and pick the perfect time. Dynamic pricing helps you find the best deals.",
        icon: Clock,
        color: "from-[#34C759] to-[#6DD58C]",
    },
    {
        number: "03",
        title: "Pay Securely",
        description: "Multiple payment options including cards, mobile wallets, and pay-on-arrival. All transactions encrypted.",
        icon: CreditCard,
        color: "from-purple-500 to-purple-400",
    },
    {
        number: "04",
        title: "Play & Enjoy",
        description: "Show your QR code at the venue. Rate your experience and earn rewards for future bookings.",
        icon: Check,
        color: "from-orange-500 to-yellow-500",
    },
];

// Phone screen content components
function MapScreen() {
    return (
        <div className="h-full bg-gradient-to-b from-[#1a1a1c] to-[#0f0f10] p-4 pt-14">
            <div className="text-xs text-white/40 mb-2">📍 Tashkent</div>
            <div className="text-lg font-bold text-white mb-4 font-display">Find Venues</div>

            {/* Fake map */}
            <div className="relative h-36 bg-[#1a1a1c] rounded-2xl overflow-hidden mb-4 border border-white/5">
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(0,122,255,0.2),transparent_70%)]" />
                <div className="absolute inset-0 grid-pattern opacity-30" />
                <motion.div
                    animate={{ scale: [1, 1.2, 1] }}
                    transition={{ repeat: Infinity, duration: 2 }}
                    className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-5 h-5 bg-[#007AFF] rounded-full shadow-lg shadow-[#007AFF]/50"
                >
                    <div className="absolute inset-0 bg-[#007AFF] rounded-full animate-ping opacity-50" />
                </motion.div>
                <div className="absolute top-1/4 left-1/3 w-3 h-3 bg-[#34C759] rounded-full shadow-md" />
                <div className="absolute top-2/3 right-1/4 w-3 h-3 bg-purple-500 rounded-full shadow-md" />
                <div className="absolute bottom-1/4 left-1/4 w-3 h-3 bg-orange-500 rounded-full shadow-md" />
            </div>

            <div className="space-y-2">
                {["Sport Plaza - Tennis", "FitZone Arena"].map((name, i) => (
                    <motion.div
                        key={name}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.3 + i * 0.1 }}
                        className="flex items-center gap-3 p-3 rounded-xl bg-white/[0.03] border border-white/5"
                    >
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#007AFF]/20 to-[#007AFF]/5 flex items-center justify-center text-lg">
                            🎾
                        </div>
                        <div className="flex-1">
                            <div className="text-sm font-medium text-white">{name}</div>
                            <div className="text-xs text-white/40">0.8 km away</div>
                        </div>
                        <ChevronRight className="w-4 h-4 text-white/30" />
                    </motion.div>
                ))}
            </div>
        </div>
    );
}

function VenueScreen() {
    return (
        <div className="h-full bg-gradient-to-b from-[#1a1a1c] to-[#0f0f10] overflow-hidden">
            <div className="h-28 bg-gradient-to-br from-[#007AFF]/30 to-[#34C759]/20 relative">
                <div className="absolute inset-0 bg-[url('data:image/svg+xml,...')] opacity-20" />
            </div>
            <div className="p-4 -mt-6">
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#007AFF] to-[#34C759] mb-3 flex items-center justify-center text-2xl shadow-lg shadow-[#007AFF]/30">
                    🎾
                </div>
                <div className="text-lg font-bold text-white mb-1 font-display">Sport Plaza</div>
                <div className="text-xs text-white/40 mb-3">Tennis • Padel • Basketball</div>

                <div className="flex gap-2 mb-4">
                    <div className="px-3 py-1.5 bg-[#34C759]/20 rounded-full text-xs font-medium text-[#34C759]">Open Now</div>
                    <div className="px-3 py-1.5 bg-white/5 rounded-full text-xs text-white/60 flex items-center gap-1">
                        <Star className="w-3 h-3 text-yellow-400 fill-yellow-400" /> 4.8
                    </div>
                </div>

                <motion.button
                    whileTap={{ scale: 0.98 }}
                    className="w-full h-11 bg-gradient-to-r from-[#007AFF] to-[#34C759] rounded-xl flex items-center justify-center text-sm font-semibold text-white shadow-lg shadow-[#007AFF]/30"
                >
                    Select Time
                </motion.button>
            </div>
        </div>
    );
}

function BookingScreen() {
    return (
        <div className="h-full bg-gradient-to-b from-[#1a1a1c] to-[#0f0f10] p-4 pt-14">
            <div className="text-lg font-bold text-white mb-4 font-display">Select Time</div>

            <div className="space-y-2">
                {["09:00", "10:00", "11:00", "12:00"].map((time, i) => (
                    <motion.div
                        key={time}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.1 }}
                        className={`p-3.5 rounded-xl transition-all ${i === 1
                                ? "bg-gradient-to-r from-[#007AFF] to-[#34C759] text-white shadow-lg shadow-[#007AFF]/30"
                                : "bg-white/[0.03] border border-white/5 text-white/60"
                            }`}
                    >
                        <div className="flex items-center justify-between">
                            <span className="font-medium text-sm">{time} - {parseInt(time) + 1}:00</span>
                            <span className="text-sm">{i === 1 ? "Selected" : "$25"}</span>
                        </div>
                    </motion.div>
                ))}
            </div>

            <motion.button
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
                className="absolute bottom-20 left-4 right-4 h-12 bg-gradient-to-r from-[#007AFF] to-[#34C759] rounded-xl flex items-center justify-center text-sm font-semibold text-white shadow-lg shadow-[#007AFF]/30"
            >
                Continue to Payment
            </motion.button>
        </div>
    );
}

function SuccessScreen() {
    return (
        <div className="h-full bg-gradient-to-b from-[#1a1a1c] to-[#0f0f10] p-4 pt-14 flex flex-col items-center justify-center text-center">
            <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", damping: 10, stiffness: 100 }}
                className="w-20 h-20 rounded-full bg-gradient-to-br from-[#34C759] to-[#007AFF] flex items-center justify-center mb-6 shadow-lg shadow-[#34C759]/40"
            >
                <Check className="w-10 h-10 text-white" />
            </motion.div>
            <div className="text-xl font-bold text-white mb-2 font-display">Booking Confirmed!</div>
            <div className="text-sm text-white/50 mb-6">Sport Plaza • 10:00 AM</div>

            {/* Fake QR Code */}
            <div className="w-28 h-28 bg-white rounded-xl p-2 mb-3">
                <div className="w-full h-full grid grid-cols-5 gap-0.5">
                    {Array(25).fill(0).map((_, i) => (
                        <div key={i} className={`${Math.random() > 0.5 ? 'bg-black' : 'bg-white'} rounded-sm`} />
                    ))}
                </div>
            </div>
            <div className="text-xs text-white/35">Show this QR at the venue</div>
        </div>
    );
}

export function StickyPhone() {
    const containerRef = useRef<HTMLDivElement>(null);
    const { scrollYProgress } = useScroll({
        target: containerRef,
        offset: ["start start", "end end"],
    });

    // Smooth spring for scroll progress
    const smoothProgress = useSpring(scrollYProgress, { damping: 30, stiffness: 100 });

    // Phone rotation based on scroll
    const rotateY = useTransform(smoothProgress, [0, 1], [10, -10]);
    const rotateX = useTransform(smoothProgress, [0, 0.5, 1], [5, 0, -5]);

    // Screen content switching
    const screenIndex = useTransform(scrollYProgress, [0, 0.25, 0.5, 0.75, 1], [0, 1, 2, 3, 3]);

    return (
        <section ref={containerRef} className="relative min-h-[300vh]" style={{ backgroundColor: 'var(--color-background)' }}>
            {/* Mesh gradient accents */}
            <div className="fixed top-1/4 left-[10%] w-[500px] h-[500px] rounded-full blur-[150px] opacity-15 pointer-events-none" style={{ background: 'var(--mesh-blue)' }} />
            <div className="fixed bottom-1/4 right-[10%] w-[400px] h-[400px] rounded-full blur-[120px] opacity-12 pointer-events-none" style={{ background: 'var(--mesh-green)' }} />

            <div className="sticky top-0 min-h-screen flex items-center">
                <div className="max-w-7xl mx-auto px-6 py-20 grid lg:grid-cols-2 gap-16 items-center w-full">
                    {/* Left side - Steps */}
                    <div className="space-y-8">
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.6 }}
                        >
                            <h2 className="text-h2 text-white mb-4">
                                How It{" "}
                                <span className="gradient-text">Works</span>
                            </h2>
                            <p className="text-lg text-white/45 max-w-md">
                                From discovery to game day in just a few taps
                            </p>
                        </motion.div>

                        <div className="space-y-6">
                            {steps.map((step, index) => (
                                <motion.div
                                    key={step.number}
                                    initial={{ opacity: 0, x: -30 }}
                                    whileInView={{ opacity: 1, x: 0 }}
                                    viewport={{ once: true }}
                                    transition={{ duration: 0.5, delay: index * 0.1 }}
                                    whileHover={{ x: 10 }}
                                    className="flex gap-5 group cursor-pointer"
                                >
                                    <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${step.color} p-0.5 flex-shrink-0 shadow-lg`}>
                                        <div className="w-full h-full rounded-2xl flex items-center justify-center group-hover:bg-transparent transition-all" style={{ backgroundColor: 'var(--color-background)' }}>
                                            <step.icon className="w-6 h-6 text-white" />
                                        </div>
                                    </div>
                                    <div>
                                        <div className="flex items-center gap-3 mb-1.5">
                                            <span className={`text-sm font-bold bg-gradient-to-r ${step.color} bg-clip-text text-transparent`}>
                                                {step.number}
                                            </span>
                                            <h3 className="text-lg font-bold text-white group-hover:text-[#007AFF] transition-colors font-display">
                                                {step.title}
                                            </h3>
                                        </div>
                                        <p className="text-sm text-white/45 leading-relaxed max-w-sm">
                                            {step.description}
                                        </p>
                                    </div>
                                </motion.div>
                            ))}
                        </div>
                    </div>

                    {/* Right side - Sticky Phone */}
                    <div className="hidden lg:flex justify-center perspective-2000">
                        <motion.div
                            style={{
                                rotateY,
                                rotateX,
                                transformStyle: "preserve-3d",
                            }}
                            className="relative"
                        >
                            {/* Phone shadow */}
                            <div className="absolute -bottom-10 left-1/2 -translate-x-1/2 w-[200px] h-[30px] bg-black/40 rounded-full blur-2xl" />

                            {/* Phone frame */}
                            <div className="relative w-[280px] bg-gradient-to-b from-[#2a2a2c] to-[#1a1a1c] rounded-[3rem] p-2 shadow-2xl shadow-black/50">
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

                                    {/* Screen */}
                                    <div className="relative h-[560px] overflow-hidden">
                                        {/* Status bar */}
                                        <div className="absolute top-0 left-0 right-0 flex items-center justify-between px-7 pt-3 text-[10px] text-white/60 z-10">
                                            <span>9:41</span>
                                            <div className="flex items-center gap-1">
                                                <span>●●●●</span>
                                                <span>📶</span>
                                                <span>🔋</span>
                                            </div>
                                        </div>

                                        {/* Screen content with transitions */}
                                        <motion.div
                                            className="absolute inset-0"
                                            style={{ opacity: useTransform(screenIndex, v => v < 0.5 ? 1 : 0) }}
                                        >
                                            <MapScreen />
                                        </motion.div>
                                        <motion.div
                                            className="absolute inset-0"
                                            style={{ opacity: useTransform(screenIndex, v => (v >= 0.5 && v < 1.5) ? 1 : 0) }}
                                        >
                                            <VenueScreen />
                                        </motion.div>
                                        <motion.div
                                            className="absolute inset-0"
                                            style={{ opacity: useTransform(screenIndex, v => (v >= 1.5 && v < 2.5) ? 1 : 0) }}
                                        >
                                            <BookingScreen />
                                        </motion.div>
                                        <motion.div
                                            className="absolute inset-0"
                                            style={{ opacity: useTransform(screenIndex, v => v >= 2.5 ? 1 : 0) }}
                                        >
                                            <SuccessScreen />
                                        </motion.div>

                                        {/* Bottom nav */}
                                        <div className="absolute bottom-0 left-0 right-0 h-16 bg-black/80 backdrop-blur-xl border-t border-white/5">
                                            <div className="flex items-center justify-around h-full px-4">
                                                {["🏠", "🔍", "📅", "👤"].map((icon, i) => (
                                                    <div
                                                        key={i}
                                                        className={`w-10 h-10 rounded-full flex items-center justify-center ${i === 0 ? "bg-[#007AFF]/20" : ""
                                                            }`}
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
                            </div>

                            {/* Phone reflection */}
                            <div className="absolute inset-0 bg-gradient-to-tr from-white/5 via-transparent to-transparent rounded-[3rem] pointer-events-none" />
                        </motion.div>
                    </div>
                </div>
            </div>
        </section>
    );
}
