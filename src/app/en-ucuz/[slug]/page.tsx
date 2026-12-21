import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, TrendingDown } from 'lucide-react';
import { ProductCard } from '@/components/ProductCard';
import { ALL_PRODUCTS, formatTRY, getBestOffer, isSponsoredProduct } from '@/lib/catalog';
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

  const pageUrl = `https://fpavcisi.com/en-ucuz/${cfg.slug}/`;
  return {
    title: `${cfg.title} 2026`,
    description: cfg.description,
    alternates: {
      canonical: pageUrl,
    },
    openGraph: {
      title: `${cfg.title} 2026 | F/P Avcısı`,
      description: cfg.description,
      url: pageUrl,
    },
  };
}

export default async function SeoLandingPage({ params }: SeoLandingPageProps) {
  const { slug } = await params;
  const cfg = SEO_LANDING_PAGES.find((p) => p.slug === slug);
  if (!cfg) notFound();

  const matched = matchSeoProducts(ALL_PRODUCTS, cfg).sort((a, b) => {
    const sa = isSponsoredProduct(a) ? 1 : 0;
    const sb = isSponsoredProduct(b) ? 1 : 0;
    if (sa !== sb) return sb - sa;
    return getBestOffer(a).price - getBestOffer(b).price;
  });

  const minPrice =
    matched.length > 0 ? Math.min(...matched.map((m) => getBestOffer(m).price)) : 0;
  const pageUrl = `https://fpavcisi.com/en-ucuz/${cfg.slug}/`;
  const otherPages = SEO_LANDING_PAGES.filter((p) => p.slug !== cfg.slug).slice(0, 8);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Ana Sayfa', item: 'https://fpavcisi.com/' },
          { '@type': 'ListItem', position: 2, name: cfg.h1, item: pageUrl },
        ],
      },
      {
        '@type': 'ItemList',
        name: cfg.h1,
        numberOfItems: matched.length,
        itemListElement: matched.slice(0, 12).map((p, idx) => ({
          '@type': 'ListItem',
          position: idx + 1,
          url: `https://fpavcisi.com/urun/${p.slug}/`,
          name: p.name,
        })),
      },
    ],
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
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

      {/* Diğer Popüler SEO Sayfaları (İç Linkleme) */}
      <section className="mt-12 rounded-2xl border border-slate-800 bg-slate-900/60 p-5">
        <h2 className="text-sm font-extrabold text-white mb-3">Diğer En Ucuz Fırsat Aramaları</h2>
        <div className="flex flex-wrap gap-2">
          {otherPages.map((p) => (
            <Link
              key={p.slug}
              href={`/en-ucuz/${p.slug}/`}
              className="rounded-xl border border-slate-800 bg-slate-950/70 px-3 py-1.5 text-xs font-semibold text-slate-300 hover:border-emerald-500/50 hover:text-emerald-400 transition-colors"
            >
              {p.h1} →
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
