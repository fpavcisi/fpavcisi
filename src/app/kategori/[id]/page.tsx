import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { CategoryView } from '@/components/CategoryView';
import { ALL_PRODUCTS, CATEGORIES, formatTRY, getBestOffer } from '@/lib/catalog';
import { BUYING_GUIDES } from '@/lib/guides';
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
  const relatedGuides = BUYING_GUIDES.filter((g) => g.category === cat.id);

  const cheapest = products[0];
  const cheapestOffer = cheapest ? getBestOffer(cheapest) : null;
  const storeCount = new Set(products.flatMap((p) => p.offers.map((o) => o.store))).size;

  const faqItems = [
    {
      q: `2026 yılında en ucuz ${cat.label.toLowerCase()} ne kadar?`,
      a: cheapest && cheapestOffer
        ? `Stokta olan en ucuz ${cat.label.toLowerCase()} modeli şu an ${cheapestOffer.store} mağazasında ${formatTRY(cheapestOffer.price)} fiyatla (${cheapest.name}) listelenmektedir.`
        : `Bu kategorideki stoktaki en ucuz ürünler düzenli olarak güncellenmektedir.`,
    },
    {
      q: `${cat.label} kategorisinde kaç ürün ve mağaza karşılaştırılıyor?`,
      a: `Şu an stokta olan ${products.length} adet ${cat.label.toLowerCase()} modeli, Türkiye’nin ${storeCount} güvenilir bilgisayar mağazası arasında karşılaştırılmaktadır.`,
    },
    {
      q: `En uygun fiyatlı ${cat.label.toLowerCase()} modelini nasıl seçerim?`,
      a: `Sayfadaki marka ve mağaza filtrelerini kullanabilir, beğendiğiniz modelleri Yan Yana Karşılaştır aracında teknik özellikleriyle kıyaslayabilirsiniz.`,
    },
  ];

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
      {
        '@type': 'FAQPage',
        mainEntity: faqItems.map((item) => ({
          '@type': 'Question',
          name: item.q,
          acceptedAnswer: { '@type': 'Answer', text: item.a },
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

      <div className="mx-auto max-w-7xl px-4 pb-10 sm:px-6 lg:px-8 space-y-6">
        {(relatedSeoPages.length > 0 || relatedGuides.length > 0) && (
          <section className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5">
            <h2 className="text-sm font-extrabold text-white mb-3">
              Popüler {cat.label} Aramaları ve Rehberleri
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
              {relatedGuides.map((g) => (
                <Link
                  key={g.slug}
                  href={`/rehber/${g.slug}/`}
                  className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3 py-1.5 text-xs font-semibold text-emerald-300 hover:bg-emerald-500/20 transition-colors"
                >
                  Rehber: {g.h1} →
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* Kategori SSS */}
        <section className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5 sm:p-6">
          <h2 className="text-base font-extrabold text-white mb-4">
            {cat.label} Fiyatları Hakkında Sık Sorulan Sorular
          </h2>
          <div className="divide-y divide-slate-800/80">
            {faqItems.map((item) => (
              <details key={item.q} className="group py-3 first:pt-0 last:pb-0">
                <summary className="cursor-pointer list-none flex items-center justify-between gap-3 text-sm font-bold text-slate-200 group-open:text-emerald-400">
                  <span>{item.q}</span>
                  <span className="text-slate-500 text-xs group-open:rotate-45 transition-transform">+</span>
                </summary>
                <p className="mt-2 text-xs sm:text-sm text-slate-400 leading-relaxed">{item.a}</p>
              </details>
            ))}
          </div>
        </section>
      </div>
    </>
  );
}
