import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft, BookOpen, ChevronRight, Clock } from 'lucide-react';
import { BUYING_GUIDES } from '@/lib/guides';
import { getCategoryLabel } from '@/lib/catalog';

export const metadata: Metadata = {
  title: 'Bilgisayar Parçaları Alım Rehberleri 2026',
  description:
    'Ekran kartı, işlemci, RAM, SSD, monitör, soğutma ve PC toplama için güncel 2026 F/P donanım alım rehberleri.',
  alternates: {
    canonical: 'https://fpavcisi.com/rehber/',
  },
};

export default function GuidesIndexPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <Link
        href="/"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-400 hover:text-emerald-400 transition-colors"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Ana Sayfaya Dön
      </Link>

      <div className="mt-4">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-300">
          <BookOpen className="h-3.5 w-3.5" />
          Donanım Rehberleri
        </span>
        <h1 className="mt-3 text-2xl sm:text-3xl font-extrabold text-white">
          2026 F/P Bilgisayar &amp; Donanım Alım Rehberleri
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-slate-400">
          Doğru parçayı bütçeni aşmadan seçmen için hazırladığımız güncel rehberler ve canlı fiyat önerileri.
        </p>
      </div>

      <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {BUYING_GUIDES.map((guide) => (
          <Link
            key={guide.slug}
            href={`/rehber/${guide.slug}/`}
            className="group flex flex-col justify-between rounded-2xl border border-slate-800 bg-slate-900/70 p-5 transition-all hover:border-emerald-500/50 hover:bg-slate-900"
          >
            <div>
              <div className="flex items-center justify-between gap-2 text-[11px]">
                <span className="rounded-md bg-emerald-500/15 px-2 py-0.5 font-bold text-emerald-400">
                  {getCategoryLabel(guide.category)}
                </span>
                <span className="inline-flex items-center gap-1 text-slate-400">
                  <Clock className="h-3 w-3" />
                  {guide.readMinutes} dk okuma
                </span>
              </div>
              <h2 className="mt-3 text-base font-extrabold text-white leading-snug group-hover:text-emerald-400 transition-colors">
                {guide.h1}
              </h2>
              <p className="mt-2 text-xs text-slate-400 leading-relaxed line-clamp-3">
                {guide.description}
              </p>
            </div>

            <div className="mt-4 pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs font-bold text-emerald-400">
              <span>Rehberi Oku</span>
              <ChevronRight className="h-4 w-4 group-hover:translate-x-0.5 transition-transform" />
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
