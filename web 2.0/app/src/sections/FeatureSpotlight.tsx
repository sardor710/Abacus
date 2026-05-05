import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Gift, UserCheck, Building2, MessageSquare, ArrowRight } from 'lucide-react';

gsap.registerPlugin(ScrollTrigger);

const features = [
  {
    id: 1,
    icon: Gift,
    title: 'Refer Friends, Earn Rewards',
    description: 'Invite friends to join Actra and earn karma points for every successful referral.',
    cta: 'Invite Now',
    color: '#ff9800',
    bgColor: '#fff3e0',
  },
  {
    id: 2,
    icon: UserCheck,
    title: 'Expert Trainers Near You',
    description: 'Connect with certified coaches for any sport and level. Get personalized training.',
    cta: 'Find Trainers',
    color: '#2196f3',
    bgColor: '#e3f2fd',
  },
  {
    id: 3,
    icon: Building2,
    title: 'Own a Sports Venue?',
    description: 'List your facility and reach thousands of players. Grow your business with Actra.',
    cta: 'List Business',
    color: '#8bc34a',
    bgColor: '#e8f5e9',
  },
  {
    id: 4,
    icon: MessageSquare,
    title: 'We Value Your Thoughts',
    description: 'Help us improve your sports experience. Share feedback and shape the future.',
    cta: 'Give Feedback',
    color: '#9c27b0',
    bgColor: '#f3e5f5',
  },
];

export default function FeatureSpotlight() {
  const sectionRef = useRef<HTMLElement>(null);
  const cardsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      // Cards unfold animation
      const cards = cardsRef.current?.querySelectorAll('.feature-card');
      if (cards) {
        gsap.fromTo(
          cards,
          { opacity: 0, rotate: -3, x: -50 },
          {
            opacity: 1,
            rotate: 0,
            x: 0,
            duration: 0.6,
            stagger: 0.1,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: cardsRef.current,
              start: 'top 80%',
            },
          }
        );
      }

      // Icon pop animation
      const icons = cardsRef.current?.querySelectorAll('.feature-icon');
      if (icons) {
        gsap.fromTo(
          icons,
          { opacity: 0, scale: 0 },
          {
            opacity: 1,
            scale: 1,
            duration: 0.4,
            stagger: 0.1,
            ease: 'back.out(1.7)',
            delay: 0.3,
            scrollTrigger: {
              trigger: cardsRef.current,
              start: 'top 80%',
            },
          }
        );
      }
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="trainers"
      className="py-20 relative overflow-hidden"
      style={{ backgroundColor: '#f5f5f5' }}
    >
      {/* Dot pattern */}
      <div
        className="absolute inset-0 opacity-30"
        style={{
          backgroundImage: `radial-gradient(circle, #8bc34a 1px, transparent 1px)`,
          backgroundSize: '24px 24px',
        }}
      />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Cards Grid */}
        <div
          ref={cardsRef}
          className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5"
        >
          {features.map((feature) => {
            const Icon = feature.icon;
            return (
              <div
                key={feature.id}
                className="feature-card group bg-white rounded-2xl p-6 shadow-md hover:shadow-xl transition-all duration-300 cursor-pointer"
                style={{
                  transformOrigin: 'top left',
                }}
              >
                {/* Icon */}
                <div
                  className="feature-icon w-14 h-14 rounded-xl flex items-center justify-center mb-5 transition-transform duration-300 group-hover:rotate-12 group-hover:scale-110"
                  style={{ backgroundColor: feature.bgColor }}
                >
                  <Icon
                    className="w-7 h-7"
                    style={{ color: feature.color }}
                  />
                </div>

                {/* Content */}
                <h3 className="font-semibold text-lg text-[#1a1a1a] mb-2 group-hover:text-[#8bc34a] transition-colors">
                  {feature.title}
                </h3>
                <p className="text-sm text-[#666666] mb-4 line-clamp-2">
                  {feature.description}
                </p>

                {/* CTA */}
                <button
                  className="flex items-center gap-2 text-sm font-medium transition-all group-hover:gap-3"
                  style={{ color: feature.color }}
                >
                  {feature.cta}
                  <ArrowRight className="w-4 h-4" />
                </button>

                {/* Hover border */}
                <div
                  className="absolute inset-0 border-2 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none"
                  style={{ borderColor: feature.color }}
                />
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
