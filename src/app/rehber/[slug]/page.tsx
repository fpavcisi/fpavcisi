import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, BookOpen, Clock, Wrench } from 'lucide-react';
import { renderSeoLinkedParagraph } from '@/components/LinkedText';
import { ProductCard } from '@/components/ProductCard';
import { ALL_PRODUCTS, getCategoryLabel } from '@/lib/catalog';
import { BUYING_GUIDES, getGuideBySlug, getGuideProducts } from '@/lib/guides';

interface GuidePageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return BUYING_GUIDES.map((g) => ({ slug: g.slug }));
}

export async function generateMetadata({ params }: GuidePageProps): Promise<Metadata> {
  const { slug } = await params;
  const guide = getGuideBySlug(slug);
  if (!guide) return { title: 'Rehber Bulunamadı' };

  const pageUrl = `https://fpavcisi.com/rehber/${guide.slug}/`;
  return {
    title: guide.title,
    description: guide.description,
    alternates: { canonical: pageUrl },
    openGraph: {
      title: `${guide.title} | F/P Avcısı`,
      description: guide.description,
      url: pageUrl,
      type: 'article',
    },
  };
}

export default async function GuideDetailPage({ params }: GuidePageProps) {
  const { slug } = await params;
  const guide = getGuideBySlug(slug);
  if (!guide) notFound();

  const pageUrl = `https://fpavcisi.com/rehber/${guide.slug}/`;
  const recommendedProducts = getGuideProducts(ALL_PRODUCTS, guide);
  const otherGuides = BUYING_GUIDES.filter((g) => g.slug !== guide.slug).slice(0, 4);
  const usedInternalLinks = new Set<string>();

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Article',
        headline: guide.h1,
        description: guide.description,
        datePublished: guide.publishedAt,
        dateModified: guide.publishedAt,
        author: { '@type': 'Organization', name: 'F/P Avcısı', url: 'https://fpavcisi.com/' },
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
          { '@type': 'ListItem', position: 2, name: 'Rehberler', item: 'https://fpavcisi.com/rehber/' },
          { '@type': 'ListItem', position: 3, name: guide.h1, item: pageUrl },
        ],
      },
      {
        '@type': 'FAQPage',
        mainEntity: guide.faqs.map((f) => ({
          '@type': 'Question',
          name: f.q,
          acceptedAnswer: { '@type': 'Answer', text: f.a },
        })),
      },
    ],
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8 space-y-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <Link
        href="/rehber/"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-400 hover:text-emerald-400 transition-colors"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Tüm Rehberlere Dön
      </Link>

      <header className="space-y-3">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 font-semibold text-emerald-300">
            <BookOpen className="h-3.5 w-3.5" />
            {getCategoryLabel(guide.category)} Rehberi
          </span>
          <span className="inline-flex items-center gap-1 text-slate-400">
            <Clock className="h-3.5 w-3.5" />
            {guide.readMinutes} dk okuma
          </span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white leading-tight">{guide.h1}</h1>
        <p className="text-sm sm:text-base text-slate-400 leading-relaxed">{guide.description}</p>
      </header>

      <article className="space-y-6 rounded-2xl border border-slate-800 bg-slate-900/60 p-6 sm:p-8 text-sm text-slate-300 leading-relaxed">
        {guide.sections.map((sec) => (
          <section key={sec.heading} className="space-y-3">
            <h2 className="text-lg font-extrabold text-white">{sec.heading}</h2>
            {sec.paragraphs.map((p) => (
              <p key={p}>{renderSeoLinkedParagraph(p, usedInternalLinks)}</p>
            ))}
            {sec.bullets && sec.bullets.length > 0 && (
              <ul className="list-disc pl-5 space-y-1.5 text-slate-300">
                {sec.bullets.map((b) => (
                  <li key={b}>{b}</li>
                ))}
              </ul>
            )}
          </section>
        ))}

        <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4 flex flex-wrap items-center justify-between gap-3">
          <div className="text-xs sm:text-sm text-emerald-100">
            <strong>Kendi sistemini mi topluyorsun?</strong> Bütçene göre uyumlu parçaları tek tıkla hesapla.
          </div>
          <Link
            href="/pc-topla/"
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2 text-xs font-extrabold text-slate-950 hover:bg-emerald-400"
          >
            <Wrench className="h-3.5 w-3.5" />
            PC Topla
          </Link>
        </div>
      </article>

      {/* Canlı En Ucuz Önerilen Ürünler */}
      {recommendedProducts.length > 0 && (
        <section className="space-y-4">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-lg font-extrabold text-white">
              Stoktaki En Ucuz {getCategoryLabel(guide.category)} Modelleri
            </h2>
            <Link
              href={`/kategori/${guide.category}/`}
              className="text-xs font-bold text-emerald-400 hover:underline"
            >
              Tümünü Gör →
            </Link>
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            {recommendedProducts.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}

      {/* SSS */}
      <section className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5 sm:p-6">
        <h2 className="text-base font-extrabold text-white mb-4">Sık Sorulan Sorular</h2>
        <div className="divide-y divide-slate-800/80">
          {guide.faqs.map((item) => (
            <details key={item.q} className="group py-3 first:pt-0 last:pb-0">
              <summary className="cursor-pointer list-none flex items-center justify-between gap-3 text-sm font-bold text-slate-200 group-open:text-emerald-400">
                <span>{item.q}</span>
                <span className="text-slate-500 text-xs group-open:rotate-45 transition-transform">+</span>
              </summary>
              <p className="mt-2 text-xs sm:text-sm text-slate-400 leading-relaxed">{item.a}</p>
            </details>
          ))}
        </div>
      </section>

      {/* Diğer Rehberler */}
      <section className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5">
        <h2 className="text-sm font-extrabold text-white mb-3">Diğer Alım Rehberleri</h2>
        <div className="flex flex-wrap gap-2">
          {otherGuides.map((g) => (
            <Link
              key={g.slug}
              href={`/rehber/${g.slug}/`}
              className="rounded-xl border border-slate-800 bg-slate-950/70 px-3 py-1.5 text-xs font-semibold text-slate-300 hover:border-emerald-500/50 hover:text-emerald-400"
            >
              {g.h1} →
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
