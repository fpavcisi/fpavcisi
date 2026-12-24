import Link from 'next/link';
import { ChevronRight, Flame, Star, Store } from 'lucide-react';
import { Product } from '@/data/types';
import { formatTRY, getBestOffer, getCategoryLabel, isSponsoredProduct } from '@/lib/catalog';
import { getGamingTier } from '@/lib/gamingTier';
import { ProductImage } from '@/components/ProductImage';
import { FavoriteButton } from '@/components/FavoriteButton';

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const sortedOffers = [...product.offers].sort((a, b) => a.price - b.price);
  const best = getBestOffer(product);
  const highest = sortedOffers[sortedOffers.length - 1];
  const storeSpread = highest ? highest.price - best.price : 0;
  const specEntries = Object.entries(product.specs).slice(0, 3);
  const sponsored = isSponsoredProduct(product);
  const gamingTier = getGamingTier(product);

  return (
    <Link
      href={`/urun/${product.slug}/`}
      className={`group flex min-w-0 flex-col justify-between overflow-hidden rounded-2xl border p-4 sm:p-5 transition-all hover:shadow-xl ${
        sponsored
          ? 'border-amber-500/50 bg-gradient-to-b from-amber-500/10 via-slate-900/80 to-slate-900/70 hover:border-amber-400 hover:shadow-amber-950/30'
          : 'border-slate-800/90 bg-slate-900/60 hover:border-emerald-500/60 hover:bg-slate-900/95 hover:shadow-emerald-950/30'
      }`}
    >
      <div>
        {/* Top Badges */}
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div className="flex flex-wrap items-center gap-1.5">
            {sponsored && (
              <span className="inline-flex items-center gap-1 rounded-md bg-amber-500 px-2 py-1 text-[10px] font-extrabold text-slate-950 shadow-sm">
                <Star className="h-3 w-3 fill-slate-950 stroke-[2]" />
                SPONSORLU MAĞAZA
              </span>
            )}
            <span className="rounded-md bg-slate-800 px-2.5 py-1 text-[11px] font-semibold text-slate-300">
              {getCategoryLabel(product.category)}
            </span>
            {gamingTier && (
              <span
                className={`rounded-md px-2 py-1 text-[10px] font-bold border ${
                  gamingTier.tone === 'purple'
                    ? 'border-purple-500/35 bg-purple-500/15 text-purple-300'
                    : gamingTier.tone === 'emerald'
                      ? 'border-emerald-500/35 bg-emerald-500/15 text-emerald-300'
                      : gamingTier.tone === 'sky'
                        ? 'border-sky-500/35 bg-sky-500/15 text-sky-300'
                        : 'border-amber-500/35 bg-amber-500/15 text-amber-300'
                }`}
              >
                {gamingTier.badge}
              </span>
            )}
          </div>
          <div className="flex items-center gap-1.5">
            <span className="inline-flex items-center gap-1 rounded-md bg-emerald-500/15 px-2 py-1 text-[11px] font-bold text-emerald-400 border border-emerald-500/25">
              <Flame className="h-3 w-3" />
              F/P {product.fpScore}
            </span>
            <FavoriteButton productId={product.id} size="sm" />
          </div>
        </div>

        {/* Image + Title Row */}
        <div className="flex items-start gap-3.5">
          <div className="h-20 w-20 sm:h-24 sm:w-24 shrink-0 overflow-hidden rounded-xl border border-slate-800 shadow-sm">
            <ProductImage
              src={product.image}
              alt={product.name}
              category={product.category}
              className="h-full w-full"
            />
          </div>
          <div className="min-w-0 flex-1">
            <h3 className="text-sm sm:text-base font-bold text-white leading-snug group-hover:text-emerald-400 transition-colors line-clamp-3">
              {product.name}
            </h3>
            <p className="mt-1 text-xs text-slate-400 line-clamp-2 leading-relaxed">
              {product.shortDesc}
            </p>
          </div>
        </div>

        {/* Key Specs */}
        <div className="mt-3.5 flex flex-wrap gap-1.5">
          {specEntries.map(([key, val]) => (
            <span
              key={key}
              className="rounded-lg border border-slate-800 bg-slate-950/70 px-2 py-1 text-[11px] text-slate-300"
            >
              <span className="text-slate-500">{key}:</span> {val}
            </span>
          ))}
        </div>
      </div>

      {/* Pricing Footer */}
      <div className="mt-5 pt-4 border-t border-slate-800/80">
        <div className="flex items-end justify-between gap-3">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-slate-400">
              <Store className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
              <span className="font-semibold text-slate-200">{best.store}</span>
              <span>• {product.offers.length} satıcı</span>
            </div>
            <div className="mt-1 flex flex-wrap items-baseline gap-2">
              <span className="text-2xl font-extrabold tracking-tight text-white tabular-nums">
                {formatTRY(best.price)}
              </span>
              {storeSpread > 0 && (
                <span className="text-[11px] font-semibold text-emerald-400 tabular-nums">
                  {formatTRY(storeSpread)}&apos;ye varan fark
                </span>
              )}
            </div>
          </div>

          <span className="shrink-0 inline-flex items-center gap-1 rounded-xl bg-emerald-500/15 border border-emerald-500/30 px-3 py-2 text-xs font-bold text-emerald-400 transition-colors group-hover:bg-emerald-500 group-hover:text-slate-950">
            <span>Mağazaları Gör</span>
            <ChevronRight className="h-3.5 w-3.5" />
          </span>
        </div>
      </div>
    </Link>
  );
}
