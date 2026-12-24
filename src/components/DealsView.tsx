'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Flame, Percent, Store, TrendingDown } from 'lucide-react';
import { CategoryId, Product } from '@/data/types';
import { CATEGORIES, formatTRY, getBestOffer } from '@/lib/catalog';
import { ProductCard } from '@/components/ProductCard';

interface DealsViewProps {
  products: Product[];
}

type DealMode = 'spread' | 'dropped';

function getStoreSpread(p: Product): number {
  if (p.offers.length < 2) return 0;
  const prices = p.offers.map((o) => o.price).sort((a, b) => a - b);
  return prices[prices.length - 1] - prices[0];
}

function getDropInfo(p: Product): { dropped: number; pct: number } {
  const best = getBestOffer(p).price;
  const hist = p.priceHistory || [];
  if (hist.length >= 2) {
    const prev = hist[hist.length - 2].minPrice;
    if (prev > best) {
      return { dropped: prev - best, pct: Math.round(((prev - best) / prev) * 100) };
    }
  }
  if (p.marketAvgPrice > best) {
    const diff = p.marketAvgPrice - best;
    const pct = Math.round((diff / p.marketAvgPrice) * 100);
    if (pct >= 4) return { dropped: diff, pct };
  }
  return { dropped: 0, pct: 0 };
}

export function DealsView({ products }: DealsViewProps) {
  const [mode, setMode] = useState<DealMode>('spread');
  const [catFilter, setCatFilter] = useState<CategoryId | 'all'>('all');

  const spreadDeals = useMemo(() => {
    return products
      .map((p) => ({ p, spread: getStoreSpread(p) }))
      .filter((x) => x.spread >= 200)
      .sort((a, b) => b.spread - a.spread);
  }, [products]);

  const droppedDeals = useMemo(() => {
    return products
      .map((p) => ({ p, ...getDropInfo(p) }))
      .filter((x) => x.dropped >= 150)
      .sort((a, b) => b.pct - a.pct || b.dropped - a.dropped);
  }, [products]);

  const visibleList = useMemo(() => {
    const base = mode === 'spread' ? spreadDeals.map((x) => x.p) : droppedDeals.map((x) => x.p);
    return (catFilter === 'all' ? base : base.filter((p) => p.category === catFilter)).slice(0, 36);
  }, [mode, catFilter, spreadDeals, droppedDeals]);

  const maxSpread = spreadDeals[0]?.spread ?? 0;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <Link
        href="/"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-400 hover:text-emerald-400 transition-colors"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Ana Sayfaya Dön
      </Link>

      {/* Header */}
      <div className="mt-4 rounded-2xl border border-emerald-500/30 bg-gradient-to-br from-emerald-950/40 via-slate-900/90 to-slate-900 p-5 sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/30 bg-amber-500/15 px-3 py-1 text-xs font-bold text-amber-300">
              <Flame className="h-3.5 w-3.5" />
              Canlı İndirim &amp; Tasarruf Radarı
            </span>
            <h1 className="mt-3 text-2xl sm:text-3xl font-extrabold text-white">
              Fiyatı Düşenler &amp; En Büyük Mağaza Farkları
            </h1>
            <p className="mt-1.5 text-xs sm:text-sm text-slate-400 max-w-2xl">
              Mağazalar arasında en yüksek fiyat avantajı yakalanan ve piyasa ortalamasının altına inen gerçek stoklu fırsatlar.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
            <div className="rounded-xl border border-slate-800 bg-slate-950/70 px-4 py-3">
              <div className="text-[11px] text-slate-400">Çoklu Mağaza Fırsatı</div>
              <div className="mt-0.5 text-xl font-extrabold text-emerald-400 tabular-nums">
                {spreadDeals.length} ürün
              </div>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-950/70 px-4 py-3">
              <div className="text-[11px] text-slate-400">En Büyük Fark</div>
              <div className="mt-0.5 text-xl font-extrabold text-amber-400 tabular-nums">
                {formatTRY(maxSpread)}
              </div>
            </div>
          </div>
        </div>

        {/* Mode Switcher */}
        <div className="mt-5 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setMode('spread')}
            className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-extrabold transition-colors ${
              mode === 'spread'
                ? 'bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/20'
                : 'border border-slate-700 bg-slate-950 text-slate-300 hover:border-emerald-500/50 hover:text-white'
            }`}
          >
            <Store className="h-3.5 w-3.5" />
            En Büyük Mağaza Farkları ({spreadDeals.length})
          </button>
          <button
            type="button"
            onClick={() => setMode('dropped')}
            className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-extrabold transition-colors ${
              mode === 'dropped'
                ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20'
                : 'border border-slate-700 bg-slate-950 text-slate-300 hover:border-amber-500/50 hover:text-white'
            }`}
          >
            <TrendingDown className="h-3.5 w-3.5" />
            Piyasa Altı / Düşenler ({droppedDeals.length})
          </button>
        </div>
      </div>

      {/* Category Filter Pills */}
      <div className="mt-5 flex items-center gap-2 overflow-x-auto pb-2">
        <button
          type="button"
          onClick={() => setCatFilter('all')}
          className={`shrink-0 rounded-lg px-3 py-1.5 text-xs font-bold transition-colors ${
            catFilter === 'all'
              ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
              : 'border border-slate-800 bg-slate-900 text-slate-400 hover:text-white'
          }`}
        >
          Tüm Kategoriler
        </button>
        {CATEGORIES.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => setCatFilter(cat.id)}
            className={`shrink-0 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
              catFilter === cat.id
                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                : 'border border-slate-800 bg-slate-900 text-slate-400 hover:text-white'
            }`}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {/* Deals Grid */}
      {visibleList.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-slate-800 bg-slate-900/60 p-10 text-center">
          <Percent className="mx-auto h-8 w-8 text-slate-500" />
          <p className="mt-2 text-sm font-semibold text-white">Bu kategoride şu an öne çıkan fark bulunamadı.</p>
          <button
            type="button"
            onClick={() => setCatFilter('all')}
            className="mt-4 rounded-xl bg-emerald-500 px-4 py-2 text-xs font-extrabold text-slate-950"
          >
            Tüm Kategorileri Göster
          </button>
        </div>
      ) : (
        <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {visibleList.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
