"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
    MapPin,
    Mail,
    Phone,
    Instagram,
    Twitter,
    Linkedin,
    Youtube,
    Send
} from "lucide-react";

const districts = [
    "Chilanzar",
    "Mirabad",
    "Yunusabad",
    "Sergeli",
    "Yakkasaray",
    "Mirzo Ulugbek",
];

const sports = [
    "Football",
    "Tennis",
    "Basketball",
    "Badminton",
    "Padel",
    "Swimming",
];

const company = [
    { label: "About Us", href: "/about" },
    { label: "Careers", href: "/careers" },
    { label: "Blog", href: "/blog" },
    { label: "Contact", href: "/contact" },
];

const socials = [
    { icon: Instagram, href: "https://instagram.com/actra.uz", label: "Instagram" },
    { icon: Twitter, href: "https://twitter.com/actra_uz", label: "Twitter" },
    { icon: Linkedin, href: "https://linkedin.com/company/actra", label: "LinkedIn" },
    { icon: Youtube, href: "https://youtube.com/@actra", label: "YouTube" },
    { icon: Send, href: "https://t.me/actra_uz", label: "Telegram" },
];

export function Footer() {
    return (
        <footer className="relative border-t border-white/5" style={{ backgroundColor: 'var(--color-background)' }}>
            {/* Subtle mesh accent */}
            <div className="absolute top-0 left-1/3 w-[400px] h-[200px] rounded-full blur-[100px] opacity-10" style={{ background: 'var(--mesh-blue)' }} />

            {/* Main footer content */}
            <div className="max-w-7xl mx-auto px-6 py-16 relative z-10">
                <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-8 lg:gap-12">
                    {/* Brand column */}
                    <div className="col-span-2">
                        <Link href="/" className="inline-block mb-6">
                            <span className="text-2xl font-bold gradient-text font-display">
                                actra
                            </span>
                        </Link>
                        <p className="text-white/40 text-sm mb-6 max-w-xs leading-relaxed">
                            The all-in-one platform for athletes, venues, and tournaments in Uzbekistan.
                        </p>

                        {/* Contact info */}
                        <div className="space-y-3">
                            <a href="mailto:hello@actra.uz" className="flex items-center gap-2.5 text-sm text-white/35 hover:text-[#007AFF] transition-colors">
                                <Mail className="w-4 h-4" />
                                hello@actra.uz
                            </a>
                            <a href="tel:+998901234567" className="flex items-center gap-2.5 text-sm text-white/35 hover:text-[#007AFF] transition-colors">
                                <Phone className="w-4 h-4" />
                                +998 90 123 45 67
                            </a>
                            <div className="flex items-center gap-2.5 text-sm text-white/35">
                                <MapPin className="w-4 h-4" />
                                Tashkent, Uzbekistan
                            </div>
                        </div>
                    </div>

                    {/* Districts - SEO */}
                    <div>
                        <h4 className="text-sm font-semibold text-white mb-4 font-display">Tashkent</h4>
                        <ul className="space-y-2.5">
                            {districts.map((district) => (
                                <li key={district}>
                                    <Link
                                        href={`/venues/tashkent/${district.toLowerCase().replace(' ', '-')}`}
                                        className="text-sm text-white/35 hover:text-[#007AFF] transition-colors"
                                    >
                                        {district}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* Sports */}
                    <div>
                        <h4 className="text-sm font-semibold text-white mb-4 font-display">Sports</h4>
                        <ul className="space-y-2.5">
                            {sports.map((sport) => (
                                <li key={sport}>
                                    <Link
                                        href={`/sports/${sport.toLowerCase().replace(' ', '-')}`}
                                        className="text-sm text-white/35 hover:text-[#34C759] transition-colors"
                                    >
                                        {sport}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* Company */}
                    <div>
                        <h4 className="text-sm font-semibold text-white mb-4 font-display">Company</h4>
                        <ul className="space-y-2.5">
                            {company.map((item) => (
                                <li key={item.label}>
                                    <Link
                                        href={item.href}
                                        className="text-sm text-white/35 hover:text-white transition-colors"
                                    >
                                        {item.label}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* Legal */}
                    <div>
                        <h4 className="text-sm font-semibold text-white mb-4 font-display">Legal</h4>
                        <ul className="space-y-2.5">
                            <li>
                                <Link href="/terms" className="text-sm text-white/35 hover:text-white transition-colors">
                                    Terms of Service
                                </Link>
                            </li>
                            <li>
                                <Link href="/privacy" className="text-sm text-white/35 hover:text-white transition-colors">
                                    Privacy Policy
                                </Link>
                            </li>
                            <li>
                                <Link href="/cookies" className="text-sm text-white/35 hover:text-white transition-colors">
                                    Cookies
                                </Link>
                            </li>
                        </ul>
                    </div>
                </div>
            </div>

            {/* Bottom bar */}
            <div className="border-t border-white/5">
                <div className="max-w-7xl mx-auto px-6 py-6">
                    <div className="flex flex-col md:flex-row items-center justify-between gap-4">
                        <p className="text-sm text-white/25">
                            © {new Date().getFullYear()} Actra. All rights reserved.
                        </p>

                        {/* Social links */}
                        <div className="flex items-center gap-3">
                            {socials.map((social) => (
                                <motion.a
                                    key={social.label}
                                    href={social.href}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    aria-label={social.label}
                                    whileHover={{ scale: 1.1, y: -2 }}
                                    whileTap={{ scale: 0.95 }}
                                    className="w-9 h-9 rounded-xl bg-white/[0.03] border border-white/5 flex items-center justify-center text-white/35 hover:bg-[#007AFF]/10 hover:text-[#007AFF] hover:border-[#007AFF]/20 transition-all"
                                >
                                    <social.icon className="w-4 h-4" />
                                </motion.a>
                            ))}
                        </div>

                        {/* Language selector */}
                        <div className="flex items-center gap-1">
                            <button className="px-3 py-1.5 text-xs font-medium text-white bg-white/10 rounded-lg">
                                EN
                            </button>
                            <button className="px-3 py-1.5 text-xs font-medium text-white/35 hover:text-white transition-colors">
                                RU
                            </button>
                            <button className="px-3 py-1.5 text-xs font-medium text-white/35 hover:text-white transition-colors">
                                UZ
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </footer>
    );
}
