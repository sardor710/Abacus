import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Apple, Play, Instagram, Facebook, Linkedin, Twitter } from 'lucide-react';

gsap.registerPlugin(ScrollTrigger);

const companyLinks = [
  { label: 'About Us', href: '#' },
  { label: 'Blogs', href: '#' },
  { label: 'Contact', href: '#' },
  { label: 'Careers', href: '#' },
  { label: 'Partner with Us', href: '#' },
];

const socialLinks = [
  { icon: Instagram, label: 'Instagram', href: '#', color: '#E4405F' },
  { icon: Facebook, label: 'Facebook', href: '#', color: '#1877F2' },
  { icon: Linkedin, label: 'LinkedIn', href: '#', color: '#0A66C2' },
  { icon: Twitter, label: 'Twitter', href: '#', color: '#1DA1F2' },
];

const legalLinks = [
  { label: 'FAQs', href: '#' },
  { label: 'Privacy Policy', href: '#' },
  { label: 'Terms of Service', href: '#' },
  { label: 'Cancellation Policy', href: '#' },
];

export default function Footer() {
  const footerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      // Download text character stagger
      const chars = footerRef.current?.querySelectorAll('.download-char');
      if (chars) {
        gsap.fromTo(
          chars,
          { opacity: 0, y: 50 },
          {
            opacity: 1,
            y: 0,
            duration: 0.6,
            stagger: 0.02,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: footerRef.current,
              start: 'top 90%',
            },
          }
        );
      }

      // Store badges
      gsap.fromTo(
        '.store-badges',
        { opacity: 0, scale: 0.8 },
        {
          opacity: 1,
          scale: 1,
          duration: 0.4,
          ease: 'back.out(1.7)',
          delay: 0.4,
          scrollTrigger: {
            trigger: footerRef.current,
            start: 'top 90%',
          },
        }
      );

      // Divider line
      gsap.fromTo(
        '.footer-divider',
        { scaleX: 0 },
        {
          scaleX: 1,
          duration: 0.6,
          ease: 'power3.out',
          delay: 0.5,
          scrollTrigger: {
            trigger: footerRef.current,
            start: 'top 90%',
          },
        }
      );

      // Link columns
      const columns = footerRef.current?.querySelectorAll('.link-column');
      if (columns) {
        gsap.fromTo(
          columns,
          { opacity: 0, y: 30 },
          {
            opacity: 1,
            y: 0,
            duration: 0.4,
            stagger: 0.1,
            ease: 'power3.out',
            delay: 0.6,
            scrollTrigger: {
              trigger: footerRef.current,
              start: 'top 90%',
            },
          }
        );
      }

      // Copyright
      gsap.fromTo(
        '.copyright',
        { opacity: 0 },
        {
          opacity: 1,
          duration: 0.4,
          ease: 'power2.out',
          delay: 1,
          scrollTrigger: {
            trigger: footerRef.current,
            start: 'top 90%',
          },
        }
      );
    }, footerRef);

    return () => ctx.revert();
  }, []);

  const downloadText = 'DOWNLOAD THE APP';

  return (
    <footer ref={footerRef} className="bg-white pt-16 pb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Download Section */}
        <div className="text-center mb-12">
          <h3 className="text-3xl sm:text-4xl font-bold text-[#1a1a1a] mb-6 overflow-hidden">
            {downloadText.split('').map((char, index) => (
              <span
                key={index}
                className="download-char inline-block"
                style={{ display: char === ' ' ? 'inline' : 'inline-block' }}
              >
                {char === ' ' ? '\u00A0' : char}
              </span>
            ))}
          </h3>

          {/* Store Badges */}
          <div className="store-badges flex flex-wrap justify-center gap-4">
            <button className="flex items-center gap-3 bg-[#1a1a1a] text-white px-6 py-3 rounded-xl hover:bg-[#333] transition-all hover:scale-105">
              <Apple className="w-6 h-6" />
              <div className="text-left">
                <span className="text-xs opacity-70 block">Download on</span>
                <span className="font-semibold">App Store</span>
              </div>
            </button>
            <button className="flex items-center gap-3 bg-[#8bc34a] text-white px-6 py-3 rounded-xl hover:bg-[#689f38] transition-all hover:scale-105">
              <Play className="w-6 h-6" />
              <div className="text-left">
                <span className="text-xs opacity-80 block">Get it on</span>
                <span className="font-semibold">Google Play</span>
              </div>
            </button>
          </div>
        </div>

        {/* Divider */}
        <div className="footer-divider h-px bg-gray-200 mb-12 origin-left" />

        {/* Links Grid */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8 mb-12">
          {/* Company Links */}
          <div className="link-column">
            <h4 className="font-semibold text-[#1a1a1a] mb-4">Company</h4>
            <ul className="space-y-3">
              {companyLinks.map((link) => (
                <li key={link.label}>
                  <a
                    href={link.href}
                    className="text-[#666666] hover:text-[#8bc34a] hover:translate-x-1 inline-block transition-all"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Social Links */}
          <div className="link-column">
            <h4 className="font-semibold text-[#1a1a1a] mb-4">Social</h4>
            <ul className="space-y-3">
              {socialLinks.map((link) => {
                const Icon = link.icon;
                return (
                  <li key={link.label}>
                    <a
                      href={link.href}
                      className="flex items-center gap-2 text-[#666666] hover:text-[#8bc34a] transition-all group"
                    >
                      <Icon
                        className="w-4 h-4 transition-transform group-hover:scale-110"
                        style={{ color: link.color }}
                      />
                      {link.label}
                    </a>
                  </li>
                );
              })}
            </ul>
          </div>

          {/* Legal Links */}
          <div className="link-column">
            <h4 className="font-semibold text-[#1a1a1a] mb-4">Privacy & Terms</h4>
            <ul className="space-y-3">
              {legalLinks.map((link) => (
                <li key={link.label}>
                  <a
                    href={link.href}
                    className="text-[#666666] hover:text-[#8bc34a] hover:translate-x-1 inline-block transition-all"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Brand */}
          <div className="link-column">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-10 h-10 bg-[#8bc34a] rounded-xl flex items-center justify-center">
                <span className="text-white font-bold text-xl">A</span>
              </div>
              <span className="text-2xl font-bold text-[#1a1a1a]">actra</span>
            </div>
            <p className="text-sm text-[#666666]">
              Central Asia's largest sports community platform. Book venues, join
              games, and connect with players.
            </p>
          </div>
        </div>

        {/* Copyright */}
        <div className="copyright text-center pt-8 border-t border-gray-100">
          <p className="text-sm text-[#666666]">
            &copy; {new Date().getFullYear()} Actra Sports Technologies. All
            Rights Reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
