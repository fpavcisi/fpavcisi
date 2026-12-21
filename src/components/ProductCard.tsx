import Link from 'next/link';
import { ArrowUpRight, Flame, Store, TrendingDown } from 'lucide-react';
import { Product } from '@/data/types';
import { formatTRY, getBestOffer, getCategoryLabel, getDiscountPercent } from '@/lib/catalog';

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const best = getBestOffer(product);
  const discountPct = getDiscountPercent(product);
  const specEntries = Object.entries(product.specs).slice(0, 3);

  return (
    <article className="group flex min-w-0 flex-col justify-between overflow-hidden rounded-2xl border border-slate-800/90 bg-slate-900/60 p-4 sm:p-5 transition-all hover:border-emerald-500/50 hover:bg-slate-900/95 hover:shadow-xl hover:shadow-emerald-950/30">
      <div>
        {/* Top Badges */}
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <span className="rounded-md bg-slate-800 px-2.5 py-1 text-[11px] font-semibold text-slate-300">
            {getCategoryLabel(product.category)}
          </span>
          <div className="flex items-center gap-1.5">
            {discountPct >= 8 && (
              <span className="inline-flex items-center gap-1 rounded-md bg-amber-500/15 px-2 py-1 text-[11px] font-bold text-amber-400 border border-amber-500/25">
                <TrendingDown className="h-3 w-3" />
                %{discountPct} Ucuz
              </span>
            )}
            <span className="inline-flex items-center gap-1 rounded-md bg-emerald-500/15 px-2 py-1 text-[11px] font-bold text-emerald-400 border border-emerald-500/25">
              <Flame className="h-3 w-3" />
              F/P {product.fpScore}
            </span>
          </div>
        </div>

        {/* Title & Desc */}
        <Link href={`/urun/${product.slug}/`} className="block">
          <h3 className="text-base font-bold text-white leading-snug group-hover:text-emerald-400 transition-colors line-clamp-2">
            {product.name}
          </h3>
        </Link>
        <p className="mt-1.5 text-xs text-slate-400 line-clamp-2 leading-relaxed">
          {product.shortDesc}
        </p>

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
        <div className="flex items-end justify-between gap-2">
          <div>
            <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
              <Store className="h-3.5 w-3.5 text-emerald-400" />
              <span className="font-semibold text-slate-200">{best.store}</span>
              <span>• {product.offers.length} mağaza</span>
            </div>
            <div className="mt-1 flex items-baseline gap-2">
              <span className="text-2xl font-extrabold tracking-tight text-white tabular-nums">
                {formatTRY(best.price)}
              </span>
              {product.marketAvgPrice > best.price && (
                <span className="text-xs text-slate-500 line-through tabular-nums">
                  {formatTRY(product.marketAvgPrice)}
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2">
          <Link
            href={`/urun/${product.slug}/`}
            className="inline-flex items-center justify-center rounded-xl border border-slate-700 bg-slate-800/70 px-3 py-2 text-xs font-semibold text-slate-200 hover:border-slate-500 hover:text-white transition-colors"
          >
            Fiyatları Kıyasla
          </Link>
          <a
            href={best.url}
            target="_blank"
            rel="noopener noreferrer sponsored"
            className="inline-flex items-center justify-center gap-1 rounded-xl bg-emerald-500 px-3 py-2 text-xs font-bold text-slate-950 hover:bg-emerald-400 transition-colors"
          >
            Mağazaya Git
            <ArrowUpRight className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>
    </article>
  );
}
