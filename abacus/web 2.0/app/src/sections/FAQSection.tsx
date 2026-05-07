import { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Plus, X } from 'lucide-react';

gsap.registerPlugin(ScrollTrigger);

const faqs = [
  {
    id: 1,
    question: 'How can I use Actra to book sports venues or join activities?',
    answer:
      'Simply download the Actra app, create an account, and browse available venues or games in your area. You can filter by sport, location, and time. Once you find what you like, book instantly or request to join a game.',
  },
  {
    id: 2,
    question: 'What is the Actra Partner App, and how does it help venue owners?',
    answer:
      'The Actra Partner App is a dedicated platform for venue owners to manage their facilities. You can list your venue, set availability, manage bookings, track revenue, and connect with thousands of potential customers.',
  },
  {
    id: 3,
    question: 'Can I reschedule or cancel a booking? How does it work?',
    answer:
      'Yes, you can reschedule or cancel bookings through the app. Go to your bookings section, select the booking you want to modify, and choose reschedule or cancel. Please note that cancellation policies may vary by venue.',
  },
  {
    id: 4,
    question: 'What is Karma on Actra?',
    answer:
      'Karma is our community reward system. You earn Karma points by being active on the platform - booking venues, hosting games, referring friends, and receiving positive reviews. Higher Karma unlocks exclusive benefits and discounts.',
  },
  {
    id: 5,
    question: 'How do I host a game on Actra?',
    answer:
      'To host a game, go to the "Host" section in the app, select your preferred sport and venue, set the date and time, and specify the number of players needed. You can also set skill level requirements and other details.',
  },
  {
    id: 6,
    question: 'How do I contact Actra support?',
    answer:
      'You can reach our support team through the app by going to Profile > Help & Support, or email us at support@actra.uz. Our team is available 24/7 to assist you with any questions or issues.',
  },
  {
    id: 7,
    question: 'What are the benefits of using Actra?',
    answer:
      'Actra offers numerous benefits: easy venue booking, discover local games and players, find certified trainers, earn rewards through Karma, access exclusive discounts, and be part of Central Asia\'s largest sports community.',
  },
];

export default function FAQSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const [openId, setOpenId] = useState<number | null>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      // Title animation
      gsap.fromTo(
        '.faq-title',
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

      // FAQ items animation
      const items = sectionRef.current?.querySelectorAll('.faq-item');
      if (items) {
        gsap.fromTo(
          items,
          { opacity: 0, x: -30 },
          {
            opacity: 1,
            x: 0,
            duration: 0.4,
            stagger: 0.08,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: sectionRef.current,
              start: 'top 80%',
            },
          }
        );
      }
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  const toggleFaq = (id: number) => {
    setOpenId(openId === id ? null : id);
  };

  return (
    <section ref={sectionRef} className="py-20 bg-white relative">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Title */}
        <div className="text-center mb-12">
          <h2 className="faq-title text-4xl font-bold text-[#1a1a1a]">
            Frequently Asked <span className="text-[#8bc34a]">Questions</span>
          </h2>
          <div className="w-20 h-1 bg-[#8bc34a] mt-4 mx-auto rounded-full" />
        </div>

        {/* FAQ List */}
        <div className="space-y-4">
          {faqs.map((faq) => (
            <div
              key={faq.id}
              className="faq-item border border-gray-100 rounded-xl overflow-hidden transition-all duration-300 hover:bg-[#f9f9f9]"
            >
              <button
                onClick={() => toggleFaq(faq.id)}
                className="w-full flex items-center justify-between p-5 text-left"
              >
                <span className="font-medium text-[#1a1a1a] pr-4">
                  {faq.question}
                </span>
                <div
                  className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center transition-all duration-300 ${
                    openId === faq.id
                      ? 'bg-[#8bc34a] text-white rotate-45'
                      : 'bg-gray-100 text-[#666666]'
                  }`}
                >
                  {openId === faq.id ? (
                    <X className="w-4 h-4" />
                  ) : (
                    <Plus className="w-4 h-4" />
                  )}
                </div>
              </button>

              {/* Answer */}
              <div
                className={`overflow-hidden transition-all duration-300 ${
                  openId === faq.id ? 'max-h-96' : 'max-h-0'
                }`}
              >
                <div className="px-5 pb-5">
                  <div className="pt-2 border-t border-gray-100">
                    <p className="text-[#666666] leading-relaxed pt-4">
                      {faq.answer}
                    </p>
                  </div>
                </div>
              </div>

              {/* Left border indicator */}
              <div
                className={`absolute left-0 top-0 bottom-0 w-1 bg-[#8bc34a] transition-transform duration-300 origin-top ${
                  openId === faq.id ? 'scale-y-100' : 'scale-y-0'
                }`}
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
