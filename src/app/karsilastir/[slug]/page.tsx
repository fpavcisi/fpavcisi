import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, Scale, Sparkles } from 'lucide-react';
import { ProductCard } from '@/components/ProductCard';
import { ALL_PRODUCTS, formatTRY, getBestOffer } from '@/lib/catalog';
import { getVersusBySlug, matchVersusSide, VERSUS_PAGES } from '@/lib/versusPages';

interface VersusPageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return VERSUS_PAGES.map((v) => ({ slug: v.slug }));
}

export async function generateMetadata({ params }: VersusPageProps): Promise<Metadata> {
  const { slug } = await params;
  const cfg = getVersusBySlug(slug);
  if (!cfg) return { title: 'Karşılaştırma Bulunamadı' };

  const pageUrl = `https://fpavcisi.com/karsilastir/${cfg.slug}/`;
  return {
    title: cfg.title,
    description: cfg.description,
    alternates: { canonical: pageUrl },
    openGraph: { title: `${cfg.title} | F/P Avcısı`, description: cfg.description, url: pageUrl },
  };
}

export default async function VersusDetailPage({ params }: VersusPageProps) {
  const { slug } = await params;
  const cfg = getVersusBySlug(slug);
  if (!cfg) notFound();

  const leftProducts = matchVersusSide(ALL_PRODUCTS, cfg.category, cfg.leftKeywords);
  const rightProducts = matchVersusSide(ALL_PRODUCTS, cfg.category, cfg.rightKeywords);
  const leftMin = leftProducts.length > 0 ? getBestOffer(leftProducts[0]).price : 0;
  const rightMin = rightProducts.length > 0 ? getBestOffer(rightProducts[0]).price : 0;
  const pageUrl = `https://fpavcisi.com/karsilastir/${cfg.slug}/`;
  const otherVersus = VERSUS_PAGES.filter((v) => v.slug !== cfg.slug);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Ana Sayfa', item: 'https://fpavcisi.com/' },
          { '@type': 'ListItem', position: 2, name: 'Karşılaştır', item: 'https://fpavcisi.com/karsilastir/' },
          { '@type': 'ListItem', position: 3, name: cfg.h1, item: pageUrl },
        ],
      },
      {
        '@type': 'FAQPage',
        mainEntity: cfg.faqs.map((f) => ({
          '@type': 'Question',
          name: f.q,
          acceptedAnswer: { '@type': 'Answer', text: f.a },
        })),
      },
    ],
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <Link
        href="/karsilastir/"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-400 hover:text-emerald-400 transition-colors"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Tüm Karşılaştırmalara Dön
      </Link>

      <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-sky-500/30 bg-sky-500/10 px-3 py-1 text-xs font-semibold text-sky-300">
          <Scale className="h-3.5 w-3.5" />
          Canlı Fiyat &amp; F/P Karşılaştırması
        </span>
        <h1 className="mt-3 text-2xl sm:text-3xl font-extrabold text-white">{cfg.h1}</h1>
        <p className="mt-2 text-sm text-slate-400">{cfg.description}</p>

        {/* Quick Live Price Summary */}
        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-4">
            <div className="text-xs font-semibold text-slate-400">{cfg.leftLabel} Başlangıç Fiyatı</div>
            <div className="mt-1 text-2xl font-extrabold text-white tabular-nums">
              {leftMin > 0 ? formatTRY(leftMin) : 'Stok bekleniyor'}
            </div>
          </div>
          <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-4">
            <div className="text-xs font-semibold text-slate-400">{cfg.rightLabel} Başlangıç Fiyatı</div>
            <div className="mt-1 text-2xl font-extrabold text-emerald-400 tabular-nums">
              {rightMin > 0 ? formatTRY(rightMin) : 'Stok bekleniyor'}
            </div>
          </div>
        </div>

        {/* Verdict */}
        <div className="mt-4 rounded-xl border border-emerald-500/25 bg-emerald-500/10 p-4 text-xs sm:text-sm text-emerald-100 leading-relaxed flex items-start gap-2.5">
          <Sparkles className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
          <div>
            <strong>F/P Avcısı Özeti:</strong> {cfg.verdict}
          </div>
        </div>
      </div>

      {/* Side-by-side Live Products */}
      <div className="grid gap-8 lg:grid-cols-2">
        <section className="space-y-4">
          <h2 className="text-lg font-extrabold text-white">En Ucuz {cfg.leftLabel} Modelleri</h2>
          {leftProducts.length === 0 ? (
            <div className="rounded-2xl border border-slate-800 bg-slate-900/50 p-6 text-xs text-slate-400">
              Şu an stokta {cfg.leftLabel} bulunamadı.
            </div>
          ) : (
            <div className="space-y-4">
              {leftProducts.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          )}
        </section>

        <section className="space-y-4">
          <h2 className="text-lg font-extrabold text-white">En Ucuz {cfg.rightLabel} Modelleri</h2>
          {rightProducts.length === 0 ? (
            <div className="rounded-2xl border border-slate-800 bg-slate-900/50 p-6 text-xs text-slate-400">
              Şu an stokta {cfg.rightLabel} bulunamadı.
            </div>
          ) : (
            <div className="space-y-4">
              {rightProducts.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          )}
        </section>
      </div>

      {/* SSS */}
      <section className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5 sm:p-6">
        <h2 className="text-base font-extrabold text-white mb-4">Sık Sorulan Sorular</h2>
        <div className="divide-y divide-slate-800/80">
          {cfg.faqs.map((item) => (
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

      {/* Other Comparisons */}
      <section className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5">
        <h2 className="text-sm font-extrabold text-white mb-3">Diğer Popüler Karşılaştırmalar</h2>
        <div className="flex flex-wrap gap-2">
          {otherVersus.map((v) => (
            <Link
              key={v.slug}
              href={`/karsilastir/${v.slug}/`}
              className="rounded-xl border border-slate-800 bg-slate-950/70 px-3 py-1.5 text-xs font-semibold text-slate-300 hover:border-emerald-500/50 hover:text-emerald-400"
            >
              {v.leftLabel} vs {v.rightLabel} →
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
