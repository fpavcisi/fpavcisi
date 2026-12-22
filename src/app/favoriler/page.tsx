import type { Metadata } from 'next';
import { FavoritesView } from '@/components/FavoritesView';
import { ALL_PRODUCTS } from '@/lib/catalog';

export const metadata: Metadata = {
  title: 'Favori Ürünlerim ve Fiyat Takip Listesi',
  description:
    'Kaydettiğiniz bilgisayar parçaları, gaming laptoplar ve hazır sistemlerin en ucuz canlı mağaza fiyatlarını tek ekranda takip edin.',
  robots: {
    index: false,
    follow: true,
  },
};

export default function FavoritesPage() {
  return <FavoritesView allProducts={ALL_PRODUCTS} />;
}
