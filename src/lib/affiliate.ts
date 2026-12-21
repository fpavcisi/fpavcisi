/**
 * Merkezi Affiliate & UTM Bağlantı Yöneticisi
 *
 * GitHub Repository Variables (opsiyonel):
 * - NEXT_PUBLIC_AMAZON_TAG        (ör: fpavcisi-21)
 * - NEXT_PUBLIC_AFFILIATE_UTM     (varsayılan: fpavcisi)
 */

const AMAZON_TAG = process.env.NEXT_PUBLIC_AMAZON_TAG || '';
const UTM_SOURCE = process.env.NEXT_PUBLIC_AFFILIATE_UTM || 'fpavcisi';

export function buildOutboundUrl(rawUrl: string, store: string): string {
  try {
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

export function trackStoreClick(params: {
  store: string;
  productName: string;
  category: string;
  price: number;
  url: string;
}) {
  try {
    if (typeof window !== 'undefined') {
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

      // Global mağaza tıklama sayacını artır (Admin panelinde canlı görünür)
      fetch('https://abacus.jasoncameron.dev/hit/fpavcisi.com/store-clicks', {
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
