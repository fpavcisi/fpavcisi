'use client';

import { useState } from 'react';
import { CategoryId } from '@/data/types';
import { CategoryThumbnail } from '@/components/CategoryThumbnail';

interface ProductImageProps {
  src?: string;
  alt: string;
  category: CategoryId;
  className?: string;
  priority?: boolean;
}

export function ProductImage({ src, alt, category, className = 'h-full w-full', priority = false }: ProductImageProps) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div className={className}>
        <CategoryThumbnail category={category} />
      </div>
    );
  }

  return (
    <div className={`relative flex items-center justify-center overflow-hidden bg-white p-2 ${className}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt={alt}
        width={240}
        height={240}
        loading={priority ? 'eager' : 'lazy'}
        decoding="async"
        fetchPriority={priority ? 'high' : 'auto'}
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className="h-full w-full object-contain transition-transform duration-300 group-hover:scale-105"
      />
    </div>
  );
}
