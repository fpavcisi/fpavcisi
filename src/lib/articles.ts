import articlesData from '@/data/articles.json';
import { CategoryId, Product } from '@/data/types';
import { getBestOffer, isSponsoredProduct } from '@/lib/catalog';

export interface NewsArticle {
  slug: string;
  title: string;
  summary: string;
  tag: string;
  category: CategoryId;
  publishedAt: string;
  readMinutes: number;
  author: string;
  editorVerdict: string;
  paragraphs: string[];
  keyPoints: string[];
}

export const ALL_ARTICLES: NewsArticle[] = articlesData as unknown as NewsArticle[];

export function getArticleBySlug(slug: string): NewsArticle | undefined {
  return ALL_ARTICLES.find((a) => a.slug === slug);
}

export function getArticleRelatedProducts(allProducts: Product[], article: NewsArticle): Product[] {
  return allProducts
    .filter((p) => p.category === article.category)
    .sort((a, b) => {
      const sa = isSponsoredProduct(a) ? 1 : 0;
      const sb = isSponsoredProduct(b) ? 1 : 0;
      if (sa !== sb) return sb - sa;
      return getBestOffer(a).price - getBestOffer(b).price;
    })
    .slice(0, 4);
}
