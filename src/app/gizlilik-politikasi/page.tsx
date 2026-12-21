import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft, ShieldCheck } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Gizlilik Politikası ve KVKK Aydınlatma Metni',
  description:
    'fpavcisi.com Gizlilik Politikası ve 6698 sayılı KVKK kapsamında kişisel verilerin korunması, çerezler ve satış ortaklığı bilgilendirmesi.',
  alternates: {
    canonical: 'https://fpavcisi.com/gizlilik-politikasi/',
  },
};

export default function PrivacyPolicyPage() {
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
          <ShieldCheck className="h-3.5 w-3.5" />
          Yasal Bilgilendirme
        </span>
        <h1 className="mt-3 text-2xl sm:text-3xl font-extrabold text-white">
          Gizlilik Politikası ve KVKK Aydınlatma Metni
        </h1>
        <p className="mt-1 text-xs text-slate-400">Son güncelleme: 21 Aralık 2026</p>
      </div>

      <article className="space-y-6 rounded-2xl border border-slate-800 bg-slate-900/60 p-6 sm:p-8 text-sm text-slate-300 leading-relaxed">
        <section className="space-y-2">
          <h2 className="text-base font-bold text-white">1. Genel Bilgi</h2>
          <p>
            <strong>fpavcisi.com (F/P Avcısı)</strong> olarak ziyaretçilerimizin gizliliğine önem veriyoruz. Bu Gizlilik Politikası, sitemizi ziyaret ettiğinizde hangi verilerin işlendiğini, nasıl korunduğunu ve 6698 sayılı Kişisel Verilerin Korunması Kanunu (KVKK) kapsamındaki haklarınızı açıklamaktadır.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-white">2. Toplanan Veriler</h2>
          <p>
            fpavcisi.com üyelik, kayıt veya ödeme bilgisi talep etmeden ücretsiz olarak kullanılır. Sitemizde yalnızca aşağıdaki sınırlı veriler işlenebilir:
          </p>
          <ul className="list-disc pl-5 space-y-1 text-slate-400">
            <li>
              <strong>İletişim Formu Verileri:</strong> İletişim sayfasından kendi rızanızla paylaştığınız ad-soyad, e-posta adresi ve mesaj içeriği yalnızca talebinize yanıt vermek amacıyla kullanılır.
            </li>
            <li>
              <strong>Anonim Analitik Verileri:</strong> Site trafiğini ve hangi ürünlerin ilgi gördüğünü ölçmek için Google Analytics 4 (GA4) üzerinden anonimleştirilmiş istatistiksel veriler (ziyaret edilen sayfalar, cihaz türü, yaklaşık şehir) toplanabilir.
            </li>
            <li>
              <strong>Yerel Tarayıcı Depolaması:</strong> Fiyat alarmı tercihleriniz ve bot/sahte tıklama önleme kontrolleri yalnızca kendi tarayıcınızda (<code>localStorage</code> / <code>cookie</code>) saklanır.
            </li>
          </ul>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-white">3. Satış Ortaklığı (Affiliate) ve Üçüncü Taraf Bağlantılar</h2>
          <p>
            Sitemizde yer alan <strong>&ldquo;Mağazaya Git&rdquo;</strong> bağlantıları sizi üçüncü taraf e-ticaret mağazalarına (Vatan Bilgisayar, Hepsiburada, N11, İtopya, Gaming.Gen.TR, Teknobiyotik ve XML iş ortakları) yönlendirir. Bu bağlantıların bir kısmı satış ortaklığı (affiliate) parametreleri içerebilir. Yönlendirildiğiniz mağazaların kendi gizlilik politikaları geçerlidir; fpavcisi.com bu sitelerin veri uygulamalarından sorumlu değildir.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-white">4. Verilerin Paylaşımı ve Güvenliği</h2>
          <p>
            İletişim formu aracılığıyla paylaştığınız bilgiler üçüncü kişilere satılmaz, kiralanmaz veya reklam amacıyla paylaşılmaz. Tüm site trafiği HTTPS (SSL/TLS) şifrelemesi ile korunmaktadır.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-white">5. KVKK Kapsamındaki Haklarınız ve İletişim</h2>
          <p>
            KVKK’nın 11. maddesi uyarınca kişisel verilerinizin işlenip işlenmediğini öğrenme, düzeltilmesini veya silinmesini talep etme hakkına sahipsiniz. Her türlü soru ve talebiniz için{' '}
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
