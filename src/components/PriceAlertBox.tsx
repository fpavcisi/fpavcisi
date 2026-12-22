'use client';

import { useEffect, useState } from 'react';
import { Bell, CheckCircle2, Mail } from 'lucide-react';
import { formatTRY } from '@/lib/catalog';

const CONTACT_API_ENDPOINT =
  process.env.NEXT_PUBLIC_CONTACT_FORM_URL || 'https://fpavcisi-api.fpavcisicom.workers.dev/contact';

interface PriceAlertBoxProps {
  productId: string;
  productName?: string;
  currentBestPrice: number;
}

export function PriceAlertBox({ productId, productName, currentBestPrice }: PriceAlertBoxProps) {
  const defaultTarget = Math.round((currentBestPrice * 0.92) / 100) * 100;
  const [target, setTarget] = useState<string>(String(defaultTarget));
  const [email, setEmail] = useState<string>('');
  const [savedTarget, setSavedTarget] = useState<number | null>(null);
  const [emailSent, setEmailSent] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(`fpavcisi_alert_${productId}`);
      if (raw) {
        const val = Number(raw);
        if (!Number.isNaN(val) && val > 0) {
          setSavedTarget(val);
          setTarget(String(val));
        }
      }
      const savedMail = localStorage.getItem('fpavcisi_alert_email') || '';
      if (savedMail) setEmail(savedMail);
    } catch {
      // ignore storage errors
    }
  }, [productId]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const numeric = Number(target);
    if (!numeric || numeric <= 0) return;

    try {
      localStorage.setItem(`fpavcisi_alert_${productId}`, String(numeric));
      if (email.trim()) {
        localStorage.setItem('fpavcisi_alert_email', email.trim());
      }
    } catch {
      // ignore storage errors
    }

    setSavedTarget(numeric);
    setEmailSent(false);

    // Eğer ziyaretçi e-posta girdiyse kendi Cloudflare + Gmail altyapımızla alarm kaydı & onay maili gönder
    const cleanEmail = email.trim();
    if (cleanEmail && cleanEmail.includes('@')) {
      setSubmitting(true);
      try {
        const res = await fetch(CONTACT_API_ENDPOINT, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({
            name: 'Fiyat Alarmı Kullanıcısı',
            email: cleanEmail,
            subject: `Fiyat Alarmı: ${productName || productId}`,
            message: `Ürün: ${productName || productId}\nMevcut En Ucuz Fiyat: ${formatTRY(currentBestPrice)}\nHedef Fiyat Alarmı: ${formatTRY(numeric)}\nSayfa: ${typeof window !== 'undefined' ? window.location.href : ''}`,
          }),
        });
        if (res.ok) setEmailSent(true);
      } catch {
        // Yerel alarm yine de kayıtlı kalır
      } finally {
        setSubmitting(false);
      }
    }
  };

  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5">
      <div className="flex items-center gap-2 text-sm font-bold text-white">
        <Bell className="h-4 w-4 text-amber-400" />
        Hedef Fiyat Alarmı Kur
      </div>
      <p className="mt-1 text-xs text-slate-400">
        Hedef fiyatını ve e-postanı bırak; fiyat düştüğünde haberdar ol.
      </p>

      <form onSubmit={handleSave} className="mt-3 space-y-2.5">
        <div className="flex gap-2">
          <input
            type="number"
            min={100}
            step={50}
            required
            value={target}
            onChange={(e) => setTarget(e.target.value)}
            className="w-full min-w-0 rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-base sm:text-sm text-white tabular-nums focus:border-emerald-500 focus:outline-none"
            placeholder="Hedef fiyat (TL)"
          />
          <button
            type="submit"
            disabled={submitting}
            className="shrink-0 rounded-xl bg-amber-500 px-4 py-2 text-xs font-extrabold text-slate-950 hover:bg-amber-400 disabled:opacity-50 transition-colors"
          >
            {submitting ? 'Kaydediliyor...' : 'Alarm Kur'}
          </button>
        </div>

        <div className="relative">
          <Mail className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="E-posta adresin (isteğe bağlı — bildirim için)"
            className="w-full min-w-0 rounded-xl border border-slate-700 bg-slate-950 pl-9 pr-3 py-2 text-base sm:text-xs text-white placeholder:text-slate-500 focus:border-emerald-500 focus:outline-none"
          />
        </div>
      </form>

      {savedTarget && (
        <div className="mt-3 space-y-1 text-xs font-medium text-emerald-400">
          <div className="flex items-center gap-1.5">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            Hedef kaydedildi: <strong className="tabular-nums">{formatTRY(savedTarget)}</strong>
          </div>
          {emailSent && (
            <p className="text-[11px] text-slate-300 pl-5">
              E-posta alarm kaydınız alındı ve onay maili adresinize gönderildi.
            </p>
          )}
        </div>
      )}
    </div>
  );
}
