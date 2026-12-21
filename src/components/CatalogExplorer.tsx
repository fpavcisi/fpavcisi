'use client';

import { FormEvent, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import {
  ChevronLeft,
  ChevronRight,
  Flame,
  LayoutGrid,
  Search,
  Send,
  Sparkles,
  Store,
  TrendingDown,
  Wrench,
  X,
} from 'lucide-react';
import { CategoryId, Product } from '@/data/types';
import { CATEGORIES, formatTRY, getBestOffer, getCategoryLabel } from '@/lib/catalog';
import { CategoryThumbnail } from '@/components/CategoryThumbnail';
import { ProductCard } from '@/components/ProductCard';

interface CatalogExplorerProps {
  products: Product[];
  stores: string[];
}

type SortKey = 'price-asc' | 'price-desc' | 'fp';

const ITEMS_PER_PAGE = 4;

export function CatalogExplorer({ products, stores }: CatalogExplorerProps) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<CategoryId | 'all'>('all');
  const [sortBy, setSortBy] = useState<SortKey>('price-asc');
  const [page, setPage] = useState(1);
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setPage(1);
  }, [query, category, sortBy]);

  const isFiltering = query.trim().length > 0 || category !== 'all';

  const handleSearchSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    searchInputRef.current?.blur();
    const el = document.getElementById('firsatlar');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleCategorySelect = (catId: CategoryId | 'all') => {
    setCategory(catId);
    const el = document.getElementById('firsatlar');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const categoryStats = useMemo(() => {
    return CATEGORIES.map((cat) => {
      const items = products.filter((p) => p.category === cat.id);
      const minPrice = items.length > 0 ? Math.min(...items.map((p) => getBestOffer(p).price)) : 0;
      return { ...cat, count: items.length, minPrice };
    }).filter((c) => c.count > 0);
  }, [products]);

  // Her kategoriden en yüksek F/P skoruna sahip (eşitlikte en ucuz) 2 ürün
  const topTwoPerCategory = useMemo(() => {
    const result: Product[] = [];
    for (const cat of CATEGORIES) {
      const inCat = products
        .filter((p) => p.category === cat.id)
        .sort(
          (a, b) =>
            b.fpScore - a.fpScore ||
            b.offers.length - a.offers.length ||
            getBestOffer(a).price - getBestOffer(b).price
        )
        .slice(0, 2);
      result.push(...inCat);
    }
    return result;
  }, [products]);

  const filteredProducts = useMemo(() => {
    const q = query.trim().toLowerCase();
    return products
      .filter((p) => {
        if (category !== 'all' && p.category !== category) return false;
        if (q) {
          const hay = `${p.name} ${p.brand} ${p.shortDesc} ${Object.values(p.specs).join(' ')}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'price-asc') return getBestOffer(a).price - getBestOffer(b).price;
        if (sortBy === 'price-desc') return getBestOffer(b).price - getBestOffer(a).price;
        return b.fpScore - a.fpScore || getBestOffer(a).price - getBestOffer(b).price;
      });
  }, [products, query, category, sortBy]);

  const totalOfferCount = useMemo(() => {
    return products.reduce((sum, p) => sum + p.offers.length, 0);
  }, [products]);

  const displayedProducts = isFiltering ? filteredProducts : topTwoPerCategory;
  const totalPages = Math.max(1, Math.ceil(displayedProducts.length / ITEMS_PER_PAGE));
  const safePage = Math.min(page, totalPages);
  const paginatedProducts = displayedProducts.slice(
    (safePage - 1) * ITEMS_PER_PAGE,
    safePage * ITEMS_PER_PAGE
  );

  const goToPage = (nextPage: number) => {
    const clamped = Math.max(1, Math.min(nextPage, totalPages));
    setPage(clamped);
    const el = document.getElementById('firsatlar');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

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

  return (
    <div>
      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-slate-800/80 bg-gradient-to-b from-emerald-950/35 via-slate-950 to-slate-950">
        <div className="mx-auto max-w-7xl px-4 pt-5 pb-10 sm:px-6 sm:pt-8 sm:pb-12 lg:px-8">
          <div className="mx-auto max-w-3xl text-center">
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-1 text-xs font-semibold text-emerald-300">
              <Sparkles className="h-3.5 w-3.5" />
              Türkiye’nin Bilgisayar & Donanım F/P Karşılaştırma Motoru
            </div>

            <h1 className="mt-5 text-3xl font-extrabold tracking-tight text-white sm:text-5xl leading-[1.12]">
              En Ucuz Bilgisayar Parçalarını{' '}
              <span className="bg-gradient-to-r from-emerald-400 to-teal-300 bg-clip-text text-transparent">
                Saniyeler İçinde
              </span>{' '}
              Yakala
            </h1>

            <p className="mt-4 text-sm sm:text-base text-slate-400 leading-relaxed">
              Stokta olan gerçek bilgisayar parçalarını ve satıcıları tek ekranda kıyasla; her üründeki en uygun fiyatı anında bul.
            </p>

            {/* Search Form (16px font prevents iOS zoom, Enter/Search key submits) */}
            <form
              role="search"
              onSubmit={handleSearchSubmit}
              className="mt-7 flex items-center gap-2 rounded-2xl border border-slate-700/90 bg-slate-900/90 p-1.5 pl-3.5 shadow-xl shadow-black/30 focus-within:border-emerald-500 focus-within:ring-2 focus-within:ring-emerald-500/20"
            >
              <Search className="pointer-events-none h-5 w-5 shrink-0 text-slate-400" />
              <input
                ref={searchInputRef}
                type="search"
                enterKeyHint="search"
                autoComplete="off"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="RTX 5060, Ryzen 7 7800X3D, Monitör ara..."
                className="min-w-0 flex-1 bg-transparent py-2.5 text-base text-white placeholder:text-slate-500 focus:outline-none [&::-webkit-search-cancel-button]:hidden"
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
                className="shrink-0 inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2.5 text-sm font-extrabold text-slate-950 hover:bg-emerald-400 active:scale-[0.98] transition-all"
              >
                <Search className="h-4 w-4" />
                <span>Ara</span>
              </button>
            </form>

            {/* Quick Stats */}
            <div className="mt-6 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs text-slate-400">
              <span className="flex items-center gap-1.5">
                <Store className="h-4 w-4 text-emerald-400" />
                <strong className="text-slate-200">{products.length}</strong> Canlı Ürün •{' '}
                <strong className="text-slate-200">{totalOfferCount}</strong> Doğrulanmış Teklif ({stores.length} Mağaza)
              </span>
              <span className="flex items-center gap-1.5">
                <TrendingDown className="h-4 w-4 text-amber-400" />
                Her Üründe <strong className="text-slate-200">En Ucuz Satıcı</strong> Önde
              </span>
              <Link
                href="/pc-topla/"
                className="inline-flex items-center gap-1.5 font-semibold text-emerald-400 hover:text-emerald-300"
              >
                <Wrench className="h-3.5 w-3.5" />
                Uyumlu PC Topla →
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Categories Section — Directly Below Search */}
      <section id="kategoriler" className="mx-auto max-w-7xl px-4 pt-8 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500/15 text-emerald-400 border border-emerald-500/25">
              <LayoutGrid className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-lg sm:text-xl font-extrabold text-white">Kategoriler</h2>
              <p className="text-xs text-slate-400">Stokta olan en uygun fiyatlı bilgisayar parçaları</p>
            </div>
          </div>
          {category !== 'all' && (
            <button
              type="button"
              onClick={() => handleCategorySelect('all')}
              className="shrink-0 rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-semibold text-emerald-400 hover:border-emerald-500/60"
            >
              Seçimi Kaldır
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {categoryStats.map((cat) => {
            const isActive = category === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => handleCategorySelect(cat.id)}
                className={`group flex w-full min-w-0 items-center gap-3.5 rounded-2xl border p-3 text-left transition-all ${
                  isActive
                    ? 'border-emerald-500 bg-emerald-500/10 shadow-lg shadow-emerald-950/30'
                    : 'border-slate-800/90 bg-slate-900/60 hover:border-emerald-500/50 hover:bg-slate-900'
                }`}
              >
                <div className="h-14 w-14 sm:h-16 sm:w-16 shrink-0 overflow-hidden rounded-xl border border-slate-700/80 shadow-md transition-transform group-hover:scale-105">
                  <CategoryThumbnail category={cat.id} />
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="truncate text-sm sm:text-base font-bold text-white group-hover:text-emerald-400 transition-colors">
                      {cat.label}
                    </h3>
                    <span className="shrink-0 rounded-md bg-slate-800 px-2 py-0.5 text-[11px] font-semibold text-slate-300">
                      {cat.count} ürün
                    </span>
                  </div>
                  <p className="mt-0.5 truncate text-xs text-slate-400">{cat.description}</p>
                  <div className="mt-1.5 text-xs font-semibold text-emerald-400 tabular-nums">
                    {formatTRY(cat.minPrice)}&apos;den başlayan
                  </div>
                </div>

                <ChevronRight className="h-4 w-4 shrink-0 text-slate-500 transition-transform group-hover:translate-x-0.5 group-hover:text-emerald-400" />
              </button>
            );
          })}
        </div>
      </section>

      {/* Top 2 F/P Per Category (or Active Category / Search Results) */}
      <section id="firsatlar" className="mx-auto max-w-7xl px-4 pt-12 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500/15 text-emerald-400 border border-emerald-500/25">
              <Flame className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-lg sm:text-xl font-extrabold text-white">
                {isFiltering
                  ? category !== 'all'
                    ? `${getCategoryLabel(category)} (${filteredProducts.length} ürün)`
                    : `Arama Sonuçları (${filteredProducts.length} ürün)`
                  : 'En Çok Karşılaştırılan En Ucuz Ürünler'}
              </h2>
              <p className="text-xs text-slate-400">
                {isFiltering
                  ? 'Seçtiğiniz kriterlere uyan, stokta olan canlı doğrulanmış ürünler'
                  : 'Her kategoriden en yüksek F/P puanına sahip 2 ürün — tüm satıcıları görmek için ürüne tıklayın'}
              </p>
            </div>
          </div>

          {isFiltering && (
            <div className="flex flex-wrap items-center gap-2">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortKey)}
                aria-label="Sıralama"
                className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 text-base sm:text-xs font-medium text-slate-200 focus:border-emerald-500 focus:outline-none"
              >
                <option value="price-asc">En Düşük Fiyat</option>
                <option value="price-desc">En Yüksek Fiyat</option>
                <option value="fp">En Yüksek F/P Skoru</option>
              </select>
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  setCategory('all');
                }}
                className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-semibold text-emerald-400 hover:border-emerald-500/60"
              >
                Filtreyi Temizle
              </button>
            </div>
          )}
        </div>

        {displayedProducts.length === 0 ? (
          <div className="rounded-2xl border border-slate-800 bg-slate-900/50 p-12 text-center">
            <p className="text-base font-semibold text-white">Aramanıza uygun stoktaki ürün bulunamadı.</p>
            <p className="mt-1 text-sm text-slate-400">Farklı bir model adı deneyebilir veya filtreyi sıfırlayabilirsiniz.</p>
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setCategory('all');
              }}
              className="mt-4 rounded-xl bg-emerald-500 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-emerald-400"
            >
              Öne Çıkanlara Dön
            </button>
          </div>
        ) : (
          <>
            <div className="grid gap-5 sm:grid-cols-2">
              {paginatedProducts.map((product) => (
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
                  className="inline-flex items-center gap-1 rounded-xl border border-slate-800 bg-slate-900 px-3 py-2 text-xs font-semibold text-slate-200 transition-colors hover:border-emerald-500/50 hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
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
                  className="inline-flex items-center gap-1 rounded-xl border border-slate-800 bg-slate-900 px-3 py-2 text-xs font-semibold text-slate-200 transition-colors hover:border-emerald-500/50 hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Sonraki
                  <ChevronRight className="h-4 w-4" />
                </button>
              </nav>
            )}
          </>
        )}
      </section>

      {/* Telegram Fırsat Kanalı CTA */}
      <section id="telegram-bot" className="mx-auto max-w-7xl px-4 pt-16 sm:px-6 lg:px-8">
        <div className="rounded-3xl border border-emerald-500/30 bg-gradient-to-r from-emerald-950/60 via-slate-900 to-slate-900 p-6 sm:p-10">
          <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
            <div className="max-w-2xl">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-bold text-emerald-300 border border-emerald-500/25">
                <Send className="h-3.5 w-3.5" />
                Anlık Fiyat Düşüş Bildirimi
              </span>
              <h2 className="mt-3 text-2xl font-extrabold text-white">
                En Ucuz Fiyatları İlk Sen Yakala
              </h2>
              <p className="mt-2 text-sm text-slate-300 leading-relaxed">
                fpavcisi.com botu her 6 saatte bir mağazaları tarar ve yeni en düşük fiyatları yakalar. Telegram kanalımıza katıl, stok bitmeden haberdar ol.
              </p>
            </div>
            <div className="flex flex-col sm:flex-row gap-3 shrink-0">
              <a
                href="https://t.me/fpavcisi"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-500 px-6 py-3.5 text-sm font-extrabold text-slate-950 shadow-lg shadow-emerald-500/20 hover:bg-emerald-400 transition-colors"
              >
                <Send className="h-4 w-4" />
                Telegram’a Katıl (@fpavcisi)
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
