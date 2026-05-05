import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { MapPin, Users, Clock, ArrowRight, Flame } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

gsap.registerPlugin(ScrollTrigger);

const games = [
  {
    id: 1,
    sport: 'Badminton',
    type: 'Doubles',
    host: 'Aziz',
    karma: '2.4K',
    date: 'Tue, 03 Feb 2026',
    time: '08:30 AM - 11:30 AM',
    venue: 'Arena Tashkent',
    distance: '2.3',
    level: 'Beginner - Professional',
    spots: { filled: 3, total: 4 },
    urgency: 'Only 1 Slot',
    image: '/game-1.jpg',
  },
  {
    id: 2,
    sport: 'Football',
    type: '5-a-side',
    host: 'Dmitry',
    karma: '1.8K',
    date: 'Tue, 03 Feb 2026',
    time: '06:00 PM - 08:00 PM',
    venue: 'Olympic Almaty',
    distance: '1.8',
    level: 'Intermediate - Advanced',
    spots: { filled: 2, total: 10 },
    image: '/game-2.jpg',
  },
  {
    id: 3,
    sport: 'Tennis',
    type: 'Singles',
    host: 'Gulnara',
    karma: '3.2K',
    date: 'Wed, 04 Feb 2026',
    time: '07:00 AM - 09:00 AM',
    venue: 'Champions Samarkand',
    distance: '3.1',
    level: 'Beginner - Intermediate',
    spots: { filled: 1, total: 2 },
    status: 'BOOKED',
    image: '/game-3.jpg',
  },
  {
    id: 4,
    sport: 'Swimming',
    type: 'Freestyle',
    host: 'Bekzat',
    karma: '1.5K',
    date: 'Wed, 04 Feb 2026',
    time: '06:30 PM - 08:00 PM',
    venue: 'Victory Astana',
    distance: '0.9',
    level: 'All Levels',
    spots: { filled: 5, total: 8 },
    urgency: 'Only 3 Slots',
    image: '/game-4.jpg',
  },
  {
    id: 5,
    sport: 'Cricket',
    type: 'T20',
    host: 'Rahul',
    karma: '4.1K',
    date: 'Thu, 05 Feb 2026',
    time: '02:00 PM - 06:00 PM',
    venue: 'National Stadium',
    distance: '4.2',
    level: 'Intermediate - Professional',
    spots: { filled: 8, total: 22 },
    image: '/game-5.jpg',
  },
  {
    id: 6,
    sport: 'Table Tennis',
    type: 'Doubles',
    host: 'Aizhan',
    karma: '2.1K',
    date: 'Thu, 05 Feb 2026',
    time: '07:00 PM - 09:00 PM',
    venue: 'Sports Complex',
    distance: '1.5',
    level: 'Beginner - Advanced',
    spots: { filled: 2, total: 4 },
    urgency: 'Only 2 Slots',
    image: '/game-6.jpg',
  },
];

export default function DiscoverGames() {
  const sectionRef = useRef<HTMLElement>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      // Title animation
      gsap.fromTo(
        '.games-title',
        { opacity: 0, x: -30 },
        {
          opacity: 1,
          x: 0,
          duration: 0.5,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 80%',
          },
        }
      );

      // Cards animation
      const cards = scrollContainerRef.current?.querySelectorAll('.game-card');
      if (cards) {
        gsap.fromTo(
          cards,
          { opacity: 0, x: 100 },
          {
            opacity: 1,
            x: 0,
            duration: 0.5,
            stagger: 0.1,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: scrollContainerRef.current,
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
      id="games"
      className="py-20 relative overflow-hidden"
      style={{ background: 'linear-gradient(180deg, #f1f8e9 0%, #e8f5e9 100%)' }}
    >
      {/* Diagonal stripe pattern */}
      <div
        className="absolute inset-0 opacity-5"
        style={{
          backgroundImage: `repeating-linear-gradient(
            45deg,
            transparent,
            transparent 10px,
            #8bc34a 10px,
            #8bc34a 12px
          )`,
        }}
      />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-10">
          <div className="games-title">
            <h2 className="text-4xl font-bold text-[#1a1a1a]">
              Discover <span className="text-[#8bc34a]">Games</span>
            </h2>
            <div className="w-20 h-1 bg-[#8bc34a] mt-3 rounded-full" />
          </div>
          <Button
            variant="outline"
            className="games-title self-start sm:self-auto border-[#8bc34a] text-[#8bc34a] hover:bg-[#8bc34a] hover:text-white group transition-all"
          >
            See All Games
            <ArrowRight className="w-4 h-4 ml-2 transition-transform group-hover:translate-x-1" />
          </Button>
        </div>

        {/* Progress bar */}
        <div className="h-1 bg-gray-200 rounded-full mb-8 overflow-hidden">
          <div className="h-full w-1/3 bg-[#8bc34a] rounded-full" />
        </div>

        {/* Horizontal Scroll Container */}
        <div
          ref={scrollContainerRef}
          className="flex gap-6 overflow-x-auto pb-6 snap-x snap-mandatory scrollbar-hide"
          style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
        >
          {games.map((game) => (
            <div
              key={game.id}
              className="game-card flex-shrink-0 w-[380px] snap-center bg-white rounded-2xl overflow-hidden shadow-md hover:shadow-xl transition-all duration-300 group"
            >
              {/* Image */}
              <div className="relative h-44 overflow-hidden">
                <img
                  src={game.image}
                  alt={game.sport}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
                
                {/* Sport badge */}
                <Badge className="absolute top-3 left-3 bg-[#8bc34a] text-white">
                  {game.sport}
                </Badge>

                {/* Status/Urgency */}
                {game.status && (
                  <Badge className="absolute top-3 right-3 bg-gray-500 text-white">
                    {game.status}
                  </Badge>
                )}
                {game.urgency && (
                  <div className="absolute top-3 right-3 flex items-center gap-1 bg-red-500 text-white px-3 py-1 rounded-full text-xs font-medium">
                    <Flame className="w-3 h-3" />
                    {game.urgency}
                  </div>
                )}

                {/* Type badge */}
                <div className="absolute bottom-3 left-3 text-white">
                  <span className="text-sm font-medium">{game.type}</span>
                </div>
              </div>

              {/* Content */}
              <div className="p-5">
                {/* Host info */}
                <div className="flex items-center gap-2 mb-3">
                  <div className="w-8 h-8 bg-[#8bc34a]/20 rounded-full flex items-center justify-center">
                    <span className="text-sm font-semibold text-[#8bc34a]">
                      {game.host[0]}
                    </span>
                  </div>
                  <div>
                    <span className="text-sm font-medium text-[#1a1a1a]">
                      {game.host}
                    </span>
                    <span className="text-xs text-[#666666] ml-2">
                      | {game.karma} Karma
                    </span>
                  </div>
                </div>

                {/* Date & Time */}
                <div className="flex items-center gap-2 text-sm text-[#666666] mb-2">
                  <Clock className="w-4 h-4 text-[#8bc34a]" />
                  <span>
                    {game.date}, {game.time}
                  </span>
                </div>

                {/* Venue */}
                <div className="flex items-center gap-2 text-sm text-[#666666] mb-3">
                  <MapPin className="w-4 h-4 text-[#8bc34a]" />
                  <span>
                    {game.venue} (~{game.distance} Kms)
                  </span>
                </div>

                {/* Level */}
                <div className="text-sm text-[#666666] mb-4">
                  <span className="font-medium text-[#1a1a1a]">Level:</span>{' '}
                  {game.level}
                </div>

                {/* Footer */}
                <div className="flex items-center justify-between pt-3 border-t border-gray-100">
                  <div className="flex items-center gap-2">
                    <Users className="w-4 h-4 text-[#8bc34a]" />
                    <span className="text-sm text-[#666666]">
                      {game.spots.filled}/{game.spots.total} Going
                    </span>
                  </div>
                  <Button
                    size="sm"
                    className="bg-[#8bc34a] hover:bg-[#689f38] text-white transition-all hover:scale-105"
                  >
                    Join
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
