export type CategoryId =
  | 'gpu'
  | 'cpu'
  | 'motherboard'
  | 'ram'
  | 'ssd'
  | 'psu'
  | 'case'
  | 'cooling'
  | 'monitor'
  | 'keyboard'
  | 'mouse'
  | 'headset'
  | 'laptop'
  | 'prebuilt';

export interface StoreOffer {
  store: string;
  price: number;
  shipping: 'Ücretsiz Kargo' | string;
  inStock: boolean;
  verified?: boolean;
  sponsored?: boolean;
  xmlFeedId?: string;
  variantTitle?: string;
  url: string;
  badge?: string;
  updatedAt: string;
}

export interface XmlFeedConfig {
  id: string;
  storeName: string;
  xmlUrl: string;
  affiliateParam?: string;
  sponsored: boolean;
  active: boolean;
  addedAt: string;
  lastImportedCount?: number;
  lastImportedAt?: string;
}

export interface AffiliateRule {
  id: string;
  storeName: string;
  affiliateValue: string;
  active: boolean;
  addedAt: string;
}

export interface PricePoint {
  date: string;
  minPrice: number;
}

export interface CompatibilityMeta {
  socket?: 'AM5' | 'AM4' | 'LGA1700';
  ramType?: 'DDR5' | 'DDR4';
  wattage?: number;
  recommendedPsu?: number;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  brand: string;
  category: CategoryId;
  image?: string;
  sponsored?: boolean;
  shortDesc: string;
  fpScore: number;
  marketAvgPrice: number;
  specs: Record<string, string>;
  compatibility?: CompatibilityMeta;
  priceHistory: PricePoint[];
  offers: StoreOffer[];
}

export interface CategoryInfo {
  id: CategoryId;
  label: string;
  shortLabel: string;
  description: string;
}
