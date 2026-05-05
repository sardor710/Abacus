import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Apple, Play } from 'lucide-react';
import { Button } from '@/components/ui/button';

gsap.registerPlugin(ScrollTrigger);

export default function AppDownload() {
  const sectionRef = useRef<HTMLElement>(null);
  const phone1Ref = useRef<HTMLDivElement>(null);
  const phone2Ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      // Headline animation
      gsap.fromTo(
        '.download-headline',
        { opacity: 0, y: 30 },
        {
          opacity: 1,
          y: 0,
          duration: 0.6,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 80%',
          },
        }
      );

      // Subtext animation
      gsap.fromTo(
        '.download-subtext',
        { opacity: 0 },
        {
          opacity: 1,
          duration: 0.4,
          ease: 'power2.out',
          delay: 0.3,
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 80%',
          },
        }
      );

      // Buttons animation
      gsap.fromTo(
        '.download-buttons',
        { opacity: 0, y: 30 },
        {
          opacity: 1,
          y: 0,
          duration: 0.4,
          stagger: 0.1,
          ease: 'back.out(1.7)',
          delay: 0.5,
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 80%',
          },
        }
      );

      // Phone 1 animation
      gsap.fromTo(
        phone1Ref.current,
        { opacity: 0, x: 100, rotate: -30 },
        {
          opacity: 1,
          x: 0,
          rotate: -15,
          duration: 0.8,
          ease: 'power3.out',
          delay: 0.4,
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 80%',
          },
        }
      );

      // Phone 2 animation
      gsap.fromTo(
        phone2Ref.current,
        { opacity: 0, x: 150, rotate: 30 },
        {
          opacity: 1,
          x: 0,
          rotate: 10,
          duration: 0.8,
          ease: 'power3.out',
          delay: 0.6,
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 80%',
          },
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      className="py-20 relative overflow-hidden"
      style={{
        background: 'linear-gradient(135deg, #1a1a1a 0%, #2d2d2d 100%)',
      }}
    >
      {/* Floating particles */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {[...Array(12)].map((_, i) => (
          <div
            key={i}
            className="absolute w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center text-lg"
            style={{
              left: `${5 + i * 8}%`,
              top: `${10 + (i % 4) * 25}%`,
              animation: `gentle-float ${5 + i * 0.5}s ease-in-out infinite`,
              animationDelay: `${i * 0.3}s`,
            }}
          >
            {['🏸', '⚽', '🏏', '🏊', '🎾', '🏓'][i % 6]}
          </div>
        ))}
      </div>

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Content */}
          <div className="space-y-8">
            <h2 className="download-headline text-4xl sm:text-5xl font-bold text-white leading-tight">
              Get the Actra app for a{' '}
              <span className="text-[#8bc34a]">seamless</span> experience!
            </h2>

            <p className="download-subtext text-lg text-gray-400 max-w-md">
              Book venues, join games, and connect with players — all from your
              phone. Available on iOS and Android.
            </p>

            {/* Store Buttons */}
            <div className="flex flex-wrap gap-4">
              <Button
                size="lg"
                className="download-buttons bg-white hover:bg-gray-100 text-[#1a1a1a] px-6 py-6 rounded-xl flex items-center gap-3 transition-all hover:scale-105"
              >
                <Apple className="w-7 h-7" />
                <div className="text-left">
                  <span className="text-xs opacity-70 block">Download on</span>
                  <span className="font-semibold">App Store</span>
                </div>
              </Button>
              <Button
                size="lg"
                className="download-buttons bg-[#8bc34a] hover:bg-[#689f38] text-white px-6 py-6 rounded-xl flex items-center gap-3 transition-all hover:scale-105"
              >
                <Play className="w-7 h-7" />
                <div className="text-left">
                  <span className="text-xs opacity-80 block">Get it on</span>
                  <span className="font-semibold">Google Play</span>
                </div>
              </Button>
            </div>
          </div>

          {/* Phone Mockups */}
          <div className="relative h-80 lg:h-96 hidden sm:block">
            {/* Phone 1 */}
            <div
              ref={phone1Ref}
              className="absolute right-20 top-1/2 -translate-y-1/2"
              style={{
                transform: 'rotate(-15deg) translateY(-50%)',
                animation: 'phone-float-1 5s ease-in-out infinite',
              }}
            >
              <div className="w-48 h-80 bg-gradient-to-b from-gray-800 to-gray-900 rounded-3xl shadow-2xl border-4 border-gray-700 overflow-hidden">
                <div className="p-4 h-full flex flex-col">
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-8 h-8 bg-[#8bc34a] rounded-lg flex items-center justify-center">
                      <span className="text-white font-bold">A</span>
                    </div>
                    <div className="w-20 h-1 bg-gray-600 rounded-full" />
                  </div>
                  <div className="space-y-3 flex-1">
                    <div className="h-20 bg-[#8bc34a]/20 rounded-xl" />
                    <div className="h-16 bg-gray-700/50 rounded-xl" />
                    <div className="h-16 bg-gray-700/50 rounded-xl" />
                  </div>
                </div>
              </div>
            </div>

            {/* Phone 2 */}
            <div
              ref={phone2Ref}
              className="absolute right-0 top-1/2 -translate-y-1/2"
              style={{
                transform: 'rotate(10deg) translateY(-50%)',
                animation: 'phone-float-2 5s ease-in-out infinite 1s',
              }}
            >
              <div className="w-44 h-72 bg-gradient-to-b from-gray-100 to-white rounded-3xl shadow-2xl border-4 border-gray-300 overflow-hidden">
                <div className="p-3 h-full flex flex-col">
                  <div className="flex items-center justify-between mb-3">
                    <div className="w-7 h-7 bg-[#8bc34a] rounded-lg flex items-center justify-center">
                      <span className="text-white font-bold text-sm">A</span>
                    </div>
                    <div className="w-16 h-1 bg-gray-300 rounded-full" />
                  </div>
                  <div className="space-y-2 flex-1">
                    <div className="h-16 bg-[#8bc34a]/20 rounded-xl" />
                    <div className="h-12 bg-gray-200 rounded-xl" />
                    <div className="h-12 bg-gray-200 rounded-xl" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Floating animations */}
      <style>{`
        @keyframes phone-float-1 {
          0%, 100% { transform: rotate(-15deg) translateY(-50%) translateY(0); }
          50% { transform: rotate(-13deg) translateY(-50%) translateY(-10px); }
        }
        @keyframes phone-float-2 {
          0%, 100% { transform: rotate(10deg) translateY(-50%) translateY(0); }
          50% { transform: rotate(12deg) translateY(-50%) translateY(-8px); }
        }
      `}</style>
    </section>
  );
}
