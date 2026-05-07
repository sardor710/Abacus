import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Star, MapPin, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';

gsap.registerPlugin(ScrollTrigger);

const venues = [
  {
    id: 1,
    name: 'Arena Tashkent',
    rating: 4.8,
    reviews: 156,
    address: '45 Amir Temur Avenue, Tashkent',
    distance: '2.3',
    image: '/venue-1.jpg',
  },
  {
    id: 2,
    name: 'Olympic Almaty',
    rating: 4.6,
    reviews: 89,
    address: '12 Dostyk Avenue, Almaty',
    distance: '1.8',
    image: '/venue-2.jpg',
  },
  {
    id: 3,
    name: 'Champions Samarkand',
    rating: 4.9,
    reviews: 234,
    address: '78 Registan Street, Samarkand',
    distance: '3.1',
    image: '/venue-3.jpg',
  },
  {
    id: 4,
    name: 'Victory Astana',
    rating: 4.5,
    reviews: 67,
    address: '23 Nurzhol Boulevard, Astana',
    distance: '0.9',
    image: '/venue-4.jpg',
  },
];

export default function FeaturedVenues() {
  const sectionRef = useRef<HTMLElement>(null);
  const cardsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      // Title animation
      gsap.fromTo(
        '.venues-title',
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

      // Cards stagger animation
      const cards = cardsRef.current?.querySelectorAll('.venue-card');
      if (cards) {
        gsap.fromTo(
          cards,
          { opacity: 0, y: 60 },
          {
            opacity: 1,
            y: 0,
            duration: 0.6,
            stagger: 0.12,
            ease: 'power3.out',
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
      id="venues"
      className="py-20 bg-white relative overflow-hidden"
    >
      {/* Subtle radial gradient */}
      <div
        className="absolute inset-0 opacity-50"
        style={{
          background: 'radial-gradient(ellipse at center, #f1f8e9 0%, transparent 70%)',
        }}
      />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-12">
          <div className="venues-title">
            <h2 className="text-4xl font-bold text-[#1a1a1a]">
              Featured <span className="text-[#8bc34a]">Venues</span>
            </h2>
            <div className="w-20 h-1 bg-[#8bc34a] mt-3 rounded-full" />
          </div>
          <Button
            variant="outline"
            className="venues-title self-start sm:self-auto border-[#8bc34a] text-[#8bc34a] hover:bg-[#8bc34a] hover:text-white group transition-all"
          >
            See All Venues
            <ArrowRight className="w-4 h-4 ml-2 transition-transform group-hover:translate-x-1" />
          </Button>
        </div>

        {/* Venue Cards Grid */}
        <div
          ref={cardsRef}
          className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6"
        >
          {venues.map((venue, index) => (
            <div
              key={venue.id}
              className={`venue-card group bg-white rounded-2xl overflow-hidden shadow-md hover:shadow-xl transition-all duration-300 hover-lift card-3d ${
                index % 2 === 1 ? 'lg:translate-y-4' : ''
              }`}
            >
              {/* Image */}
              <div className="relative h-48 overflow-hidden">
                <img
                  src={venue.image}
                  alt={venue.name}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                />
                <div className="absolute top-3 right-3 bg-white/90 backdrop-blur-sm px-2 py-1 rounded-lg flex items-center gap-1">
                  <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                  <span className="text-sm font-semibold text-[#1a1a1a]">
                    {venue.rating}
                  </span>
                </div>
              </div>

              {/* Content */}
              <div className="p-4">
                <h3 className="font-semibold text-lg text-[#1a1a1a] mb-1 group-hover:text-[#8bc34a] transition-colors">
                  {venue.name}
                </h3>
                <p className="text-sm text-[#666666] mb-2 line-clamp-1">
                  {venue.address}
                </p>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1 text-sm text-[#666666]">
                    <MapPin className="w-4 h-4 text-[#8bc34a]" />
                    <span>~{venue.distance} Kms</span>
                  </div>
                  <span className="text-xs text-[#666666]">
                    ({venue.reviews} reviews)
                  </span>
                </div>
              </div>

              {/* Hover border */}
              <div className="absolute inset-0 border-2 border-transparent group-hover:border-[#8bc34a] rounded-2xl transition-colors pointer-events-none" />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
