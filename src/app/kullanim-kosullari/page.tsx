import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft, FileText } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Kullanım Koşulları ve Sorumluluk Reddi',
  description:
    'fpavcisi.com Kullanım Koşulları, fiyat doğruluğu bilgilendirmesi, affiliate şeffaflığı ve sorumluluk reddi beyanı.',
  alternates: {
    canonical: 'https://fpavcisi.com/kullanim-kosullari/',
  },
};

export default function TermsPage() {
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
          <FileText className="h-3.5 w-3.5" />
          Yasal Bilgilendirme
        </span>
        <h1 className="mt-3 text-2xl sm:text-3xl font-extrabold text-white">
          Kullanım Koşulları ve Sorumluluk Reddi
        </h1>
        <p className="mt-1 text-xs text-slate-400">Son güncelleme: 21 Aralık 2026</p>
      </div>

      <article className="space-y-6 rounded-2xl border border-slate-800 bg-slate-900/60 p-6 sm:p-8 text-sm text-slate-300 leading-relaxed">
        <section className="space-y-2">
          <h2 className="text-base font-bold text-white">1. Hizmetin Niteliği</h2>
          <p>
            <strong>fpavcisi.com (F/P Avcısı)</strong>, bilgisayar parçaları ve elektronik ürünlerin farklı e-ticaret mağazalarındaki fiyatlarını karşılaştırmaya yarayan bağımsız bir bilgilendirme platformudur. fpavcisi.com üzerinden doğrudan ürün satışı, ödeme tahsilatı, kargo veya garanti hizmeti sunulmaz.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-white">2. Fiyat ve Stok Doğruluğu</h2>
          <p>
            Sitemizde listelenen fiyatlar ve stok bilgileri düzenli aralıklarla (6 saatte bir) otomatik olarak güncellenmektedir. Ancak e-ticaret mağazaları fiyat, kampanya ve stok durumlarını anlık olarak değiştirebilir. Satın alma işlemi öncesinde güncel fiyat, kargo ve garanti koşullarını mutlaka yönlendirildiğiniz mağazanın sayfasından teyit etmeniz gerekir.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-white">3. Satın Alma ve İade Süreçleri</h2>
          <p>
            Mesafeli satış sözleşmesi, faturalandırma, teslimat, iade ve garanti süreçleri tamamen satın alma işlemini gerçekleştirdiğiniz mağaza ile sizin aranızdadır. fpavcisi.com bu süreçlerden doğabilecek uyuşmazlıklarda taraf değildir.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-white">4. Affiliate ve Sponsorlu Mağaza Bildirimi</h2>
          <p>
            Sitemizde yer alan bazı bağlantılar satış ortaklığı (affiliate) kapsamındadır ve bu bağlantılar üzerinden yapılan alışverişlerden fpavcisi.com komisyon geliri elde edebilir. Bu durum ödeyeceğiniz ürün fiyatını artırmaz. XML iş birliği yapılan firmalar aramalarda <strong>&ldquo;Sponsorlu Mağaza&rdquo;</strong> ibaresiyle açıkça belirtilir.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-white">5. Fikri Mülkiyet ve İletişim</h2>
          <p>
            Sitede yer alan marka adları ve ürün görselleri ilgili marka ve mağazaların mülkiyetindedir. İçerik kaldırma, düzeltme veya hukuki bildirimler için{' '}
            <a href="mailto:fpavcisicom@gmail.com" className="text-emerald-400 font-semibold hover:underline">
              fpavcisicom@gmail.com
            </a>{' '}
            adresinden veya{' '}
            <Link href="/iletisim/" className="text-emerald-400 font-semibold hover:underline">
              İletişim sayfamızdan
            </Link>{' '}
            bize ulaşabilirsiniz.
          </p>
        </section>
      </article>
    </div>
  );
}
