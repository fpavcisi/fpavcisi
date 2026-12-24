import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  ArrowLeft,
  CheckCircle2,
  Cpu,
  Flame,
  Info,
  Scale,
  ShoppingBag,
  Star,
  Store,
  TrendingDown,
  Truck,
} from 'lucide-react';
import { PriceAlertBox } from '@/components/PriceAlertBox';
import { FavoriteButton } from '@/components/FavoriteButton';
import { PriceChart } from '@/components/PriceChart';
import { ProductCard } from '@/components/ProductCard';
import { ProductImage } from '@/components/ProductImage';
import { StoreGoButton } from '@/components/StoreGoButton';
import {
  ALL_PRODUCTS,
  formatTRY,
  getBestOffer,
  getCategoryLabel,
  getProductBySlug,
  sortOffersWithSponsored,
} from '@/lib/catalog';
import { getBrandPageBySlug, slugifyBrand } from '@/lib/brands';
import { getGamingTier } from '@/lib/gamingTier';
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
  const pageUrl = `https://fpavcisi.com/urun/${product.slug}/`;
  const title = `${product.name} En Ucuz Fiyat (${formatTRY(best.price)})`;
  const description = `${product.name} için ${product.offers.length} mağazada canlı fiyat karşılaştırması. En ucuz fiyat ${best.store} mağazasında ${formatTRY(best.price)} — stokta, anlık güncellenir.`;

  return {
    title,
    description,
    alternates: {
      canonical: pageUrl,
    },
    openGraph: {
      title,
      description,
      url: pageUrl,
      type: 'website',
      ...(product.image
        ? {
            images: [{ url: product.image, alt: product.name }],
          }
        : {}),
    },
  };
}

export default async function ProductPage({ params }: ProductPageProps) {
  const { slug } = await params;
  const product = getProductBySlug(slug);
  if (!product) notFound();

  const sortedOffers = sortOffersWithSponsored(product.offers);
  const best = getBestOffer(product);
  const priceSorted = [...product.offers].sort((a, b) => a.price - b.price);
  const highest = priceSorted[priceSorted.length - 1];
  const storeSpread = highest ? highest.price - best.price : 0;
  const specGroups = getDetailedSpecs(product);
  const gamingTier = getGamingTier(product);

  // Aynı kategorideki en yakın fiyatlı 4 alternatif ürün (SEO iç linkleme + kullanıcı dönüşümü)
  const similarProducts = ALL_PRODUCTS.filter(
    (p) => p.category === product.category && p.id !== product.id
  )
    .sort((a, b) => Math.abs(getBestOffer(a).price - best.price) - Math.abs(getBestOffer(b).price - best.price))
    .slice(0, 4);

  const pageUrl = `https://fpavcisi.com/urun/${product.slug}/`;
  const categoryLabel = getCategoryLabel(product.category);
  const faqItems = [
    {
      q: `${product.name} en ucuz hangi mağazada?`,
      a: `Canlı fiyat karşılaştırmamıza göre ${product.name} şu an en ucuz ${best.store} mağazasında ${formatTRY(best.price)} fiyatla stokta bulunuyor.`,
    },
    {
      q: `${product.name} kaç farklı mağazada satılıyor?`,
      a: `Bu ürün şu an stokta olan ${product.offers.length} doğrulanmış mağazada (${product.offers.map((o) => o.store).join(', ')}) listelenmektedir.`,
    },
    {
      q: `fpavcisi.com üzerindeki fiyatlar ne sıklıkla güncelleniyor?`,
      a: `Fiyat ve stok bilgileri Türkiye saatiyle günde 4 kez (00:00, 06:00, 12:00 ve 18:00) otomatik olarak mağazalardan taranıp güncellenir.`,
    },
  ];

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Product',
        name: product.name,
        sku: product.id,
        url: pageUrl,
        ...(product.image ? { image: [product.image] } : {}),
        brand: { '@type': 'Brand', name: product.brand },
        category: categoryLabel,
        description: product.shortDesc,
        offers: {
          '@type': 'AggregateOffer',
          priceCurrency: 'TRY',
          lowPrice: best.price,
          highPrice: highest.price,
          offerCount: product.offers.length,
          availability: 'https://schema.org/InStock',
          offers: sortedOffers.map((o) => ({
            '@type': 'Offer',
            price: o.price,
            priceCurrency: 'TRY',
            availability: 'https://schema.org/InStock',
            url: o.url,
            seller: { '@type': 'Organization', name: o.store },
          })),
        },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Ana Sayfa', item: 'https://fpavcisi.com/' },
          {
            '@type': 'ListItem',
            position: 2,
            name: categoryLabel,
            item: `https://fpavcisi.com/kategori/${product.category}/`,
          },
          { '@type': 'ListItem', position: 3, name: product.name, item: pageUrl },
        ],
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

      {/* Compact Product Title Header + Real Product Photo */}
      <div className="mt-4 rounded-2xl border border-slate-800 bg-slate-900/60 p-5 sm:p-6">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
          <div className="h-24 w-24 sm:h-28 sm:w-28 shrink-0 overflow-hidden rounded-2xl border border-slate-700/80 shadow-md">
            <ProductImage
              src={product.image}
              alt={product.name}
              category={product.category}
              className="h-full w-full"
              priority
            />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <Link
                href={`/kategori/${product.category}/`}
                className="rounded-md bg-slate-800 px-2.5 py-1 text-xs font-semibold text-slate-300 hover:bg-emerald-500/20 hover:text-emerald-300 transition-colors"
              >
                {getCategoryLabel(product.category)}
              </Link>
              {getBrandPageBySlug(slugifyBrand(product.brand)) ? (
                <Link
                  href={`/marka/${slugifyBrand(product.brand)}/`}
                  className="rounded-md bg-slate-800 px-2.5 py-1 text-xs font-semibold text-slate-300 hover:bg-emerald-500/20 hover:text-emerald-300 transition-colors"
                >
                  {product.brand}
                </Link>
              ) : (
                <span className="rounded-md bg-slate-800 px-2.5 py-1 text-xs font-semibold text-slate-300">
                  {product.brand}
                </span>
              )}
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
              <Link
                href={`/karsilastir/?cat=${product.category}&a=${product.slug}`}
                className="inline-flex items-center gap-1 rounded-md border border-slate-700 bg-slate-800/80 px-2.5 py-1 text-xs font-semibold text-slate-200 hover:border-emerald-500/60 hover:text-emerald-300 transition-colors"
              >
                <Scale className="h-3.5 w-3.5" />
                Karşılaştır
              </Link>
              <FavoriteButton productId={product.id} size="md" showLabel />
            </div>

            <h1 className="mt-3 text-xl sm:text-3xl font-extrabold text-white leading-tight">
              {product.name}
            </h1>
            <p className="mt-1.5 text-xs sm:text-sm text-slate-400 leading-relaxed">
              {product.shortDesc}
            </p>
            {gamingTier && (
              <div className="mt-3 flex flex-wrap items-center gap-2 rounded-xl border border-slate-800 bg-slate-950/70 px-3.5 py-2 text-xs">
                <span className="rounded-md bg-emerald-500/15 border border-emerald-500/30 px-2 py-0.5 font-extrabold text-emerald-300">
                  🎮 {gamingTier.badge}
                </span>
                <span className="font-semibold text-slate-200">{gamingTier.resolution}</span>
                <span className="text-slate-500">•</span>
                <span className="text-sky-300 font-medium">{gamingTier.tech}</span>
              </div>
            )}
          </div>
        </div>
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
              {/* Amazon Türkiye Resmi Satış Ortaklığı (tag=fpavcisi0c-21) — En Üstte */}
              <div className="flex flex-col gap-2 bg-gradient-to-r from-amber-500/12 via-slate-900/80 to-slate-900/60 px-5 py-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1 rounded-md bg-amber-500 px-2 py-0.5 text-[10px] font-extrabold text-slate-950">
                      <Star className="h-3 w-3 fill-slate-950 stroke-[2]" />
                      ÖNERİLEN MAĞAZA
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-md bg-amber-500/20 border border-amber-500/35 px-2 py-0.5 text-[10px] font-extrabold text-amber-300">
                      PRIME &amp; TAKSİT
                    </span>
                    <span className="text-sm sm:text-base font-bold text-white">Amazon Türkiye</span>
                  </div>
                  <StoreGoButton
                    url={`https://www.amazon.com.tr/s?k=${encodeURIComponent(product.name.slice(0, 75))}`}
                    store="Amazon TR"
                    productName={product.name}
                    category={product.category}
                    price={best.price}
                    isPrimary
                    label="Amazon'da Fiyat Bak"
                  />
                </div>
                <p className="text-[11px] text-slate-400">
                  Amazon.com.tr üzerindeki güncel Prime teslimat, vade farksız taksit ve anlık kampanya fiyatlarını kontrol et.
                </p>
              </div>

              {sortedOffers.map((offer) => {
                const diffFromBest = offer.price - best.price;
                const isCheapest = offer.price === best.price;
                return (
                  <div
                    key={`${offer.store}-${offer.url}`}
                    className={`flex flex-col gap-2.5 px-5 py-4 transition-colors hover:bg-slate-800/40 ${
                      offer.sponsored
                        ? 'bg-amber-500/10'
                        : isCheapest
                          ? 'bg-emerald-500/5'
                          : ''
                    }`}
                  >
                    {/* 1. Satır: Sponsorlu / En Ucuz rozetleri + Mağaza adı */}
                    <div className="flex flex-wrap items-center gap-2">
                      {offer.sponsored && (
                        <span className="inline-flex items-center gap-1 rounded-md bg-amber-500 px-2 py-0.5 text-[10px] font-extrabold text-slate-950">
                          <Star className="h-3 w-3 fill-slate-950 stroke-[2]" />
                          SPONSORLU MAĞAZA
                        </span>
                      )}
                      {isCheapest && (
                        <span className="inline-flex items-center gap-1 rounded-md bg-emerald-500 px-2 py-0.5 text-[10px] font-extrabold text-slate-950">
                          <ShoppingBag className="h-3 w-3 stroke-[2.5]" />
                          EN UCUZ
                        </span>
                      )}
                      <span className="text-sm sm:text-base font-bold text-white">
                        {offer.store}
                      </span>
                      {offer.badge && !isCheapest && !offer.sponsored && (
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

                      <StoreGoButton
                        url={offer.url}
                        store={offer.store}
                        productName={product.name}
                        category={product.category}
                        price={offer.price}
                        isPrimary={isCheapest || Boolean(offer.sponsored)}
                      />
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

          <PriceAlertBox productId={product.id} productName={product.name} currentBestPrice={best.price} />
        </div>
      </div>

      {/* Benzer & En Ucuz Alternatif Ürünler */}
      {similarProducts.length > 0 && (
        <section className="mt-12">
          <div className="mb-5 flex items-center justify-between gap-3">
            <div>
              <h2 className="text-lg sm:text-xl font-extrabold text-white">
                Benzer {getCategoryLabel(product.category)} Alternatifleri
              </h2>
              <p className="text-xs text-slate-400">
                Aynı kategorideki en yakın fiyatlı stoktaki seçenekler
              </p>
            </div>
            <Link
              href={`/kategori/${product.category}/`}
              className="text-xs font-bold text-emerald-400 hover:text-emerald-300"
            >
              Tümünü Gör →
            </Link>
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            {similarProducts.map((sim) => (
              <ProductCard key={sim.id} product={sim} />
            ))}
          </div>
        </section>
      )}

      {/* SEO Sık Sorulan Sorular */}
      <section className="mt-10 rounded-2xl border border-slate-800 bg-slate-900/60 p-5 sm:p-6">
        <h2 className="text-base font-extrabold text-white mb-4">
          {product.name} Hakkında Sık Sorulan Sorular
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
  );
}
