"use client";

import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { Reveal } from "@/components/ui/reveal";
import { MapPin, Clock, CreditCard, Zap } from "lucide-react";

const steps = [
    {
        number: "01",
        title: "Find Your Venue",
        description: "Browse 100+ premium venues across Tashkent, Almaty, and other cities. Filter by sport, location, and amenities.",
        icon: MapPin,
        color: "from-emerald-400 to-teal-500",
    },
    {
        number: "02",
        title: "Select Time Slot",
        description: "View real-time availability and pick the perfect time. Dynamic pricing helps you find the best deals.",
        icon: Clock,
        color: "from-blue-400 to-cyan-500",
    },
    {
        number: "03",
        title: "Pay Securely",
        description: "Multiple payment options including cards, mobile wallets, and pay-on-arrival. All transactions are encrypted.",
        icon: CreditCard,
        color: "from-purple-400 to-pink-500",
    },
    {
        number: "04",
        title: "Play & Enjoy",
        description: "Show your QR code at the venue. Rate your experience and earn rewards for future bookings.",
        icon: Zap,
        color: "from-orange-400 to-yellow-500",
    },
];

export function HowItWorks() {
    const containerRef = useRef<HTMLDivElement>(null);
    const { scrollYProgress } = useScroll({
        target: containerRef,
        offset: ["start end", "end start"],
    });

    return (
        <section ref={containerRef} className="relative py-32 bg-slate-950 overflow-hidden">
            {/* Background elements */}
            <div className="absolute top-1/4 left-0 w-[600px] h-[600px] bg-emerald-500/5 rounded-full blur-[120px]" />
            <div className="absolute bottom-1/4 right-0 w-[500px] h-[500px] bg-blue-500/5 rounded-full blur-[100px]" />

            <div className="max-w-7xl mx-auto px-6">
                <Reveal>
                    <div className="text-center mb-20">
                        <h2 className="text-4xl md:text-5xl font-bold text-white mb-4">
                            How It{" "}
                            <span className="bg-gradient-to-r from-emerald-400 to-teal-400 bg-clip-text text-transparent">
                                Works
                            </span>
                        </h2>
                        <p className="text-lg text-white/50 max-w-2xl mx-auto">
                            From discovery to game day in just a few taps
                        </p>
                    </div>
                </Reveal>

                <div className="grid lg:grid-cols-2 gap-16 items-start">
                    {/* Left side - Sticky text steps */}
                    <div className="lg:sticky lg:top-24 space-y-8">
                        {steps.map((step, index) => (
                            <Reveal key={step.number} delay={index * 0.1}>
                                <motion.div
                                    className="flex gap-6 group cursor-pointer"
                                    whileHover={{ x: 10 }}
                                    transition={{ type: "spring", stiffness: 300, damping: 20 }}
                                >
                                    <div className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${step.color} p-0.5 flex-shrink-0`}>
                                        <div className="w-full h-full rounded-2xl bg-slate-950 flex items-center justify-center group-hover:bg-slate-900 transition-colors">
                                            <step.icon className="w-7 h-7 text-white" />
                                        </div>
                                    </div>
                                    <div>
                                        <div className="flex items-center gap-3 mb-2">
                                            <span className={`text-sm font-bold bg-gradient-to-r ${step.color} bg-clip-text text-transparent`}>
                                                {step.number}
                                            </span>
                                            <h3 className="text-xl font-bold text-white group-hover:text-emerald-400 transition-colors">
                                                {step.title}
                                            </h3>
                                        </div>
                                        <p className="text-white/50 leading-relaxed">
                                            {step.description}
                                        </p>
                                    </div>
                                </motion.div>
                            </Reveal>
                        ))}
                    </div>

                    {/* Right side - Phone mockup that scrolls */}
                    <div className="relative lg:mt-20">
                        <Reveal delay={0.3}>
                            <div className="relative mx-auto w-[280px] md:w-[320px]">
                                {/* Phone frame */}
                                <div className="relative bg-slate-800 rounded-[3rem] p-2 shadow-2xl shadow-black/50">
                                    {/* Dynamic Island */}
                                    <div className="absolute top-4 left-1/2 -translate-x-1/2 w-24 h-6 bg-black rounded-full z-20" />

                                    {/* Screen */}
                                    <div className="relative rounded-[2.5rem] overflow-hidden bg-slate-900">
                                        {/* Screen content with scroll effect */}
                                        <PhoneScreen scrollProgress={scrollYProgress} />
                                    </div>
                                </div>

                                {/* Glow effect */}
                                <div className="absolute inset-0 bg-gradient-to-r from-emerald-500/20 to-teal-500/20 blur-3xl -z-10 scale-150 opacity-50" />
                            </div>
                        </Reveal>
                    </div>
                </div>
            </div>
        </section>
    );
}

function PhoneScreen({ scrollProgress }: { scrollProgress: ReturnType<typeof useTransform<number, number>>['get'] extends () => infer R ? ReturnType<typeof useScroll>['scrollYProgress'] : never }) {
    const screen = useTransform(scrollProgress, [0.2, 0.4, 0.6, 0.8], [0, 1, 2, 3]);

    return (
        <div className="aspect-[9/19] relative">
            {/* Screen 1: Map View */}
            <motion.div
                style={{ opacity: useTransform(screen, (v) => (v < 0.5 ? 1 : 0)) }}
                className="absolute inset-0 p-4 pt-12"
            >
                <div className="h-full bg-gradient-to-b from-slate-800 to-slate-900 rounded-2xl p-4">
                    <div className="text-xs text-white/40 mb-2">📍 Tashkent</div>
                    <div className="text-lg font-bold text-white mb-4">Find Venues</div>

                    {/* Fake map */}
                    <div className="relative h-40 bg-slate-700/50 rounded-xl overflow-hidden mb-4">
                        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(16,185,129,0.3),transparent_70%)]" />
                        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-4 h-4 bg-emerald-500 rounded-full animate-pulse">
                            <div className="absolute inset-0 bg-emerald-500 rounded-full animate-ping opacity-50" />
                        </div>
                        <div className="absolute top-1/4 left-1/3 w-3 h-3 bg-blue-400 rounded-full" />
                        <div className="absolute top-2/3 right-1/4 w-3 h-3 bg-purple-400 rounded-full" />
                    </div>

                    <div className="space-y-2">
                        <div className="h-12 bg-white/5 rounded-lg" />
                        <div className="h-12 bg-white/5 rounded-lg" />
                    </div>
                </div>
            </motion.div>

            {/* Screen 2: Venue Profile */}
            <motion.div
                style={{ opacity: useTransform(screen, (v) => (v >= 0.5 && v < 1.5 ? 1 : 0)) }}
                className="absolute inset-0 p-4 pt-12"
            >
                <div className="h-full bg-gradient-to-b from-slate-800 to-slate-900 rounded-2xl overflow-hidden">
                    <div className="h-32 bg-gradient-to-br from-emerald-400/20 to-teal-500/20" />
                    <div className="p-4 -mt-8">
                        <div className="w-16 h-16 rounded-2xl bg-emerald-500 mb-3 flex items-center justify-center text-2xl">
                            🎾
                        </div>
                        <div className="text-lg font-bold text-white mb-1">Sport Plaza</div>
                        <div className="text-xs text-white/40 mb-4">Tennis • Padel • Basketball</div>

                        <div className="flex gap-2 mb-4">
                            <div className="px-3 py-1.5 bg-emerald-500/20 rounded-full text-xs text-emerald-400">Open Now</div>
                            <div className="px-3 py-1.5 bg-white/5 rounded-full text-xs text-white/60">4.8 ★</div>
                        </div>

                        <div className="h-10 bg-emerald-500 rounded-xl flex items-center justify-center text-sm font-semibold text-white">
                            Select Time
                        </div>
                    </div>
                </div>
            </motion.div>

            {/* Screen 3: Time Selection */}
            <motion.div
                style={{ opacity: useTransform(screen, (v) => (v >= 1.5 && v < 2.5 ? 1 : 0)) }}
                className="absolute inset-0 p-4 pt-12"
            >
                <div className="h-full bg-gradient-to-b from-slate-800 to-slate-900 rounded-2xl p-4">
                    <div className="text-lg font-bold text-white mb-4">Select Time</div>

                    <div className="space-y-3">
                        {["09:00", "10:00", "11:00", "12:00"].map((time, i) => (
                            <div
                                key={time}
                                className={`p-3 rounded-xl ${i === 1 ? "bg-emerald-500 text-white" : "bg-white/5 text-white/60"
                                    }`}
                            >
                                <div className="flex items-center justify-between">
                                    <span className="font-medium">{time} - {parseInt(time) + 1}:00</span>
                                    <span className="text-sm">{i === 1 ? "Selected" : "$25"}</span>
                                </div>
                            </div>
                        ))}
                    </div>

                    <div className="absolute bottom-4 left-4 right-4">
                        <div className="h-12 bg-gradient-to-r from-emerald-500 to-teal-500 rounded-xl flex items-center justify-center text-sm font-semibold text-white">
                            Continue to Payment
                        </div>
                    </div>
                </div>
            </motion.div>

            {/* Screen 4: Booking Success */}
            <motion.div
                style={{ opacity: useTransform(screen, (v) => (v >= 2.5 ? 1 : 0)) }}
                className="absolute inset-0 p-4 pt-12"
            >
                <div className="h-full bg-gradient-to-b from-slate-800 to-slate-900 rounded-2xl p-4 flex flex-col items-center justify-center text-center">
                    <motion.div
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        transition={{ type: "spring", damping: 10, stiffness: 100 }}
                        className="w-20 h-20 rounded-full bg-gradient-to-br from-emerald-400 to-teal-500 flex items-center justify-center mb-6"
                    >
                        <span className="text-4xl">✓</span>
                    </motion.div>
                    <div className="text-xl font-bold text-white mb-2">Booking Confirmed!</div>
                    <div className="text-sm text-white/50 mb-6">Sport Plaza • 10:00 AM</div>

                    {/* Fake QR Code */}
                    <div className="w-32 h-32 bg-white rounded-xl p-2 mb-4">
                        <div className="w-full h-full bg-[repeating-linear-gradient(45deg,#000_0px,#000_2px,transparent_2px,transparent_6px)] opacity-80" />
                    </div>
                    <div className="text-xs text-white/40">Show this QR at the venue</div>
                </div>
            </motion.div>
        </div>
    );
}
