/**
 * Merkezi Affiliate & UTM Bağlantı Yöneticisi
 *
 * - Admin panelinden src/data/affiliate-links.json içine eklenen mağaza bazlı affiliate linklerini
 *   (tam yönlendirme URL'si veya ref/tag parametresi) tüm "Mağazaya Git" butonlarına otomatik uygular.
 * - Her tıklamayı GA4 (store_click) ve canlı tıklama sayacına bildirir.
 */

import affiliateRulesData from '@/data/affiliate-links.json';
import { AffiliateRule } from '@/data/types';
import { claim24HourAction, isLikelyBot } from '@/lib/antiBot';

const AMAZON_TAG = process.env.NEXT_PUBLIC_AMAZON_TAG || '';
const UTM_SOURCE = process.env.NEXT_PUBLIC_AFFILIATE_UTM || 'fpavcisi';
const AFFILIATE_RULES: AffiliateRule[] = (affiliateRulesData as unknown as AffiliateRule[]) || [];

function applyAffiliateRule(rawUrl: string, affiliateValue: string): string {
  const val = affiliateValue.trim();
  if (!val) return rawUrl;

  // 1) Tam yönlendirme / affiliate ağı URL'si (Gelir Ortakları, Admitad, ReklamAction vb.)
  if (/^https?:\/\//i.test(val)) {
    if (val.includes('{url}')) {
      return val.replace(/\{url\}/g, encodeURIComponent(rawUrl));
    }
    if (val.endsWith('=') || val.endsWith('?') || val.endsWith('&')) {
      return `${val}${encodeURIComponent(rawUrl)}`;
    }
    const sep = val.includes('?') ? '&' : '?';
    return `${val}${sep}url=${encodeURIComponent(rawUrl)}`;
  }

  // 2) Sorgu parametresi (ör: tag=fpavcisi-21 veya ref=fpavcisi&utm_source=fpavcisi)
  try {
    const parsed = new URL(rawUrl);
    const cleaned = val.replace(/^[?&]+/, '');
    for (const pair of cleaned.split('&')) {
      const [k, v = ''] = pair.split('=');
      if (k) {
        parsed.searchParams.set(k, decodeURIComponent(v));
      }
    }
    return parsed.toString();
  } catch {
    return rawUrl;
  }
}

export function buildOutboundUrl(rawUrl: string, store: string): string {
  try {
    const storeLower = store.trim().toLowerCase();
    const matchedRule = AFFILIATE_RULES.find(
      (r) => r.active && r.storeName.trim().toLowerCase() === storeLower
    );

    if (matchedRule) {
      return applyAffiliateRule(rawUrl, matchedRule.affiliateValue);
    }

    const parsed = new URL(rawUrl);

    if (store === 'Amazon TR' && AMAZON_TAG && !parsed.searchParams.has('tag')) {
      parsed.searchParams.set('tag', AMAZON_TAG);
    }

    if (!parsed.searchParams.has('utm_source')) {
      parsed.searchParams.set('utm_source', UTM_SOURCE);
      parsed.searchParams.set('utm_medium', 'referral');
    }

    return parsed.toString();
  } catch {
    return rawUrl;
  }
}

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
  }
}

export function slugifyStoreKey(store: string): string {
  return String(store || 'diger')
    .toLowerCase()
    .replace(/ğ/g, 'g')
    .replace(/ü/g, 'u')
    .replace(/ş/g, 's')
    .replace(/ı/g, 'i')
    .replace(/ö/g, 'o')
    .replace(/ç/g, 'c')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'diger';
}

export function trackStoreClick(params: {
  store: string;
  productName: string;
  category: string;
  price: number;
  url: string;
}) {
  try {
    if (typeof window !== 'undefined') {
      // Botları, sahte tıklamaları ve aynı cihazdan 24 saat içindeki mükerrer tıklamaları engelle
      if (isLikelyBot()) return;
      const isUnique24hClick = claim24HourAction('click');
      if (!isUnique24hClick) return;

      if (typeof window.gtag === 'function') {
        window.gtag('event', 'store_click', {
          store_name: params.store,
          product_name: params.productName,
          product_category: params.category,
          value: params.price,
          currency: 'TRY',
          outbound_url: params.url,
        });
      }

      // Global ve mağaza bazlı tıklama sayacını artır (her cihaz 24 saatte en fazla 1 kez sayılır)
      fetch('https://abacus.jasoncameron.dev/hit/fpavcisi.com/store-clicks', {
        keepalive: true,
      }).catch(() => {});
      fetch(`https://abacus.jasoncameron.dev/hit/fpavcisi.com/store-click-${slugifyStoreKey(params.store)}`, {
        keepalive: true,
      }).catch(() => {});

      // Admin panelinde hızlı doğrulama için son 50 mağaza tıklamasını kaydet
      const key = 'fpavcisi_click_log';
      const existing = JSON.parse(localStorage.getItem(key) || '[]');
      const next = [
        {
          store: params.store,
          productName: params.productName,
          category: params.category,
          price: params.price,
          at: new Date().toISOString(),
        },
        ...(Array.isArray(existing) ? existing : []),
      ].slice(0, 50);
      localStorage.setItem(key, JSON.stringify(next));
    }
  } catch {
    // ignore analytics errors
  }
}
