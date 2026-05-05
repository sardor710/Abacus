import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { MapPin, ChevronDown, Apple, Play } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';

gsap.registerPlugin(ScrollTrigger);

const cities = [
  'Tashkent',
  'Samarkand',
  'Bukhara',
  'Fergana',
  'Almaty',
  'Astana',
  'Shymkent',
];

const sportsOrbs = [
  { icon: '🏸', name: 'Badminton', delay: 0, radius: 180, duration: '15s' },
  { icon: '⚽', name: 'Football', delay: 2, radius: 200, duration: '18s' },
  { icon: '🏏', name: 'Cricket', delay: 4, radius: 160, duration: '22s' },
  { icon: '🏊', name: 'Swimming', delay: 1, radius: 220, duration: '20s' },
  { icon: '🎾', name: 'Tennis', delay: 3, radius: 190, duration: '25s' },
  { icon: '🏓', name: 'Table Tennis', delay: 5, radius: 170, duration: '17s' },
];

export default function Hero() {
  const sectionRef = useRef<HTMLElement>(null);
  const headlineRef = useRef<HTMLDivElement>(null);
  const phoneRef = useRef<HTMLDivElement>(null);
  const orbsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      // Headline animation
      const headlines = headlineRef.current?.querySelectorAll('.headline-line');
      if (headlines) {
        gsap.fromTo(
          headlines,
          { opacity: 0, y: 50, clipPath: 'inset(100% 0 0 0)' },
          {
            opacity: 1,
            y: 0,
            clipPath: 'inset(0% 0 0 0)',
            duration: 0.8,
            stagger: 0.15,
            ease: 'power3.out',
            delay: 0.3,
          }
        );
      }

      // Phone animation
      gsap.fromTo(
        phoneRef.current,
        { opacity: 0, x: 100, rotateY: -30 },
        {
          opacity: 1,
          x: 0,
          rotateY: -5,
          duration: 1.2,
          ease: 'power3.out',
          delay: 0.5,
        }
      );

      // Sports orbs animation
      const orbs = orbsRef.current?.querySelectorAll('.sport-orb');
      if (orbs) {
        gsap.fromTo(
          orbs,
          { opacity: 0, scale: 0 },
          {
            opacity: 1,
            scale: 1,
            duration: 0.6,
            stagger: 0.2,
            ease: 'back.out(1.7)',
            delay: 1.5,
          }
        );
      }

      // Scroll parallax for phone
      ScrollTrigger.create({
        trigger: sectionRef.current,
        start: 'top top',
        end: 'bottom top',
        scrub: 1,
        onUpdate: (self) => {
          if (phoneRef.current) {
            gsap.to(phoneRef.current, {
              rotateY: -5 + self.progress * 10,
              y: self.progress * -50,
              duration: 0.1,
            });
          }
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      className="relative min-h-screen pt-24 pb-16 overflow-hidden"
      style={{
        background: 'linear-gradient(135deg, #e8f5e9 0%, #ffffff 50%, #f1f8e9 100%)',
      }}
    >
      {/* Animated background mesh */}
      <div className="absolute inset-0 opacity-30">
        <div
          className="absolute inset-0 animate-gradient-shift"
          style={{
            background: 'radial-gradient(ellipse at 20% 30%, #dcedc8 0%, transparent 50%), radial-gradient(ellipse at 80% 70%, #c8e6c9 0%, transparent 50%)',
          }}
        />
      </div>

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-2 gap-12 items-center min-h-[calc(100vh-8rem)]">
          {/* Left Content */}
          <div className="space-y-8">
            <div ref={headlineRef} className="space-y-2">
              <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold text-[#1a1a1a] leading-tight">
                <span className="headline-line block">Book sports</span>
                <span className="headline-line block">venues.</span>
                <span className="headline-line block text-[#8bc34a]">Join games.</span>
                <span className="headline-line block">Find trainers</span>
                <span className="headline-line block">near you.</span>
              </h1>
            </div>

            <p className="text-lg text-[#666666] max-w-lg animate-fade-in" style={{ animationDelay: '0.9s' }}>
              The Largest Sports Community in Uzbekistan & Kazakhstan to Book
              Venues, Find Trainers, and Join Games Near You.
            </p>

            {/* Location Selector */}
            <div
              className="flex items-center gap-3 animate-slide-up"
              style={{ animationDelay: '1.1s' }}
            >
              <span className="text-sm text-[#666666]">Select your city:</span>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button className="flex items-center gap-2 bg-white px-4 py-2 rounded-full shadow-md hover:shadow-lg transition-shadow border border-gray-100">
                    <MapPin className="w-4 h-4 text-[#8bc34a]" />
                    <span className="font-medium text-[#1a1a1a]">Tashkent</span>
                    <ChevronDown className="w-4 h-4 text-[#666666]" />
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="start" className="w-48">
                  {cities.map((city) => (
                    <DropdownMenuItem key={city} className="cursor-pointer">
                      {city}
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>
            </div>

            {/* CTA Buttons */}
            <div
              className="flex flex-wrap gap-4 animate-slide-up"
              style={{ animationDelay: '1.3s' }}
            >
              <Button
                size="lg"
                className="bg-[#1a1a1a] hover:bg-[#333] text-white px-6 py-6 rounded-xl flex items-center gap-3 transition-all hover:scale-105 hover:shadow-xl"
              >
                <Apple className="w-6 h-6" />
                <div className="text-left">
                  <span className="text-xs opacity-80 block">Download on</span>
                  <span className="font-semibold">App Store</span>
                </div>
              </Button>
              <Button
                size="lg"
                className="bg-[#8bc34a] hover:bg-[#689f38] text-white px-6 py-6 rounded-xl flex items-center gap-3 transition-all hover:scale-105 hover:shadow-xl"
              >
                <Play className="w-6 h-6" />
                <div className="text-left">
                  <span className="text-xs opacity-80 block">Get it on</span>
                  <span className="font-semibold">Google Play</span>
                </div>
              </Button>
            </div>
          </div>

          {/* Right Content - Phone Mockup */}
          <div className="relative flex justify-center items-center perspective-1000">
            {/* Sports Orbs */}
            <div ref={orbsRef} className="absolute inset-0 pointer-events-none">
              {sportsOrbs.map((orb, index) => (
                <div
                  key={index}
                  className="sport-orb absolute w-14 h-14 bg-white rounded-full shadow-lg flex items-center justify-center text-2xl border-2 border-[#8bc34a] animate-orbit"
                  style={{
                    '--orbit-duration': orb.duration,
                    '--radius': `${orb.radius}px`,
                    animationDelay: `${orb.delay}s`,
                    top: '50%',
                    left: '50%',
                    marginTop: '-28px',
                    marginLeft: '-28px',
                  } as React.CSSProperties}
                  title={orb.name}
                >
                  {orb.icon}
                </div>
              ))}
            </div>

            {/* Phone Mockup */}
            <div
              ref={phoneRef}
              className="relative z-10 animate-gentle-float"
              style={{
                transformStyle: 'preserve-3d',
                transform: 'rotateY(-5deg) rotateX(2deg)',
              }}
            >
              <img
                src="/hero-phone.png"
                alt="Actra App"
                className="w-72 sm:w-80 lg:w-96 drop-shadow-2xl"
              />
              
              {/* Glow effect */}
              <div
                className="absolute -inset-10 bg-[#8bc34a]/20 rounded-full blur-3xl -z-10"
                style={{ filter: 'blur(60px)' }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Floating particles */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {[...Array(8)].map((_, i) => (
          <div
            key={i}
            className="absolute w-2 h-2 bg-[#8bc34a]/20 rounded-full animate-gentle-float"
            style={{
              left: `${10 + i * 12}%`,
              top: `${20 + (i % 3) * 25}%`,
              animationDelay: `${i * 0.5}s`,
              animationDuration: `${4 + i}s`,
            }}
          />
        ))}
      </div>
    </section>
  );
}
