/**
 * Bot & Sahte Tıklama Koruma + 24 Saatlik Cihaz Tekilleştirme Modülü
 *
 * Not: Web tarayıcıları güvenlik/gizlilik gereği cihazın MAC adresini hiçbir siteye vermez.
 * Bunun yerine donanım + tarayıcı imzasından (ekran, CPU çekirdek, dil, saat dilimi, WebGL GPU)
 * üretilen cihaz parmak izi + localStorage + cookie ile aynı cihaz 24 saat boyunca tekil sayılır.
 */

const DAY_MS = 24 * 60 * 60 * 1000;
const BOT_UA_PATTERN =
  /bot|crawl|spider|slurp|mediapartners|headless|phantom|puppeteer|playwright|selenium|webdriver|lighthouse|pagespeed|gtmetrix|pingdom|uptime|curl|wget|python|scrapy|httpclient|axios|node-fetch|go-http|java\/|facebookexternalhit|twitterbot|whatsapp|telegrambot|discordbot|bingpreview|yandex|baidu|ahrefs|semrush|mj12bot|dotbot/i;

const PAGE_LOADED_AT = typeof performance !== 'undefined' ? Date.now() : 0;

function fnv1aHash(str: string): string {
  let h = 0x811c9dc5;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return (h >>> 0).toString(36);
}

function getWebGLRenderer(): string {
  try {
    const canvas = document.createElement('canvas');
    const gl =
      (canvas.getContext('webgl') as WebGLRenderingContext | null) ||
      (canvas.getContext('experimental-webgl') as WebGLRenderingContext | null);
    if (!gl) return '';
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    if (!ext) return '';
    return String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) || '');
  } catch {
    return '';
  }
}

/**
 * Bilinen botları, headless tarayıcıları ve sahte/görünmez sekmeleri engeller.
 */
export function isLikelyBot(): boolean {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') return true;

  // 1. Otomasyon / WebDriver kontrolü (Puppeteer, Playwright, Selenium)
  if (navigator.webdriver === true) return true;

  // 2. Bilinen bot/crawler User-Agent kontrolü
  const ua = navigator.userAgent || '';
  if (!ua || ua.length < 20 || BOT_UA_PATTERN.test(ua)) return true;

  // 3. Headless / geçersiz pencere veya ekran boyutları
  if (window.screen && (window.screen.width < 100 || window.screen.height < 100)) return true;
  if (window.innerWidth === 0 && window.innerHeight === 0) return true;

  // 4. Dil listesi olmayan sahte istemciler
  if (!navigator.languages || navigator.languages.length === 0) return true;

  // 5. Arka planda gizli açılmış veya prerender sekmeleri sayma
  if (typeof document !== 'undefined' && document.visibilityState === 'hidden') return true;

  return false;
}

/**
 * Cihaza özgü kararlı parmak izi üretir (MAC adresinin tarayıcı tarafındaki karşılığı).
 */
export function getDeviceFingerprint(): string {
  if (typeof window === 'undefined') return 'server';
  const parts = [
    navigator.platform || '',
    navigator.language || '',
    String(navigator.hardwareConcurrency || 0),
    String((navigator as Navigator & { deviceMemory?: number }).deviceMemory || 0),
    `${window.screen?.width || 0}x${window.screen?.height || 0}x${window.screen?.colorDepth || 0}`,
    Intl.DateTimeFormat().resolvedOptions().timeZone || '',
    getWebGLRenderer(),
  ].join('|');

  return `dev_${fnv1aHash(parts)}`;
}

function readCookie(name: string): string {
  try {
    const match = document.cookie.match(new RegExp(`(?:^|; )${name}=([^;]*)`));
    return match ? decodeURIComponent(match[1]) : '';
  } catch {
    return '';
  }
}

function writeCookie(name: string, value: string, maxAgeSeconds: number) {
  try {
    document.cookie = `${name}=${encodeURIComponent(value)}; path=/; max-age=${maxAgeSeconds}; SameSite=Lax`;
  } catch {
    // ignore
  }
}

/**
 * Belirli bir eylemin (visit / click) aynı cihaz için son 24 saatte sayılıp sayılmadığını kontrol eder.
 * Eğer 24 saat dolmadıysa false döner (tekrar sayılmaz); dolduysa mühürler ve true döner.
 */
export function claim24HourAction(action: 'visit' | 'click'): boolean {
  if (typeof window === 'undefined') return false;
  if (isLikelyBot()) return false;

  // Sayfa açılır açılmaz (0.8 sn'den kısa sürede) gelen otomatik tıklamaları reddet
  if (action === 'click' && PAGE_LOADED_AT > 0 && Date.now() - PAGE_LOADED_AT < 800) {
    return false;
  }

  const fp = getDeviceFingerprint();
  const storageKey = `fp24_${action}_${fp}`;
  const cookieKey = `fp24_${action}`;
  const now = Date.now();

  try {
    const lsRaw = Number(localStorage.getItem(storageKey) || '0');
    const ckRaw = Number(readCookie(cookieKey) || '0');
    const lastTs = Math.max(
      Number.isFinite(lsRaw) ? lsRaw : 0,
      Number.isFinite(ckRaw) ? ckRaw : 0
    );

    if (lastTs > 0 && now - lastTs < DAY_MS) {
      return false; // Bu cihaz son 24 saat içinde zaten sayıldı
    }

    localStorage.setItem(storageKey, String(now));
    writeCookie(cookieKey, String(now), 86400);
    return true;
  } catch {
    return false;
  }
}
