'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { ArrowRight, CheckCircle2, Flame, Scale } from 'lucide-react';
import { CategoryId, Product } from '@/data/types';
import { CATEGORIES, formatTRY, getBestOffer } from '@/lib/catalog';
import { getDetailedSpecs } from '@/lib/specs';
import { ProductImage } from '@/components/ProductImage';

interface CompareViewProps {
  products: Product[];
}

export function CompareView({ products }: CompareViewProps) {
  const searchParams = useSearchParams();
  const initialCat = (searchParams.get('cat') as CategoryId) || 'gpu';
  const initialA = searchParams.get('a') || '';

  const activeCategories = useMemo(
    () => CATEGORIES.filter((c) => products.filter((p) => p.category === c.id).length >= 2),
    [products]
  );

  const [category, setCategory] = useState<CategoryId>(
    activeCategories.some((c) => c.id === initialCat) ? initialCat : activeCategories[0]?.id || 'gpu'
  );

  const catProducts = useMemo(
    () =>
      products
        .filter((p) => p.category === category)
        .sort((a, b) => getBestOffer(a).price - getBestOffer(b).price),
    [products, category]
  );

  const [slugA, setSlugA] = useState<string>('');
  const [slugB, setSlugB] = useState<string>('');

  useEffect(() => {
    if (catProducts.length === 0) return;
    const matchA = initialA && catProducts.find((p) => p.slug === initialA);
    setSlugA(matchA ? matchA.slug : catProducts[0].slug);
    const second = catProducts.find((p) => p.slug !== (matchA ? matchA.slug : catProducts[0].slug));
    setSlugB(second ? second.slug : catProducts[0].slug);
  }, [category, catProducts, initialA]);

  const prodA = catProducts.find((p) => p.slug === slugA) || catProducts[0];
  const prodB = catProducts.find((p) => p.slug === slugB) || catProducts[1] || catProducts[0];

  const mergedRows = useMemo(() => {
    if (!prodA || !prodB) return [];
    const mapA = new Map<string, string>();
    const mapB = new Map<string, string>();
    const labels: string[] = [];

    for (const g of getDetailedSpecs(prodA)) {
      for (const it of g.items) {
        if (!mapA.has(it.label)) {
          mapA.set(it.label, it.value);
          labels.push(it.label);
        }
      }
    }
    for (const g of getDetailedSpecs(prodB)) {
      for (const it of g.items) {
        if (!mapB.has(it.label)) {
          mapB.set(it.label, it.value);
          if (!mapA.has(it.label)) labels.push(it.label);
        }
      }
    }

    return labels.map((label) => ({
      label,
      valA: mapA.get(label) || '—',
      valB: mapB.get(label) || '—',
    }));
  }, [prodA, prodB]);

  if (!prodA || !prodB) return null;

  const bestA = getBestOffer(prodA);
  const bestB = getBestOffer(prodB);
  const cheaperA = bestA.price < bestB.price;
  const cheaperB = bestB.price < bestA.price;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-300">
          <Scale className="h-3.5 w-3.5" />
          Yan Yana Donanım Karşılaştırma
        </span>
        <h1 className="mt-3 text-2xl sm:text-3xl font-extrabold text-white">
          İki Ürünü Yan Yana Kıyasla
        </h1>
        <p className="mt-1 text-sm text-slate-400">
          Kategori ve iki farklı model seç; en ucuz canlı mağaza fiyatlarını ve tüm teknik özelliklerini tek tabloda karşılaştır.
        </p>
      </div>

      {/* Selectors */}
      <div className="mt-6 grid gap-4 rounded-2xl border border-slate-800 bg-slate-900/60 p-4 sm:grid-cols-3 sm:p-5">
        <div>
          <label htmlFor="cmp-cat" className="block text-xs font-bold text-slate-300 mb-1.5">
            Kategori
          </label>
          <select
            id="cmp-cat"
            value={category}
            onChange={(e) => setCategory(e.target.value as CategoryId)}
            className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-base sm:text-sm text-white focus:border-emerald-500 focus:outline-none"
          >
            {activeCategories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="cmp-a" className="block text-xs font-bold text-emerald-400 mb-1.5">
            1. Ürün
          </label>
          <select
            id="cmp-a"
            value={slugA}
            onChange={(e) => setSlugA(e.target.value)}
            className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-base sm:text-sm text-white focus:border-emerald-500 focus:outline-none"
          >
            {catProducts.map((p) => (
              <option key={p.id} value={p.slug}>
                {p.name} ({formatTRY(getBestOffer(p).price)})
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="cmp-b" className="block text-xs font-bold text-sky-400 mb-1.5">
            2. Ürün
          </label>
          <select
            id="cmp-b"
            value={slugB}
            onChange={(e) => setSlugB(e.target.value)}
            className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-base sm:text-sm text-white focus:border-sky-500 focus:outline-none"
          >
            {catProducts.map((p) => (
              <option key={p.id} value={p.slug}>
                {p.name} ({formatTRY(getBestOffer(p).price)})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Top Product Summary Cards */}
      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        {[
          { prod: prodA, best: bestA, isCheaper: cheaperA, accent: 'emerald' },
          { prod: prodB, best: bestB, isCheaper: cheaperB, accent: 'sky' },
        ].map(({ prod, best, isCheaper }, idx) => (
          <div
            key={`${prod.id}-${idx}`}
            className={`rounded-2xl border p-5 ${
              isCheaper
                ? 'border-emerald-500/50 bg-emerald-500/5'
                : 'border-slate-800 bg-slate-900/60'
            }`}
          >
            <div className="flex items-start gap-4">
              <div className="h-20 w-20 shrink-0 overflow-hidden rounded-xl border border-slate-700/80">
                <ProductImage
                  src={prod.image}
                  alt={prod.name}
                  category={prod.category}
                  className="h-full w-full"
                />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  {isCheaper && (
                    <span className="inline-flex items-center gap-1 rounded-md bg-emerald-500 px-2 py-0.5 text-[10px] font-extrabold text-slate-950">
                      <CheckCircle2 className="h-3 w-3" />
                      DAHA UCUZ
                    </span>
                  )}
                  <span className="inline-flex items-center gap-1 rounded-md bg-slate-800 px-2 py-0.5 text-[10px] font-bold text-emerald-400">
                    <Flame className="h-3 w-3" />
                    F/P {prod.fpScore}
                  </span>
                </div>
                <h2 className="mt-2 text-sm sm:text-base font-bold text-white leading-snug">
                  {prod.name}
                </h2>
                <div className="mt-2 flex flex-wrap items-baseline justify-between gap-2">
                  <div>
                    <span className="text-2xl font-extrabold text-white tabular-nums">
                      {formatTRY(best.price)}
                    </span>
                    <span className="ml-2 text-xs text-slate-400">{best.store}</span>
                  </div>
                  <Link
                    href={`/urun/${prod.slug}/`}
                    className="inline-flex items-center gap-1 text-xs font-bold text-emerald-400 hover:text-emerald-300"
                  >
                    Mağazaları Gör
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Spec Comparison Table */}
      <div className="mt-6 overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/60">
        <div className="border-b border-slate-800 bg-slate-900/90 px-5 py-3.5 text-sm font-extrabold text-white">
          Teknik Özellik Karşılaştırması
        </div>
        <div className="divide-y divide-slate-800/80">
          {mergedRows.map((row) => (
            <div
              key={row.label}
              className="grid grid-cols-1 gap-2 px-5 py-3 text-xs sm:grid-cols-3 sm:items-center"
            >
              <div className="font-semibold text-slate-400">{row.label}</div>
              <div className="font-bold text-slate-100">{row.valA}</div>
              <div className="font-bold text-slate-100">{row.valB}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
