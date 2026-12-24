import type { Metadata, Viewport } from 'next';
import Link from 'next/link';
import { Cpu, Flame, Heart, Newspaper, Scale, Send, ShieldCheck, Wrench } from 'lucide-react';
import { GoogleAnalytics } from '@/components/GoogleAnalytics';
import { VisitorTracker } from '@/components/VisitorTracker';
import { SEO_LANDING_PAGES } from '@/lib/seoLandingPages';
import './globals.css';

const GSC_VERIFICATION = process.env.NEXT_PUBLIC_GSC_VERIFICATION || '';

export const metadata: Metadata = {
  metadataBase: new URL('https://fpavcisi.com'),
  title: {
    default: 'F/P Avcısı — Bilgisayar Parçaları & PC En Ucuz Fiyat Karşılaştırma',
    template: '%s | F/P Avcısı',
  },
  description:
    'Ekran kartı, işlemci, anakart, RAM, SSD, monitör, gaming laptop ve hazır sistemlerde Türkiye mağazalarındaki en ucuz canlı fiyatları karşılaştır.',
  keywords: [
    'bilgisayar parçaları fiyat karşılaştırma',
    'en ucuz ekran kartı',
    'en ucuz hazır sistem',
    'en ucuz işlemci fiyatları',
    'f/p pc toplama',
    'gaming laptop fırsatları',
    'fpavcisi',
  ],
  alternates: {
    canonical: 'https://fpavcisi.com/',
  },
  icons: {
    icon: '/icon.jpg',
    apple: '/icon.jpg',
  },
  manifest: '/manifest.json',
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-image-preview': 'large',
      'max-snippet': -1,
      'max-video-preview': -1,
    },
  },
  openGraph: {
    title: 'F/P Avcısı — Bilgisayar & Donanım En Ucuz Fiyat Karşılaştırma',
    description:
      'Türkiye’nin önde gelen bilgisayar mağazalarındaki en ucuz donanım ve hazır sistem fiyatlarını tek ekranda karşılaştır.',
    url: 'https://fpavcisi.com/',
    siteName: 'F/P Avcısı',
    locale: 'tr_TR',
    type: 'website',
    images: [
      {
        url: 'https://fpavcisi.com/og-image.jpg',
        width: 1024,
        height: 1024,
        alt: 'F/P Avcısı — Bilgisayar & Donanım Fiyat Karşılaştırma',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'F/P Avcısı — Bilgisayar & Donanım En Ucuz Fiyat Karşılaştırma',
    description:
      'Ekran kartı, işlemci, anakart, RAM, SSD, monitör ve hazır sistemlerde en ucuz canlı fiyatları karşılaştır.',
    images: ['https://fpavcisi.com/og-image.jpg'],
  },
  ...(GSC_VERIFICATION
    ? {
        verification: {
          google: GSC_VERIFICATION,
        },
      }
    : {}),
};

export const viewport: Viewport = {
  themeColor: '#020617',
};

const SITE_JSON_LD = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Organization',
      '@id': 'https://fpavcisi.com/#organization',
      name: 'F/P Avcısı',
      url: 'https://fpavcisi.com/',
      logo: {
        '@type': 'ImageObject',
        url: 'https://fpavcisi.com/icon.jpg',
      },
      sameAs: ['https://t.me/fpavcisi', 'https://www.instagram.com/fpavcisicom/'],
    },
    {
      '@type': 'WebSite',
      '@id': 'https://fpavcisi.com/#website',
      url: 'https://fpavcisi.com/',
      name: 'F/P Avcısı',
      description: 'Türkiye bilgisayar parçaları ve donanım fiyat karşılaştırma motoru',
      inLanguage: 'tr-TR',
      publisher: { '@id': 'https://fpavcisi.com/#organization' },
    },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="tr">
      <head>
        <link rel="preconnect" href="https://www.googletagmanager.com" />
        <link rel="dns-prefetch" href="https://cdn.vatanbilgisayar.com" />
        <link rel="dns-prefetch" href="https://productimages.hepsiburada.net" />
        <link rel="dns-prefetch" href="https://n11scdn.akamaized.net" />
        <link rel="dns-prefetch" href="https://percdn.com" />
      </head>
      <body className="min-h-screen flex flex-col bg-slate-950 text-slate-100">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(SITE_JSON_LD) }}
        />
        <GoogleAnalytics />
        <VisitorTracker />
        <header className="sticky top-0 z-40 w-full transform-gpu border-b border-slate-800/80 bg-slate-950/95 backdrop-blur-md">
          <div className="mx-auto flex w-full max-w-7xl items-center justify-between gap-2 sm:gap-6 lg:gap-10 px-3 py-3 sm:px-6 sm:py-4 lg:px-8">
            <Link href="/" className="flex min-w-0 shrink-0 items-center gap-2 sm:gap-3.5 group">
              <div className="flex h-8 w-8 sm:h-10 sm:w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-400 to-teal-600 text-slate-950 shadow-lg shadow-emerald-500/20 transition-transform group-hover:scale-105">
                <Cpu className="h-4 w-4 sm:h-5 sm:w-5 stroke-[2.4]" />
              </div>
              <div className="space-y-0.5 leading-tight">
                <span className="block whitespace-nowrap text-base sm:text-lg font-extrabold tracking-tight text-white">
                  F/P <span className="text-emerald-400">Avcısı</span>
                </span>
                <span className="block whitespace-nowrap text-[10px] sm:text-[11px] font-medium text-slate-400">
                  fpavcisi.com
                </span>
              </div>
            </Link>

            <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-300">
              <Link href="/firsatlar/" className="flex items-center gap-1.5 whitespace-nowrap hover:text-emerald-400 transition-colors">
                <Flame className="h-4 w-4 text-amber-400" />
                Günün Fırsatları
              </Link>
              <Link href="/#kategoriler" className="whitespace-nowrap hover:text-emerald-400 transition-colors">
                Kategoriler
              </Link>
              <Link href="/karsilastir/" className="flex items-center gap-1.5 whitespace-nowrap hover:text-emerald-400 transition-colors">
                <Scale className="h-4 w-4 text-sky-400" />
                Karşılaştır
              </Link>
              <Link href="/haberler/" className="flex items-center gap-1.5 whitespace-nowrap hover:text-emerald-400 transition-colors">
                <Newspaper className="h-4 w-4 text-emerald-400" />
                Donanım Haberleri
              </Link>
              <Link href="/pc-topla/" className="flex items-center gap-1.5 whitespace-nowrap hover:text-emerald-400 transition-colors">
                <Wrench className="h-4 w-4 text-emerald-400" />
                PC Topla
              </Link>
            </nav>

            <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
              <Link
                href="/favoriler/"
                aria-label="Favori Ürünlerim"
                title="Favori Ürünlerim"
                className="inline-flex items-center justify-center rounded-lg border border-slate-700 bg-slate-900 p-1.5 sm:px-2.5 sm:py-1.5 text-slate-300 hover:border-rose-500/50 hover:text-rose-400 transition-colors"
              >
                <Heart className="h-3.5 w-3.5" />
                <span className="hidden lg:inline ml-1 text-[11px] font-semibold">Favoriler</span>
              </Link>
              <Link
                href="/pc-topla/"
                className="md:hidden inline-flex items-center gap-1 whitespace-nowrap rounded-lg border border-slate-700 bg-slate-900 px-2 py-1.5 text-[11px] font-semibold text-slate-200 hover:border-emerald-500/60"
              >
                <Wrench className="h-3 w-3 text-emerald-400" />
                PC Topla
              </Link>
              <Link
                href="/#telegram-bot"
                className="inline-flex items-center gap-1 whitespace-nowrap rounded-lg bg-emerald-500 px-2.5 py-1.5 sm:px-3 text-[11px] sm:text-xs font-bold text-slate-950 shadow-md shadow-emerald-500/20 hover:bg-emerald-400 transition-colors"
              >
                <Send className="h-3 w-3" />
                <span>Fırsat Alarmı</span>
              </Link>
            </div>
          </div>
        </header>

        <main className="flex-1 w-full">{children}</main>

        <footer className="mt-20 border-t border-slate-800/80 bg-slate-900/40">
          <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
            <div className="grid gap-8 md:grid-cols-4">
              <div>
                <div className="flex items-center gap-2 text-white font-bold text-base">
                  <Cpu className="h-5 w-5 text-emerald-400" />
                  F/P Avcısı (fpavcisi.com)
                </div>
                <p className="mt-2 text-sm text-slate-400 leading-relaxed">
                  Bilgisayar parçaları, gaming laptoplar ve hazır sistemler için Türkiye’nin bağımsız fiyat/performans karşılaştırma platformu.
                </p>
                <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
                  <a
                    href="https://www.instagram.com/fpavcisicom/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-lg border border-slate-800 bg-slate-950/70 px-2.5 py-1 font-semibold text-slate-300 hover:border-pink-500/50 hover:text-pink-400 transition-colors"
                  >
                    Instagram (@fpavcisicom)
                  </a>
                  <a
                    href="https://t.me/fpavcisi"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-lg border border-slate-800 bg-slate-950/70 px-2.5 py-1 font-semibold text-slate-300 hover:border-emerald-500/50 hover:text-emerald-400 transition-colors"
                  >
                    Telegram (@fpavcisi)
                  </a>
                </div>
              </div>
              <div>
                <h3 className="text-sm font-semibold text-white">Hızlı Erişim</h3>
                <ul className="mt-3 space-y-2 text-sm text-slate-400">
                  <li><Link href="/firsatlar/" className="hover:text-emerald-400">Fiyatı Düşenler &amp; Fırsatlar</Link></li>
                  <li><Link href="/#kategoriler" className="hover:text-emerald-400">Tüm Kategoriler</Link></li>
                  <li><Link href="/karsilastir/" className="hover:text-emerald-400">Yan Yana Karşılaştır</Link></li>
                  <li><Link href="/favoriler/" className="hover:text-emerald-400">Favori Ürünlerim</Link></li>
                  <li><Link href="/pc-topla/" className="hover:text-emerald-400">Uyumlu PC Toplama Sihirbazı</Link></li>
                  <li><Link href="/haberler/" className="hover:text-emerald-400">Donanım Haberleri &amp; Yorumlar</Link></li>
                  <li><Link href="/rehber/" className="hover:text-emerald-400">2026 Alım Rehberleri</Link></li>
                </ul>
              </div>
              <div>
                <h3 className="text-sm font-semibold text-white">Popüler Aramalar</h3>
                <ul className="mt-3 space-y-1.5 text-sm text-slate-400">
                  {SEO_LANDING_PAGES.slice(0, 6).map((page) => (
                    <li key={page.slug}>
                      <Link href={`/en-ucuz/${page.slug}/`} className="hover:text-emerald-400">
                        {page.h1}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <h3 className="text-sm font-semibold text-white">Kurumsal &amp; Yasal</h3>
                <ul className="mt-3 space-y-1.5 text-sm text-slate-400">
                  <li><Link href="/hakkimizda/" className="hover:text-emerald-400">Hakkımızda</Link></li>
                  <li><Link href="/iletisim/" className="hover:text-emerald-400">İletişim</Link></li>
                  <li><Link href="/gizlilik-politikasi/" className="hover:text-emerald-400">Gizlilik Politikası (KVKK)</Link></li>
                  <li><Link href="/cerez-politikasi/" className="hover:text-emerald-400">Çerez Politikası</Link></li>
                  <li><Link href="/kullanim-kosullari/" className="hover:text-emerald-400">Kullanım Koşulları</Link></li>
                </ul>
              </div>
            </div>
            <div className="mt-8 border-t border-slate-800/80 pt-6 space-y-3 text-center">
              <p className="mx-auto max-w-3xl text-[11px] text-slate-500 leading-relaxed flex items-center justify-center gap-1.5">
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
                <span>
                  Fiyatlar bilgilendirme amaçlıdır ve mağazalarda anlık değişebilir. Bazı mağaza bağlantıları satış ortaklığı (affiliate) içerebilir; bu durum size ek maliyet oluşturmaz.
                </span>
              </p>
              <div className="text-xs text-slate-500">
                © {new Date().getFullYear()} fpavcisi.com — Tüm hakları saklıdır.
              </div>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
