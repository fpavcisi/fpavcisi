import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, Tag } from 'lucide-react';
import { ProductCard } from '@/components/ProductCard';
import { getAllBrandPages, getBrandPageBySlug } from '@/lib/brands';
import { formatTRY, getBestOffer, getCategoryLabel } from '@/lib/catalog';

interface BrandPageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return getAllBrandPages().map((b) => ({ slug: b.slug }));
}

export async function generateMetadata({ params }: BrandPageProps): Promise<Metadata> {
  const { slug } = await params;
  const brand = getBrandPageBySlug(slug);
  if (!brand) return { title: 'Marka Bulunamadı' };

  const pageUrl = `https://fpavcisi.com/marka/${brand.slug}/`;
  const title = `En Ucuz ${brand.name} Bilgisayar Parçaları ve Fiyatları 2026`;
  const description = `${brand.name} markalı ${brand.products.length} stoktaki donanım ve bilgisayar ürününü ${formatTRY(brand.minPrice)}'den başlayan en ucuz Türkiye mağaza fiyatlarıyla karşılaştır.`;

  return {
    title,
    description,
    alternates: { canonical: pageUrl },
    openGraph: { title: `${title} | F/P Avcısı`, description, url: pageUrl },
  };
}

export default async function BrandPage({ params }: BrandPageProps) {
  const { slug } = await params;
  const brand = getBrandPageBySlug(slug);
  if (!brand) notFound();

  const pageUrl = `https://fpavcisi.com/marka/${brand.slug}/`;
  const categories = Array.from(new Set(brand.products.map((p) => p.category)));
  const otherBrands = getAllBrandPages()
    .filter((b) => b.slug !== brand.slug)
    .slice(0, 12);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Ana Sayfa', item: 'https://fpavcisi.com/' },
          { '@type': 'ListItem', position: 2, name: `${brand.name} Fiyatları`, item: pageUrl },
        ],
      },
      {
        '@type': 'ItemList',
        name: `En Ucuz ${brand.name} Ürünleri`,
        numberOfItems: brand.products.length,
        itemListElement: brand.products.slice(0, 12).map((p, idx) => ({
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
          <Tag className="h-3.5 w-3.5" />
          Marka Fiyat Karşılaştırma
        </span>
        <h1 className="mt-3 text-2xl sm:text-3xl font-extrabold text-white">
          En Ucuz {brand.name} Ürünleri ve Fiyatları
        </h1>
        <p className="mt-2 text-sm text-slate-400">
          Stokta olan <strong className="text-slate-200">{brand.products.length}</strong> adet {brand.name} ürünü Türkiye mağazalarındaki en ucuz fiyatlarla listeleniyor.
        </p>
        <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
          <span className="font-bold text-emerald-400 tabular-nums">
            En ucuz: {formatTRY(brand.minPrice)}
          </span>
          <span className="text-slate-600">•</span>
          {categories.map((catId) => (
            <Link
              key={catId}
              href={`/kategori/${catId}/`}
              className="rounded-md border border-slate-800 bg-slate-950 px-2 py-0.5 text-[11px] text-slate-300 hover:border-emerald-500/50 hover:text-emerald-400"
            >
              {getCategoryLabel(catId)}
            </Link>
          ))}
        </div>
      </div>

      <div className="mt-6 grid gap-5 sm:grid-cols-2">
        {brand.products.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>

      <section className="mt-12 rounded-2xl border border-slate-800 bg-slate-900/60 p-5">
        <h2 className="text-sm font-extrabold text-white mb-3">Diğer Popüler Donanım Markaları</h2>
        <div className="flex flex-wrap gap-2">
          {otherBrands.map((b) => (
            <Link
              key={b.slug}
              href={`/marka/${b.slug}/`}
              className="rounded-xl border border-slate-800 bg-slate-950/70 px-3 py-1.5 text-xs font-semibold text-slate-300 hover:border-emerald-500/50 hover:text-emerald-400 transition-colors"
            >
              {b.name} ({b.products.length})
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
