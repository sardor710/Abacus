import { useState, useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { MapPin, Star } from 'lucide-react';

gsap.registerPlugin(ScrollTrigger);

const cities = {
  uzbekistan: ['Tashkent', 'Samarkand', 'Bukhara', 'Fergana', 'Namangan'],
  kazakhstan: ['Almaty', 'Astana', 'Shymkent', 'Karaganda', 'Atyrau'],
};

const venuesByCity: Record<string, Array<{ name: string; rating: number; sport: string }>> = {
  Tashkent: [
    { name: 'Arena Tashkent', rating: 4.8, sport: 'Badminton' },
    { name: 'Olympic Complex', rating: 4.6, sport: 'Football' },
    { name: 'Tennis Pro Club', rating: 4.7, sport: 'Tennis' },
  ],
  Samarkand: [
    { name: 'Champions Arena', rating: 4.9, sport: 'Cricket' },
    { name: 'Registan Sports', rating: 4.5, sport: 'Football' },
  ],
  Bukhara: [
    { name: 'Bukhara Sports Center', rating: 4.4, sport: 'Swimming' },
    { name: 'Historic Court', rating: 4.6, sport: 'Tennis' },
  ],
  Almaty: [
    { name: 'Olympic Almaty', rating: 4.7, sport: 'Football' },
    { name: 'Medeu Arena', rating: 4.9, sport: 'Ice Skating' },
    { name: 'Alatau Sports', rating: 4.5, sport: 'Badminton' },
  ],
  Astana: [
    { name: 'Victory Astana', rating: 4.6, sport: 'Football' },
    { name: 'Nurzhol Complex', rating: 4.8, sport: 'Tennis' },
  ],
  Shymkent: [
    { name: 'Shymkent Arena', rating: 4.5, sport: 'Football' },
    { name: 'South Sports Hub', rating: 4.7, sport: 'Badminton' },
  ],
};

export default function CitiesSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const [activeCity, setActiveCity] = useState('Tashkent');
  const [activeCountry, setActiveCountry] = useState<'uzbekistan' | 'kazakhstan'>('uzbekistan');

  useEffect(() => {
    const ctx = gsap.context(() => {
      // Title animation
      gsap.fromTo(
        '.cities-title',
        { opacity: 0, y: 20 },
        {
          opacity: 1,
          y: 0,
          duration: 0.5,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 80%',
          },
        }
      );

      // Tabs animation
      gsap.fromTo(
        '.cities-tabs',
        { opacity: 0, x: -50 },
        {
          opacity: 1,
          x: 0,
          duration: 0.4,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 80%',
          },
        }
      );

      // Cards animation
      gsap.fromTo(
        '.city-venue-card',
        { opacity: 0, y: 40 },
        {
          opacity: 1,
          y: 0,
          duration: 0.5,
          stagger: 0.1,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 80%',
          },
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  const handleCityChange = (city: string) => {
    setActiveCity(city);
  };

  const handleCountryChange = (country: 'uzbekistan' | 'kazakhstan') => {
    setActiveCountry(country);
    setActiveCity(cities[country][0]);
  };

  const currentVenues = venuesByCity[activeCity] || venuesByCity['Tashkent'];

  return (
    <section
      ref={sectionRef}
      className="py-20 relative overflow-hidden"
      style={{ backgroundColor: '#f5f5f5' }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Title */}
        <div className="text-center mb-10">
          <h2 className="cities-title text-4xl font-bold text-[#1a1a1a]">
            Top Sports Complexes in <span className="text-[#8bc34a]">Cities</span>
          </h2>
          <div className="w-20 h-1 bg-[#8bc34a] mt-4 mx-auto rounded-full" />
        </div>

        {/* Country Tabs */}
        <div className="flex justify-center gap-4 mb-6">
          <button
            onClick={() => handleCountryChange('uzbekistan')}
            className={`px-6 py-2 rounded-full font-medium transition-all ${
              activeCountry === 'uzbekistan'
                ? 'bg-[#8bc34a] text-white'
                : 'bg-white text-[#666666] hover:bg-[#8bc34a]/10'
            }`}
          >
            Uzbekistan
          </button>
          <button
            onClick={() => handleCountryChange('kazakhstan')}
            className={`px-6 py-2 rounded-full font-medium transition-all ${
              activeCountry === 'kazakhstan'
                ? 'bg-[#8bc34a] text-white'
                : 'bg-white text-[#666666] hover:bg-[#8bc34a]/10'
            }`}
          >
            Kazakhstan
          </button>
        </div>

        {/* City Tabs */}
        <div className="cities-tabs flex flex-wrap justify-center gap-3 mb-10">
          {cities[activeCountry].map((city) => (
            <button
              key={city}
              onClick={() => handleCityChange(city)}
              className={`px-5 py-2 rounded-full text-sm font-medium transition-all ${
                activeCity === city
                  ? 'bg-[#1a1a1a] text-white'
                  : 'bg-white text-[#666666] hover:text-[#8bc34a] hover:shadow-md'
              }`}
            >
              {city}
            </button>
          ))}
        </div>

        {/* Venue Cards */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {currentVenues.map((venue, index) => (
            <div
              key={index}
              className="city-venue-card bg-white rounded-xl p-5 shadow-md hover:shadow-lg transition-all cursor-pointer group"
            >
              <div className="flex items-start justify-between mb-3">
                <div>
                  <h4 className="font-semibold text-[#1a1a1a] group-hover:text-[#8bc34a] transition-colors">
                    {venue.name}
                  </h4>
                  <div className="flex items-center gap-1 text-sm text-[#666666] mt-1">
                    <MapPin className="w-4 h-4 text-[#8bc34a]" />
                    <span>{activeCity}</span>
                  </div>
                </div>
                <div className="flex items-center gap-1 bg-yellow-50 px-2 py-1 rounded-lg">
                  <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                  <span className="text-sm font-medium">{venue.rating}</span>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs bg-[#8bc34a]/10 text-[#8bc34a] px-3 py-1 rounded-full">
                  {venue.sport}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
