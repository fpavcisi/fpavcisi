'use client';

import { useEffect } from 'react';
import { claim24HourAction, isLikelyBot } from '@/lib/antiBot';

const NAMESPACE = 'fpavcisi.com';
const API_BASE = 'https://abacus.jasoncameron.dev';
const TR_MONTHS = ['Oca', 'Şub', 'Mar', 'Nis', 'May', 'Haz', 'Tem', 'Ağu', 'Eyl', 'Eki', 'Kas', 'Ara'];

function getTrDate(offsetDays = 0, base = new Date()) {
  return new Date(base.getTime() + 3 * 60 * 60 * 1000 + offsetDays * 86400000);
}

export function getVisitorBucketKeys(now = new Date()) {
  const tr = getTrDate(0, now);
  const y = tr.getUTCFullYear();
  const m = String(tr.getUTCMonth() + 1).padStart(2, '0');
  const d = String(tr.getUTCDate()).padStart(2, '0');
  const h = String(tr.getUTCHours()).padStart(2, '0');
  const min5 = String(Math.floor(tr.getUTCMinutes() / 5) * 5).padStart(2, '0');

  return {
    liveKey: `live-${y}${m}${d}-${h}${min5}`,
    dayKey: `day-${y}${m}${d}`,
    monthKey: `month-${y}${m}`,
    totalKey: 'total-visits',
    clicksKey: 'store-clicks',
  };
}

export function getLast7DayBuckets(now = new Date()) {
  const list: { key: string; label: string }[] = [];
  for (let i = -6; i <= 0; i++) {
    const tr = getTrDate(i, now);
    const y = tr.getUTCFullYear();
    const m = String(tr.getUTCMonth() + 1).padStart(2, '0');
    const d = String(tr.getUTCDate()).padStart(2, '0');
    const label = i === 0 ? 'Bugün' : `${d} ${TR_MONTHS[tr.getUTCMonth()]}`;
    list.push({ key: `day-${y}${m}${d}`, label });
  }
  return list;
}

export function getTodayIsoTr(now = new Date()): string {
  const tr = getTrDate(0, now);
  const y = tr.getUTCFullYear();
  const m = String(tr.getUTCMonth() + 1).padStart(2, '0');
  const d = String(tr.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getDateRangeBuckets(startIso: string, endIso: string): { key: string; label: string }[] {
  const start = new Date(`${startIso}T00:00:00Z`);
  const end = new Date(`${endIso}T00:00:00Z`);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) || start > end) return [];

  const list: { key: string; label: string }[] = [];
  const cur = new Date(start.getTime());
  // Tek sorguda en fazla 60 gün
  while (cur <= end && list.length < 60) {
    const y = cur.getUTCFullYear();
    const m = String(cur.getUTCMonth() + 1).padStart(2, '0');
    const d = String(cur.getUTCDate()).padStart(2, '0');
    list.push({
      key: `day-${y}${m}${d}`,
      label: `${d} ${TR_MONTHS[cur.getUTCMonth()]}`,
    });
    cur.setUTCDate(cur.getUTCDate() + 1);
  }
  return list;
}

export async function fetchAbacusValue(key: string): Promise<number> {
  const val = await fetchAbacusValueSafe(key);
  return val ?? 0;
}

export async function fetchAbacusValueSafe(key: string): Promise<number | null> {
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const res = await fetch(`${API_BASE}/get/${NAMESPACE}/${key}`, { cache: 'no-store' });
      if (res.status === 404) return 0;
      if (res.status === 429 || res.status >= 500) {
        if (attempt === 0) {
          await new Promise((r) => setTimeout(r, 400));
          continue;
        }
        return null;
      }
      if (!res.ok) return null;
      const data = await res.json();
      return typeof data?.value === 'number' ? data.value : 0;
    } catch {
      if (attempt === 0) {
        await new Promise((r) => setTimeout(r, 400));
        continue;
      }
      return null;
    }
  }
  return null;
}

export async function fetchAbacusBatch(keys: string[], batchSize = 4, delayMs = 150): Promise<(number | null)[]> {
  const results: (number | null)[] = [];
  for (let i = 0; i < keys.length; i += batchSize) {
    const chunk = keys.slice(i, i + batchSize);
    const chunkRes = await Promise.all(chunk.map((k) => fetchAbacusValueSafe(k)));
    results.push(...chunkRes);
    if (i + batchSize < keys.length) {
      await new Promise((r) => setTimeout(r, delayMs));
    }
  }
  return results;
}

export function hitAbacusKey(key: string) {
  try {
    fetch(`${API_BASE}/hit/${NAMESPACE}/${key}`, { keepalive: true }).catch(() => {});
  } catch {
    // ignore
  }
}

export function VisitorTracker() {
  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (window.location.pathname.startsWith('/admin')) return;
    if (isLikelyBot()) return;

    let interacted = false;
    let timePassed = false;
    let counted = false;

    const tryRecordVisit = () => {
      if (counted || !interacted || !timePassed) return;
      if (isLikelyBot()) return;
      counted = true;
      cleanup();

      const { liveKey, dayKey, monthKey, totalKey } = getVisitorBucketKeys();

      // Şu an sitede (son 5 dk aktif gerçek insan)
      try {
        if (!sessionStorage.getItem(`fp_hit_${liveKey}`)) {
          sessionStorage.setItem(`fp_hit_${liveKey}`, '1');
          hitAbacusKey(liveKey);
        }
      } catch {
        // ignore
      }

      // Aynı cihaz 24 saatte en fazla 1 kez günlük, aylık ve toplam ziyaret olarak sayılır
      if (claim24HourAction('visit')) {
        hitAbacusKey(dayKey);
        hitAbacusKey(monthKey);
        hitAbacusKey(totalKey);
      }
    };

    const onHumanActivity = () => {
      interacted = true;
      tryRecordVisit();
    };

    const timer = window.setTimeout(() => {
      timePassed = true;
      tryRecordVisit();
    }, 1500);

    const events: (keyof WindowEventMap)[] = ['pointerdown', 'mousemove', 'scroll', 'keydown', 'touchstart'];
    const cleanup = () => {
      window.clearTimeout(timer);
      events.forEach((ev) => window.removeEventListener(ev, onHumanActivity));
    };

    events.forEach((ev) => window.addEventListener(ev, onHumanActivity, { passive: true, once: true }));
    return cleanup;
  }, []);

  return null;
}
