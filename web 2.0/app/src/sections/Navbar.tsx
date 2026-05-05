import { useState, useEffect } from 'react';
import { Menu, X, MapPin, ChevronDown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

const cities = [
  'Tashkent',
  'Samarkand',
  'Bukhara',
  'Almaty',
  'Astana',
  'Shymkent',
];

const navLinks = [
  { label: 'Play', href: '#games' },
  { label: 'Book', href: '#venues' },
  { label: 'Train', href: '#trainers' },
];

export default function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [selectedCity, setSelectedCity] = useState('Tashkent');

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isScrolled
          ? 'bg-white/95 backdrop-blur-xl shadow-sm py-3'
          : 'bg-transparent py-5'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between">
          {/* Logo */}
          <a
            href="#"
            className="flex items-center gap-2 transition-transform duration-200 hover:scale-105"
          >
            <div className="w-10 h-10 bg-[#8bc34a] rounded-xl flex items-center justify-center">
              <span className="text-white font-bold text-xl">A</span>
            </div>
            <span className="text-2xl font-bold text-[#1a1a1a]">actra</span>
          </a>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-8">
            {/* City Selector */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button className="flex items-center gap-2 text-[#666666] hover:text-[#8bc34a] transition-colors">
                  <MapPin className="w-4 h-4" />
                  <span className="text-sm font-medium">{selectedCity}</span>
                  <ChevronDown className="w-4 h-4" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start" className="w-40">
                {cities.map((city) => (
                  <DropdownMenuItem
                    key={city}
                    onClick={() => setSelectedCity(city)}
                    className="cursor-pointer"
                  >
                    {city}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>

            {/* Nav Links */}
            <div className="flex items-center gap-6">
              {navLinks.map((link) => (
                <a
                  key={link.label}
                  href={link.href}
                  className="relative text-[#1a1a1a] font-medium hover:text-[#8bc34a] transition-colors link-underline py-1"
                >
                  {link.label}
                </a>
              ))}
            </div>

            {/* Login Button */}
            <Button
              variant="outline"
              className="border-[#8bc34a] text-[#8bc34a] hover:bg-[#8bc34a] hover:text-white transition-all"
            >
              Login
            </Button>
          </div>

          {/* Mobile Menu Button */}
          <button
            className="md:hidden p-2"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          >
            {isMobileMenuOpen ? (
              <X className="w-6 h-6 text-[#1a1a1a]" />
            ) : (
              <Menu className="w-6 h-6 text-[#1a1a1a]" />
            )}
          </button>
        </div>

        {/* Mobile Menu */}
        {isMobileMenuOpen && (
          <div className="md:hidden mt-4 pb-4 border-t border-gray-100 animate-fade-in">
            <div className="flex flex-col gap-4 pt-4">
              {/* City Selector Mobile */}
              <div className="flex items-center gap-2 text-[#666666]">
                <MapPin className="w-4 h-4" />
                <select
                  value={selectedCity}
                  onChange={(e) => setSelectedCity(e.target.value)}
                  className="bg-transparent text-sm font-medium focus:outline-none"
                >
                  {cities.map((city) => (
                    <option key={city} value={city}>
                      {city}
                    </option>
                  ))}
                </select>
              </div>

              {/* Nav Links Mobile */}
              {navLinks.map((link) => (
                <a
                  key={link.label}
                  href={link.href}
                  className="text-[#1a1a1a] font-medium py-2 hover:text-[#8bc34a] transition-colors"
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  {link.label}
                </a>
              ))}

              {/* Login Button Mobile */}
              <Button
                variant="outline"
                className="border-[#8bc34a] text-[#8bc34a] hover:bg-[#8bc34a] hover:text-white w-full"
              >
                Login / Signup
              </Button>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}
