"use client";

import { useRef, useState, useCallback } from "react";
import { motion, useMotionValue, useSpring, useTransform, useInView } from "framer-motion";
import { Calendar, Users, Trophy, Clock, MapPin, Star, Zap } from "lucide-react";
import { cn } from "@/lib/utils";

interface BentoCardProps {
    className?: string;
    children: React.ReactNode;
    gradient?: string;
}

function BentoCard({ className, children, gradient = "from-[#007AFF]/10 to-transparent" }: BentoCardProps) {
    const ref = useRef<HTMLDivElement>(null);
    const [hovering, setHovering] = useState(false);
    const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });

    const x = useMotionValue(0);
    const y = useMotionValue(0);

    const springConfig = { damping: 25, stiffness: 200 };
    const xSpring = useSpring(x, springConfig);
    const ySpring = useSpring(y, springConfig);

    const rotateX = useTransform(ySpring, [-0.5, 0.5], ["4deg", "-4deg"]);
    const rotateY = useTransform(xSpring, [-0.5, 0.5], ["-4deg", "4deg"]);

    const handleMouseMove = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
        if (!ref.current) return;
        const rect = ref.current.getBoundingClientRect();
        const width = rect.width;
        const height = rect.height;
        const mouseX = e.clientX - rect.left;
        const mouseY = e.clientY - rect.top;
        x.set(mouseX / width - 0.5);
        y.set(mouseY / height - 0.5);
        setMousePosition({ x: mouseX, y: mouseY });
    }, [x, y]);

    const handleMouseLeave = () => {
        x.set(0);
        y.set(0);
        setHovering(false);
    };

    return (
        <motion.div
            ref={ref}
            onMouseMove={handleMouseMove}
            onMouseEnter={() => setHovering(true)}
            onMouseLeave={handleMouseLeave}
            style={{
                rotateX,
                rotateY,
                transformStyle: "preserve-3d",
            }}
            className={cn(
                "relative rounded-3xl overflow-hidden transition-all duration-500",
                "bg-gradient-to-br from-white/[0.04] to-white/[0.01]",
                "backdrop-blur-xl border border-white/[0.08]",
                "p-6 md:p-8",
                hovering && "border-white/15 shadow-2xl shadow-[#007AFF]/5",
                className
            )}
        >
            {/* Spotlight effect following cursor */}
            <motion.div
                className="absolute pointer-events-none"
                style={{
                    width: 350,
                    height: 350,
                    left: mousePosition.x - 175,
                    top: mousePosition.y - 175,
                    background: `radial-gradient(circle, rgba(0, 122, 255, 0.12) 0%, transparent 70%)`,
                    opacity: hovering ? 1 : 0,
                }}
                transition={{ duration: 0.2 }}
            />

            {/* Gradient overlay on hover */}
            <motion.div
                className={`absolute inset-0 bg-gradient-to-br ${gradient} opacity-0 transition-opacity duration-500`}
                style={{ opacity: hovering ? 1 : 0 }}
            />

            {/* Inner glow border */}
            <div className="absolute inset-0 rounded-3xl opacity-0 hover:opacity-100 transition-opacity duration-500 pointer-events-none"
                style={{ boxShadow: 'inset 0 0 0 1px rgba(255,255,255,0.1)' }}
            />

            <div className="relative z-10" style={{ transform: "translateZ(30px)" }}>
                {children}
            </div>
        </motion.div>
    );
}

// Time slot animation component
function TimeSlotPicker() {
    const slots = ["09:00", "10:00", "11:00", "12:00", "13:00"];
    const [selected, setSelected] = useState(2);

    return (
        <div className="flex gap-2 mt-6 flex-wrap">
            {slots.map((slot, i) => (
                <motion.button
                    key={slot}
                    onClick={() => setSelected(i)}
                    whileHover={{ scale: 1.05, y: -2 }}
                    whileTap={{ scale: 0.95 }}
                    className={cn(
                        "px-4 py-2.5 rounded-xl text-sm font-medium transition-all duration-300",
                        selected === i
                            ? "bg-gradient-to-r from-[#007AFF] to-[#34C759] text-white shadow-lg shadow-[#007AFF]/30"
                            : "bg-white/[0.05] text-white/60 hover:bg-white/[0.08] border border-white/[0.06]"
                    )}
                >
                    {slot}
                </motion.button>
            ))}
        </div>
    );
}

// Infinite marquee for partner logos
function PartnerMarquee() {
    const partners = [
        "Hilton Gym", "Sport Plaza", "Mega Tennis", "FitZone", "Active Life",
        "Pro Courts", "Champions Arena", "Elite Sports", "Victory Club", "Power Gym"
    ];

    return (
        <div className="relative overflow-hidden mt-6 py-2">
            <div className="absolute left-0 top-0 bottom-0 w-16 bg-gradient-to-r from-[#111113] to-transparent z-10" />
            <div className="absolute right-0 top-0 bottom-0 w-16 bg-gradient-to-l from-[#111113] to-transparent z-10" />
            <motion.div
                animate={{ x: [0, -1200] }}
                transition={{ repeat: Infinity, duration: 25, ease: "linear" }}
                className="flex gap-6 items-center"
            >
                {[...partners, ...partners, ...partners].map((partner, i) => (
                    <div
                        key={i}
                        className="flex-shrink-0 px-5 py-2.5 glass-card text-white/50 text-sm whitespace-nowrap font-medium"
                    >
                        {partner}
                    </div>
                ))}
            </motion.div>
        </div>
    );
}

// Tournament bracket visual
function TournamentBracket() {
    return (
        <div className="flex items-center justify-center gap-3 mt-6">
            <div className="flex flex-col gap-2">
                <motion.div
                    whileHover={{ scale: 1.05 }}
                    className="px-3 py-2 bg-[#007AFF]/20 border border-[#007AFF]/30 rounded-lg text-xs font-medium text-[#007AFF]"
                >
                    Team Alpha
                </motion.div>
                <div className="px-3 py-2 bg-white/5 rounded-lg text-xs text-white/40">
                    Team Beta
                </div>
            </div>
            <div className="w-6 h-px bg-gradient-to-r from-white/20 to-[#34C759]/50" />
            <motion.div
                whileHover={{ scale: 1.1, rotate: 5 }}
                className="w-10 h-10 rounded-full bg-gradient-to-br from-[#007AFF] to-[#34C759] flex items-center justify-center shadow-lg shadow-[#007AFF]/30"
            >
                <Trophy className="w-5 h-5 text-white" />
            </motion.div>
            <div className="w-6 h-px bg-gradient-to-l from-white/20 to-[#34C759]/50" />
            <div className="flex flex-col gap-2">
                <div className="px-3 py-2 bg-white/5 rounded-lg text-xs text-white/40">
                    Team Gamma
                </div>
                <motion.div
                    whileHover={{ scale: 1.05 }}
                    className="px-3 py-2 bg-[#34C759]/20 border border-[#34C759]/30 rounded-lg text-xs font-medium text-[#34C759]"
                >
                    Team Delta
                </motion.div>
            </div>
        </div>
    );
}

const cardVariants = {
    hidden: { opacity: 0, y: 60, scale: 0.95 },
    visible: (i: number) => ({
        opacity: 1,
        y: 0,
        scale: 1,
        transition: {
            delay: i * 0.1,
            duration: 0.6,
            type: "spring" as const,
            damping: 20,
            stiffness: 100,
        },
    }),
};

export function BentoGrid() {
    const ref = useRef<HTMLDivElement>(null);
    const isInView = useInView(ref, { once: true, margin: "-100px" });

    return (
        <section className="relative py-28" style={{ backgroundColor: 'var(--color-background)' }}>
            {/* Mesh gradient accents */}
            <div className="absolute top-0 right-1/4 w-[600px] h-[400px] rounded-full blur-[120px] opacity-20" style={{ background: 'var(--mesh-blue)' }} />
            <div className="absolute bottom-0 left-1/3 w-[500px] h-[350px] rounded-full blur-[100px] opacity-15" style={{ background: 'var(--mesh-green)' }} />

            <div className="max-w-7xl mx-auto px-6" ref={ref}>
                {/* Section header */}
                <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    animate={isInView ? { opacity: 1, y: 0 } : {}}
                    transition={{ duration: 0.6 }}
                    className="text-center mb-16"
                >
                    <h2 className="text-h2 text-white mb-5">
                        Everything You Need to{" "}
                        <span className="gradient-text">Play & Win</span>
                    </h2>
                    <p className="text-lg text-white/45 max-w-2xl mx-auto">
                        From finding the perfect court to competing in tournaments, Actra has you covered.
                    </p>
                </motion.div>

                {/* Bento grid with aspect ratios */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                    {/* Booking Card - Large */}
                    <motion.div
                        custom={0}
                        variants={cardVariants}
                        initial="hidden"
                        animate={isInView ? "visible" : "hidden"}
                        className="md:col-span-2 lg:col-span-2"
                    >
                        <BentoCard className="aspect-auto md:aspect-video lg:aspect-auto" gradient="from-[#007AFF]/15 to-transparent">
                            <div className="flex items-start justify-between">
                                <div>
                                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#007AFF] to-[#34C759] flex items-center justify-center mb-5 shadow-lg shadow-[#007AFF]/25">
                                        <Calendar className="w-7 h-7 text-white" />
                                    </div>
                                    <h3 className="text-h3 text-white mb-3">Smart Booking</h3>
                                    <p className="text-white/45 max-w-md leading-relaxed">
                                        Book any court in seconds. Dynamic pricing, real-time availability, and instant confirmation.
                                    </p>
                                </div>
                                <div className="hidden lg:block text-right">
                                    <div className="text-4xl font-bold gradient-text font-display">98%</div>
                                    <div className="text-sm text-white/35 mt-1">Booking Rate</div>
                                </div>
                            </div>
                            <TimeSlotPicker />
                        </BentoCard>
                    </motion.div>

                    {/* Find Partners Card */}
                    <motion.div
                        custom={1}
                        variants={cardVariants}
                        initial="hidden"
                        animate={isInView ? "visible" : "hidden"}
                        className="row-span-2"
                    >
                        <BentoCard className="h-full" gradient="from-[#34C759]/15 to-transparent">
                            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#34C759] to-cyan-500 flex items-center justify-center mb-5 shadow-lg shadow-[#34C759]/25">
                                <Users className="w-7 h-7 text-white" />
                            </div>
                            <h3 className="text-xl font-bold text-white mb-2 font-display">Find Partners</h3>
                            <p className="text-white/45 text-sm mb-5 leading-relaxed">
                                Match with players of your skill level. Build your sports community.
                            </p>

                            <div className="space-y-3">
                                {[
                                    { name: "Alex K.", skill: "Pro", sport: "Tennis", rating: 4.9, color: "from-[#007AFF] to-blue-400" },
                                    { name: "Maria S.", skill: "Intermediate", sport: "Padel", rating: 4.7, color: "from-[#34C759] to-emerald-400" },
                                    { name: "John D.", skill: "Advanced", sport: "Football", rating: 4.8, color: "from-purple-500 to-pink-500" },
                                ].map((player, i) => (
                                    <motion.div
                                        key={i}
                                        initial={{ opacity: 0, x: -20 }}
                                        animate={isInView ? { opacity: 1, x: 0 } : {}}
                                        transition={{ delay: 0.6 + i * 0.1, duration: 0.4 }}
                                        whileHover={{ scale: 1.02, x: 5 }}
                                        className="flex items-center gap-3 p-3 rounded-xl bg-white/[0.03] hover:bg-white/[0.06] border border-white/[0.05] transition-all cursor-pointer"
                                    >
                                        <div className={`w-10 h-10 rounded-full bg-gradient-to-br ${player.color} flex items-center justify-center text-sm font-bold text-white shadow-md`}>
                                            {player.name[0]}
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <div className="text-sm font-medium text-white truncate">{player.name}</div>
                                            <div className="text-xs text-white/35">{player.sport} • {player.skill}</div>
                                        </div>
                                        <div className="flex items-center gap-1 text-yellow-400">
                                            <Star className="w-3 h-3 fill-current" />
                                            <span className="text-xs font-medium">{player.rating}</span>
                                        </div>
                                    </motion.div>
                                ))}
                            </div>
                        </BentoCard>
                    </motion.div>

                    {/* Venue Partners */}
                    <motion.div
                        custom={2}
                        variants={cardVariants}
                        initial="hidden"
                        animate={isInView ? "visible" : "hidden"}
                        className="lg:col-span-2"
                    >
                        <BentoCard gradient="from-purple-500/15 to-transparent">
                            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center mb-5 shadow-lg shadow-purple-500/25">
                                <MapPin className="w-7 h-7 text-white" />
                            </div>
                            <h3 className="text-xl font-bold text-white mb-2 font-display">Premium Venue Partners</h3>
                            <p className="text-white/45 text-sm">
                                Access to the best sports facilities across Uzbekistan.
                            </p>
                            <PartnerMarquee />
                        </BentoCard>
                    </motion.div>

                    {/* Tournaments Card */}
                    <motion.div
                        custom={3}
                        variants={cardVariants}
                        initial="hidden"
                        animate={isInView ? "visible" : "hidden"}
                    >
                        <BentoCard gradient="from-orange-500/15 to-transparent">
                            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-orange-500 to-yellow-500 flex items-center justify-center mb-5 shadow-lg shadow-orange-500/25">
                                <Trophy className="w-7 h-7 text-white" />
                            </div>
                            <h3 className="text-xl font-bold text-white mb-2 font-display">Tournaments</h3>
                            <p className="text-white/45 text-sm">
                                Compete in local and regional tournaments.
                            </p>
                            <TournamentBracket />
                        </BentoCard>
                    </motion.div>

                    {/* Real-time Card */}
                    <motion.div
                        custom={4}
                        variants={cardVariants}
                        initial="hidden"
                        animate={isInView ? "visible" : "hidden"}
                    >
                        <BentoCard gradient="from-cyan-500/15 to-transparent">
                            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-cyan-500 to-blue-500 flex items-center justify-center mb-5 shadow-lg shadow-cyan-500/25">
                                <Zap className="w-7 h-7 text-white" />
                            </div>
                            <h3 className="text-xl font-bold text-white mb-2 font-display">Real-time Updates</h3>
                            <p className="text-white/45 text-sm mb-5">
                                Live availability, instant notifications.
                            </p>
                            <motion.div
                                animate={{ scale: [1, 1.02, 1] }}
                                transition={{ repeat: Infinity, duration: 2 }}
                                className="flex items-center gap-3 px-4 py-3 rounded-xl bg-[#34C759]/10 border border-[#34C759]/20"
                            >
                                <span className="relative flex h-2.5 w-2.5">
                                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#34C759] opacity-75"></span>
                                    <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-[#34C759]"></span>
                                </span>
                                <span className="text-sm font-medium text-[#34C759]">3 courts available now</span>
                            </motion.div>
                        </BentoCard>
                    </motion.div>
                </div>
            </div>
        </section>
    );
}
