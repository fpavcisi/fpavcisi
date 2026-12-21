import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft, Cookie } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Çerez Politikası',
  description:
    'fpavcisi.com Çerez Politikası: Zorunlu teknik çerezler, Google Analytics analitik çerezleri ve affiliate yönlendirme çerezleri hakkında bilgilendirme.',
  alternates: {
    canonical: 'https://fpavcisi.com/cerez-politikasi/',
  },
};

export default function CookiePolicyPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8 space-y-6">
      <Link
        href="/"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-400 hover:text-emerald-400 transition-colors"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Ana Sayfaya Dön
      </Link>

      <div>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-300">
          <Cookie className="h-3.5 w-3.5" />
          Yasal Bilgilendirme
        </span>
        <h1 className="mt-3 text-2xl sm:text-3xl font-extrabold text-white">Çerez Politikası</h1>
        <p className="mt-1 text-xs text-slate-400">Son güncelleme: 21 Aralık 2026</p>
      </div>

      <article className="space-y-6 rounded-2xl border border-slate-800 bg-slate-900/60 p-6 sm:p-8 text-sm text-slate-300 leading-relaxed">
        <section className="space-y-2">
          <h2 className="text-base font-bold text-white">1. Çerez Nedir?</h2>
          <p>
            Çerezler (cookies), ziyaret ettiğiniz web siteleri tarafından tarayıcınıza kaydedilen küçük metin dosyalarıdır. Sitenin düzgün çalışması, performansın ölçülmesi ve kullanıcı deneyiminin iyileştirilmesi için kullanılır.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-white">2. Hangi Çerezleri Kullanıyoruz?</h2>
          <ul className="list-disc pl-5 space-y-1.5 text-slate-400">
            <li>
              <strong>Zorunlu Teknik Çerezler:</strong> Bot ve sahte tıklamaları engellemek (24 saatlik tekil sayım koruması) ve yerel fiyat alarmı tercihlerinizi hatırlamak için kullanılır.
            </li>
            <li>
              <strong>Analitik Çerezler (Google Analytics 4):</strong> Hangi kategorilerin ve ürünlerin daha çok incelendiğini anonim olarak ölçerek sitemizi geliştirmemize yardımcı olur.
            </li>
            <li>
              <strong>Satış Ortaklığı (Affiliate) Çerezleri:</strong> Bir mağaza bağlantısına tıkladığınızda, ilgili e-ticaret mağazası veya affiliate ağı yönlendirmenin fpavcisi.com üzerinden geldiğini takip etmek amacıyla kendi çerezini yerleştirebilir.
            </li>
          </ul>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-white">3. Çerezleri Nasıl Yönetebilirsiniz?</h2>
          <p>
            Tarayıcınızın (Chrome, Safari, Firefox, Edge) ayarlar menüsünden çerezleri dilediğiniz zaman silebilir veya engelleyebilirsiniz. Çerezleri kapatmanız durumunda sitemizi gezmeye ve fiyatları karşılaştırmaya devam edebilirsiniz.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-white">4. İletişim</h2>
          <p>
            Çerez politikamız hakkında sorularınız için{' '}
            <Link href="/iletisim/" className="text-emerald-400 font-semibold hover:underline">
              İletişim sayfamızdan
            </Link>{' '}
            veya{' '}
            <a href="mailto:fpavcisicom@gmail.com" className="text-emerald-400 font-semibold hover:underline">
              fpavcisicom@gmail.com
            </a>{' '}
            adresinden bize ulaşabilirsiniz.
          </p>
        </section>
      </article>
    </div>
  );
}
