'use client';

import { FormEvent, useState } from 'react';
import { CheckCircle2, Mail, Send, AlertCircle } from 'lucide-react';

const CONTACT_EMAIL = 'fpavcisicom@gmail.com';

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
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (honeypot) return; // bot tuzağı

    setStatus('sending');
    setErrorMsg('');

    try {
      const res = await fetch(`https://formsubmit.co/ajax/${CONTACT_EMAIL}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          Ad_Soyad: name.trim(),
          Eposta: email.trim(),
          Konu: subject,
          Mesaj: message.trim(),
          _subject: `[fpavcisi.com İletişim] ${subject} — ${name.trim()}`,
          _template: 'table',
          _captcha: 'false',
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (res.ok && (data.success === 'true' || data.success === true)) {
        setStatus('sent');
        setName('');
        setEmail('');
        setMessage('');
      } else {
        throw new Error(data.message || 'Gönderim sırasında bir sorun oluştu.');
      }
    } catch {
      setStatus('error');
      setErrorMsg(
        'Form şu an geçici olarak gönderilemedi. Dilerseniz aşağıdaki doğrudan e-posta bağlantısını kullanabilirsiniz.'
      );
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

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* Gizli spam koruma alanı */}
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
              href={`mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(message)}`}
              className="mt-1 inline-flex items-center gap-1 font-bold text-emerald-400 underline"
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
