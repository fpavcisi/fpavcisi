import type { Metadata } from 'next';
import { AdminDashboard, AdminStats } from '@/components/AdminDashboard';
import { ALL_PRODUCTS, CATEGORIES, getBestOffer } from '@/lib/catalog';

export const metadata: Metadata = {
  title: 'Yönetim Paneli',
  robots: {
    index: false,
    follow: false,
  },
};

export default function AdminPage() {
  const storeMap = new Map<string, { offerCount: number; cheapestWins: number }>();
  let totalOffers = 0;
  let multiStoreProducts = 0;
  let latestTimestamp = '';

  for (const product of ALL_PRODUCTS) {
    if (product.offers.length > 1) multiStoreProducts++;
    const best = getBestOffer(product);

    for (const offer of product.offers) {
      totalOffers++;
      if (offer.updatedAt && offer.updatedAt > latestTimestamp) {
        latestTimestamp = offer.updatedAt;
      }
      const prev = storeMap.get(offer.store) ?? { offerCount: 0, cheapestWins: 0 };
      prev.offerCount++;
      if (offer.store === best.store && offer.price === best.price) {
        prev.cheapestWins++;
      }
      storeMap.set(offer.store, prev);
    }
  }

  const categoryStats = CATEGORIES.map((cat) => {
    const items = ALL_PRODUCTS.filter((p) => p.category === cat.id);
    if (items.length === 0) return null;
    const prices = items.map((p) => getBestOffer(p).price);
    const offerCount = items.reduce((s, p) => s + p.offers.length, 0);
    return {
      id: cat.id,
      label: cat.label,
      productCount: items.length,
      offerCount,
      minPrice: Math.min(...prices),
      avgPrice: Math.round(prices.reduce((a, b) => a + b, 0) / prices.length),
    };
  }).filter((x): x is NonNullable<typeof x> => Boolean(x));

  const storeStats = Array.from(storeMap.entries())
    .map(([store, data]) => ({ store, ...data }))
    .sort((a, b) => b.offerCount - a.offerCount);

  const formattedDate = latestTimestamp
    ? latestTimestamp.replace('T', ' ').slice(0, 16)
    : 'Bilinmiyor';

  const gaId = process.env.NEXT_PUBLIC_GA_ID || '';
  const gscCode = process.env.NEXT_PUBLIC_GSC_VERIFICATION || '';

  const stats: AdminStats = {
    totalProducts: ALL_PRODUCTS.length,
    totalOffers,
    totalStores: storeStats.length,
    totalCategories: categoryStats.length,
    multiStoreProducts,
    lastUpdatedAt: formattedDate,
    categoryStats,
    storeStats,
    gaConfigured: Boolean(gaId),
    gaId,
    gscConfigured: Boolean(gscCode),
  };

  return <AdminDashboard stats={stats} />;
}
