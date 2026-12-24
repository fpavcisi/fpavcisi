import type { Metadata } from 'next';
import { DealsView } from '@/components/DealsView';
import { ALL_PRODUCTS } from '@/lib/catalog';

export const metadata: Metadata = {
  title: 'Günün Fırsatları & Fiyatı Düşen Bilgisayar Parçaları',
  description:
    'Türkiye donanım mağazaları arasında en yüksek fiyat farkı yakalanan ve piyasa ortalamasının altına inen ekran kartı, işlemci, monitör ve hazır sistem fırsatları.',
  alternates: {
    canonical: 'https://fpavcisi.com/firsatlar/',
  },
};

export default function DealsPage() {
  return <DealsView products={ALL_PRODUCTS} />;
}
