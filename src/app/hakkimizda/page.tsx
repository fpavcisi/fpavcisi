import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft, Cpu, RefreshCw, ShieldCheck, Store } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Hakkımızda',
  description:
    'F/P Avcısı (fpavcisi.com) hakkında: Türkiye’nin bilgisayar parçaları, gaming laptop ve hazır sistem odaklı bağımsız fiyat karşılaştırma platformu.',
  alternates: {
    canonical: 'https://fpavcisi.com/hakkimizda/',
  },
};

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8 space-y-8">
      <Link
        href="/"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-400 hover:text-emerald-400 transition-colors"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Ana Sayfaya Dön
      </Link>

      <div>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-300">
          <Cpu className="h-3.5 w-3.5" />
          fpavcisi.com
        </span>
        <h1 className="mt-3 text-2xl sm:text-3xl font-extrabold text-white">Hakkımızda</h1>
        <p className="mt-3 text-sm sm:text-base text-slate-300 leading-relaxed">
          <strong>F/P Avcısı (fpavcisi.com)</strong>, bilgisayar parçaları, oyuncu ekipmanları, gaming laptoplar ve hazır sistemler için Türkiye’nin güvenilir mağazalarındaki en uygun fiyatları tek ekranda karşılaştırmanızı sağlayan bağımsız bir fiyat/performans karşılaştırma motorudur.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5">
          <RefreshCw className="h-5 w-5 text-emerald-400" />
          <h2 className="mt-3 text-sm font-bold text-white">6 Saatte Bir Güncel Fiyat</h2>
          <p className="mt-1.5 text-xs text-slate-400 leading-relaxed">
            Otomatik fiyat tarama sistemimiz günde 4 kez (00:00, 06:00, 12:00 ve 18:00 TSİ) mağazaları tarar, yalnızca stokta olan güncel ürünleri listeler.
          </p>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5">
          <Store className="h-5 w-5 text-sky-400" />
          <h2 className="mt-3 text-sm font-bold text-white">Doğrudan Satın Alma Linki</h2>
          <p className="mt-1.5 text-xs text-slate-400 leading-relaxed">
            Her ürün kartı ve mağaza satırı sizi arama sayfalarına değil, doğrudan ilgili ürünün mağazadaki satın alma sayfasına yönlendirir.
          </p>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5">
          <ShieldCheck className="h-5 w-5 text-amber-400" />
          <h2 className="mt-3 text-sm font-bold text-white">Şeffaf & Bağımsız</h2>
          <p className="mt-1.5 text-xs text-slate-400 leading-relaxed">
            fpavcisi.com doğrudan ürün satışı yapmaz. Bazı mağaza bağlantıları satış ortaklığı (affiliate) içerebilir; bu durum kullanıcıya ek maliyet yansıtmaz.
          </p>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6 space-y-3">
        <h2 className="text-base font-extrabold text-white">Mağaza & İş Birliği</h2>
        <p className="text-sm text-slate-300 leading-relaxed">
          Kendi e-ticaret mağazanızın XML ürün akışını fpavcisi.com’a entegre etmek, sponsorlu mağaza olarak öne çıkmak veya affiliate iş birliği yapmak için{' '}
          <Link href="/iletisim/" className="font-bold text-emerald-400 hover:underline">
            İletişim sayfamızdan
          </Link>{' '}
          bize ulaşabilirsiniz.
        </p>
      </div>
    </div>
  );
}
