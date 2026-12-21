import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft, Newspaper } from 'lucide-react';
import { NewsFeed } from '@/components/NewsFeed';
import { ALL_ARTICLES } from '@/lib/articles';

export const metadata: Metadata = {
  title: 'Donanım Haberleri, Piyasa Analizleri ve F/P Yorumları 2026',
  description:
    'Ekran kartı, işlemci, RAM, monitör ve Türkiye bilgisayar piyasası üzerine özgün F/P Avcısı haberleri, analizler ve gerçek fiyat yorumları.',
  alternates: {
    canonical: 'https://fpavcisi.com/haberler/',
  },
};

export default function NewsIndexPage() {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: 'F/P Avcısı Donanım Haberleri ve Piyasa Yorumları',
    url: 'https://fpavcisi.com/haberler/',
    description:
      'Türkiye bilgisayar donanımı piyasası, ekran kartı ve işlemci fiyatları üzerine özgün analiz ve yorumlar.',
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8 space-y-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <Link
        href="/"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-400 hover:text-emerald-400 transition-colors"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Ana Sayfaya Dön
      </Link>

      <div>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-300">
          <Newspaper className="h-3.5 w-3.5" />
          F/P Gündem &amp; Topluluk Akışı
        </span>
        <h1 className="mt-3 text-2xl sm:text-3xl font-extrabold text-white">
          Donanım Haberleri &amp; Özgün F/P Yorumları
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-slate-400 leading-relaxed">
          Kopyala-yapıştır bültenler yerine Türkiye mağaza verilerine dayanan özgün piyasa analizleri, ekran kartı/işlemci değerlendirmeleri ve net alım yorumları.
        </p>
      </div>

      <NewsFeed articles={ALL_ARTICLES} />
    </div>
  );
}
