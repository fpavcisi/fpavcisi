import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft, Clock, Instagram, Mail, MessageSquare, Send } from 'lucide-react';
import { ContactForm } from '@/components/ContactForm';

export const metadata: Metadata = {
  title: 'İletişim',
  description:
    'F/P Avcısı (fpavcisi.com) iletişim formu. Soru, öneri, hatalı fiyat bildirimi, XML mağaza entegrasyonu ve affiliate iş birlikleri için bize ulaşın.',
  alternates: {
    canonical: 'https://fpavcisi.com/iletisim/',
  },
};

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <Link
        href="/"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-400 hover:text-emerald-400 transition-colors"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Ana Sayfaya Dön
      </Link>

      <div className="mt-5">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-300">
          <MessageSquare className="h-3.5 w-3.5" />
          Bize Ulaşın
        </span>
        <h1 className="mt-3 text-2xl sm:text-3xl font-extrabold text-white">İletişim</h1>
        <p className="mt-2 max-w-2xl text-sm text-slate-400 leading-relaxed">
          Hatalı fiyat bildirimi, ürün önerisi, XML mağaza ekleme veya affiliate iş birlikleri için aşağıdaki formu doldurarak bize doğrudan e-posta gönderebilirsiniz.
        </p>
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 rounded-2xl border border-slate-800 bg-slate-900/70 p-5 sm:p-7">
          <ContactForm />
        </div>

        <div className="space-y-4">
          <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5">
            <div className="flex items-center gap-2 text-sm font-bold text-white">
              <Mail className="h-4 w-4 text-emerald-400" />
              Doğrudan E-Posta
            </div>
            <p className="mt-2 text-xs text-slate-400 leading-relaxed">
              İş birliği, reklam ve destek talepleriniz için doğrudan yazabilirsiniz:
            </p>
            <a
              href="mailto:fpavcisicom@gmail.com"
              className="mt-2.5 inline-block text-sm font-bold text-emerald-400 hover:underline break-all"
            >
              fpavcisicom@gmail.com
            </a>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5">
            <div className="flex items-center gap-2 text-sm font-bold text-white">
              <Send className="h-4 w-4 text-sky-400" />
              Telegram Fırsat Kanalı
            </div>
            <p className="mt-2 text-xs text-slate-400 leading-relaxed">
              Anlık fiyat düşüşleri ve günün en ucuz donanım fırsatlarını takip edin:
            </p>
            <a
              href="https://t.me/fpavcisi"
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2.5 inline-block text-sm font-bold text-sky-400 hover:underline"
            >
              t.me/fpavcisi →
            </a>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5">
            <div className="flex items-center gap-2 text-sm font-bold text-white">
              <Instagram className="h-4 w-4 text-pink-400" />
              Instagram
            </div>
            <p className="mt-2 text-xs text-slate-400 leading-relaxed">
              Günün öne çıkan F/P donanım paylaşımları ve duyurular için takip edin:
            </p>
            <a
              href="https://www.instagram.com/fpavcisicom/"
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2.5 inline-block text-sm font-bold text-pink-400 hover:underline"
            >
              @fpavcisicom →
            </a>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5">
            <div className="flex items-center gap-2 text-sm font-bold text-white">
              <Clock className="h-4 w-4 text-amber-400" />
              Yanıt Süresi
            </div>
            <p className="mt-2 text-xs text-slate-400 leading-relaxed">
              İletişim formu üzerinden gönderilen tüm mesajlara genellikle 24 saat içinde dönüş yapılmaktadır.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
