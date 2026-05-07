"use client";

import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { MagneticButton } from "@/components/ui/magnetic-button";
import { Download, ArrowRight, Sparkles } from "lucide-react";

export function CTA() {
    return (
        <section className="relative py-32 overflow-hidden" style={{ backgroundColor: 'var(--color-background)' }}>
            {/* Animated mesh gradient background */}
            <div className="absolute inset-0">
                <motion.div
                    className="absolute top-1/4 left-1/4 w-[700px] h-[700px] rounded-full blur-[150px] opacity-25"
                    style={{ background: 'var(--mesh-blue)' }}
                    animate={{
                        x: [0, 100, -50, 0],
                        y: [0, -50, 100, 0],
                        scale: [1, 1.2, 0.9, 1],
                    }}
                    transition={{ duration: 20, repeat: Infinity, ease: "easeInOut" }}
                />
                <motion.div
                    className="absolute bottom-1/4 right-1/4 w-[600px] h-[600px] rounded-full blur-[130px] opacity-20"
                    style={{ background: 'var(--mesh-green)' }}
                    animate={{
                        x: [0, -80, 60, 0],
                        y: [0, 60, -80, 0],
                        scale: [1, 0.9, 1.15, 1],
                    }}
                    transition={{ duration: 18, repeat: Infinity, ease: "easeInOut", delay: 3 }}
                />
                <motion.div
                    className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] rounded-full blur-[120px] opacity-15"
                    style={{ background: 'var(--mesh-purple)' }}
                    animate={{
                        scale: [1, 1.3, 0.85, 1],
                    }}
                    transition={{ duration: 15, repeat: Infinity, ease: "easeInOut", delay: 6 }}
                />
            </div>

            {/* Grid pattern */}
            <div className="absolute inset-0 grid-pattern opacity-30" />

            {/* Grain overlay */}
            <div className="grain-overlay absolute inset-0" />

            <div className="relative z-10 max-w-5xl mx-auto px-6 text-center">
                <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.6 }}
                >
                    <div className="inline-flex items-center gap-2.5 px-5 py-2.5 rounded-full glass-card mb-10">
                        <Sparkles className="w-4 h-4 text-[#34C759]" />
                        <span className="text-sm font-medium text-white/80">Join 5,000+ athletes today</span>
                    </div>
                </motion.div>

                <motion.h2
                    initial={{ opacity: 0, y: 30 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.6, delay: 0.1 }}
                    className="text-h1 text-white mb-8"
                >
                    Ready to{" "}
                    <span className="gradient-text">Elevate</span>{" "}
                    Your Game?
                </motion.h2>

                <motion.p
                    initial={{ opacity: 0, y: 30 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.6, delay: 0.2 }}
                    className="text-xl text-white/45 max-w-2xl mx-auto mb-12 leading-relaxed"
                >
                    Download Actra now and get instant access to 100+ premium venues, partner matching, and exclusive tournaments.
                </motion.p>

                <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.6, delay: 0.3 }}
                    className="flex flex-col sm:flex-row items-center justify-center gap-5"
                >
                    <MagneticButton strength={0.4}>
                        <Button size="lg" className="group h-14 px-8 text-base btn-glow">
                            <Download className="w-5 h-5" />
                            Download Free
                            <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                        </Button>
                    </MagneticButton>
                    <MagneticButton strength={0.3}>
                        <Button variant="secondary" size="lg" className="h-14 px-8 text-base">
                            Contact Sales
                        </Button>
                    </MagneticButton>
                </motion.div>

                <motion.p
                    initial={{ opacity: 0 }}
                    whileInView={{ opacity: 1 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.6, delay: 0.4 }}
                    className="text-sm text-white/25 mt-10"
                >
                    No credit card required • Free forever for athletes • Cancel anytime
                </motion.p>
            </div>
        </section>
    );
}
