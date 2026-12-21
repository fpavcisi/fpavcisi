import { ALL_PRODUCTS, getBestOffer, isSponsoredProduct } from '@/lib/catalog';
import { Product } from '@/data/types';

export interface BrandPageInfo {
  slug: string;
  name: string;
  products: Product[];
  minPrice: number;
}

export function slugifyBrand(brand: string): string {
  return brand
    .toLowerCase()
    .replace(/ğ/g, 'g')
    .replace(/ü/g, 'u')
    .replace(/ş/g, 's')
    .replace(/ı/g, 'i')
    .replace(/ö/g, 'o')
    .replace(/ç/g, 'c')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function getAllBrandPages(): BrandPageInfo[] {
  const map = new Map<string, { name: string; products: Product[] }>();

  for (const product of ALL_PRODUCTS) {
    const clean = product.brand.trim();
    const slug = slugifyBrand(clean);
    if (!slug || slug.length < 2 || slug === 'genel') continue;

    const existing = map.get(slug);
    if (existing) {
      existing.products.push(product);
    } else {
      map.set(slug, { name: clean, products: [product] });
    }
  }

  return Array.from(map.entries())
    .filter(([, data]) => data.products.length >= 2)
    .map(([slug, data]) => {
      const sorted = [...data.products].sort((a, b) => {
        const sa = isSponsoredProduct(a) ? 1 : 0;
        const sb = isSponsoredProduct(b) ? 1 : 0;
        if (sa !== sb) return sb - sa;
        return getBestOffer(a).price - getBestOffer(b).price;
      });
      const minPrice = Math.min(...sorted.map((p) => getBestOffer(p).price));
      return {
        slug,
        name: data.name,
        products: sorted,
        minPrice,
      };
    })
    .sort((a, b) => b.products.length - a.products.length);
}

export function getBrandPageBySlug(slug: string): BrandPageInfo | undefined {
  return getAllBrandPages().find((b) => b.slug === slug);
}
