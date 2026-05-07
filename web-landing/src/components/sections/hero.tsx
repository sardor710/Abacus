"use client";

import { useRef, useEffect, useState } from "react";
import { motion, useMotionValue, useSpring, useTransform, useInView, useScroll } from "framer-motion";
import { Button } from "@/components/ui/button";
import { MagneticButton } from "@/components/ui/magnetic-button";
import { Download, Play, ChevronDown, Sparkles } from "lucide-react";

// Staggered animation variants
const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
        opacity: 1,
        transition: {
            staggerChildren: 0.12,
            delayChildren: 0.3,
        },
    },
};

const itemVariants = {
    hidden: { opacity: 0, y: 40 },
    visible: {
        opacity: 1,
        y: 0,
        transition: {
            duration: 0.8,
            ease: [0.25, 0.1, 0.25, 1] as [number, number, number, number],
        },
    },
};

// Floating 3D element component
function FloatingElement({
    children,
    className,
    mouseX,
    mouseY,
    depth = 1,
    rotateIntensity = 15
}: {
    children: React.ReactNode;
    className?: string;
    mouseX: ReturnType<typeof useMotionValue<number>>;
    mouseY: ReturnType<typeof useMotionValue<number>>;
    depth?: number;
    rotateIntensity?: number;
}) {
    const springConfig = { damping: 30, stiffness: 100 };
    const x = useSpring(mouseX, springConfig);
    const y = useSpring(mouseY, springConfig);

    const translateX = useTransform(x, [-500, 500], [-30 * depth, 30 * depth]);
    const translateY = useTransform(y, [-500, 500], [-20 * depth, 20 * depth]);
    const rotateX = useTransform(y, [-500, 500], [rotateIntensity, -rotateIntensity]);
    const rotateY = useTransform(x, [-500, 500], [-rotateIntensity, rotateIntensity]);

    return (
        <motion.div
            style={{
                x: translateX,
                y: translateY,
                rotateX,
                rotateY,
                transformStyle: "preserve-3d",
            }}
            className={className}
        >
            {children}
        </motion.div>
    );
}

export function Hero() {
    const containerRef = useRef<HTMLDivElement>(null);
    const contentRef = useRef<HTMLDivElement>(null);
    const isInView = useInView(contentRef, { once: true });
    const [mounted, setMounted] = useState(false);

    // Scroll-based parallax
    const { scrollY } = useScroll();
    const backgroundY = useTransform(scrollY, [0, 1000], [0, 300]);
    const contentOpacity = useTransform(scrollY, [0, 400], [1, 0]);
    const contentScale = useTransform(scrollY, [0, 400], [1, 0.9]);

    // Mouse tracking for parallax
    const mouseX = useMotionValue(0);
    const mouseY = useMotionValue(0);

    useEffect(() => {
        setMounted(true);
    }, []);

    const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
        if (!containerRef.current) return;
        const rect = containerRef.current.getBoundingClientRect();
        const centerX = rect.left + rect.width / 2;
        const centerY = rect.top + rect.height / 2;
        mouseX.set(e.clientX - centerX);
        mouseY.set(e.clientY - centerY);
    };

    return (
        <section
            ref={containerRef}
            onMouseMove={handleMouseMove}
            className="relative min-h-screen flex items-center justify-center overflow-hidden perspective-2000"
        >
            {/* Deep charcoal background with mesh gradient */}
            <div className="absolute inset-0" style={{ backgroundColor: 'var(--color-background)' }} />

            {/* Mesh gradient orbs */}
            <motion.div
                className="absolute top-1/4 left-1/3 w-[900px] h-[900px] rounded-full blur-[150px] opacity-40"
                style={{ background: 'var(--mesh-blue)' }}
                animate={{
                    x: [0, 50, -30, 0],
                    y: [0, -30, 50, 0],
                    scale: [1, 1.1, 0.95, 1],
                }}
                transition={{ duration: 25, repeat: Infinity, ease: "easeInOut" }}
            />
            <motion.div
                className="absolute bottom-1/4 right-1/4 w-[700px] h-[700px] rounded-full blur-[130px] opacity-35"
                style={{ background: 'var(--mesh-green)' }}
                animate={{
                    x: [0, -40, 30, 0],
                    y: [0, 40, -20, 0],
                    scale: [1, 0.95, 1.08, 1],
                }}
                transition={{ duration: 20, repeat: Infinity, ease: "easeInOut", delay: 2 }}
            />
            <motion.div
                className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full blur-[120px] opacity-25"
                style={{ background: 'var(--mesh-purple)' }}
                animate={{
                    scale: [1, 1.2, 0.9, 1],
                }}
                transition={{ duration: 15, repeat: Infinity, ease: "easeInOut", delay: 5 }}
            />

            {/* Grid pattern overlay */}
            <div className="absolute inset-0 grid-pattern opacity-40" />

            {/* Grain texture overlay */}
            <div className="grain-overlay absolute inset-0" />

            {/* Floating 3D elements */}
            <FloatingElement
                mouseX={mouseX}
                mouseY={mouseY}
                depth={1.5}
                rotateIntensity={20}
                className="absolute top-[12%] left-[8%] w-24 h-24 opacity-70"
            >
                <div className="w-full h-full rounded-2xl bg-gradient-to-br from-[#007AFF]/30 to-[#007AFF]/10 backdrop-blur-sm border border-white/10 flex items-center justify-center text-5xl shadow-lg shadow-[#007AFF]/20 animate-float" style={{ animationDelay: '0s' }}>
                    🎾
                </div>
            </FloatingElement>

            <FloatingElement
                mouseX={mouseX}
                mouseY={mouseY}
                depth={2}
                rotateIntensity={25}
                className="absolute top-[20%] right-[12%] w-28 h-28 opacity-60"
            >
                <div className="w-full h-full rounded-3xl bg-gradient-to-br from-[#34C759]/30 to-[#34C759]/10 backdrop-blur-sm border border-white/10 flex items-center justify-center text-6xl shadow-lg shadow-[#34C759]/20 animate-float" style={{ animationDelay: '1s' }}>
                    ⚽
                </div>
            </FloatingElement>

            <FloatingElement
                mouseX={mouseX}
                mouseY={mouseY}
                depth={1.2}
                rotateIntensity={18}
                className="absolute bottom-[25%] left-[15%] w-20 h-20 opacity-50"
            >
                <div className="w-full h-full rounded-xl bg-gradient-to-br from-purple-500/30 to-purple-500/10 backdrop-blur-sm border border-white/10 flex items-center justify-center text-4xl shadow-lg shadow-purple-500/20 animate-float" style={{ animationDelay: '2s' }}>
                    🏸
                </div>
            </FloatingElement>

            <FloatingElement
                mouseX={mouseX}
                mouseY={mouseY}
                depth={1.8}
                rotateIntensity={22}
                className="absolute bottom-[18%] right-[10%] w-24 h-24 opacity-55"
            >
                <div className="w-full h-full rounded-2xl bg-gradient-to-br from-orange-500/30 to-orange-500/10 backdrop-blur-sm border border-white/10 flex items-center justify-center text-5xl shadow-lg shadow-orange-500/20 animate-float" style={{ animationDelay: '3s' }}>
                    🏀
                </div>
            </FloatingElement>

            <FloatingElement
                mouseX={mouseX}
                mouseY={mouseY}
                depth={1}
                rotateIntensity={12}
                className="absolute top-[55%] right-[25%] w-16 h-16 opacity-40"
            >
                <div className="w-full h-full rounded-xl bg-gradient-to-br from-cyan-500/30 to-cyan-500/10 backdrop-blur-sm border border-white/10 flex items-center justify-center text-3xl shadow-lg shadow-cyan-500/20 animate-float" style={{ animationDelay: '4s' }}>
                    🏊
                </div>
            </FloatingElement>

            {/* Main content with staggered animation */}
            <motion.div
                ref={contentRef}
                variants={containerVariants}
                initial="hidden"
                animate={isInView ? "visible" : "hidden"}
                style={{ 
                    opacity: mounted ? contentOpacity : 1,
                    scale: mounted ? contentScale : 1,
                }}
                className="relative z-10 max-w-6xl mx-auto px-6 text-center"
            >
                {/* Badge */}
                <motion.div variants={itemVariants}>
                    <div className="inline-flex items-center gap-2.5 px-5 py-2.5 rounded-full glass-card mb-10">
                        <Sparkles className="w-4 h-4 text-[#007AFF]" />
                        <span className="text-sm font-medium text-white/80">Now live in Tashkent & expanding</span>
                        <span className="relative flex h-2 w-2">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#34C759] opacity-75"></span>
                            <span className="relative inline-flex rounded-full h-2 w-2 bg-[#34C759]"></span>
                        </span>
                    </div>
                </motion.div>

                {/* Main heading with Clash Display */}
                <motion.h1
                    variants={itemVariants}
                    className="text-h1 text-white mb-8"
                >
                    Elevate Your Game.
                    <br />
                    <span className="gradient-text">
                        Book Any Court
                    </span>
                    <br />
                    Instantly.
                </motion.h1>

                {/* Subheading */}
                <motion.p
                    variants={itemVariants}
                    className="text-xl md:text-2xl text-white/55 max-w-2xl mx-auto mb-12 leading-relaxed font-light"
                >
                    The all-in-one platform for athletes, venues, and tournaments in Uzbekistan.
                </motion.p>

                {/* CTA Buttons */}
                <motion.div
                    variants={itemVariants}
                    className="flex flex-col sm:flex-row items-center justify-center gap-5"
                >
                    <MagneticButton strength={0.4}>
                        <Button size="lg" className="group h-14 px-8 text-base btn-glow">
                            <Download className="w-5 h-5 transition-transform group-hover:-translate-y-0.5" />
                            Download Actra App
                        </Button>
                    </MagneticButton>
                    <MagneticButton strength={0.3}>
                        <Button variant="secondary" size="lg" className="group h-14 px-8 text-base">
                            <Play className="w-5 h-5 transition-transform group-hover:scale-110" />
                            Watch Demo
                        </Button>
                    </MagneticButton>
                </motion.div>

                {/* Social proof */}
                <motion.div
                    variants={itemVariants}
                    className="mt-16 flex items-center justify-center gap-8"
                >
                    <div className="flex -space-x-3">
                        {[
                            "from-[#007AFF] to-[#34C759]",
                            "from-[#34C759] to-[#007AFF]",
                            "from-purple-500 to-pink-500",
                            "from-orange-500 to-yellow-500",
                            "from-cyan-500 to-blue-500",
                        ].map((gradient, i) => (
                            <motion.div
                                key={i}
                                initial={{ scale: 0, x: -20 }}
                                animate={{ scale: 1, x: 0 }}
                                transition={{ delay: 1.2 + i * 0.1, type: "spring", stiffness: 300 }}
                                className={`w-11 h-11 rounded-full bg-gradient-to-br ${gradient} border-2 border-[#0A0A0B] flex items-center justify-center text-xs font-bold text-white shadow-lg`}
                            >
                                {String.fromCharCode(65 + i)}
                            </motion.div>
                        ))}
                    </div>
                    <div className="text-left">
                        <div className="flex items-center gap-1 text-yellow-400 text-lg">
                            {[1, 2, 3, 4, 5].map((i) => (
                                <motion.span
                                    key={i}
                                    initial={{ opacity: 0, scale: 0 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    transition={{ delay: 1.5 + i * 0.1 }}
                                >
                                    ★
                                </motion.span>
                            ))}
                        </div>
                        <p className="text-sm text-white/45 mt-0.5">Trusted by 5,000+ athletes</p>
                    </div>
                </motion.div>
            </motion.div>

            {/* Scroll indicator */}
            <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 2, duration: 0.5 }}
                className="absolute bottom-10 left-1/2 -translate-x-1/2"
            >
                <motion.div
                    animate={{ y: [0, 10, 0] }}
                    transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }}
                    className="flex flex-col items-center gap-3 text-white/30"
                >
                    <span className="text-xs uppercase tracking-[0.2em] font-medium">Explore</span>
                    <ChevronDown className="w-5 h-5" />
                </motion.div>
            </motion.div>
        </section>
    );
}
