'use client';

import { useEffect } from 'react';
import { claim24HourAction, isLikelyBot } from '@/lib/antiBot';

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
    if (isLikelyBot()) return;

    let interacted = false;
    let timePassed = false;
    let counted = false;

    const tryRecordVisit = () => {
      if (counted || !interacted || !timePassed) return;
      if (isLikelyBot()) return;
      counted = true;
      cleanup();

      const { liveKey, dayKey, totalKey } = getVisitorBucketKeys();

      // Şu an sitede (son 5 dk aktif gerçek insan)
      try {
        if (!sessionStorage.getItem(`fp_hit_${liveKey}`)) {
          sessionStorage.setItem(`fp_hit_${liveKey}`, '1');
          hitAbacusKey(liveKey);
        }
      } catch {
        // ignore
      }

      // Aynı cihaz 24 saatte en fazla 1 kez günlük/toplam ziyaret olarak sayılır
      if (claim24HourAction('visit')) {
        hitAbacusKey(dayKey);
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
