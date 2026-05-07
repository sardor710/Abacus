import { useEffect } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Navbar from './sections/Navbar';
import Hero from './sections/Hero';
import FeaturedVenues from './sections/FeaturedVenues';
import DiscoverGames from './sections/DiscoverGames';
import PopularSports from './sections/PopularSports';
import FeatureSpotlight from './sections/FeatureSpotlight';
import BlogSection from './sections/BlogSection';
import AboutTeam from './sections/AboutTeam';
import FAQSection from './sections/FAQSection';
import AppDownload from './sections/AppDownload';
import CitiesSection from './sections/CitiesSection';
import Footer from './sections/Footer';
import './App.css';

gsap.registerPlugin(ScrollTrigger);

function App() {
  useEffect(() => {
    // Initialize scroll animations
    const sections = document.querySelectorAll('.animate-on-scroll');
    
    sections.forEach((section) => {
      gsap.fromTo(
        section,
        { opacity: 0, y: 40 },
        {
          opacity: 1,
          y: 0,
          duration: 0.8,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: section,
            start: 'top 85%',
            toggleActions: 'play none none none',
          },
        }
      );
    });

    return () => {
      ScrollTrigger.getAll().forEach((trigger) => trigger.kill());
    };
  }, []);

  return (
    <div className="min-h-screen bg-white overflow-x-hidden">
      <Navbar />
      <main>
        <Hero />
        <FeaturedVenues />
        <DiscoverGames />
        <PopularSports />
        <FeatureSpotlight />
        <BlogSection />
        <AboutTeam />
        <FAQSection />
        <AppDownload />
        <CitiesSection />
      </main>
      <Footer />
    </div>
  );
}

export default App;
