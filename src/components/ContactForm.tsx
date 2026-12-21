'use client';

import { FormEvent, useState } from 'react';
import { CheckCircle2, Copy, Mail, Send, AlertCircle } from 'lucide-react';

const CONTACT_EMAIL = 'fpavcisicom@gmail.com';
const FORM_ENDPOINT = process.env.NEXT_PUBLIC_CONTACT_FORM_URL || '';

const SUBJECT_OPTIONS = [
  'Genel Soru / Öneri',
  'Mağaza / XML İş Birliği & Sponsorluk',
  'Affiliate Anlaşması',
  'Hatalı Fiyat veya Ürün Bildirimi',
];

export function ContactForm() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState(SUBJECT_OPTIONS[0]);
  const [message, setMessage] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'mailto' | 'error'>('idle');
  const [errorMsg, setErrorMsg] = useState('');
  const [lastMailtoHref, setLastMailtoHref] = useState('');
  const [lastPlainText, setLastPlainText] = useState('');
  const [copied, setCopied] = useState(false);

  const buildMailto = () => {
    const mailSubject = `[fpavcisi.com] ${subject} — ${name.trim()}`;
    const mailBody = [
      `Ad Soyad: ${name.trim()}`,
      `E-Posta: ${email.trim()}`,
      `Konu: ${subject}`,
      ``,
      `Mesaj:`,
      message.trim(),
    ].join('\n');

    const href = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(mailSubject)}&body=${encodeURIComponent(mailBody)}`;
    return { href, mailBody };
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (honeypot) return;

    const { href, mailBody } = buildMailto();
    setLastMailtoHref(href);
    setLastPlainText(mailBody);

    // Eğer Formspree vb. bir sunucu endpoint'i tanımlıysa 8 sn zaman aşımı ile gönder
    if (FORM_ENDPOINT) {
      setStatus('sending');
      setErrorMsg('');
      const controller = new AbortController();
      const timer = window.setTimeout(() => controller.abort(), 8000);

      try {
        const res = await fetch(FORM_ENDPOINT, {
          method: 'POST',
          signal: controller.signal,
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
          },
          body: JSON.stringify({
            name: name.trim(),
            email: email.trim(),
            subject,
            message: message.trim(),
          }),
        });

        if (res.ok) {
          setStatus('sent');
          setName('');
          setEmail('');
          setMessage('');
          return;
        }
        throw new Error('Sunucu yanıt vermedi');
      } catch {
        setStatus('error');
        setErrorMsg('Form servisi şu an yanıt vermedi. Aşağıdaki butondan doğrudan mail uygulamanızla gönderebilirsiniz.');
      } finally {
        window.clearTimeout(timer);
      }
      return;
    }

    // Harici form servisi yoksa bekletmeden doğrudan hazır e-posta taslağını aç
    setStatus('mailto');
    window.location.href = href;
  };

  const copyMessage = async () => {
    try {
      await navigator.clipboard.writeText(lastPlainText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore
    }
  };

  if (status === 'sent') {
    return (
      <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-6 text-center space-y-3">
        <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-400" />
        <h2 className="text-lg font-extrabold text-white">Mesajınız İletildi!</h2>
        <p className="text-sm text-slate-300 leading-relaxed">
          Mesajınız <strong>{CONTACT_EMAIL}</strong> adresine başarıyla gönderildi. En kısa sürede size dönüş yapacağız.
        </p>
        <button
          type="button"
          onClick={() => setStatus('idle')}
          className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-500/40 bg-slate-900 px-4 py-2 text-xs font-bold text-emerald-300 hover:bg-emerald-500/20"
        >
          Yeni Mesaj Gönder
        </button>
      </div>
    );
  }

  if (status === 'mailto') {
    return (
      <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-6 space-y-4">
        <div className="flex items-start gap-3">
          <CheckCircle2 className="h-6 w-6 text-emerald-400 shrink-0 mt-0.5" />
          <div>
            <h2 className="text-base font-extrabold text-white">E-Posta Taslağınız Hazır!</h2>
            <p className="mt-1 text-xs sm:text-sm text-slate-300 leading-relaxed">
              Mesajınız <strong>{CONTACT_EMAIL}</strong> adresine gönderilmek üzere e-posta uygulamanızda açıldı. Otomatik açılmadıysa aşağıdaki butona tıklayabilir veya metni kopyalayabilirsiniz.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <a
            href={lastMailtoHref}
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2.5 text-xs font-extrabold text-slate-950 hover:bg-emerald-400"
          >
            <Mail className="h-4 w-4" />
            E-Posta Uygulamasını Aç
          </a>
          <button
            type="button"
            onClick={copyMessage}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-4 py-2.5 text-xs font-bold text-slate-200 hover:border-emerald-500/50"
          >
            <Copy className="h-3.5 w-3.5" />
            {copied ? 'Kopyalandı!' : 'Mesajı Kopyala'}
          </button>
          <button
            type="button"
            onClick={() => setStatus('idle')}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-800 bg-slate-950 px-4 py-2.5 text-xs font-semibold text-slate-400 hover:text-white"
          >
            Forma Dön
          </button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <input
        type="text"
        name="_honey"
        value={honeypot}
        onChange={(e) => setHoneypot(e.target.value)}
        tabIndex={-1}
        autoComplete="off"
        className="hidden"
        aria-hidden="true"
      />

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="min-w-0">
          <label htmlFor="contact-name" className="block text-xs font-semibold text-slate-300 mb-1.5">
            Adınız Soyadınız *
          </label>
          <input
            id="contact-name"
            type="text"
            required
            minLength={2}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Örn: Ahmet Yılmaz"
            className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-base sm:text-sm text-white placeholder:text-slate-500 focus:border-emerald-500 focus:outline-none"
          />
        </div>

        <div className="min-w-0">
          <label htmlFor="contact-email" className="block text-xs font-semibold text-slate-300 mb-1.5">
            E-Posta Adresiniz *
          </label>
          <input
            id="contact-email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="ornek@eposta.com"
            className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-base sm:text-sm text-white placeholder:text-slate-500 focus:border-emerald-500 focus:outline-none"
          />
        </div>
      </div>

      <div>
        <label htmlFor="contact-subject" className="block text-xs font-semibold text-slate-300 mb-1.5">
          Konu *
        </label>
        <select
          id="contact-subject"
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-base sm:text-sm text-white focus:border-emerald-500 focus:outline-none"
        >
          {SUBJECT_OPTIONS.map((opt) => (
            <option key={opt} value={opt}>
              {opt}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="contact-message" className="block text-xs font-semibold text-slate-300 mb-1.5">
          Mesajınız *
        </label>
        <textarea
          id="contact-message"
          required
          minLength={10}
          rows={5}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Soru, öneri, hatalı fiyat bildirimi veya iş birliği detaylarını yazabilirsiniz..."
          className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-base sm:text-sm text-white placeholder:text-slate-500 focus:border-emerald-500 focus:outline-none resize-y"
        />
      </div>

      {status === 'error' && (
        <div className="flex items-start gap-2 rounded-xl border border-rose-500/40 bg-rose-500/10 p-3.5 text-xs text-rose-200">
          <AlertCircle className="h-4 w-4 text-rose-400 shrink-0 mt-0.5" />
          <div>
            <p>{errorMsg}</p>
            <a
              href={lastMailtoHref}
              className="mt-1.5 inline-flex items-center gap-1 font-bold text-emerald-400 underline"
            >
              <Mail className="h-3.5 w-3.5" />
              {CONTACT_EMAIL} adresine doğrudan mail at
            </a>
          </div>
        </div>
      )}

      <button
        type="submit"
        disabled={status === 'sending'}
        className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-xl bg-emerald-500 px-6 py-3 text-sm font-extrabold text-slate-950 shadow-lg shadow-emerald-500/20 hover:bg-emerald-400 disabled:opacity-50 transition-colors"
      >
        <Send className="h-4 w-4" />
        {status === 'sending' ? 'Gönderiliyor...' : 'Mesajı Gönder'}
      </button>
    </form>
  );
}
