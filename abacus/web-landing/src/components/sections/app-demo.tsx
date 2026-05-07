"use client";

import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { Reveal } from "@/components/ui/reveal";

export function AppDemo() {
    const containerRef = useRef<HTMLDivElement>(null);
    const { scrollYProgress } = useScroll({
        target: containerRef,
        offset: ["start end", "end start"],
    });

    const rotateX = useTransform(scrollYProgress, [0, 0.5, 1], [15, 0, -15]);
    const rotateY = useTransform(scrollYProgress, [0, 0.5, 1], [-10, 0, 10]);
    const scale = useTransform(scrollYProgress, [0, 0.5, 1], [0.9, 1, 0.9]);

    return (
        <section ref={containerRef} className="relative py-32 bg-gradient-to-b from-slate-950 to-black overflow-hidden">
            {/* Background glow */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-emerald-500/10 rounded-full blur-[150px]" />

            <div className="max-w-7xl mx-auto px-6">
                <Reveal>
                    <div className="text-center mb-16">
                        <h2 className="text-4xl md:text-5xl font-bold text-white mb-4">
                            Experience the{" "}
                            <span className="bg-gradient-to-r from-emerald-400 to-teal-400 bg-clip-text text-transparent">
                                Actra App
                            </span>
                        </h2>
                        <p className="text-lg text-white/50 max-w-2xl mx-auto">
                            A seamless mobile experience designed for athletes who demand the best
                        </p>
                    </div>
                </Reveal>

                {/* 3D Phone Mockup */}
                <div className="flex justify-center perspective-1000">
                    <motion.div
                        style={{
                            rotateX,
                            rotateY,
                            scale,
                            transformStyle: "preserve-3d",
                        }}
                        className="relative"
                    >
                        {/* Phone shadow */}
                        <div className="absolute -bottom-20 left-1/2 -translate-x-1/2 w-[250px] h-[40px] bg-black/50 rounded-full blur-2xl" />

                        {/* Phone container */}
                        <div className="relative w-[300px] md:w-[360px]">
                            {/* Phone frame */}
                            <div className="relative bg-gradient-to-b from-slate-700 to-slate-800 rounded-[3.5rem] p-3 shadow-2xl">
                                {/* Side buttons */}
                                <div className="absolute -left-1 top-32 w-1 h-12 bg-slate-700 rounded-l-lg" />
                                <div className="absolute -left-1 top-48 w-1 h-16 bg-slate-700 rounded-l-lg" />
                                <div className="absolute -right-1 top-40 w-1 h-16 bg-slate-700 rounded-r-lg" />

                                {/* Inner frame */}
                                <div className="bg-black rounded-[2.8rem] p-1">
                                    {/* Dynamic Island */}
                                    <div className="absolute top-6 left-1/2 -translate-x-1/2 w-28 h-7 bg-black rounded-full z-20 flex items-center justify-center gap-2">
                                        <div className="w-2 h-2 rounded-full bg-slate-800" />
                                        <div className="w-2 h-2 rounded-full bg-slate-800" />
                                    </div>

                                    {/* Screen */}
                                    <div className="relative rounded-[2.5rem] overflow-hidden bg-slate-900 aspect-[9/19.5]">
                                        {/* App content */}
                                        <div className="absolute inset-0 bg-gradient-to-b from-slate-800 to-slate-950">
                                            {/* Status bar */}
                                            <div className="flex items-center justify-between px-8 pt-14 pb-2 text-xs text-white/60">
                                                <span>9:41</span>
                                                <div className="flex items-center gap-1">
                                                    <span>●●●●</span>
                                                    <span>📶</span>
                                                    <span>🔋</span>
                                                </div>
                                            </div>

                                            {/* App content */}
                                            <div className="px-5 pt-4">
                                                {/* Header */}
                                                <div className="flex items-center justify-between mb-6">
                                                    <div>
                                                        <div className="text-xs text-white/40">Good morning</div>
                                                        <div className="text-lg font-bold text-white">Alex 👋</div>
                                                    </div>
                                                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-emerald-400 to-teal-500 flex items-center justify-center text-sm font-bold text-white">
                                                        A
                                                    </div>
                                                </div>

                                                {/* Search bar */}
                                                <div className="bg-white/5 rounded-2xl p-3 mb-6 flex items-center gap-3">
                                                    <span className="text-white/40">🔍</span>
                                                    <span className="text-sm text-white/40">Search venues, sports...</span>
                                                </div>

                                                {/* Hero banner */}
                                                <motion.div
                                                    animate={{ opacity: [0.5, 1, 0.5] }}
                                                    transition={{ repeat: Infinity, duration: 3 }}
                                                    className="relative h-32 bg-gradient-to-r from-emerald-500/20 to-teal-500/20 rounded-2xl mb-6 overflow-hidden"
                                                >
                                                    <div className="absolute inset-0 flex items-center justify-center">
                                                        <div className="text-center">
                                                            <div className="text-sm font-bold text-white">Weekend Tournament</div>
                                                            <div className="text-xs text-white/60">Join now →</div>
                                                        </div>
                                                    </div>
                                                    <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex gap-1">
                                                        <div className="w-4 h-1 rounded-full bg-white" />
                                                        <div className="w-1 h-1 rounded-full bg-white/40" />
                                                        <div className="w-1 h-1 rounded-full bg-white/40" />
                                                    </div>
                                                </motion.div>

                                                {/* Quick actions */}
                                                <div className="grid grid-cols-4 gap-3 mb-6">
                                                    {["⚽", "🎾", "🏀", "🏸"].map((emoji, i) => (
                                                        <motion.div
                                                            key={i}
                                                            whileHover={{ scale: 1.1 }}
                                                            className="aspect-square bg-white/5 rounded-2xl flex items-center justify-center text-xl"
                                                        >
                                                            {emoji}
                                                        </motion.div>
                                                    ))}
                                                </div>

                                                {/* Venue cards */}
                                                <div className="space-y-3">
                                                    {[
                                                        { name: "Sport Plaza", sport: "Tennis", price: "$25/hr" },
                                                        { name: "Champions Arena", sport: "Football", price: "$40/hr" },
                                                    ].map((venue, i) => (
                                                        <motion.div
                                                            key={i}
                                                            initial={{ opacity: 0, x: 20 }}
                                                            animate={{ opacity: 1, x: 0 }}
                                                            transition={{ delay: 0.5 + i * 0.2 }}
                                                            className="bg-white/5 rounded-2xl p-3 flex items-center gap-3"
                                                        >
                                                            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-emerald-400/20 to-teal-500/20 flex items-center justify-center">
                                                                {venue.sport === "Tennis" ? "🎾" : "⚽"}
                                                            </div>
                                                            <div className="flex-1">
                                                                <div className="text-sm font-medium text-white">{venue.name}</div>
                                                                <div className="text-xs text-white/40">{venue.sport}</div>
                                                            </div>
                                                            <div className="text-sm font-semibold text-emerald-400">{venue.price}</div>
                                                        </motion.div>
                                                    ))}
                                                </div>
                                            </div>

                                            {/* Bottom nav */}
                                            <div className="absolute bottom-0 left-0 right-0 h-20 bg-black/50 backdrop-blur-xl border-t border-white/5">
                                                <div className="flex items-center justify-around h-full px-4">
                                                    {["🏠", "🔍", "📅", "👤"].map((icon, i) => (
                                                        <div
                                                            key={i}
                                                            className={`w-12 h-12 rounded-full flex items-center justify-center ${i === 0 ? "bg-emerald-500/20" : ""
                                                                }`}
                                                        >
                                                            <span className="text-xl">{icon}</span>
                                                        </div>
                                                    ))}
                                                </div>
                                                {/* Home indicator */}
                                                <div className="absolute bottom-2 left-1/2 -translate-x-1/2 w-32 h-1 bg-white/20 rounded-full" />
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Reflection */}
                            <div className="absolute inset-0 bg-gradient-to-tr from-white/10 via-transparent to-transparent rounded-[3.5rem] pointer-events-none" />
                        </div>
                    </motion.div>
                </div>

                {/* App store buttons */}
                <Reveal delay={0.3}>
                    <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mt-16">
                        <motion.a
                            href="#"
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            className="flex items-center gap-3 px-6 py-3 bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl hover:bg-white/15 transition-colors"
                        >
                            <svg className="w-8 h-8 text-white" viewBox="0 0 24 24" fill="currentColor">
                                <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M13 3.5c.73-.83 1.94-1.46 2.94-1.5.13 1.17-.34 2.35-1.04 3.19-.69.85-1.83 1.51-2.95 1.42-.15-1.15.41-2.35 1.05-3.11z" />
                            </svg>
                            <div className="text-left">
                                <div className="text-[10px] text-white/60 uppercase tracking-wide">Download on the</div>
                                <div className="text-lg font-semibold text-white -mt-1">App Store</div>
                            </div>
                        </motion.a>

                        <motion.a
                            href="#"
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            className="flex items-center gap-3 px-6 py-3 bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl hover:bg-white/15 transition-colors"
                        >
                            <svg className="w-8 h-8 text-white" viewBox="0 0 24 24" fill="currentColor">
                                <path d="M3.609 1.814L13.792 12 3.61 22.186a.996.996 0 01-.61-.92V2.734a1 1 0 01.609-.92zm10.89 10.893l2.302 2.302-10.937 6.333 8.635-8.635zm3.199-3.198l2.807 1.626a1 1 0 010 1.73l-2.808 1.626L15.206 12l2.492-2.491zM5.864 2.658L16.8 8.99l-2.302 2.302-8.634-8.634z" />
                            </svg>
                            <div className="text-left">
                                <div className="text-[10px] text-white/60 uppercase tracking-wide">Get it on</div>
                                <div className="text-lg font-semibold text-white -mt-1">Google Play</div>
                            </div>
                        </motion.a>
                    </div>
                </Reveal>
            </div>
        </section>
    );
}
