import type { Metadata } from 'next';
import { AdminDashboard, AdminStats } from '@/components/AdminDashboard';
import xmlFeedsData from '@/data/xml-feeds.json';
import affiliateRulesData from '@/data/affiliate-links.json';
import { AffiliateRule, XmlFeedConfig } from '@/data/types';
import { ALL_PRODUCTS, CATEGORIES, getBestOffer, isSponsoredProduct } from '@/lib/catalog';

export const metadata: Metadata = {
  title: 'Yönetim Paneli',
  robots: {
    index: false,
    follow: false,
  },
};

export default function AdminPage() {
  const storeMap = new Map<string, { offerCount: number; cheapestWins: number; sponsored: boolean }>();
  let totalOffers = 0;
  let multiStoreProducts = 0;
  let sponsoredProducts = 0;
  let productsWithPhoto = 0;
  let latestTimestamp = '';

  const buckets = [
    { label: '< 3K TL', min: 0, max: 2999, count: 0 },
    { label: '3K - 10K', min: 3000, max: 9999, count: 0 },
    { label: '10K - 25K', min: 10000, max: 24999, count: 0 },
    { label: '25K - 50K', min: 25000, max: 49999, count: 0 },
    { label: '50K+ TL', min: 50000, max: Infinity, count: 0 },
  ];

  for (const product of ALL_PRODUCTS) {
    if (product.offers.length > 1) multiStoreProducts++;
    if (isSponsoredProduct(product)) sponsoredProducts++;
    if (product.image) productsWithPhoto++;

    const best = getBestOffer(product);
    for (const b of buckets) {
      if (best.price >= b.min && best.price <= b.max) {
        b.count++;
        break;
      }
    }

    for (const offer of product.offers) {
      totalOffers++;
      if (offer.updatedAt && offer.updatedAt > latestTimestamp) {
        latestTimestamp = offer.updatedAt;
      }
      const prev = storeMap.get(offer.store) ?? { offerCount: 0, cheapestWins: 0, sponsored: false };
      prev.offerCount++;
      if (offer.sponsored) prev.sponsored = true;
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
    sponsoredProducts,
    productsWithPhoto,
    lastUpdatedAt: formattedDate,
    categoryStats,
    storeStats,
    priceBuckets: buckets.map((b) => ({ label: b.label, count: b.count })),
    xmlFeeds: (xmlFeedsData as unknown as XmlFeedConfig[]) || [],
    affiliateRules: (affiliateRulesData as unknown as AffiliateRule[]) || [],
    gaConfigured: Boolean(gaId),
    gaId,
    gscConfigured: Boolean(gscCode),
  };

  return <AdminDashboard stats={stats} />;
}
