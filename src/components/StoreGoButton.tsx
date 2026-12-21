'use client';

import { ArrowUpRight } from 'lucide-react';
import { buildOutboundUrl, trackStoreClick } from '@/lib/affiliate';

interface StoreGoButtonProps {
  url: string;
  store: string;
  productName: string;
  category: string;
  price: number;
  isPrimary?: boolean;
  label?: string;
}

export function StoreGoButton({
  url,
  store,
  productName,
  category,
  price,
  isPrimary = false,
  label = 'Mağazaya Git',
}: StoreGoButtonProps) {
  const href = buildOutboundUrl(url, store);

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer sponsored"
      onClick={(e) => {
        if (!e.isTrusted) return;
        trackStoreClick({
          store,
          productName,
          category,
          price,
          url: href,
        });
      }}
      className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-extrabold transition-colors ${
        isPrimary
          ? 'bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/20 hover:bg-emerald-400'
          : 'border border-emerald-500/40 bg-emerald-500/10 text-emerald-300 hover:bg-emerald-500 hover:text-slate-950'
      }`}
    >
      {label}
      <ArrowUpRight className="h-3.5 w-3.5" />
    </a>
  );
}
