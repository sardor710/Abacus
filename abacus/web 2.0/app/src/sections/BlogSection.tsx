import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowRight, Calendar, User } from 'lucide-react';
import { Button } from '@/components/ui/button';

gsap.registerPlugin(ScrollTrigger);

const blogs = [
  {
    id: 1,
    title: 'The Ultimate Guide to Badminton in Central Asia',
    excerpt: 'Discover the best courts, techniques, and training tips to elevate your game.',
    date: 'January 15, 2026',
    author: 'Actra Team',
    image: '/blog-1.jpg',
    featured: true,
  },
  {
    id: 2,
    title: 'Football Culture in Uzbekistan',
    excerpt: 'Exploring the passion and growth of football across the region.',
    date: 'January 10, 2026',
    author: 'Sarah Kim',
    image: '/blog-2.jpg',
    featured: false,
  },
  {
    id: 3,
    title: 'Tennis for Beginners: Getting Started',
    excerpt: 'Everything you need to know to start your tennis journey.',
    date: 'January 5, 2026',
    author: 'Mike Chen',
    image: '/blog-3.jpg',
    featured: false,
  },
  {
    id: 4,
    title: 'Swimming Health Benefits',
    excerpt: 'Why swimming is one of the best full-body workouts.',
    date: 'January 3, 2026',
    author: 'Actra Team',
    image: '/blog-4.jpg',
    featured: false,
  },
  {
    id: 5,
    title: 'Cricket Rising in Kazakhstan',
    excerpt: 'How cricket is gaining popularity in Central Asia.',
    date: 'December 28, 2025',
    author: 'Rahul Sharma',
    image: '/blog-5.jpg',
    featured: false,
  },
  {
    id: 6,
    title: 'Table Tennis Techniques',
    excerpt: 'Master the spin and control for better gameplay.',
    date: 'December 20, 2025',
    author: 'Aizhan T',
    image: '/blog-6.jpg',
    featured: false,
  },
];

export default function BlogSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const featuredRef = useRef<HTMLDivElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      // Title animation
      gsap.fromTo(
        '.blog-title',
        { opacity: 0, y: 20 },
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

      // Featured article animation
      gsap.fromTo(
        featuredRef.current,
        { opacity: 0, clipPath: 'inset(0 100% 0 0)' },
        {
          opacity: 1,
          clipPath: 'inset(0 0% 0 0)',
          duration: 0.8,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: featuredRef.current,
            start: 'top 80%',
          },
        }
      );

      // Grid articles animation
      const gridItems = gridRef.current?.querySelectorAll('.blog-card');
      if (gridItems) {
        gsap.fromTo(
          gridItems,
          { opacity: 0, y: 40 },
          {
            opacity: 1,
            y: 0,
            duration: 0.5,
            stagger: 0.1,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: gridRef.current,
              start: 'top 80%',
            },
          }
        );
      }
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  const featuredBlog = blogs.find((b) => b.featured);
  const otherBlogs = blogs.filter((b) => !b.featured);

  return (
    <section
      ref={sectionRef}
      className="py-20 bg-white relative overflow-hidden"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-12">
          <div className="blog-title">
            <h2 className="text-4xl font-bold text-[#1a1a1a]">
              Blogs to Keep You <span className="text-[#8bc34a]">Fit!</span>
            </h2>
            <div className="w-20 h-1 bg-[#8bc34a] mt-3 rounded-full" />
          </div>
          <Button
            variant="outline"
            className="blog-title self-start sm:self-auto border-[#8bc34a] text-[#8bc34a] hover:bg-[#8bc34a] hover:text-white group transition-all"
          >
            View All Blogs
            <ArrowRight className="w-4 h-4 ml-2 transition-transform group-hover:translate-x-1" />
          </Button>
        </div>

        {/* Magazine Grid */}
        <div className="grid lg:grid-cols-3 gap-6">
          {/* Featured Article */}
          {featuredBlog && (
            <div
              ref={featuredRef}
              className="lg:col-span-2 lg:row-span-2 group cursor-pointer"
            >
              <div className="relative h-full min-h-[400px] rounded-2xl overflow-hidden">
                <img
                  src={featuredBlog.image}
                  alt={featuredBlog.title}
                  className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
                
                {/* Content */}
                <div className="absolute bottom-0 left-0 right-0 p-6 sm:p-8">
                  <div className="flex items-center gap-4 text-white/80 text-sm mb-3">
                    <span className="flex items-center gap-1">
                      <Calendar className="w-4 h-4" />
                      {featuredBlog.date}
                    </span>
                    <span className="flex items-center gap-1">
                      <User className="w-4 h-4" />
                      {featuredBlog.author}
                    </span>
                  </div>
                  <h3 className="text-2xl sm:text-3xl font-bold text-white mb-3 group-hover:text-[#8bc34a] transition-colors">
                    {featuredBlog.title}
                  </h3>
                  <p className="text-white/80 mb-4 line-clamp-2">
                    {featuredBlog.excerpt}
                  </p>
                  <button className="flex items-center gap-2 text-[#8bc34a] font-medium group/btn">
                    Read More
                    <ArrowRight className="w-4 h-4 transition-transform group-hover/btn:translate-x-1" />
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Secondary Articles */}
          <div ref={gridRef} className="space-y-6">
            {otherBlogs.slice(0, 2).map((blog) => (
              <div
                key={blog.id}
                className="blog-card group cursor-pointer bg-white rounded-xl overflow-hidden shadow-md hover:shadow-lg transition-all"
              >
                <div className="relative h-40 overflow-hidden">
                  <img
                    src={blog.image}
                    alt={blog.title}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
                </div>
                <div className="p-4">
                  <div className="flex items-center gap-3 text-xs text-[#666666] mb-2">
                    <span>{blog.date}</span>
                    <span>|</span>
                    <span>{blog.author}</span>
                  </div>
                  <h4 className="font-semibold text-[#1a1a1a] group-hover:text-[#8bc34a] transition-colors line-clamp-2">
                    {blog.title}
                  </h4>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom Grid */}
        <div ref={gridRef} className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 mt-6">
          {otherBlogs.slice(2).map((blog) => (
            <div
              key={blog.id}
              className="blog-card group cursor-pointer bg-white rounded-xl overflow-hidden shadow-md hover:shadow-lg transition-all"
            >
              <div className="relative h-48 overflow-hidden">
                <img
                  src={blog.image}
                  alt={blog.title}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
              </div>
              <div className="p-4">
                <div className="flex items-center gap-3 text-xs text-[#666666] mb-2">
                  <span className="flex items-center gap-1">
                    <Calendar className="w-3 h-3" />
                    {blog.date}
                  </span>
                  <span>|</span>
                  <span className="flex items-center gap-1">
                    <User className="w-3 h-3" />
                    {blog.author}
                  </span>
                </div>
                <h4 className="font-semibold text-[#1a1a1a] group-hover:text-[#8bc34a] transition-colors line-clamp-2">
                  {blog.title}
                </h4>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
