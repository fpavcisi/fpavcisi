import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, CheckCircle2, Clock, Newspaper, Sparkles } from 'lucide-react';
import { ArticleVoteBox } from '@/components/ArticleVoteBox';
import { renderSeoLinkedParagraph } from '@/components/LinkedText';
import { ProductCard } from '@/components/ProductCard';
import { ALL_ARTICLES, getArticleBySlug, getArticleRelatedProducts } from '@/lib/articles';
import { ALL_PRODUCTS, getCategoryLabel } from '@/lib/catalog';

interface ArticlePageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return ALL_ARTICLES.map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({ params }: ArticlePageProps): Promise<Metadata> {
  const { slug } = await params;
  const article = getArticleBySlug(slug);
  if (!article) return { title: 'Makale Bulunamadı' };

  const pageUrl = `https://fpavcisi.com/haberler/${article.slug}/`;
  return {
    title: article.title,
    description: article.summary,
    alternates: { canonical: pageUrl },
    openGraph: {
      title: `${article.title} | F/P Avcısı`,
      description: article.summary,
      url: pageUrl,
      type: 'article',
    },
  };
}

export default async function ArticleDetailPage({ params }: ArticlePageProps) {
  const { slug } = await params;
  const article = getArticleBySlug(slug);
  if (!article) notFound();

  const pageUrl = `https://fpavcisi.com/haberler/${article.slug}/`;
  const relatedProducts = getArticleRelatedProducts(ALL_PRODUCTS, article);
  const otherArticles = ALL_ARTICLES.filter((a) => a.slug !== article.slug).slice(0, 4);
  const usedInternalLinks = new Set<string>();

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'NewsArticle',
        headline: article.title,
        description: article.summary,
        datePublished: article.publishedAt,
        dateModified: article.publishedAt,
        author: { '@type': 'Organization', name: article.author, url: 'https://fpavcisi.com/' },
        publisher: {
          '@type': 'Organization',
          name: 'F/P Avcısı',
          logo: { '@type': 'ImageObject', url: 'https://fpavcisi.com/icon.jpg' },
        },
        mainEntityOfPage: pageUrl,
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Ana Sayfa', item: 'https://fpavcisi.com/' },
          { '@type': 'ListItem', position: 2, name: 'Haberler', item: 'https://fpavcisi.com/haberler/' },
          { '@type': 'ListItem', position: 3, name: article.title, item: pageUrl },
        ],
      },
    ],
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8 space-y-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <Link
        href="/haberler/"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-400 hover:text-emerald-400 transition-colors"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Tüm Haberlere Dön
      </Link>

      <header className="space-y-3">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 font-semibold text-emerald-300">
            <Newspaper className="h-3.5 w-3.5" />
            {article.tag}
          </span>
          <span className="text-slate-400">{article.author}</span>
          <span className="text-slate-600">•</span>
          <span className="text-slate-400">{article.publishedAt}</span>
          <span className="text-slate-600">•</span>
          <span className="inline-flex items-center gap-1 text-slate-400">
            <Clock className="h-3.5 w-3.5" />
            {article.readMinutes} dk okuma
          </span>
        </div>

        <h1 className="text-2xl sm:text-3xl font-extrabold text-white leading-tight">
          {article.title}
        </h1>
        <p className="text-sm sm:text-base text-slate-400 leading-relaxed">{article.summary}</p>
      </header>

      {/* F/P Avcısı Özgün Yorumu Kutusu */}
      <div className="rounded-2xl border border-emerald-500/35 bg-gradient-to-br from-emerald-500/15 via-slate-900/90 to-slate-900 p-5 sm:p-6">
        <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-emerald-300">
          <Sparkles className="h-4 w-4 text-emerald-400" />
          F/P Avcısı&apos;nın Yorumu
        </div>
        <p className="mt-2 text-sm sm:text-base font-medium text-white leading-relaxed">
          {article.editorVerdict}
        </p>
      </div>

      {/* Makale Gövdesi */}
      <article className="space-y-5 rounded-2xl border border-slate-800 bg-slate-900/60 p-6 sm:p-8 text-sm sm:text-base text-slate-300 leading-relaxed">
        {article.paragraphs.map((p) => (
          <p key={p}>{renderSeoLinkedParagraph(p, usedInternalLinks)}</p>
        ))}

        {/* Özet Maddeler */}
        <div className="mt-6 rounded-xl border border-slate-800 bg-slate-950/70 p-4 sm:p-5 space-y-2.5">
          <h2 className="text-xs font-extrabold uppercase tracking-wider text-slate-200">
            Öne Çıkan Noktalar
          </h2>
          <ul className="space-y-2">
            {article.keyPoints.map((pt) => (
              <li key={pt} className="flex items-start gap-2 text-xs sm:text-sm text-slate-300">
                <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
                <span>{pt}</span>
              </li>
            ))}
          </ul>
        </div>
      </article>

      {/* Okuyucu Oylama & Tartışma Kutusu */}
      <ArticleVoteBox slug={article.slug} />

      {/* İlgili Canlı Ürünler */}
      {relatedProducts.length > 0 && (
        <section className="space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-lg font-extrabold text-white">
              İlgili En Ucuz {getCategoryLabel(article.category)} Fiyatları
            </h2>
            <Link
              href={`/kategori/${article.category}/`}
              className="text-xs font-bold text-emerald-400 hover:underline"
            >
              Tümünü Gör →
            </Link>
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            {relatedProducts.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}

      {/* Diğer Haberler */}
      <section className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5">
        <h2 className="text-sm font-extrabold text-white mb-3">Diğer Donanım Haberleri &amp; Yorumlar</h2>
        <div className="space-y-2">
          {otherArticles.map((a) => (
            <Link
              key={a.slug}
              href={`/haberler/${a.slug}/`}
              className="block rounded-xl border border-slate-800 bg-slate-950/70 px-3.5 py-2.5 text-xs sm:text-sm font-semibold text-slate-200 hover:border-emerald-500/50 hover:text-emerald-400 transition-colors"
            >
              <span className="text-emerald-400 mr-2">[{a.tag}]</span>
              {a.title}
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
