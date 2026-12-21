'use client';

import { useEffect } from 'react';

const NAMESPACE = 'fpavcisi.com';
const API_BASE = 'https://abacus.jasoncameron.dev';

export function getVisitorBucketKeys(now = new Date()) {
  const tr = new Date(now.getTime() + 3 * 60 * 60 * 1000);
  const y = tr.getUTCFullYear();
  const m = String(tr.getUTCMonth() + 1).padStart(2, '0');
  const d = String(tr.getUTCDate()).padStart(2, '0');
  const h = String(tr.getUTCHours()).padStart(2, '0');
  const min5 = String(Math.floor(tr.getUTCMinutes() / 5) * 5).padStart(2, '0');

  return {
    liveKey: `live-${y}${m}${d}-${h}${min5}`,
    dayKey: `day-${y}${m}${d}`,
    totalKey: 'total-visits',
    clicksKey: 'store-clicks',
  };
}

export async function fetchAbacusValue(key: string): Promise<number> {
  try {
    const res = await fetch(`${API_BASE}/get/${NAMESPACE}/${key}`, { cache: 'no-store' });
    if (!res.ok) return 0;
    const data = await res.json();
    return typeof data?.value === 'number' ? data.value : 0;
  } catch {
    return 0;
  }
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

    const { liveKey, dayKey, totalKey } = getVisitorBucketKeys();

    try {
      // Her 5 dakikalık aktif pencerede tekil ziyaretçiyi 1 kez say
      if (!sessionStorage.getItem(`fp_hit_${liveKey}`)) {
        sessionStorage.setItem(`fp_hit_${liveKey}`, '1');
        hitAbacusKey(liveKey);
      }
      // Günlük tekil ziyaretçi ve toplam ziyaret
      if (!localStorage.getItem(`fp_hit_${dayKey}`)) {
        localStorage.setItem(`fp_hit_${dayKey}`, '1');
        hitAbacusKey(dayKey);
      }
      if (!sessionStorage.getItem('fp_hit_session')) {
        sessionStorage.setItem('fp_hit_session', '1');
        hitAbacusKey(totalKey);
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  return null;
}
