import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const sports = [
  { name: 'Badminton', icon: '🏸', color: '#8bc34a' },
  { name: 'Football', icon: '⚽', color: '#4caf50' },
  { name: 'Cricket', icon: '🏏', color: '#ff9800' },
  { name: 'Swimming', icon: '🏊', color: '#2196f3' },
  { name: 'Tennis', icon: '🎾', color: '#f44336' },
  { name: 'Table Tennis', icon: '🏓', color: '#9c27b0' },
];

export default function PopularSports() {
  const sectionRef = useRef<HTMLElement>(null);
  const iconsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      // Title animation
      gsap.fromTo(
        '.sports-title',
        { opacity: 0, scale: 0.8 },
        {
          opacity: 1,
          scale: 1,
          duration: 0.5,
          ease: 'back.out(1.7)',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 80%',
          },
        }
      );

      // Icons spiral to grid animation
      const icons = iconsRef.current?.querySelectorAll('.sport-icon');
      if (icons) {
        // Initial orbital position
        gsap.set(icons, {
          opacity: 0,
          scale: 0,
        });

        // Animate to grid
        gsap.to(icons, {
          opacity: 1,
          scale: 1,
          duration: 0.4,
          stagger: 0.08,
          ease: 'back.out(1.7)',
          scrollTrigger: {
            trigger: iconsRef.current,
            start: 'top 80%',
          },
        });
      }
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      className="py-20 bg-white relative overflow-hidden"
    >
      {/* Radial gradient burst */}
      <div
        className="absolute inset-0"
        style={{
          background: 'radial-gradient(ellipse at center, #f1f8e9 0%, transparent 60%)',
        }}
      />

      <div className="relative max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Title */}
        <div className="text-center mb-16">
          <h2 className="sports-title text-4xl font-bold text-[#1a1a1a]">
            Popular <span className="text-[#8bc34a]">Sports</span>
          </h2>
          <div className="w-20 h-1 bg-[#8bc34a] mt-4 mx-auto rounded-full" />
        </div>

        {/* Sports Icons Grid */}
        <div
          ref={iconsRef}
          className="grid grid-cols-3 sm:grid-cols-6 gap-8"
        >
          {sports.map((sport, index) => (
            <div
              key={sport.name}
              className="sport-icon flex flex-col items-center gap-3 group cursor-pointer"
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              <div
                className="w-20 h-20 rounded-full flex items-center justify-center text-4xl shadow-md transition-all duration-300 group-hover:scale-115 group-hover:shadow-xl"
                style={{
                  backgroundColor: `${sport.color}20`,
                  border: `2px solid ${sport.color}`,
                }}
              >
                <span className="transition-transform duration-300 group-hover:scale-110">
                  {sport.icon}
                </span>
              </div>
              <span className="text-sm font-medium text-[#1a1a1a] group-hover:text-[#8bc34a] transition-colors text-center">
                {sport.name}
              </span>
            </div>
          ))}
        </div>

        {/* Floating animation for icons */}
        <style>{`
          @keyframes gentle-bob {
            0%, 100% { transform: translateY(0); }
            50% { transform: translateY(-8px); }
          }
          .sport-icon:nth-child(odd) {
            animation: gentle-bob 3s ease-in-out infinite;
          }
          .sport-icon:nth-child(even) {
            animation: gentle-bob 3s ease-in-out infinite 1.5s;
          }
        `}</style>
      </div>
    </section>
  );
}
