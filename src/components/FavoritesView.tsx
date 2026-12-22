'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Heart, Trash2 } from 'lucide-react';
import { Product } from '@/data/types';
import { formatTRY, getBestOffer } from '@/lib/catalog';
import { clearFavorites, getFavoriteIds, subscribeFavorites } from '@/lib/favorites';
import { ProductCard } from '@/components/ProductCard';

interface FavoritesViewProps {
  allProducts: Product[];
}

export function FavoritesView({ allProducts }: FavoritesViewProps) {
  const [favIds, setFavIds] = useState<string[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const sync = () => {
      setFavIds(getFavoriteIds());
      setLoaded(true);
    };
    sync();
    return subscribeFavorites(sync);
  }, []);

  const favProducts = useMemo(() => {
    const map = new Map(allProducts.map((p) => [p.id, p]));
    return favIds.map((id) => map.get(id)).filter((p): p is Product => Boolean(p));
  }, [allProducts, favIds]);

  const totalBestPrice = useMemo(
    () => favProducts.reduce((sum, p) => sum + getBestOffer(p).price, 0),
    [favProducts]
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-6">
      <Link
        href="/"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-400 hover:text-emerald-400 transition-colors"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Ana Sayfaya Dön
      </Link>

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-rose-500/30 bg-rose-500/10 px-3 py-1 text-xs font-semibold text-rose-300">
            <Heart className="h-3.5 w-3.5 fill-rose-400" />
            Takip Listem
          </span>
          <h1 className="mt-3 text-2xl sm:text-3xl font-extrabold text-white">Favori Ürünlerim</h1>
          <p className="mt-1 text-sm text-slate-400">
            Beğendiğin parçaları burada biriktir, en ucuz mağaza fiyatlarını tek ekrandan takip et.
          </p>
        </div>

        {favProducts.length > 0 && (
          <div className="flex flex-wrap items-center gap-3">
            <div className="rounded-xl border border-slate-800 bg-slate-900/70 px-4 py-2 text-xs">
              <span className="text-slate-400">Liste Toplamı: </span>
              <strong className="text-emerald-400 text-sm tabular-nums">{formatTRY(totalBestPrice)}</strong>
            </div>
            <button
              type="button"
              onClick={() => clearFavorites()}
              className="inline-flex items-center gap-1.5 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2 text-xs font-semibold text-rose-300 hover:bg-rose-500/20"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Listeyi Temizle
            </button>
          </div>
        )}
      </div>

      {!loaded ? (
        <div className="rounded-2xl border border-slate-800 bg-slate-900/50 p-10 text-center text-sm text-slate-400">
          Favoriler yükleniyor...
        </div>
      ) : favProducts.length === 0 ? (
        <div className="rounded-2xl border border-slate-800 bg-slate-900/50 p-10 text-center space-y-3">
          <Heart className="mx-auto h-10 w-10 text-slate-600" />
          <p className="text-sm font-bold text-white">Henüz favori ürün eklemediniz.</p>
          <p className="text-xs text-slate-400 max-w-md mx-auto">
            Herhangi bir ürün kartındaki veya ürün sayfasındaki kalp ikonuna tıklayarak takip listenize ekleyebilirsiniz.
          </p>
          <Link
            href="/#kategoriler"
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-5 py-2.5 text-xs font-extrabold text-slate-950 hover:bg-emerald-400"
          >
            Ürünleri Keşfet
          </Link>
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2">
          {favProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
