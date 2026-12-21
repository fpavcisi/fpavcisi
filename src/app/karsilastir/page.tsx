import type { Metadata } from 'next';
import { Suspense } from 'react';
import { CompareView } from '@/components/CompareView';
import { ALL_PRODUCTS } from '@/lib/catalog';

export const metadata: Metadata = {
  title: 'Yan Yana Bilgisayar Parçası Karşılaştırma 2026',
  description:
    'Ekran kartı, işlemci, anakart, RAM, monitör ve oyuncu ekipmanlarını canlı mağaza fiyatları ve teknik özellikleriyle yan yana karşılaştır.',
  alternates: {
    canonical: 'https://fpavcisi.com/karsilastir/',
  },
};

export default function ComparePage() {
  return (
    <Suspense fallback={<div className="mx-auto max-w-7xl px-4 py-12 text-sm text-slate-400">Yükleniyor...</div>}>
      <CompareView products={ALL_PRODUCTS} />
    </Suspense>
  );
}
