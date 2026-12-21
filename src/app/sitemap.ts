import type { MetadataRoute } from 'next';
import { ALL_PRODUCTS, CATEGORIES } from '@/lib/catalog';
import { SEO_LANDING_PAGES } from '@/lib/seoLandingPages';

export const dynamic = 'force-static';

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = 'https://fpavcisi.com';
  const now = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: `${baseUrl}/`,
      lastModified: now,
      changeFrequency: 'daily',
      priority: 1,
    },
    {
      url: `${baseUrl}/pc-topla/`,
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 0.9,
    },
    {
      url: `${baseUrl}/karsilastir/`,
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 0.85,
    },
    {
      url: `${baseUrl}/iletisim/`,
      lastModified: now,
      changeFrequency: 'monthly',
      priority: 0.6,
    },
    {
      url: `${baseUrl}/hakkimizda/`,
      lastModified: now,
      changeFrequency: 'monthly',
      priority: 0.6,
    },
    {
      url: `${baseUrl}/gizlilik-politikasi/`,
      lastModified: now,
      changeFrequency: 'monthly',
      priority: 0.4,
    },
    {
      url: `${baseUrl}/cerez-politikasi/`,
      lastModified: now,
      changeFrequency: 'monthly',
      priority: 0.4,
    },
    {
      url: `${baseUrl}/kullanim-kosullari/`,
      lastModified: now,
      changeFrequency: 'monthly',
      priority: 0.4,
    },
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

  const productRoutes: MetadataRoute.Sitemap = ALL_PRODUCTS.map((p) => ({
    url: `${baseUrl}/urun/${p.slug}/`,
    lastModified: now,
    changeFrequency: 'daily',
    priority: 0.85,
  }));

  return [...staticRoutes, ...categoryRoutes, ...seoLandingRoutes, ...productRoutes];
}
