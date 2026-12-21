import productsData from '@/data/products.json';
import { CategoryId, CategoryInfo, Product, StoreOffer } from '@/data/types';

export const CATEGORIES: CategoryInfo[] = [
  { id: 'gpu', label: 'Ekran Kartı', shortLabel: 'Ekran Kartı', description: 'RTX & Radeon en ucuz ekran kartı fiyatları' },
  { id: 'cpu', label: 'İşlemci', shortLabel: 'İşlemci', description: 'AMD Ryzen & Intel Core işlemci karşılaştırma' },
  { id: 'motherboard', label: 'Anakart', shortLabel: 'Anakart', description: 'AM5, AM4 ve LGA1700 anakart fırsatları' },
  { id: 'ram', label: 'RAM Bellek', shortLabel: 'RAM', description: 'DDR5 ve DDR4 yüksek hızlı RAM kitleri' },
  { id: 'ssd', label: 'SSD Depolama', shortLabel: 'SSD', description: 'PCIe 4.0 NVMe M.2 SSD en iyi fiyatlar' },
  { id: 'psu', label: 'Güç Kaynağı', shortLabel: 'PSU', description: '80+ Bronze ve Gold güvenilir güç kaynakları' },
  { id: 'case', label: 'Bilgisayar Kasası', shortLabel: 'Kasa', description: 'Mesh ön panelli, yüksek hava akışlı ATX/mATX kasalar' },
  { id: 'cooling', label: 'Soğutma Sistemleri', shortLabel: 'Soğutma', description: 'Kule tipi hava ve 240/360mm sıvı soğutucular' },
  { id: 'monitor', label: 'Monitör', shortLabel: 'Monitör', description: '180Hz+ Fast IPS & 2K gaming monitörler' },
  { id: 'keyboard', label: 'Klavye', shortLabel: 'Klavye', description: 'Mekanik, TKL ve RGB oyuncu klavyeleri' },
  { id: 'mouse', label: 'Mouse', shortLabel: 'Mouse', description: 'Hafif kablosuz ve optik gaming mouse’lar' },
  { id: 'headset', label: 'Kulaklık', shortLabel: 'Kulaklık', description: '7.1 surround ve stüdyo netliğinde oyuncu kulaklıkları' },
  { id: 'laptop', label: 'Gaming Laptop', shortLabel: 'Laptop', description: 'RTX ekran kartlı F/P oyuncu dizüstüleri' },
  { id: 'prebuilt', label: 'Hazır Sistem', shortLabel: 'Hazır Sistem', description: 'Parça maliyetinden ucuz kampanyalı kasalar' },
];

const RAW_PRODUCTS: Product[] = productsData as unknown as Product[];

/**
 * Yalnızca canlı doğrulanmış (verified: true), geçerli fiyata sahip ve stokta olan
 * mağaza tekliflerini listeler; doğrulanmamış veya stoğu tükenen ürünleri gizler.
 */
export const ALL_PRODUCTS: Product[] = RAW_PRODUCTS.map((product) => {
  const validInStockOffers = product.offers
    .filter((o) => o.inStock && o.verified === true && Number.isFinite(o.price) && o.price > 0)
    .sort((a, b) => a.price - b.price);

  return {
    ...product,
    offers: validInStockOffers,
  };
}).filter((product) => product.offers.length > 0);

export function getBestOffer(product: Product): StoreOffer {
  return [...product.offers].sort((a, b) => a.price - b.price)[0];
}

export function isSponsoredProduct(product: Product): boolean {
  return Boolean(product.sponsored || product.offers.some((o) => o.sponsored));
}

export function getSponsoredStoreName(product: Product): string | undefined {
  return product.offers.find((o) => o.sponsored)?.store;
}

export function sortOffersWithSponsored(offers: StoreOffer[]): StoreOffer[] {
  return [...offers].sort((a, b) => {
    const sa = a.sponsored ? 1 : 0;
    const sb = b.sponsored ? 1 : 0;
    if (sa !== sb) return sb - sa;
    return a.price - b.price;
  });
}

export function getDiscountPercent(product: Product): number {
  const best = getBestOffer(product);
  if (!best || product.marketAvgPrice <= 0) return 0;
  const pct = Math.round(((product.marketAvgPrice - best.price) / product.marketAvgPrice) * 100);
  return Math.max(0, pct);
}

export function formatTRY(amount: number): string {
  return new Intl.NumberFormat('tr-TR', {
    style: 'currency',
    currency: 'TRY',
    maximumFractionDigits: 0,
  }).format(amount);
}

/**
 * Türkçe ses uyumuna göre "'dan / 'den / 'tan / 'ten başlayan fiyatlarla" ekini üretir.
 * Örn: ₺4.299'dan başlayan fiyatlarla, ₺1.278'den başlayan fiyatlarla, ₺1.245'ten başlayan fiyatlarla
 */
export function formatStartingPrice(amount: number): string {
  const n = Math.max(0, Math.round(amount));
  const formatted = formatTRY(n);
  const lastDigit = n % 10;

  let suffix = "'den";
  if (lastDigit === 6 || lastDigit === 9) {
    suffix = "'dan";
  } else if (lastDigit === 3 || lastDigit === 4 || lastDigit === 5) {
    suffix = "'ten";
  } else if (lastDigit === 0 && n > 0) {
    const lastTwo = n % 100;
    if (lastTwo === 10 || lastTwo === 30 || lastTwo === 90) suffix = "'dan";
    else if (lastTwo === 40 || lastTwo === 60) suffix = "'tan";
    else if (lastTwo === 70) suffix = "'ten";
    else suffix = "'den"; // 20, 50, 80, 00 (yüz), 000 (bin)
  }

  return `${formatted}${suffix} başlayan fiyatlarla`;
}

export function getCategoryLabel(id: CategoryId): string {
  return CATEGORIES.find((c) => c.id === id)?.label ?? id;
}

export function getProductBySlug(slug: string): Product | undefined {
  return ALL_PRODUCTS.find((p) => p.slug === slug);
}

export function getAllStores(): string[] {
  const set = new Set<string>();
  for (const p of ALL_PRODUCTS) {
    for (const o of p.offers) {
      set.add(o.store);
    }
  }
  return Array.from(set).sort((a, b) => a.localeCompare(b, 'tr'));
}
