'use client';

import { FormEvent, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { CategoryInfo, Product } from '@/data/types';
import { formatTRY, getBestOffer, isSponsoredProduct } from '@/lib/catalog';
import { CategoryThumbnail } from '@/components/CategoryThumbnail';
import { ProductCard } from '@/components/ProductCard';

interface CategoryViewProps {
  category: CategoryInfo;
  products: Product[];
}

type SortKey = 'price-asc' | 'price-desc' | 'fp' | 'savings';
const ITEMS_PER_PAGE = 8;

function getSpread(p: Product): number {
  if (p.offers.length < 2) return 0;
  const prices = p.offers.map((o) => o.price).sort((a, b) => a - b);
  return prices[prices.length - 1] - prices[0];
}

export function CategoryView({ category, products }: CategoryViewProps) {
  const [query, setQuery] = useState('');
  const [brandFilter, setBrandFilter] = useState('all');
  const [storeFilter, setStoreFilter] = useState('all');
  const [minPriceInput, setMinPriceInput] = useState('');
  const [maxPriceInput, setMaxPriceInput] = useState('');
  const [multiStoreOnly, setMultiStoreOnly] = useState(false);
  const [sortBy, setSortBy] = useState<SortKey>('price-asc');
  const [page, setPage] = useState(1);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setPage(1);
  }, [query, brandFilter, storeFilter, minPriceInput, maxPriceInput, multiStoreOnly, sortBy]);

  const brands = useMemo(() => {
    const set = new Set(products.map((p) => p.brand));
    return Array.from(set).sort((a, b) => a.localeCompare(b, 'tr'));
  }, [products]);

  const stores = useMemo(() => {
    const set = new Set<string>();
    for (const p of products) {
      for (const o of p.offers) set.add(o.store);
    }
    return Array.from(set).sort((a, b) => a.localeCompare(b, 'tr'));
  }, [products]);

  const minPrice = useMemo(() => {
    if (products.length === 0) return 0;
    return Math.min(...products.map((p) => getBestOffer(p).price));
  }, [products]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const minP = Number(minPriceInput) || 0;
    const maxP = Number(maxPriceInput) || 0;
    return products
      .filter((p) => {
        if (brandFilter !== 'all' && p.brand !== brandFilter) return false;
        if (storeFilter !== 'all' && !p.offers.some((o) => o.store === storeFilter)) return false;
        if (multiStoreOnly && p.offers.length < 2) return false;
        const bestPrice = getBestOffer(p).price;
        if (minP > 0 && bestPrice < minP) return false;
        if (maxP > 0 && bestPrice > maxP) return false;
        if (q) {
          const hay = `${p.name} ${p.brand} ${Object.values(p.specs).join(' ')}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => {
        const sa = isSponsoredProduct(a) ? 1 : 0;
        const sb = isSponsoredProduct(b) ? 1 : 0;
        if (sa !== sb) return sb - sa;
        if (sortBy === 'price-asc') return getBestOffer(a).price - getBestOffer(b).price;
        if (sortBy === 'price-desc') return getBestOffer(b).price - getBestOffer(a).price;
        if (sortBy === 'savings') return getSpread(b) - getSpread(a) || getBestOffer(a).price - getBestOffer(b).price;
        return b.fpScore - a.fpScore || getBestOffer(a).price - getBestOffer(b).price;
      });
  }, [products, query, brandFilter, storeFilter, minPriceInput, maxPriceInput, multiStoreOnly, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / ITEMS_PER_PAGE));
  const safePage = Math.min(page, totalPages);
  const paginated = filtered.slice((safePage - 1) * ITEMS_PER_PAGE, safePage * ITEMS_PER_PAGE);

  const visiblePageNumbers = useMemo(() => {
    const pages: (number | 'dots')[] = [];
    if (totalPages <= 5) {
      for (let i = 1; i <= totalPages; i++) pages.push(i);
      return pages;
    }
    pages.push(1);
    if (safePage > 3) pages.push('dots');
    const start = Math.max(2, safePage - 1);
    const end = Math.min(totalPages - 1, safePage + 1);
    for (let i = start; i <= end; i++) pages.push(i);
    if (safePage < totalPages - 2) pages.push('dots');
    pages.push(totalPages);
    return pages;
  }, [safePage, totalPages]);

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    inputRef.current?.blur();
  };

  const goToPage = (next: number) => {
    setPage(Math.max(1, Math.min(next, totalPages)));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      <Link
        href="/"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-400 hover:text-emerald-400 transition-colors"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Ana Sayfaya Dön
      </Link>

      {/* Category Header */}
      <div className="mt-4 flex flex-col gap-4 rounded-2xl border border-slate-800 bg-slate-900/70 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <div className="flex items-center gap-4">
          <div className="h-16 w-16 shrink-0 overflow-hidden rounded-xl border border-slate-700/80 shadow-md">
            <CategoryThumbnail category={category.id} />
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white">{category.label}</h1>
            <p className="mt-1 text-xs sm:text-sm text-slate-400">{category.description}</p>
            <div className="mt-1.5 flex flex-wrap items-center gap-3 text-xs">
              <span className="font-semibold text-slate-200">{products.length} stoktaki ürün</span>
              {minPrice > 0 && (
                <span className="font-bold text-emerald-400 tabular-nums">
                  {formatTRY(minPrice)}&apos;den başlayan fiyatlar
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Category Search + Filters */}
      <div className="mt-5 space-y-3 rounded-2xl border border-slate-800/90 bg-slate-900/50 p-3.5 sm:p-4">
        <form
          role="search"
          onSubmit={handleSubmit}
          className="flex items-center gap-2 rounded-xl border border-slate-700/90 bg-slate-950 p-1 pl-3 focus-within:border-emerald-500"
        >
          <Search className="h-4 w-4 shrink-0 text-slate-400" />
          <input
            ref={inputRef}
            type="search"
            enterKeyHint="search"
            autoComplete="off"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={`${category.label} içinde model veya marka ara...`}
            className="min-w-0 flex-1 bg-transparent py-2 text-base text-white placeholder:text-slate-500 focus:outline-none [&::-webkit-search-cancel-button]:hidden"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Aramayı temizle"
              className="shrink-0 rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          )}
          <button
            type="submit"
            className="shrink-0 rounded-lg bg-emerald-500 px-3.5 py-2 text-xs font-extrabold text-slate-950 hover:bg-emerald-400"
          >
            Ara
          </button>
        </form>

        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-400">
              <SlidersHorizontal className="h-3.5 w-3.5" />
              Filtrele:
            </span>

            <select
              value={brandFilter}
              onChange={(e) => setBrandFilter(e.target.value)}
              aria-label="Marka filtresi"
              className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 text-base sm:text-xs font-medium text-slate-200 focus:border-emerald-500 focus:outline-none"
            >
              <option value="all">Tüm Markalar</option>
              {brands.map((b) => (
                <option key={b} value={b}>
                  {b}
                </option>
              ))}
            </select>

            <select
              value={storeFilter}
              onChange={(e) => setStoreFilter(e.target.value)}
              aria-label="Mağaza filtresi"
              className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 text-base sm:text-xs font-medium text-slate-200 focus:border-emerald-500 focus:outline-none"
            >
              <option value="all">Tüm Mağazalar</option>
              {stores.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>

            <div className="flex items-center gap-1.5">
              <input
                type="number"
                min={0}
                inputMode="numeric"
                value={minPriceInput}
                onChange={(e) => setMinPriceInput(e.target.value)}
                placeholder="Min TL"
                aria-label="Minimum fiyat"
                className="w-24 min-w-0 max-w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-base sm:text-xs text-slate-200 placeholder:text-slate-500 focus:border-emerald-500 focus:outline-none"
              />
              <span className="text-slate-500 text-xs">–</span>
              <input
                type="number"
                min={0}
                inputMode="numeric"
                value={maxPriceInput}
                onChange={(e) => setMaxPriceInput(e.target.value)}
                placeholder="Max TL"
                aria-label="Maksimum fiyat"
                className="w-24 min-w-0 max-w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-base sm:text-xs text-slate-200 placeholder:text-slate-500 focus:border-emerald-500 focus:outline-none"
              />
            </div>

            <button
              type="button"
              onClick={() => setMultiStoreOnly((v) => !v)}
              className={`rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                multiStoreOnly
                  ? 'border-emerald-500/60 bg-emerald-500/20 text-emerald-300'
                  : 'border-slate-700 bg-slate-950 text-slate-300 hover:border-slate-500'
              }`}
            >
              Sadece Çoklu Mağaza
            </button>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-400">Sırala:</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortKey)}
              aria-label="Sıralama"
              className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 text-base sm:text-xs font-medium text-slate-200 focus:border-emerald-500 focus:outline-none"
            >
              <option value="price-asc">En Düşük Fiyat</option>
              <option value="price-desc">En Yüksek Fiyat</option>
              <option value="savings">En Yüksek Tasarruf</option>
              <option value="fp">En Yüksek F/P Skoru</option>
            </select>
          </div>
        </div>
      </div>

      {/* Product Grid */}
      {paginated.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-slate-800 bg-slate-900/50 p-12 text-center">
          <p className="text-base font-semibold text-white">Bu kriterlere uygun ürün bulunamadı.</p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setBrandFilter('all');
              setStoreFilter('all');
              setMinPriceInput('');
              setMaxPriceInput('');
              setMultiStoreOnly(false);
            }}
            className="mt-4 rounded-xl bg-emerald-500 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-emerald-400"
          >
            Filtreleri Sıfırla
          </button>
        </div>
      ) : (
        <>
          <div className="mt-6 grid gap-5 sm:grid-cols-2">
            {paginated.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>

          {totalPages > 1 && (
            <nav
              aria-label="Sayfalandırma"
              className="mt-8 flex flex-wrap items-center justify-center gap-2"
            >
              <button
                type="button"
                onClick={() => goToPage(safePage - 1)}
                disabled={safePage === 1}
                className="inline-flex items-center gap-1 rounded-xl border border-slate-800 bg-slate-900 px-3 py-2 text-xs font-semibold text-slate-200 hover:border-emerald-500/50 hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronLeft className="h-4 w-4" />
                Önceki
              </button>

              <div className="flex items-center gap-1.5">
                {visiblePageNumbers.map((item, idx) =>
                  item === 'dots' ? (
                    <span key={`dots-${idx}`} className="px-1.5 text-xs text-slate-500">
                      …
                    </span>
                  ) : (
                    <button
                      key={item}
                      type="button"
                      onClick={() => goToPage(item)}
                      aria-current={item === safePage ? 'page' : undefined}
                      className={`h-9 min-w-[36px] rounded-xl px-2.5 text-xs font-bold tabular-nums transition-colors ${
                        item === safePage
                          ? 'bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/20'
                          : 'border border-slate-800 bg-slate-900 text-slate-300 hover:border-slate-700 hover:text-white'
                      }`}
                    >
                      {item}
                    </button>
                  )
                )}
              </div>

              <button
                type="button"
                onClick={() => goToPage(safePage + 1)}
                disabled={safePage === totalPages}
                className="inline-flex items-center gap-1 rounded-xl border border-slate-800 bg-slate-900 px-3 py-2 text-xs font-semibold text-slate-200 hover:border-emerald-500/50 hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
              >
                Sonraki
                <ChevronRight className="h-4 w-4" />
              </button>
            </nav>
          )}
        </>
      )}
    </div>
  );
}
