import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowRight, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';

gsap.registerPlugin(ScrollTrigger);

export default function AboutTeam() {
  const sectionRef = useRef<HTMLElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const imageRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      // Content animation
      const words = contentRef.current?.querySelectorAll('.word');
      if (words) {
        gsap.fromTo(
          words,
          { opacity: 0, y: 30 },
          {
            opacity: 1,
            y: 0,
            duration: 0.6,
            stagger: 0.1,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: contentRef.current,
              start: 'top 80%',
            },
          }
        );
      }

      // Body text animation
      gsap.fromTo(
        '.about-body',
        { opacity: 0, y: 20 },
        {
          opacity: 1,
          y: 0,
          duration: 0.5,
          ease: 'power3.out',
          delay: 0.3,
          scrollTrigger: {
            trigger: contentRef.current,
            start: 'top 80%',
          },
        }
      );

      // Buttons animation
      gsap.fromTo(
        '.about-buttons',
        { opacity: 0, x: -30 },
        {
          opacity: 1,
          x: 0,
          duration: 0.4,
          ease: 'back.out(1.7)',
          delay: 0.5,
          scrollTrigger: {
            trigger: contentRef.current,
            start: 'top 80%',
          },
        }
      );

      // Image mask reveal
      gsap.fromTo(
        imageRef.current,
        { opacity: 0, clipPath: 'circle(0% at 50% 50%)' },
        {
          opacity: 1,
          clipPath: 'circle(100% at 50% 50%)',
          duration: 1,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: imageRef.current,
            start: 'top 80%',
          },
        }
      );

      // Parallax on scroll
      ScrollTrigger.create({
        trigger: sectionRef.current,
        start: 'top bottom',
        end: 'bottom top',
        scrub: 1,
        onUpdate: (self) => {
          if (imageRef.current) {
            gsap.to(imageRef.current, {
              y: self.progress * -30,
              duration: 0.1,
            });
          }
          if (contentRef.current) {
            gsap.to(contentRef.current, {
              y: self.progress * 10,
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
      className="py-20 relative overflow-hidden"
      style={{
        background: 'linear-gradient(135deg, #e8f5e9 0%, #c8e6c9 100%)',
      }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Content */}
          <div ref={contentRef} className="space-y-6">
            <h2 className="text-4xl sm:text-5xl font-bold text-[#1a1a1a]">
              <span className="word inline-block">About</span>{' '}
              <span className="word inline-block">the</span>{' '}
              <span className="word inline-block text-[#8bc34a]">Team</span>
            </h2>

            <p className="about-body text-lg text-[#666666] leading-relaxed max-w-lg">
              We're a passionate group of sports enthusiasts, developers, and
              designers building Central Asia's largest sports community. Our
              mission is to make sports accessible to everyone, connecting
              athletes, venues, and games through seamless digital experiences.
            </p>

            <div className="about-buttons flex flex-wrap gap-4 pt-4">
              <Button
                size="lg"
                className="bg-[#1a1a1a] hover:bg-[#333] text-white px-6 py-6 rounded-xl flex items-center gap-2 transition-all hover:scale-105"
              >
                Read Our Story
                <ArrowRight className="w-4 h-4" />
              </Button>

              <Button
                size="lg"
                variant="outline"
                className="border-[#8bc34a] text-[#8bc34a] hover:bg-[#8bc34a] hover:text-white px-6 py-6 rounded-xl flex items-center gap-2 transition-all hover:scale-105 relative overflow-hidden group"
              >
                <Sparkles className="w-4 h-4 animate-pulse" />
                We're Hiring!
                {/* Pulsing glow */}
                <span className="absolute inset-0 bg-[#8bc34a]/20 rounded-xl animate-ping opacity-0 group-hover:opacity-100" />
              </Button>
            </div>
          </div>

          {/* Image */}
          <div
            ref={imageRef}
            className="relative"
          >
            <div className="relative rounded-2xl overflow-hidden shadow-2xl">
              <img
                src="/team.jpg"
                alt="Actra Team"
                className="w-full h-auto"
              />
              {/* Overlay gradient */}
              <div className="absolute inset-0 bg-gradient-to-tr from-[#8bc34a]/20 to-transparent" />
            </div>

            {/* Decorative elements */}
            <div className="absolute -top-6 -right-6 w-24 h-24 bg-[#8bc34a]/20 rounded-full blur-2xl" />
            <div className="absolute -bottom-6 -left-6 w-32 h-32 bg-[#8bc34a]/30 rounded-full blur-3xl" />
          </div>
        </div>
      </div>
    </section>
  );
}
