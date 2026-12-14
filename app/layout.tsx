import type { Metadata } from 'next';
import { Lora, Manrope } from 'next/font/google';
import './globals.css';
import { ThemeProvider } from '@/context/ThemeContext';
import { CatalogueProvider } from '@/context/CatalogueContext';
import ErrorBoundary from '@/components/ErrorBoundary/ErrorBoundary';
import Header from '@/components/Header/Header';
import Footer from '@/components/Footer/Footer';
import LazyModals from '@/components/LazyModals/LazyModals';
import BookAtmosphere from '@/components/BookAtmosphere/BookAtmosphere';
import PageTransitionLoader from '@/components/FlippingBookLoader/PageTransitionLoader';

const lora = Lora({
  variable: '--font-lora',
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  style: ['normal', 'italic'],
  display: 'swap',
});

const manrope = Manrope({
  variable: '--font-manrope',
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  display: 'swap',
});

function resolveSiteUrl(): URL {
  const raw =
    process.env.NEXT_PUBLIC_SITE_URL ||
    (process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : '') ||
    (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : '') ||
    'http://localhost:3000';
  try {
    return new URL(raw);
  } catch {
    return new URL('http://localhost:3000');
  }
}

export const metadata: Metadata = {
  metadataBase: resolveSiteUrl(),
  title: 'Amanah Saais | About the Author',
  description:
    'About Amanah Saais, novelist, poet, storyteller, and author of Arcane du Beltah: Island Nights.',
  icons: {
    icon: '/optimized/favicon-64.png',
    shortcut: '/optimized/favicon-64.png',
    apple: '/optimized/favicon-64.png',
  },
  openGraph: {
    title: 'Amanah Saais | About the Author',
    description:
      'Meet the author of Arcane du Beltah: Island Nights, a debut fantasy novel where mystery, destiny, and courage collide.',
    images: ['/optimized/book-one.webp'],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" data-theme="light" suppressHydrationWarning>
      <body
        suppressHydrationWarning
        className={`${lora.variable} ${manrope.variable}`}
      >
        <ErrorBoundary>
          <CatalogueProvider>
            <ThemeProvider>
              <PageTransitionLoader />
              <BookAtmosphere />
              <div className="as-site-shell">
                <Header />
                <main className="as-main-content">{children}</main>
                <Footer />
                <LazyModals />
              </div>
            </ThemeProvider>
          </CatalogueProvider>
        </ErrorBoundary>
      </body>
    </html>
  );
}
