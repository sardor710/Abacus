"use client";

import { useRef, useEffect, useState } from "react";
import { motion, useInView, useSpring, useMotionValue } from "framer-motion";
import { MapPin, Users, Calendar, Trophy } from "lucide-react";

const stats = [
    {
        icon: MapPin,
        value: 100,
        suffix: "+",
        label: "Premium Venues",
        color: "from-[#007AFF] to-[#4DA3FF]",
        shadowColor: "shadow-[#007AFF]/20",
    },
    {
        icon: Users,
        value: 5000,
        suffix: "+",
        label: "Active Athletes",
        color: "from-[#34C759] to-[#6DD58C]",
        shadowColor: "shadow-[#34C759]/20",
    },
    {
        icon: Calendar,
        value: 50,
        suffix: "+",
        label: "Weekly Events",
        color: "from-purple-500 to-purple-400",
        shadowColor: "shadow-purple-500/20",
    },
    {
        icon: Trophy,
        value: 25,
        suffix: "+",
        label: "Partner Brands",
        color: "from-orange-500 to-yellow-500",
        shadowColor: "shadow-orange-500/20",
    },
];

function AnimatedCounter({ value, inView }: { value: number; inView: boolean }) {
    const motionValue = useMotionValue(0);
    const springValue = useSpring(motionValue, {
        damping: 40,
        stiffness: 100,
        mass: 1
    });
    const [displayValue, setDisplayValue] = useState(0);

    useEffect(() => {
        if (inView) {
            motionValue.set(value);
        }
    }, [inView, value, motionValue]);

    useEffect(() => {
        const unsubscribe = springValue.on("change", (latest) => {
            setDisplayValue(Math.floor(latest));
        });
        return unsubscribe;
    }, [springValue]);

    return <>{displayValue.toLocaleString()}</>;
}

export function Stats() {
    const ref = useRef<HTMLDivElement>(null);
    const isInView = useInView(ref, { once: true, margin: "-100px" });

    return (
        <section ref={ref} className="relative py-20 overflow-hidden">
            {/* Mesh gradient background */}
            <div className="absolute inset-0" style={{ backgroundColor: 'var(--color-background-alt)' }} />
            <div className="absolute inset-0">
                <div className="absolute top-0 left-1/4 w-[500px] h-[300px] rounded-full blur-[100px] opacity-30" style={{ background: 'var(--mesh-blue)' }} />
                <div className="absolute bottom-0 right-1/3 w-[400px] h-[250px] rounded-full blur-[80px] opacity-25" style={{ background: 'var(--mesh-green)' }} />
            </div>

            {/* Subtle top/bottom borders */}
            <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-white/10 to-transparent" />
            <div className="absolute bottom-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-white/10 to-transparent" />

            <div className="relative z-10 max-w-7xl mx-auto px-6">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-8 md:gap-4">
                    {stats.map((stat, index) => (
                        <motion.div
                            key={stat.label}
                            initial={{ opacity: 0, y: 40, scale: 0.95 }}
                            animate={isInView ? { opacity: 1, y: 0, scale: 1 } : {}}
                            transition={{
                                duration: 0.6,
                                delay: index * 0.15,
                                type: "spring",
                                damping: 20,
                                stiffness: 100
                            }}
                            className="flex flex-col items-center text-center group"
                        >
                            {/* Icon container with glow */}
                            <motion.div
                                className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${stat.color} p-0.5 mb-5 ${stat.shadowColor} shadow-lg`}
                                whileHover={{ scale: 1.05, rotate: 5 }}
                                transition={{ type: "spring", stiffness: 400 }}
                            >
                                <div className="w-full h-full rounded-2xl flex items-center justify-center" style={{ backgroundColor: 'var(--color-background-alt)' }}>
                                    <stat.icon className="w-7 h-7 text-white" />
                                </div>
                            </motion.div>

                            {/* Counter */}
                            <div className="text-h3 text-white mb-2 font-display">
                                <AnimatedCounter value={stat.value} inView={isInView} />
                                <span className="gradient-text">{stat.suffix}</span>
                            </div>

                            {/* Label */}
                            <p className="text-sm text-white/45 font-medium">{stat.label}</p>
                        </motion.div>
                    ))}
                </div>
            </div>
        </section>
    );
}
