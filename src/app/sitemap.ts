import type { MetadataRoute } from 'next';
import { ALL_ARTICLES } from '@/lib/articles';
import { getAllBrandPages } from '@/lib/brands';
import { ALL_PRODUCTS, CATEGORIES } from '@/lib/catalog';
import { BUYING_GUIDES } from '@/lib/guides';
import { SEO_LANDING_PAGES } from '@/lib/seoLandingPages';
import { VERSUS_PAGES } from '@/lib/versusPages';

export const dynamic = 'force-static';

function getProductLastMod(offers: { updatedAt?: string }[], fallback: Date): Date {
  let latest = '';
  for (const o of offers) {
    if (o.updatedAt && o.updatedAt > latest) latest = o.updatedAt;
  }
  if (!latest) return fallback;
  const parsed = new Date(latest);
  return Number.isNaN(parsed.getTime()) ? fallback : parsed;
}

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = 'https://fpavcisi.com';
  const now = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${baseUrl}/`, lastModified: now, changeFrequency: 'daily', priority: 1 },
    { url: `${baseUrl}/firsatlar/`, lastModified: now, changeFrequency: 'daily', priority: 0.95 },
    { url: `${baseUrl}/pc-topla/`, lastModified: now, changeFrequency: 'weekly', priority: 0.9 },
    { url: `${baseUrl}/karsilastir/`, lastModified: now, changeFrequency: 'weekly', priority: 0.85 },
    { url: `${baseUrl}/rehber/`, lastModified: now, changeFrequency: 'weekly', priority: 0.85 },
    { url: `${baseUrl}/haberler/`, lastModified: now, changeFrequency: 'daily', priority: 0.85 },
    { url: `${baseUrl}/iletisim/`, lastModified: now, changeFrequency: 'monthly', priority: 0.6 },
    { url: `${baseUrl}/hakkimizda/`, lastModified: now, changeFrequency: 'monthly', priority: 0.6 },
    { url: `${baseUrl}/gizlilik-politikasi/`, lastModified: now, changeFrequency: 'monthly', priority: 0.4 },
    { url: `${baseUrl}/cerez-politikasi/`, lastModified: now, changeFrequency: 'monthly', priority: 0.4 },
    { url: `${baseUrl}/kullanim-kosullari/`, lastModified: now, changeFrequency: 'monthly', priority: 0.4 },
  ];

  const categoryRoutes: MetadataRoute.Sitemap = CATEGORIES.map((c) => ({
    url: `${baseUrl}/kategori/${c.id}/`,
    lastModified: now,
    changeFrequency: 'daily',
    priority: 0.9,
  }));

  const seoLandingRoutes: MetadataRoute.Sitemap = SEO_LANDING_PAGES.map((p) => ({
    url: `${baseUrl}/en-ucuz/${p.slug}/`,
    lastModified: now,
    changeFrequency: 'daily',
    priority: 0.9,
  }));

  const brandRoutes: MetadataRoute.Sitemap = getAllBrandPages().map((b) => ({
    url: `${baseUrl}/marka/${b.slug}/`,
    lastModified: now,
    changeFrequency: 'daily',
    priority: 0.85,
  }));

  const guideRoutes: MetadataRoute.Sitemap = BUYING_GUIDES.map((g) => ({
    url: `${baseUrl}/rehber/${g.slug}/`,
    lastModified: new Date(g.publishedAt),
    changeFrequency: 'monthly',
    priority: 0.85,
  }));

  const versusRoutes: MetadataRoute.Sitemap = VERSUS_PAGES.map((v) => ({
    url: `${baseUrl}/karsilastir/${v.slug}/`,
    lastModified: now,
    changeFrequency: 'weekly',
    priority: 0.85,
  }));

  const articleRoutes: MetadataRoute.Sitemap = ALL_ARTICLES.map((a) => ({
    url: `${baseUrl}/haberler/${a.slug}/`,
    lastModified: new Date(a.publishedAt),
    changeFrequency: 'weekly',
    priority: 0.85,
  }));

  const productRoutes: MetadataRoute.Sitemap = ALL_PRODUCTS.map((p) => ({
    url: `${baseUrl}/urun/${p.slug}/`,
    lastModified: getProductLastMod(p.offers, now),
    changeFrequency: 'daily',
    priority: 0.85,
  }));

  return [
    ...staticRoutes,
    ...categoryRoutes,
    ...seoLandingRoutes,
    ...brandRoutes,
    ...guideRoutes,
    ...versusRoutes,
    ...articleRoutes,
    ...productRoutes,
  ];
}
