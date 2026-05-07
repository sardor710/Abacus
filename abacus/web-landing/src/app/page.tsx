import { Navbar } from "@/components/sections/navbar";
import { Hero } from "@/components/sections/hero";
import { Stats } from "@/components/sections/stats";
import { BentoGrid } from "@/components/sections/bento-grid";
import { StickyPhone } from "@/components/sections/sticky-phone";
import { Testimonials } from "@/components/sections/testimonials";
import { AppDownload } from "@/components/sections/app-download";
import { CTA } from "@/components/sections/cta";
import { Footer } from "@/components/sections/footer";

export default function Home() {
  return (
    <main className="relative">
      <Navbar />
      <Hero />
      <Stats />
      <section id="features">
        <BentoGrid />
      </section>
      <section id="how-it-works">
        <StickyPhone />
      </section>
      <Testimonials />
      <AppDownload />
      <CTA />
      <Footer />
    </main>
  );
}
