'use client';

import { useEffect, useState } from 'react';
import { Bell, CheckCircle2 } from 'lucide-react';
import { formatTRY } from '@/lib/catalog';

interface PriceAlertBoxProps {
  productId: string;
  currentBestPrice: number;
}

export function PriceAlertBox({ productId, currentBestPrice }: PriceAlertBoxProps) {
  const defaultTarget = Math.round((currentBestPrice * 0.92) / 100) * 100;
  const [target, setTarget] = useState<string>(String(defaultTarget));
  const [savedTarget, setSavedTarget] = useState<number | null>(null);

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
    } catch {
      // ignore storage errors
    }
  }, [productId]);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const numeric = Number(target);
    if (!numeric || numeric <= 0) return;
    try {
      localStorage.setItem(`fpavcisi_alert_${productId}`, String(numeric));
    } catch {
      // ignore storage errors
    }
    setSavedTarget(numeric);
  };

  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5">
      <div className="flex items-center gap-2 text-sm font-bold text-white">
        <Bell className="h-4 w-4 text-amber-400" />
        Hedef Fiyat Alarmı Kur
      </div>
      <p className="mt-1 text-xs text-slate-400">
        Fiyat belirlediğin tutarın altına indiğinde takip listende öne çıkar.
      </p>

      <form onSubmit={handleSave} className="mt-3 flex gap-2">
        <input
          type="number"
          min={100}
          step={50}
          value={target}
          onChange={(e) => setTarget(e.target.value)}
          className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-base sm:text-sm text-white tabular-nums focus:border-emerald-500 focus:outline-none"
          placeholder="Hedef fiyat (TL)"
        />
        <button
          type="submit"
          className="shrink-0 rounded-xl bg-amber-500 px-4 py-2 text-xs font-extrabold text-slate-950 hover:bg-amber-400 transition-colors"
        >
          Alarm Kur
        </button>
      </form>

      {savedTarget && (
        <div className="mt-3 flex items-center gap-1.5 text-xs font-medium text-emerald-400">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          Hedef kaydedildi: <strong className="tabular-nums">{formatTRY(savedTarget)}</strong>
        </div>
      )}
    </div>
  );
}
