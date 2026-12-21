import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { CategoryView } from '@/components/CategoryView';
import { ALL_PRODUCTS, CATEGORIES, formatTRY, getBestOffer } from '@/lib/catalog';
import { SEO_LANDING_PAGES } from '@/lib/seoLandingPages';

interface CategoryPageProps {
  params: Promise<{ id: string }>;
}

export function generateStaticParams() {
  return CATEGORIES.map((c) => ({ id: c.id }));
}

export async function generateMetadata({ params }: CategoryPageProps): Promise<Metadata> {
  const { id } = await params;
  const cat = CATEGORIES.find((c) => c.id === id);
  if (!cat) return { title: 'Kategori Bulunamadı' };

  const items = ALL_PRODUCTS.filter((p) => p.category === cat.id);
  const minPrice = items.length > 0 ? Math.min(...items.map((p) => getBestOffer(p).price)) : 0;
  const pageUrl = `https://fpavcisi.com/kategori/${cat.id}/`;

  return {
    title: `En Ucuz ${cat.label} Fiyatları 2026 (${items.length} Model)`,
    description: `${cat.description}. Stokta olan ${items.length} ${cat.label.toLowerCase()} modeli${minPrice > 0 ? ` ${formatTRY(minPrice)}'den başlayan` : ''} en ucuz mağaza fiyatlarıyla karşılaştır.`,
    alternates: {
      canonical: pageUrl,
    },
    openGraph: {
      title: `En Ucuz ${cat.label} Fiyatları 2026 | F/P Avcısı`,
      description: `${items.length} stoktaki ${cat.label.toLowerCase()} modelinde Türkiye mağazalarındaki en ucuz canlı fiyatları karşılaştır.`,
      url: pageUrl,
    },
  };
}

export default async function CategoryPage({ params }: CategoryPageProps) {
  const { id } = await params;
  const cat = CATEGORIES.find((c) => c.id === id);
  if (!cat) notFound();

  const products = ALL_PRODUCTS.filter((p) => p.category === cat.id).sort(
    (a, b) => getBestOffer(a).price - getBestOffer(b).price
  );
  const pageUrl = `https://fpavcisi.com/kategori/${cat.id}/`;
  const relatedSeoPages = SEO_LANDING_PAGES.filter((p) => p.category === cat.id);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Ana Sayfa', item: 'https://fpavcisi.com/' },
          { '@type': 'ListItem', position: 2, name: cat.label, item: pageUrl },
        ],
      },
      {
        '@type': 'ItemList',
        name: `En Ucuz ${cat.label} Fiyatları`,
        numberOfItems: products.length,
        itemListElement: products.slice(0, 12).map((p, idx) => ({
          '@type': 'ListItem',
          position: idx + 1,
          url: `https://fpavcisi.com/urun/${p.slug}/`,
          name: p.name,
        })),
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <CategoryView category={cat} products={products} />

      {relatedSeoPages.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 pb-8 sm:px-6 lg:px-8">
          <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5">
            <h2 className="text-sm font-extrabold text-white mb-3">
              Popüler {cat.label} Aramaları
            </h2>
            <div className="flex flex-wrap gap-2">
              {relatedSeoPages.map((seo) => (
                <Link
                  key={seo.slug}
                  href={`/en-ucuz/${seo.slug}/`}
                  className="rounded-xl border border-slate-800 bg-slate-950/70 px-3 py-1.5 text-xs font-semibold text-slate-300 hover:border-emerald-500/50 hover:text-emerald-400 transition-colors"
                >
                  {seo.h1} →
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
