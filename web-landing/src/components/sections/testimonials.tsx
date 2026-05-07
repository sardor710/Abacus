"use client";

import { useRef, useState } from "react";
import { motion, useInView, AnimatePresence } from "framer-motion";
import { Star, ChevronLeft, ChevronRight, Quote } from "lucide-react";

const testimonials = [
    {
        id: 1,
        name: "Rustam Karimov",
        role: "Tennis Enthusiast",
        avatar: "RK",
        rating: 5,
        text: "Actra completely changed how I book courts. Before, I'd call 10 venues to find an open slot. Now it's one tap. The real-time availability is a game-changer!",
        sport: "🎾",
        gradient: "from-[#007AFF] to-[#4DA3FF]",
    },
    {
        id: 2,
        name: "Nodira Azizova",
        role: "Professional Athlete",
        avatar: "NA",
        rating: 5,
        text: "As a coach, I manage multiple training sessions weekly. Actra's scheduling and the ability to find partner athletes has made my job 10x easier.",
        sport: "⚽",
        gradient: "from-[#34C759] to-[#6DD58C]",
    },
    {
        id: 3,
        name: "Jahongir Usmanov",
        role: "Venue Owner - Sport Plaza",
        avatar: "JU",
        rating: 5,
        text: "Our bookings increased 60% after joining Actra. The dashboard analytics help me understand peak hours, and the dynamic pricing feature maximized our revenue.",
        sport: "🏀",
        gradient: "from-purple-500 to-pink-500",
    },
    {
        id: 4,
        name: "Malika Rakhimova",
        role: "Weekend Athlete",
        avatar: "MR",
        rating: 5,
        text: "I love the partner matching feature! Found my regular badminton partner through Actra. We play every Saturday now. The community aspect is amazing.",
        sport: "🏸",
        gradient: "from-orange-500 to-yellow-500",
    },
    {
        id: 5,
        name: "Timur Sultanov",
        role: "IT Professional",
        avatar: "TS",
        rating: 5,
        text: "Finally, a sports app that understands Uzbekistan! Local venues, Uzbek language support, and prices in UZS. This is exactly what we needed.",
        sport: "🎾",
        gradient: "from-cyan-500 to-blue-500",
    },
];

function TestimonialCard({ testimonial, isActive }: { testimonial: typeof testimonials[0]; isActive: boolean }) {
    return (
        <motion.div
            initial={{ opacity: 0, scale: 0.9, rotateY: -10 }}
            animate={{ 
                opacity: isActive ? 1 : 0.3, 
                scale: isActive ? 1 : 0.85,
                rotateY: 0,
            }}
            transition={{ duration: 0.5, ease: [0.25, 0.1, 0.25, 1] }}
            className={`relative w-full max-w-2xl mx-auto ${isActive ? 'z-10' : 'z-0'}`}
        >
            <div className="relative p-8 md:p-10 rounded-3xl bg-gradient-to-br from-white/[0.06] to-white/[0.02] backdrop-blur-xl border border-white/[0.08] overflow-hidden">
                {/* Quote icon */}
                <div className="absolute top-6 right-6 opacity-10">
                    <Quote className="w-20 h-20 text-white" />
                </div>

                {/* Glow effect */}
                <div className={`absolute -top-20 -right-20 w-60 h-60 rounded-full blur-[80px] opacity-20 bg-gradient-to-br ${testimonial.gradient}`} />

                {/* Content */}
                <div className="relative z-10">
                    {/* Rating */}
                    <div className="flex items-center gap-1 mb-6">
                        {[...Array(testimonial.rating)].map((_, i) => (
                            <motion.div
                                key={i}
                                initial={{ opacity: 0, scale: 0 }}
                                animate={{ opacity: 1, scale: 1 }}
                                transition={{ delay: 0.1 + i * 0.05 }}
                            >
                                <Star className="w-5 h-5 text-yellow-400 fill-yellow-400" />
                            </motion.div>
                        ))}
                    </div>

                    {/* Testimonial text */}
                    <blockquote className="text-lg md:text-xl text-white/80 leading-relaxed mb-8 font-light">
                        &ldquo;{testimonial.text}&rdquo;
                    </blockquote>

                    {/* Author */}
                    <div className="flex items-center gap-4">
                        <motion.div
                            whileHover={{ scale: 1.05 }}
                            className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${testimonial.gradient} p-0.5 shadow-lg`}
                        >
                            <div className="w-full h-full rounded-2xl flex items-center justify-center text-lg font-bold text-white" style={{ backgroundColor: '#0A0A0B' }}>
                                {testimonial.avatar}
                            </div>
                        </motion.div>
                        <div className="flex-1">
                            <div className="flex items-center gap-2">
                                <span className="font-semibold text-white font-display">{testimonial.name}</span>
                                <span className="text-xl">{testimonial.sport}</span>
                            </div>
                            <p className="text-sm text-white/45">{testimonial.role}</p>
                        </div>
                    </div>
                </div>
            </div>
        </motion.div>
    );
}

export function Testimonials() {
    const ref = useRef<HTMLDivElement>(null);
    const isInView = useInView(ref, { once: true, margin: "-100px" });
    const [activeIndex, setActiveIndex] = useState(0);

    const nextTestimonial = () => {
        setActiveIndex((prev) => (prev + 1) % testimonials.length);
    };

    const prevTestimonial = () => {
        setActiveIndex((prev) => (prev - 1 + testimonials.length) % testimonials.length);
    };

    return (
        <section ref={ref} className="relative py-28 overflow-hidden" style={{ backgroundColor: 'var(--color-background)' }}>
            {/* Mesh gradient background */}
            <div className="absolute inset-0">
                <motion.div
                    className="absolute top-1/4 right-1/4 w-[500px] h-[500px] rounded-full blur-[120px] opacity-15"
                    style={{ background: 'var(--mesh-purple)' }}
                    animate={{
                        x: [0, 50, 0],
                        y: [0, -30, 0],
                    }}
                    transition={{ duration: 15, repeat: Infinity, ease: "easeInOut" }}
                />
                <div className="absolute bottom-1/3 left-1/4 w-[400px] h-[400px] rounded-full blur-[100px] opacity-10" style={{ background: 'var(--mesh-blue)' }} />
            </div>

            {/* Grid pattern */}
            <div className="absolute inset-0 grid-pattern opacity-20" />

            <div className="relative z-10 max-w-7xl mx-auto px-6">
                {/* Section header */}
                <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    animate={isInView ? { opacity: 1, y: 0 } : {}}
                    transition={{ duration: 0.6 }}
                    className="text-center mb-16"
                >
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={isInView ? { opacity: 1, scale: 1 } : {}}
                        transition={{ delay: 0.1 }}
                        className="inline-flex items-center gap-2.5 px-5 py-2.5 rounded-full glass-card mb-6"
                    >
                        <Star className="w-4 h-4 text-yellow-400 fill-yellow-400" />
                        <span className="text-sm font-medium text-white/80">4.8 out of 5 from 1,250+ reviews</span>
                    </motion.div>

                    <h2 className="text-h2 text-white mb-4">
                        Loved by{" "}
                        <span className="gradient-text">Athletes</span>
                    </h2>
                    <p className="text-lg text-white/45 max-w-xl mx-auto">
                        See what our community has to say about their Actra experience
                    </p>
                </motion.div>

                {/* Testimonials carousel */}
                <div className="relative">
                    <AnimatePresence mode="wait">
                        <TestimonialCard
                            key={testimonials[activeIndex].id}
                            testimonial={testimonials[activeIndex]}
                            isActive={true}
                        />
                    </AnimatePresence>

                    {/* Navigation */}
                    <div className="flex items-center justify-center gap-4 mt-10">
                        <motion.button
                            onClick={prevTestimonial}
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            className="w-12 h-12 rounded-full bg-white/[0.05] border border-white/10 flex items-center justify-center text-white/60 hover:bg-white/[0.08] hover:text-white transition-all"
                            data-cursor-text="Previous"
                        >
                            <ChevronLeft className="w-5 h-5" />
                        </motion.button>

                        {/* Dots */}
                        <div className="flex items-center gap-2 px-4">
                            {testimonials.map((_, i) => (
                                <motion.button
                                    key={i}
                                    onClick={() => setActiveIndex(i)}
                                    className={`h-2 rounded-full transition-all duration-300 ${
                                        i === activeIndex
                                            ? "w-8 bg-gradient-to-r from-[#007AFF] to-[#34C759]"
                                            : "w-2 bg-white/20 hover:bg-white/40"
                                    }`}
                                    whileHover={{ scale: 1.2 }}
                                />
                            ))}
                        </div>

                        <motion.button
                            onClick={nextTestimonial}
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            className="w-12 h-12 rounded-full bg-white/[0.05] border border-white/10 flex items-center justify-center text-white/60 hover:bg-white/[0.08] hover:text-white transition-all"
                            data-cursor-text="Next"
                        >
                            <ChevronRight className="w-5 h-5" />
                        </motion.button>
                    </div>
                </div>
            </div>
        </section>
    );
}



