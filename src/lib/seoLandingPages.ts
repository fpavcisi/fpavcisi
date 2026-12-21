import { CategoryId, Product } from '@/data/types';

export interface SeoLandingConfig {
  slug: string;
  title: string;
  h1: string;
  description: string;
  category?: CategoryId;
  keywords: string[];
}

export const SEO_LANDING_PAGES: SeoLandingConfig[] = [
  {
    slug: 'rtx-5060',
    title: 'En Ucuz RTX 5060 Ekran Kartı Fiyatları',
    h1: 'En Ucuz RTX 5060 Ekran Kartları',
    description:
      'NVIDIA GeForce RTX 5060 ve RTX 5060 Ti modellerinin Türkiye mağazalarındaki en ucuz canlı fiyatları.',
    category: 'gpu',
    keywords: ['rtx 5060', 'rtx5060'],
  },
  {
    slug: 'rtx-5070',
    title: 'En Ucuz RTX 5070 Ekran Kartı Fiyatları',
    h1: 'En Ucuz RTX 5070 Ekran Kartları',
    description:
      'NVIDIA GeForce RTX 5070 ve RTX 5070 Ti modellerinin stoktaki en ucuz mağaza fiyatları.',
    category: 'gpu',
    keywords: ['rtx 5070', 'rtx5070'],
  },
  {
    slug: 'rx-9070',
    title: 'En Ucuz RX 9070 Ekran Kartı Fiyatları',
    h1: 'En Ucuz AMD Radeon RX 9070 Ekran Kartları',
    description:
      'AMD Radeon RX 9070, RX 9070 XT ve RX 9070 GRE ekran kartlarının en ucuz canlı fiyatları.',
    category: 'gpu',
    keywords: ['rx 9070', '9070'],
  },
  {
    slug: 'ryzen-islemci',
    title: 'En Ucuz AMD Ryzen İşlemci Fiyatları',
    h1: 'En Ucuz AMD Ryzen İşlemciler',
    description:
      'AMD Ryzen 5, Ryzen 7 ve Ryzen 9 AM4/AM5 işlemcilerin stoktaki en ucuz fiyatları.',
    category: 'cpu',
    keywords: ['ryzen'],
  },
  {
    slug: 'intel-islemci',
    title: 'En Ucuz Intel Core İşlemci Fiyatları',
    h1: 'En Ucuz Intel Core İşlemciler',
    description:
      'Intel Core i5, i7 ve Core Ultra işlemcilerin stoktaki en ucuz canlı fiyatları.',
    category: 'cpu',
    keywords: ['intel', 'core'],
  },
  {
    slug: 'ddr5-ram',
    title: 'En Ucuz DDR5 RAM Fiyatları',
    h1: 'En Ucuz DDR5 RAM Bellekler',
    description:
      'Yüksek hızlı 16GB ve 32GB DDR5 6000MHz oyuncu RAM kitlerinin en ucuz mağaza fiyatları.',
    category: 'ram',
    keywords: ['ddr5'],
  },
  {
    slug: '180hz-monitor',
    title: 'En Ucuz 180Hz ve 240Hz Gaming Monitör Fiyatları',
    h1: 'En Ucuz 180Hz+ Gaming Monitörler',
    description:
      '180Hz, 200Hz ve 240Hz Fast IPS oyuncu monitörlerinin en ucuz canlı fiyatları.',
    category: 'monitor',
    keywords: ['180hz', '200hz', '240hz', '280hz', '300hz'],
  },
  {
    slug: 'sivi-sogutucu',
    title: 'En Ucuz 240mm ve 360mm Sıvı Soğutucu Fiyatları',
    h1: 'En Ucuz İşlemci Sıvı Soğutucuları',
    description:
      '240mm ve 360mm ARGB işlemci sıvı soğutma sistemlerinin en ucuz mağaza fiyatları.',
    category: 'cooling',
    keywords: ['240', '360', 'sıvı', 'sivi', 'liquid'],
  },
];

export function matchSeoProducts(allProducts: Product[], config: SeoLandingConfig): Product[] {
  return allProducts.filter((p) => {
    if (config.category && p.category !== config.category) return false;
    const hay = `${p.name} ${p.brand} ${Object.values(p.specs).join(' ')}`.toLowerCase();
    return config.keywords.some((kw) => hay.includes(kw.toLowerCase()));
  });
}
