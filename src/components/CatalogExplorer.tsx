'use client';

import { FormEvent, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import {
  ChevronRight,
  Flame,
  LayoutGrid,
  Search,
  Send,
  SlidersHorizontal,
  Sparkles,
  Store,
  TrendingDown,
  Wrench,
  X,
} from 'lucide-react';
import { CategoryId, Product } from '@/data/types';
import { CATEGORIES, formatTRY, getBestOffer, getDiscountPercent } from '@/lib/catalog';
import { CategoryThumbnail } from '@/components/CategoryThumbnail';
import { ProductCard } from '@/components/ProductCard';

interface CatalogExplorerProps {
  products: Product[];
  stores: string[];
}

type SortKey = 'fp' | 'discount' | 'price-asc' | 'price-desc';

export function CatalogExplorer({ products, stores }: CatalogExplorerProps) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<CategoryId | 'all'>('all');
  const [storeFilter, setStoreFilter] = useState<string>('all');
  const [sortBy, setSortBy] = useState<SortKey>('fp');
  const [onlySuperDeals, setOnlySuperDeals] = useState(false);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const handleSearchSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    searchInputRef.current?.blur();
    const catalogEl = document.getElementById('katalog');
    if (catalogEl) {
      catalogEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const topDeals = useMemo(() => {
    return [...products]
      .sort((a, b) => getDiscountPercent(b) - getDiscountPercent(a))
      .slice(0, 3);
  }, [products]);

  const filteredProducts = useMemo(() => {
    const q = query.trim().toLowerCase();

    return products
      .filter((p) => {
        if (category !== 'all' && p.category !== category) return false;
        if (onlySuperDeals && getDiscountPercent(p) < 10) return false;
        if (storeFilter !== 'all' && !p.offers.some((o) => o.store === storeFilter)) {
          return false;
        }
        if (q) {
          const hay = `${p.name} ${p.brand} ${p.shortDesc} ${Object.values(p.specs).join(' ')}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'fp') return b.fpScore - a.fpScore;
        if (sortBy === 'discount') return getDiscountPercent(b) - getDiscountPercent(a);
        if (sortBy === 'price-asc') return getBestOffer(a).price - getBestOffer(b).price;
        return getBestOffer(b).price - getBestOffer(a).price;
      });
  }, [products, query, category, storeFilter, sortBy, onlySuperDeals]);

  const avgSavings = useMemo(() => {
    const total = products.reduce((sum, p) => sum + getDiscountPercent(p), 0);
    return Math.round(total / Math.max(products.length, 1));
  }, [products]);

  const handleCategorySelect = (catId: CategoryId | 'all') => {
    setCategory(catId);
    const catalogEl = document.getElementById('katalog');
    if (catalogEl) {
      catalogEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const categoryStats = useMemo(() => {
    return CATEGORIES.map((cat) => {
      const items = products.filter((p) => p.category === cat.id);
      const minPrice = items.length > 0 ? Math.min(...items.map((p) => getBestOffer(p).price)) : 0;
      return { ...cat, count: items.length, minPrice };
    }).filter((c) => c.count > 0);
  }, [products]);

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
              Gaming.Gen.TR, İtopya, İncehesap, Sinerji, Amazon TR, Hepsiburada ve Trendyol fiyatlarını tek ekranda kıyasla; piyasa ortalamasının altındaki gerçek indirimleri kaçırma.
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
                placeholder="RTX 4060, Ryzen 5 7500F, Monitör ara..."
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
                <strong className="text-slate-200">{stores.length}</strong> TR Mağazası Takip Ediliyor
              </span>
              <span className="flex items-center gap-1.5">
                <TrendingDown className="h-4 w-4 text-amber-400" />
                Ortalama <strong className="text-slate-200">%{avgSavings}</strong> Piyasa Altı Fırsat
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
              Tümünü Göster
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

      {/* Top Deals Highlight */}
      <section id="firsatlar" className="mx-auto max-w-7xl px-4 pt-10 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-500/15 text-amber-400 border border-amber-500/25">
              <Flame className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-lg sm:text-xl font-extrabold text-white">Günün Süper F/P Fırsatları</h2>
              <p className="text-xs text-slate-400">30 günlük piyasa ortalamasına göre en yüksek indirim oranına sahip ürünler</p>
            </div>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          {topDeals.map((product) => {
            const best = getBestOffer(product);
            const pct = getDiscountPercent(product);
            const handleCategorySelect = (catId: CategoryId | 'all') => {
    setCategory(catId);
    const catalogEl = document.getElementById('katalog');
    if (catalogEl) {
      catalogEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const categoryStats = useMemo(() => {
    return CATEGORIES.map((cat) => {
      const items = products.filter((p) => p.category === cat.id);
      const minPrice = items.length > 0 ? Math.min(...items.map((p) => getBestOffer(p).price)) : 0;
      return { ...cat, count: items.length, minPrice };
    }).filter((c) => c.count > 0);
  }, [products]);

  return (
              <Link
                key={product.id}
                href={`/urun/${product.slug}/`}
                className="group relative overflow-hidden rounded-2xl border border-amber-500/30 bg-gradient-to-br from-amber-500/10 via-slate-900 to-slate-900 p-5 transition-all hover:border-amber-400/70 hover:-translate-y-0.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-md bg-amber-500 px-2 py-0.5 text-[11px] font-extrabold text-slate-950">
                    %{pct} PİYASA ALTI
                  </span>
                  <span className="text-xs font-semibold text-emerald-400">F/P {product.fpScore}/100</span>
                </div>
                <h3 className="mt-3 text-sm sm:text-base font-bold text-white group-hover:text-amber-300 transition-colors line-clamp-2">
                  {product.name}
                </h3>
                <div className="mt-3 flex items-baseline justify-between">
                  <div>
                    <span className="text-xl font-extrabold text-white tabular-nums">{formatTRY(best.price)}</span>
                    <span className="ml-2 text-xs text-slate-500 line-through tabular-nums">
                      {formatTRY(product.marketAvgPrice)}
                    </span>
                  </div>
                  <span className="text-xs font-medium text-slate-300">{best.store}</span>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Main Catalog */}
      <section id="katalog" className="mx-auto max-w-7xl px-4 pt-12 sm:px-6 lg:px-8">
        {/* Category Pills */}
        <div className="flex max-w-full items-center gap-2 overflow-x-auto pb-3">
          <button
            type="button"
            onClick={() => setCategory('all')}
            className={`shrink-0 rounded-xl px-4 py-2 text-xs sm:text-sm font-semibold transition-colors ${
              category === 'all'
                ? 'bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/20'
                : 'border border-slate-800 bg-slate-900 text-slate-300 hover:border-slate-700 hover:text-white'
            }`}
          >
            Tümü ({products.length})
          </button>
          {CATEGORIES.map((cat) => {
            const count = products.filter((p) => p.category === cat.id).length;
            const handleCategorySelect = (catId: CategoryId | 'all') => {
    setCategory(catId);
    const catalogEl = document.getElementById('katalog');
    if (catalogEl) {
      catalogEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const categoryStats = useMemo(() => {
    return CATEGORIES.map((cat) => {
      const items = products.filter((p) => p.category === cat.id);
      const minPrice = items.length > 0 ? Math.min(...items.map((p) => getBestOffer(p).price)) : 0;
      return { ...cat, count: items.length, minPrice };
    }).filter((c) => c.count > 0);
  }, [products]);

  return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setCategory(cat.id)}
                className={`shrink-0 rounded-xl px-4 py-2 text-xs sm:text-sm font-semibold transition-colors ${
                  category === cat.id
                    ? 'bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/20'
                    : 'border border-slate-800 bg-slate-900 text-slate-300 hover:border-slate-700 hover:text-white'
                }`}
              >
                {cat.shortLabel} ({count})
              </button>
            );
          })}
        </div>

        {/* Filters & Sort Bar */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-800/80 bg-slate-900/50 p-3.5">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-400">
              <SlidersHorizontal className="h-3.5 w-3.5" />
              Filtrele:
            </span>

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

            <button
              type="button"
              onClick={() => setOnlySuperDeals((v) => !v)}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold border transition-colors ${
                onlySuperDeals
                  ? 'border-amber-500/60 bg-amber-500/15 text-amber-300'
                  : 'border-slate-700 bg-slate-950 text-slate-300 hover:border-slate-600'
              }`}
            >
              <TrendingDown className="h-3.5 w-3.5" />
              Sadece %10+ İndirim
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
              <option value="fp">En Yüksek F/P Skoru</option>
              <option value="discount">En Yüksek İndirim (%)</option>
              <option value="price-asc">En Düşük Fiyat</option>
              <option value="price-desc">En Yüksek Fiyat</option>
            </select>
          </div>
        </div>

        {/* Results Grid */}
        {filteredProducts.length === 0 ? (
          <div className="mt-8 rounded-2xl border border-slate-800 bg-slate-900/50 p-12 text-center">
            <p className="text-base font-semibold text-white">Aramanıza uygun ürün bulunamadı.</p>
            <p className="mt-1 text-sm text-slate-400">Filtreleri sıfırlayarak tüm F/P ürünlerini görebilirsiniz.</p>
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setCategory('all');
                setStoreFilter('all');
                setOnlySuperDeals(false);
              }}
              className="mt-4 rounded-xl bg-emerald-500 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-emerald-400"
            >
              Filtreleri Temizle
            </button>
          </div>
        ) : (
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {filteredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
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
                Gerçek İndirimleri İlk Sen Yakala
              </h2>
              <p className="mt-2 text-sm text-slate-300 leading-relaxed">
                fpavcisi.com botu piyasa ortalamasının %10+ altına düşen ekran kartı, SSD, laptop ve hazır sistemleri anında yakalar. Telegram kanalımıza katıl, stok bitmeden haberdar ol.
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
