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
  {
    slug: 'rtx-4060',
    title: 'En Ucuz RTX 4060 Ekran Kartı Fiyatları',
    h1: 'En Ucuz RTX 4060 Ekran Kartları',
    description:
      'NVIDIA GeForce RTX 4060 ve RTX 4060 Ti 8GB/16GB ekran kartlarının Türkiye mağazalarındaki en ucuz canlı fiyatları.',
    category: 'gpu',
    keywords: ['rtx 4060', 'rtx4060'],
  },
  {
    slug: 'rtx-5080',
    title: 'En Ucuz RTX 5080 ve RTX 5090 Ekran Kartı Fiyatları',
    h1: 'En Ucuz RTX 5080 / 5090 Ekran Kartları',
    description:
      'Üst seviye NVIDIA GeForce RTX 5080 ve RTX 5090 GDDR7 ekran kartlarının stoktaki en ucuz mağaza fiyatları.',
    category: 'gpu',
    keywords: ['rtx 5080', 'rtx5080', 'rtx 5090', 'rtx5090'],
  },
  {
    slug: 'rx-7800-xt',
    title: 'En Ucuz AMD Radeon RX Ekran Kartı Fiyatları',
    h1: 'En Ucuz AMD Radeon RX Ekran Kartları',
    description:
      'AMD Radeon RX 7600, RX 7700 XT, RX 7800 XT ve RX 9060/9070 ekran kartlarının en ucuz canlı fiyatları.',
    category: 'gpu',
    keywords: ['radeon', 'rx 7600', 'rx 7700', 'rx 7800', 'rx 9060'],
  },
  {
    slug: '1tb-nvme-ssd',
    title: 'En Ucuz 1TB NVMe M.2 SSD Fiyatları',
    h1: 'En Ucuz 1TB NVMe M.2 SSD Modelleri',
    description:
      'PCIe 4.0 yüksek hızlı 1TB NVMe M.2 SSD modellerinin stoktaki en ucuz mağaza fiyatları.',
    category: 'ssd',
    keywords: ['1tb', '1 tb', '1000gb'],
  },
  {
    slug: '2k-gaming-monitor',
    title: 'En Ucuz 2K QHD Gaming Monitör Fiyatları',
    h1: 'En Ucuz 2K QHD Oyuncu Monitörleri',
    description:
      '27 inç 2560x1440 (2K QHD) yüksek yenileme hızlı IPS ve OLED gaming monitörlerin en ucuz canlı fiyatları.',
    category: 'monitor',
    keywords: ['2k', 'qhd', 'wqhd', '2560'],
  },
  {
    slug: 'oyuncu-laptop',
    title: 'En Ucuz RTX Gaming Laptop Fiyatları',
    h1: 'En Ucuz RTX Oyuncu Laptopları',
    description:
      'RTX 4050, RTX 4060, RTX 5060 ve RTX 5070 ekran kartlı gaming dizüstü bilgisayarların en ucuz canlı fiyatları.',
    category: 'laptop',
    keywords: ['rtx', 'gaming', 'loq', 'excalibur', 'cyborg', 'crosshair'],
  },
  {
    slug: 'hazir-sistem',
    title: 'En Ucuz Hazır Sistem Oyun Bilgisayarı Fiyatları',
    h1: 'En Ucuz Hazır Sistem Oyun Bilgisayarları',
    description:
      'RTX 5060, RTX 5070 ve AMD Ryzen işlemcili kampanyalı OEM hazır oyuncu bilgisayarlarının en ucuz fiyatları.',
    category: 'prebuilt',
    keywords: ['rtx', 'ryzen', 'intel', 'ssd', 'ram'],
  },
  {
    slug: 'mekanik-klavye',
    title: 'En Ucuz Mekanik Oyuncu Klavyesi Fiyatları',
    h1: 'En Ucuz Mekanik Oyuncu Klavyeleri',
    description:
      'RGB, TKL, kablosuz ve Türkçe Q mekanik oyuncu klavyelerinin stoktaki en ucuz mağaza fiyatları.',
    category: 'keyboard',
    keywords: ['mekanik', 'mechanical', 'switch', 'tkl', 'rgb'],
  },
  {
    slug: '240hz-monitor',
    title: 'En Ucuz 240Hz ve 360Hz Gaming Monitör Fiyatları',
    h1: 'En Ucuz 240Hz+ E-Spor Monitörleri',
    description:
      'CS2 ve Valorant için 240Hz, 280Hz, 300Hz ve 360Hz 1ms Fast IPS oyuncu monitörlerinin en ucuz canlı fiyatları.',
    category: 'monitor',
    keywords: ['240hz', '240 hz', '280hz', '300hz', '360hz'],
  },
  {
    slug: '2tb-nvme-ssd',
    title: 'En Ucuz 2TB NVMe M.2 SSD Fiyatları',
    h1: 'En Ucuz 2TB NVMe M.2 SSD Modelleri',
    description:
      'Gen4 ve Gen5 yüksek hızlı 2TB NVMe M.2 SSD modellerinin Türkiye mağazalarındaki en ucuz canlı fiyatları.',
    category: 'ssd',
    keywords: ['2tb', '2 tb', '2000gb'],
  },
  {
    slug: '32gb-ddr5-ram',
    title: 'En Ucuz 32GB DDR5 RAM Fiyatları',
    h1: 'En Ucuz 32GB (2x16GB) DDR5 RAM Kitleri',
    description:
      '6000MHz CL30/CL36 EXPO ve XMP destekli 32GB DDR5 oyuncu RAM belleklerinin en ucuz mağaza fiyatları.',
    category: 'ram',
    keywords: ['32gb', '32 gb', '2x16'],
  },
  {
    slug: 'rtx-5070-ti',
    title: 'En Ucuz RTX 5070 Ti 16GB Ekran Kartı Fiyatları',
    h1: 'En Ucuz RTX 5070 Ti 16GB Ekran Kartları',
    description:
      'NVIDIA GeForce RTX 5070 Ti 16GB GDDR7 ekran kartlarının stoktaki en ucuz Türkiye mağaza fiyatları.',
    category: 'gpu',
    keywords: ['5070 ti', '5070ti'],
  },
  {
    slug: 'rx-9070-xt',
    title: 'En Ucuz AMD Radeon RX 9070 XT 16GB Fiyatları',
    h1: 'En Ucuz AMD Radeon RX 9070 XT Ekran Kartları',
    description:
      'AMD Radeon RX 9070 XT 16GB ekran kartlarının tüm mağazalardaki en ucuz canlı fiyatları.',
    category: 'gpu',
    keywords: ['9070 xt', '9070xt'],
  },
  {
    slug: '750w-gold-psu',
    title: 'En Ucuz 750W ve 850W 80+ Gold Güç Kaynağı (PSU) Fiyatları',
    h1: 'En Ucuz 750W / 850W 80+ Gold PSU Modelleri',
    description:
      'ATX 3.0 / PCIe 5.0 destekli 750W, 850W ve 1000W 80+ Gold modüler güç kaynaklarının en ucuz fiyatları.',
    category: 'psu',
    keywords: ['750w', '850w', '1000w', 'gold'],
  },
];

export function matchSeoProducts(allProducts: Product[], config: SeoLandingConfig): Product[] {
  return allProducts.filter((p) => {
    if (config.category && p.category !== config.category) return false;
    const hay = `${p.name} ${p.brand} ${Object.values(p.specs).join(' ')}`.toLowerCase();
    return config.keywords.some((kw) => hay.includes(kw.toLowerCase()));
  });
}
