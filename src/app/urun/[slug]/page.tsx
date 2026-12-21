import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  ArrowLeft,
  ArrowUpRight,
  CheckCircle2,
  Flame,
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

      {/* Header Card */}
      <div className="mt-4 rounded-3xl border border-slate-800 bg-slate-900/60 p-6 sm:p-8">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-md bg-slate-800 px-2.5 py-1 text-xs font-semibold text-slate-300">
            {getCategoryLabel(product.category)}
          </span>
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

        <div className="mt-4 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-3xl">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white leading-tight">
              {product.name}
            </h1>
            <p className="mt-2 text-sm text-slate-300 leading-relaxed">{product.shortDesc}</p>
          </div>

          <div className="shrink-0 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-4 sm:min-w-[270px]">
            <div className="text-xs font-semibold text-emerald-300">En Ucuz Fiyat ({best.store})</div>
            <div className="mt-1 flex items-baseline gap-2">
              <span className="text-3xl font-extrabold text-white tabular-nums">
                {formatTRY(best.price)}
              </span>
              <span className="text-xs text-slate-400">
                ({sortedOffers.length} mağazada en ucuz)
              </span>
            </div>
            <a
              href={best.url}
              target="_blank"
              rel="noopener noreferrer sponsored"
              className="mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2.5 text-sm font-extrabold text-slate-950 hover:bg-emerald-400 transition-colors"
            >
              En Ucuz Mağazaya Git
              <ArrowUpRight className="h-4 w-4" />
            </a>
          </div>
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="mt-8 grid gap-8 lg:grid-cols-3">
        {/* Store Comparison Table */}
        <div className="min-w-0 lg:col-span-2 space-y-6">
          <div className="rounded-2xl border border-slate-800 bg-slate-900/60 overflow-hidden">
            <div className="border-b border-slate-800 px-5 py-4 flex items-center justify-between">
              <h2 className="text-base font-bold text-white flex items-center gap-2">
                <Store className="h-4 w-4 text-emerald-400" />
                Mağaza Fiyat Karşılaştırması ({sortedOffers.length} Satıcı)
              </h2>
              <span className="text-xs text-slate-400">En ucuzdan pahalıya</span>
            </div>

            <div className="divide-y divide-slate-800/80">
              {sortedOffers.map((offer, idx) => {
                const diffFromBest = offer.price - best.price;
                return (
                  <div
                    key={`${offer.store}-${offer.url}`}
                    className={`flex flex-wrap items-center justify-between gap-4 px-5 py-4 transition-colors hover:bg-slate-800/40 ${
                      idx === 0 ? 'bg-emerald-500/5' : ''
                    }`}
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm sm:text-base font-bold text-white">
                          {offer.store}
                        </span>
                        {idx === 0 && (
                          <span className="rounded-md bg-emerald-500 px-2 py-0.5 text-[10px] font-extrabold text-slate-950">
                            EN UCUZ
                          </span>
                        )}
                        {offer.badge && idx !== 0 && (
                          <span className="rounded-md bg-amber-500/20 px-2 py-0.5 text-[10px] font-bold text-amber-300">
                            {offer.badge}
                          </span>
                        )}
                      </div>
                      {offer.variantTitle && offer.variantTitle !== product.name && (
                        <p className="mt-0.5 text-xs text-slate-300 line-clamp-1">
                          {offer.variantTitle}
                        </p>
                      )}
                      <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-slate-400">
                        <span className="inline-flex items-center gap-1">
                          <Truck className="h-3.5 w-3.5 text-slate-500" />
                          {offer.shipping}
                        </span>
                        <span className="inline-flex items-center gap-1 text-emerald-400">
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Stokta • Canlı Doğrulandı
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-4">
                      <div className="text-right">
                        <div className="text-lg sm:text-xl font-extrabold text-white tabular-nums">
                          {formatTRY(offer.price)}
                        </div>
                        {diffFromBest > 0 && (
                          <div className="text-[11px] text-slate-400 tabular-nums">
                            +{formatTRY(diffFromBest)} fark
                          </div>
                        )}
                      </div>
                      <a
                        href={offer.url}
                        target="_blank"
                        rel="noopener noreferrer sponsored"
                        className={`inline-flex items-center gap-1 rounded-xl px-4 py-2 text-xs font-bold transition-colors ${
                          idx === 0
                            ? 'bg-emerald-500 text-slate-950 hover:bg-emerald-400'
                            : 'border border-slate-700 bg-slate-800 text-slate-200 hover:border-emerald-500/50 hover:text-white'
                        }`}
                      >
                        Git
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </a>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <PriceChart history={product.priceHistory} marketAvgPrice={product.marketAvgPrice} />
        </div>

        {/* Sidebar Specs + Alert */}
        <div className="space-y-6">
          <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5">
            <h2 className="text-sm font-bold text-white mb-3">Teknik Özellikler</h2>
            <dl className="divide-y divide-slate-800/80 text-xs">
              {Object.entries(product.specs).map(([k, v]) => (
                <div key={k} className="flex items-center justify-between gap-3 py-2.5">
                  <dt className="text-slate-400">{k}</dt>
                  <dd className="font-semibold text-slate-100 text-right">{v}</dd>
                </div>
              ))}
            </dl>
          </div>

          <PriceAlertBox productId={product.id} currentBestPrice={best.price} />
        </div>
      </div>
    </div>
  );
}
