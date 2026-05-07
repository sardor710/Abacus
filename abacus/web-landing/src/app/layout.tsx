import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { LenisProvider } from "@/components/providers/lenis-provider";
import { Preloader } from "@/components/ui/preloader";
import { CustomCursor } from "@/components/ui/custom-cursor";

// Inter for body/UI text
const inter = Inter({
  subsets: ["latin", "cyrillic"],
  variable: "--font-inter",
  display: "swap",
});

// Clash Display for headings (loaded via CSS from Fontshare)
// We use a CSS variable fallback approach

export const metadata: Metadata = {
  metadataBase: new URL("https://actra.uz"),
  title: {
    default: "Actra – Book Sports Venues Instantly in Tashkent | #1 Sports App",
    template: "%s | Actra",
  },
  description:
    "Uzbekistan's premier sports booking platform. Book football pitches, tennis courts, padel, basketball in Tashkent, Samarkand, Bukhara. Join 5,000+ athletes. 100+ venues. Real-time availability.",
  keywords: [
    // English keywords
    "sports booking Tashkent",
    "football pitch booking Uzbekistan",
    "tennis court Tashkent",
    "padel Uzbekistan",
    "basketball court booking",
    "sports venue booking app",
    "Actra app",
    "book sports court online",
    "gym near me Tashkent",
    "sports community Uzbekistan",
    // Russian keywords (big market in Uzbekistan)
    "бронирование спортивных площадок Ташкент",
    "аренда теннисного корта",
    "футбольное поле аренда",
    "спортивные залы Ташкент",
    // Uzbek keywords
    "sport maydoni band qilish",
    "tennis kort Toshkent",
    // Location-based
    "Chilanzar sports",
    "Mirabad gym",
    "Yunusabad tennis",
    "Sergeli football",
  ],
  authors: [{ name: "Actra Team", url: "https://actra.uz" }],
  creator: "Actra",
  publisher: "Actra",
  category: "Sports",
  openGraph: {
    type: "website",
    locale: "en_US",
    alternateLocale: ["ru_RU", "uz_UZ"],
    url: "https://actra.uz",
    siteName: "Actra",
    title: "Actra – #1 Sports Venue Booking App in Uzbekistan",
    description:
      "Book football, tennis, padel & more in seconds. Join 5,000+ athletes across Tashkent. Real-time availability, instant confirmation.",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "Actra - Book Sports Venues Instantly in Tashkent",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Actra – Book Sports Venues in Tashkent",
    description:
      "The all-in-one platform for athletes in Uzbekistan. 100+ venues. 5,000+ athletes.",
    images: ["/og-image.png"],
    creator: "@actra_uz",
    site: "@actra_uz",
  },
  robots: {
    index: true,
    follow: true,
    nocache: false,
    googleBot: {
      index: true,
      follow: true,
      noimageindex: false,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  icons: {
    icon: "/favicon.ico",
    shortcut: "/favicon-16x16.png",
    apple: "/apple-touch-icon.png",
  },
  manifest: "/manifest.json",
  verification: {
    google: "your-google-verification-code",
    yandex: "your-yandex-verification-code",
  },
  alternates: {
    canonical: "https://actra.uz",
    languages: {
      "en-US": "https://actra.uz",
      "ru-RU": "https://actra.uz/ru",
      "uz-UZ": "https://actra.uz/uz",
    },
  },
  other: {
    "geo.region": "UZ-TK",
    "geo.placename": "Tashkent",
    "geo.position": "41.2995;69.2401",
    "ICBM": "41.2995, 69.2401",
  },
};

// JSON-LD structured data for local business
const jsonLd = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  name: "Actra",
  applicationCategory: "SportsApplication",
  operatingSystem: "iOS, Android",
  offers: {
    "@type": "Offer",
    price: "0",
    priceCurrency: "USD",
  },
  aggregateRating: {
    "@type": "AggregateRating",
    ratingValue: "4.8",
    ratingCount: "1250",
  },
  description: "Book sports venues instantly in Uzbekistan",
  author: {
    "@type": "Organization",
    name: "Actra",
    url: "https://actra.uz",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <head>
        {/* Preconnect to font CDN */}
        <link rel="preconnect" href="https://api.fontshare.com" crossOrigin="anonymous" />

        {/* JSON-LD structured data */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body
        className={`${inter.variable} font-sans antialiased`}
        style={{
          backgroundColor: 'var(--color-background)',
          color: 'var(--color-text)'
        }}
      >
        <Preloader />
        <CustomCursor />
        <LenisProvider>
          {children}
        </LenisProvider>
      </body>
    </html>
  );
}
