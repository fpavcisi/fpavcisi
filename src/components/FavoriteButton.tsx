'use client';

import { useEffect, useState } from 'react';
import { Heart } from 'lucide-react';
import { getFavoriteIds, subscribeFavorites, toggleFavoriteId } from '@/lib/favorites';

interface FavoriteButtonProps {
  productId: string;
  size?: 'sm' | 'md';
  showLabel?: boolean;
}

export function FavoriteButton({ productId, size = 'sm', showLabel = false }: FavoriteButtonProps) {
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const sync = () => setSaved(getFavoriteIds().includes(productId));
    sync();
    return subscribeFavorites(sync);
  }, [productId]);

  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();
    const next = toggleFavoriteId(productId);
    setSaved(next.includes(productId));
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-label={saved ? 'Favorilerden çıkar' : 'Favorilere ekle'}
      title={saved ? 'Favorilerden çıkar' : 'Favorilere ekle'}
      className={`inline-flex items-center gap-1.5 rounded-lg border transition-all ${
        size === 'md' ? 'px-2.5 py-1 text-xs font-semibold' : 'p-1.5'
      } ${
        saved
          ? 'border-rose-500/45 bg-rose-500/15 text-rose-400 hover:bg-rose-500/25'
          : 'border-slate-700/80 bg-slate-900/80 text-slate-400 hover:border-rose-500/40 hover:text-rose-400'
      }`}
    >
      <Heart className={`${size === 'md' ? 'h-3.5 w-3.5' : 'h-3.5 w-3.5'} ${saved ? 'fill-rose-400' : ''}`} />
      {showLabel && <span>{saved ? 'Favorilerde' : 'Favorile'}</span>}
    </button>
  );
}
