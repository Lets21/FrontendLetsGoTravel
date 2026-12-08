// app/layout.tsx
import './globals.css';
import type { Metadata } from 'next';
import { Red_Hat_Display, Figtree } from 'next/font/google';

import { cn } from '@/lib/utils';
import { SiteHeader } from '@/components/site-header';
import { SiteFooter } from '@/components/site-footer';
import { TravelGuide } from '@/components/mascot/travel-guide';

// Títulos: Red Hat Display (geométrica y cálida). Texto: Figtree (clara y amigable).
const sans = Figtree({ subsets: ['latin'], variable: '--font-sans', display: 'swap', adjustFontFallback: false });
const display = Red_Hat_Display({
  subsets: ['latin'],
  weight: ['700', '800', '900'],
  variable: '--font-display',
  display: 'swap',
  adjustFontFallback: false,
});

// === Ajusta si tu dominio cambia ===
const siteUrl = 'https://www.letsgotravelss.com.ec'; // con “ss”
const siteName = 'Lets Go Travel SS';
const siteDescription =
  'Tu agencia de viajes premium en Ecuador, especializada en experiencias personalizadas a Sudamérica, Europa y más allá.';

export const metadata: Metadata = {
  title: `${siteName} | Tu agencia de viajes premium en Ecuador`,
  description: siteDescription,
  metadataBase: new URL(siteUrl),

  // Favicons / App icons
  icons: {
    icon: [
      { url: '/Logofavicon.png', sizes: 'any' },
      { url: '/favicon.ico', sizes: 'any' },
    ],
    shortcut: '/Logofavicon.png',
    apple: [
      { url: '/Logofavicon.png', sizes: '180x180', type: 'image/png' },
    ],
  },

  // Open Graph
  openGraph: {
    type: 'website',
    url: siteUrl,
    siteName,
    title: siteName,
    description: siteDescription,
    locale: 'es_EC',
    images: [
      {
        url: `${siteUrl}/Logofavicon.png`, // Usar Logofavicon.png como imagen de previsualización
        width: 512,
        height: 512,
        alt: `${siteName} - Agencia de Viajes`,
      },
    ],
  },

  // Twitter Cards
  twitter: {
    card: 'summary_large_image',
    title: siteName,
    description: siteDescription,
    images: ['/Logofavicon.png'],
  },

  // Opcional: Robots/Indexación
  robots: {
    index: true,
    follow: true,
  },

  // Opcional: Alternates
  alternates: {
    canonical: siteUrl,
  },
  // manifest: '/site.webmanifest',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // JSON-LD de Schema.org (TravelAgency)
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'TravelAgency',
    name: siteName,
    url: siteUrl,
    logo: `${siteUrl}/Logofavicon.png`,
    image: `${siteUrl}/Logofavicon.png`,
    description: siteDescription,
    sameAs: [
      // ajusta/añade tus redes reales
      'https://www.facebook.com/letsgotravelss',
      'https://www.instagram.com/letsgotravelss',
    ],
  };

  return (
    <html lang="es">
      <head>
        {/* Search Engine Verification */}
        <meta name="google-site-verification" content="uWlOtfIvEAIyV-m3v7iq8LcQPUVStYNz92xHqjJqbZs" />
        <meta name="msvalidate.01" content="A6C7CDCCDC0F2D2DDC374D58D7ED0191" />
        
        {/* Favicons para máxima compatibilidad */}
        <link rel="icon" href="/Logofavicon.png" sizes="any" />
        <link rel="icon" href="/Logofavicon.png" type="image/png" />
        <link rel="apple-touch-icon" href="/Logofavicon.png" />
        
        {/* Preconexiones sugeridas para rendimiento (opcional) */}
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />

        {/* JSON-LD: datos estructurados */}
        <script
          type="application/ld+json"
          // eslint-disable-next-line react/no-danger
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />

        <style>{`
          @keyframes fadeUp {
            from { opacity: 0; transform: translateY(20px); }
            to { opacity: 1; transform: translateY(0); }
          }
          :root {
            --color-gold-50: #FFFBEBff;
            --color-gold-100: #FEF3C7ff;
            --color-gold-200: #FDE68Aff;
            --color-gold-300: #FCD34Dff;
            --color-gold-400: #FBBF24ff;
            --color-gold-500: #D4AF37;
            --color-gold-600: #B89B30;
            --color-gold-700: #9C8129;
            --color-gold-800: #806A22;
            --color-gold-900: #64531B;
          }
        `}</style>
      </head>

      <body className={cn(sans.variable, display.variable, 'font-sans min-h-screen bg-cream text-ink antialiased')}>
        {/* El header incluye su propio separador (excepto en el inicio, donde va sobre el hero) */}
        <SiteHeader />

        {children}

        <SiteFooter />
        <TravelGuide />
      </body>
    </html>
  );
}
