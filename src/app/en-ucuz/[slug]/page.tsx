import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, TrendingDown } from 'lucide-react';
import { ProductCard } from '@/components/ProductCard';
import { ALL_PRODUCTS, formatTRY, getBestOffer } from '@/lib/catalog';
import { matchSeoProducts, SEO_LANDING_PAGES } from '@/lib/seoLandingPages';

interface SeoLandingPageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return SEO_LANDING_PAGES.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: SeoLandingPageProps): Promise<Metadata> {
  const { slug } = await params;
  const cfg = SEO_LANDING_PAGES.find((p) => p.slug === slug);
  if (!cfg) return { title: 'Sayfa Bulunamadı' };

  return {
    title: cfg.title,
    description: cfg.description,
  };
}

export default async function SeoLandingPage({ params }: SeoLandingPageProps) {
  const { slug } = await params;
  const cfg = SEO_LANDING_PAGES.find((p) => p.slug === slug);
  if (!cfg) notFound();

  const matched = matchSeoProducts(ALL_PRODUCTS, cfg).sort(
    (a, b) => getBestOffer(a).price - getBestOffer(b).price
  );
  const minPrice = matched.length > 0 ? getBestOffer(matched[0]).price : 0;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <Link
        href="/"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-400 hover:text-emerald-400 transition-colors"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Ana Sayfaya Dön
      </Link>

      <div className="mt-4 rounded-2xl border border-slate-800 bg-slate-900/70 p-6">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-300">
          <TrendingDown className="h-3.5 w-3.5" />
          Canlı Fiyat Karşılaştırması
        </span>
        <h1 className="mt-3 text-2xl sm:text-3xl font-extrabold text-white">{cfg.h1}</h1>
        <p className="mt-2 text-sm text-slate-400">{cfg.description}</p>
        <div className="mt-3 flex flex-wrap items-center gap-4 text-xs">
          <span className="font-semibold text-slate-200">{matched.length} stoktaki ürün bulundu</span>
          {minPrice > 0 && (
            <span className="font-bold text-emerald-400 tabular-nums">
              En ucuz: {formatTRY(minPrice)}
            </span>
          )}
        </div>
      </div>

      {matched.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-slate-800 bg-slate-900/50 p-10 text-center">
          <p className="text-sm text-slate-300">
            Şu an stokta eşleşen ürün bulunamadı. 6 saatlik otomatik tarama ile yeni stoklar eklendiğinde burada listelenir.
          </p>
        </div>
      ) : (
        <div className="mt-6 grid gap-5 sm:grid-cols-2">
          {matched.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
