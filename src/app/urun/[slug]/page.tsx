import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  ArrowLeft,
  ArrowUpRight,
  CheckCircle2,
  Cpu,
  Flame,
  Info,
  ShoppingBag,
  Store,
  TrendingDown,
  Truck,
} from 'lucide-react';
import { PriceAlertBox } from '@/components/PriceAlertBox';
import { PriceChart } from '@/components/PriceChart';
import {
  ALL_PRODUCTS,
  formatTRY,
  getBestOffer,
  getCategoryLabel,
  getProductBySlug,
} from '@/lib/catalog';
import { getDetailedSpecs } from '@/lib/specs';

interface ProductPageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return ALL_PRODUCTS.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: ProductPageProps): Promise<Metadata> {
  const { slug } = await params;
  const product = getProductBySlug(slug);
  if (!product) return { title: 'Ürün Bulunamadı' };

  const best = getBestOffer(product);
  return {
    title: `${product.name} En Ucuz Fiyat (${formatTRY(best.price)})`,
    description: `${product.name} için ${product.offers.length} mağazada fiyat karşılaştırması. En ucuz fiyat ${best.store} mağazasında ${formatTRY(best.price)}.`,
  };
}

export default async function ProductPage({ params }: ProductPageProps) {
  const { slug } = await params;
  const product = getProductBySlug(slug);
  if (!product) notFound();

  const sortedOffers = [...product.offers].sort((a, b) => a.price - b.price);
  const best = getBestOffer(product);
  const highest = sortedOffers[sortedOffers.length - 1];
  const storeSpread = highest ? highest.price - best.price : 0;
  const specGroups = getDetailedSpecs(product);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    brand: { '@type': 'Brand', name: product.brand },
    description: product.shortDesc,
    offers: {
      '@type': 'AggregateOffer',
      priceCurrency: 'TRY',
      lowPrice: best.price,
      highPrice: highest.price,
      offerCount: product.offers.length,
    },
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
        Tüm Ürünlere Dön
      </Link>

      {/* Compact Product Title Header */}
      <div className="mt-4 rounded-2xl border border-slate-800 bg-slate-900/60 p-5 sm:p-6">
        <div className="flex flex-wrap items-center gap-2">
          <Link
            href={`/kategori/${product.category}/`}
            className="rounded-md bg-slate-800 px-2.5 py-1 text-xs font-semibold text-slate-300 hover:bg-emerald-500/20 hover:text-emerald-300 transition-colors"
          >
            {getCategoryLabel(product.category)}
          </Link>
          <span className="rounded-md bg-slate-800 px-2.5 py-1 text-xs font-semibold text-slate-300">
            {product.brand}
          </span>
          <span className="inline-flex items-center gap-1 rounded-md bg-emerald-500/15 px-2.5 py-1 text-xs font-bold text-emerald-400 border border-emerald-500/25">
            <Flame className="h-3.5 w-3.5" />
            F/P Skoru: {product.fpScore}/100
          </span>
          {storeSpread > 0 && (
            <span className="inline-flex items-center gap-1 rounded-md bg-amber-500/15 px-2.5 py-1 text-xs font-bold text-amber-400 border border-amber-500/25">
              <TrendingDown className="h-3.5 w-3.5" />
              Mağazalar Arası {formatTRY(storeSpread)} Fark
            </span>
          )}
        </div>

        <h1 className="mt-3 text-xl sm:text-3xl font-extrabold text-white leading-tight">
          {product.name}
        </h1>
        <p className="mt-1.5 text-xs sm:text-sm text-slate-400 leading-relaxed">
          {product.shortDesc}
        </p>
      </div>

      {/* Main Content Grid — Cheapest Stores Listed Immediately */}
      <div className="mt-6 grid gap-8 lg:grid-cols-3">
        {/* Store Comparison Table */}
        <div className="min-w-0 lg:col-span-2 space-y-6">
          <div className="rounded-2xl border border-emerald-500/30 bg-slate-900/70 overflow-hidden">
            <div className="border-b border-slate-800 bg-emerald-500/5 px-5 py-4 flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-base font-extrabold text-white flex items-center gap-2">
                <Store className="h-4 w-4 text-emerald-400" />
                En Ucuz Mağazalar ({sortedOffers.length} Satıcı)
              </h2>
              <span className="text-xs font-medium text-emerald-400">En ucuzdan pahalıya sıralı</span>
            </div>

            <div className="divide-y divide-slate-800/80">
              {sortedOffers.map((offer, idx) => {
                const diffFromBest = offer.price - best.price;
                return (
                  <div
                    key={`${offer.store}-${offer.url}`}
                    className={`flex flex-col gap-2.5 px-5 py-4 transition-colors hover:bg-slate-800/40 ${
                      idx === 0 ? 'bg-emerald-500/5' : ''
                    }`}
                  >
                    {/* 1. Satır: Mağaza adı + En Ucuz rozeti */}
                    <div className="flex flex-wrap items-center gap-2">
                      {idx === 0 && (
                        <span className="inline-flex items-center gap-1 rounded-md bg-emerald-500 px-2 py-0.5 text-[10px] font-extrabold text-slate-950">
                          <ShoppingBag className="h-3 w-3 stroke-[2.5]" />
                          EN UCUZ
                        </span>
                      )}
                      <span className="text-sm sm:text-base font-bold text-white">
                        {offer.store}
                      </span>
                      {offer.badge && idx !== 0 && (
                        <span className="rounded-md bg-amber-500/20 px-2 py-0.5 text-[10px] font-bold text-amber-300">
                          {offer.badge}
                        </span>
                      )}
                    </div>

                    {/* 2. Satır: Ürün adı (tam görünür) */}
                    <p className="text-xs sm:text-sm text-slate-300 leading-snug break-words">
                      {offer.variantTitle || product.name}
                    </p>

                    {/* 3. Satır: Sol tarafta fiyat, sağ tarafta Mağazaya Git butonu */}
                    <div className="flex items-center justify-between gap-3 pt-0.5">
                      <div className="flex flex-wrap items-baseline gap-2">
                        <span className="text-xl sm:text-2xl font-extrabold text-white tabular-nums">
                          {formatTRY(offer.price)}
                        </span>
                        {diffFromBest > 0 && (
                          <span className="text-[11px] text-slate-400 tabular-nums">
                            +{formatTRY(diffFromBest)} fark
                          </span>
                        )}
                      </div>

                      <a
                        href={offer.url}
                        target="_blank"
                        rel="noopener noreferrer sponsored"
                        className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-extrabold transition-colors ${
                          idx === 0
                            ? 'bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/20 hover:bg-emerald-400'
                            : 'border border-emerald-500/40 bg-emerald-500/10 text-emerald-300 hover:bg-emerald-500 hover:text-slate-950'
                        }`}
                      >
                        Mağazaya Git
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </a>
                    </div>

                    {/* 4. Satır: Stokta yanında Ücretsiz Kargo */}
                    <div className="flex flex-wrap items-center gap-2 pt-0.5">
                      <span className="inline-flex items-center gap-1 rounded-lg border border-emerald-500/25 bg-emerald-500/10 px-2.5 py-1 text-[11px] font-semibold text-emerald-400">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Stokta
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-lg border border-slate-700/80 bg-slate-800/70 px-2.5 py-1 text-[11px] font-medium text-slate-300">
                        <Truck className="h-3.5 w-3.5 text-slate-400" />
                        {offer.shipping}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <PriceChart history={product.priceHistory} marketAvgPrice={product.marketAvgPrice} />
        </div>

        {/* Sidebar Detailed Specs + Alert */}
        <div className="space-y-6">
          <div className="rounded-2xl border border-slate-800 bg-slate-900/70 overflow-hidden">
            <div className="border-b border-slate-800 bg-slate-900/90 px-5 py-4 flex items-center gap-2">
              <Cpu className="h-4 w-4 text-emerald-400" />
              <h2 className="text-sm font-extrabold text-white">Detaylı Teknik Özellikler</h2>
            </div>

            <div className="divide-y divide-slate-800/80">
              {specGroups.map((group) => (
                <div key={group.title} className="p-5">
                  <h3 className="mb-3 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-emerald-400">
                    <Info className="h-3.5 w-3.5" />
                    {group.title}
                  </h3>
                  <dl className="space-y-2 text-xs">
                    {group.items.map((item) => (
                      <div
                        key={item.label}
                        className="flex items-start justify-between gap-3 rounded-lg bg-slate-950/60 px-3 py-2 border border-slate-800/60"
                      >
                        <dt className="text-slate-400 shrink-0">{item.label}</dt>
                        <dd className="font-semibold text-slate-100 text-right break-words">
                          {item.value}
                        </dd>
                      </div>
                    ))}
                  </dl>
                </div>
              ))}
            </div>
          </div>

          <PriceAlertBox productId={product.id} currentBestPrice={best.price} />
        </div>
      </div>
    </div>
  );
}
