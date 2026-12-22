'use client';

import { FormEvent, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import {
  ChevronLeft,
  ChevronRight,
  Flame,
  LayoutGrid,
  Package,
  Search,
  Send,
  Sparkles,
  Store,
  Tag,
  TrendingDown,
  Wrench,
  X,
} from 'lucide-react';
import { Product } from '@/data/types';
import { CATEGORIES, formatStartingPrice, formatTRY, getBestOffer, getCategoryLabel, isSponsoredProduct } from '@/lib/catalog';
import { CategoryThumbnail } from '@/components/CategoryThumbnail';
import { ProductCard } from '@/components/ProductCard';
import { ProductImage } from '@/components/ProductImage';

interface CatalogExplorerProps {
  products: Product[];
  stores: string[];
}

function getTurkeyDaySeed(): number {
  return Math.floor((Date.now() + 3 * 60 * 60 * 1000) / 86_400_000);
}

export function CatalogExplorer({ products, stores }: CatalogExplorerProps) {
  const [query, setQuery] = useState('');
  const [daySeed, setDaySeed] = useState<number>(0);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const sliderRef = useRef<HTMLDivElement>(null);

  // Türkiye saatine (UTC+3) göre her gün 00:00'da otomatik yeni ürünler seç
  useEffect(() => {
    const updateSeed = () => setDaySeed(getTurkeyDaySeed());
    updateSeed();

    const nowTr = Date.now() + 3 * 60 * 60 * 1000;
    const msUntilMidnightTr = 86_400_000 - (nowTr % 86_400_000) + 1000;
    const timer = window.setTimeout(updateSeed, msUntilMidnightTr);
    return () => window.clearTimeout(timer);
  }, []);

  const isSearching = query.trim().length > 0;

  const handleSearchSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    searchInputRef.current?.blur();
    const el = document.getElementById('arama-sonuclari');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const scrollSlider = (direction: 'left' | 'right') => {
    if (!sliderRef.current) return;
    const offset = direction === 'left' ? -300 : 300;
    sliderRef.current.scrollBy({ left: offset, behavior: 'smooth' });
  };

  const categoryStats = useMemo(() => {
    return CATEGORIES.map((cat) => {
      const items = products.filter((p) => p.category === cat.id);
      const minPrice = items.length > 0 ? Math.min(...items.map((p) => getBestOffer(p).price)) : 0;
      return { ...cat, count: items.length, minPrice };
    }).filter((c) => c.count > 0);
  }, [products]);

  // Her kategoriden günün fırsat ürünü — her gece 00:00 (TSİ) otomatik değişir
  const dailyCheapestByCategory = useMemo(() => {
    const list: Product[] = [];
    for (let catIdx = 0; catIdx < CATEGORIES.length; catIdx++) {
      const cat = CATEGORIES[catIdx];
      const inCat = products
        .filter((p) => p.category === cat.id)
        .sort((a, b) => {
          const sa = isSponsoredProduct(a) ? 1 : 0;
          const sb = isSponsoredProduct(b) ? 1 : 0;
          if (sa !== sb) return sb - sa;
          return getBestOffer(a).price - getBestOffer(b).price;
        });
      if (inCat.length > 0) {
        const pool = inCat.slice(0, Math.min(12, inCat.length));
        const pickIdx = daySeed > 0 ? (daySeed + catIdx * 3) % pool.length : 0;
        list.push(pool[pickIdx]);
      }
    }
    return list;
  }, [products, daySeed]);

  const searchResults = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return products
      .filter((p) => {
        const hay = `${p.name} ${p.brand} ${p.shortDesc} ${Object.values(p.specs).join(' ')}`.toLowerCase();
        return hay.includes(q);
      })
      .sort((a, b) => {
        const sa = isSponsoredProduct(a) ? 1 : 0;
        const sb = isSponsoredProduct(b) ? 1 : 0;
        if (sa !== sb) return sb - sa;
        return getBestOffer(a).price - getBestOffer(b).price;
      });
  }, [products, query]);

  const totalOfferCount = useMemo(() => {
    return products.reduce((sum, p) => sum + p.offers.length, 0);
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
              <span className="inline-flex flex-wrap items-center justify-center gap-x-2 gap-y-1">
                <span className="inline-flex items-center gap-1">
                  <Package className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
                  <strong className="text-slate-200">{products.length}</strong> Ürün
                </span>
                <span className="text-slate-600">•</span>
                <span className="inline-flex items-center gap-1">
                  <Tag className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
                  <strong className="text-slate-200">{totalOfferCount}</strong> Fiyat
                </span>
                <span className="text-slate-600">•</span>
                <span className="inline-flex items-center gap-1">
                  <Store className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
                  <strong className="text-slate-200">{stores.length}</strong> Mağaza
                </span>
              </span>
              <span className="flex items-center gap-1.5">
                <TrendingDown className="h-4 w-4 text-amber-400" />
                Her Üründe <strong className="text-slate-200">En Uygun Fiyatı</strong> Keşfet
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

      {/* Live Search Results (only shown when user searches) */}
      {isSearching && (
        <section id="arama-sonuclari" className="mx-auto max-w-7xl px-4 pt-8 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between gap-3 mb-5">
            <div>
              <h2 className="text-lg sm:text-xl font-extrabold text-white">
                Arama Sonuçları ({searchResults.length} ürün)
              </h2>
              <p className="text-xs text-slate-400">
                &ldquo;{query.trim()}&rdquo; için stoktaki en ucuz ürünler
              </p>
            </div>
            <button
              type="button"
              onClick={() => setQuery('')}
              className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-semibold text-emerald-400 hover:border-emerald-500/60"
            >
              Aramayı Temizle
            </button>
          </div>

          {searchResults.length === 0 ? (
            <div className="rounded-2xl border border-slate-800 bg-slate-900/50 p-10 text-center">
              <p className="text-sm font-semibold text-white">Aramanıza uygun stoktaki ürün bulunamadı.</p>
            </div>
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {searchResults.slice(0, 12).map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </section>
      )}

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
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {categoryStats.map((cat) => (
            <Link
              key={cat.id}
              href={`/kategori/${cat.id}/`}
              className="group flex w-full min-w-0 items-center gap-3.5 rounded-2xl border border-slate-800/90 bg-slate-900/60 p-3 text-left transition-all hover:border-emerald-500/50 hover:bg-slate-900"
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
                  {formatStartingPrice(cat.minPrice)}
                </div>
              </div>

              <ChevronRight className="h-4 w-4 shrink-0 text-slate-500 transition-transform group-hover:translate-x-0.5 group-hover:text-emerald-400" />
            </Link>
          ))}
        </div>
      </section>

      {/* Günün Fırsat Ürünleri — Horizontal Visual Slider (1 Cheapest Per Category) */}
      <section id="firsatlar" className="mx-auto max-w-7xl px-4 pt-12 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-3 mb-5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-500/15 text-amber-400 border border-amber-500/25">
              <Flame className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-lg sm:text-xl font-extrabold text-white">Günün Fırsat Ürünleri</h2>
              <p className="text-xs text-slate-400">
                Her kategoriden sizin için seçilmiş en uygun fiyatlı günün ürünleri
              </p>
            </div>
          </div>

          <div className="hidden sm:flex items-center gap-2">
            <button
              type="button"
              onClick={() => scrollSlider('left')}
              aria-label="Sola kaydır"
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-800 bg-slate-900 text-slate-300 hover:border-emerald-500/50 hover:text-white transition-colors"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => scrollSlider('right')}
              aria-label="Sağa kaydır"
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-800 bg-slate-900 text-slate-300 hover:border-emerald-500/50 hover:text-white transition-colors"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div
          ref={sliderRef}
          className="flex gap-4 overflow-x-auto pb-4 snap-x snap-mandatory scroll-smooth"
        >
          {dailyCheapestByCategory.map((product) => {
            const best = getBestOffer(product);
            return (
              <Link
                key={product.id}
                href={`/urun/${product.slug}/`}
                className="group flex w-[250px] sm:w-[270px] shrink-0 snap-start flex-col justify-between overflow-hidden rounded-2xl border border-slate-800/90 bg-slate-900/70 transition-all hover:border-emerald-500/60 hover:bg-slate-900 hover:shadow-xl hover:shadow-emerald-950/30"
              >
                {/* Visual Top Area */}
                <div className="relative flex items-center justify-center bg-gradient-to-br from-slate-900 via-slate-950 to-emerald-950/30 p-5 border-b border-slate-800/80">
                  <span className="absolute left-3 top-3 z-10 rounded-md bg-slate-900/90 border border-slate-700/80 px-2 py-0.5 text-[10px] font-bold text-slate-200">
                    {getCategoryLabel(product.category)}
                  </span>
                  <span className="absolute right-3 top-3 z-10 rounded-md bg-amber-500 px-2 py-0.5 text-[10px] font-extrabold text-slate-950">
                    EN UCUZ
                  </span>
                  <div className="mt-5 h-28 w-28 overflow-hidden rounded-2xl border border-slate-700/70 shadow-lg">
                    <ProductImage
                      src={product.image}
                      alt={product.name}
                      category={product.category}
                      className="h-full w-full"
                    />
                  </div>
                </div>

                {/* Card Body */}
                <div className="flex flex-1 flex-col justify-between p-4">
                  <h3 className="text-sm font-bold text-white leading-snug line-clamp-2 group-hover:text-emerald-400 transition-colors">
                    {product.name}
                  </h3>

                  <div className="mt-4 pt-3 border-t border-slate-800/80">
                    <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
                      <Store className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
                      <span className="truncate font-semibold text-slate-200">{best.store}</span>
                    </div>
                    <div className="mt-1.5 flex items-center justify-between gap-2">
                      <span className="text-xl font-extrabold text-white tabular-nums">
                        {formatTRY(best.price)}
                      </span>
                      <span className="inline-flex items-center gap-0.5 text-xs font-bold text-emerald-400 group-hover:translate-x-0.5 transition-transform">
                        İncele
                        <ChevronRight className="h-3.5 w-3.5" />
                      </span>
                    </div>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Telegram Fırsat Kanalı CTA */}
      <section id="telegram-bot" className="mx-auto max-w-7xl px-4 pt-14 sm:px-6 lg:px-8">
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
                fpavcisi.com sistemi mağazaları düzenli olarak tarar ve gerçek fiyat düşüşlerini anında yakalar. Telegram kanalımıza katıl, stok bitmeden fırsatları ilk sen gör.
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
