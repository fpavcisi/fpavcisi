/**
 * fpavcisi.com — 6 Saatlik Otomatik Ürün & Fiyat Tarama Botu
 *
 * - src/data/products.json içindeki doğrudan ürün sayfalarını tarar
 * - Öncelik sırasıyla JSON-LD (Schema.org Product), Meta/OpenGraph ve mağaza fiyat desenlerini okur
 * - Hatalı / taksit fiyatlarını engellemek için fiyat tutarlılık filtresi uygular
 * - Cloudflare/WAF engelleyen (403/503) sitelerde mevcut fiyatı bozmaz, güvenli şekilde atlar
 * - Fiyat geçmişini (priceHistory) günlük olarak günceller
 * - %10+ piyasa altı fırsatları (ayarlıysa) Telegram kanalına bildirir
 */

import fs from 'node:fs';
import path from 'node:path';

const PRODUCTS_PATH = path.resolve(process.cwd(), 'src/data/products.json');
const TELEGRAM_HISTORY_PATH = path.resolve(process.cwd(), 'src/data/telegram-history.json');

const CATEGORY_ORDER = [
  { id: 'gpu', label: 'Ekran Kartı' },
  { id: 'cpu', label: 'İşlemci' },
  { id: 'prebuilt', label: 'Hazır Sistem' },
  { id: 'laptop', label: 'Gaming Laptop' },
  { id: 'monitor', label: 'Monitör' },
  { id: 'motherboard', label: 'Anakart' },
  { id: 'ram', label: 'RAM' },
  { id: 'ssd', label: 'SSD' },
  { id: 'psu', label: 'Güç Kaynağı' },
  { id: 'case', label: 'Bilgisayar Kasası' },
  { id: 'cooler', label: 'Soğutucu' },
  { id: 'keyboard', label: 'Klavye' },
  { id: 'mouse', label: 'Mouse' },
  { id: 'headset', label: 'Kulaklık' },
];

function getCategoryLabel(catId) {
  return CATEGORY_ORDER.find((c) => c.id === catId)?.label || 'Donanım';
}

function getTurkeyDaySeed() {
  return Math.floor((Date.now() + 3 * 60 * 60 * 1000) / 86_400_000);
}

function getTurkeyDateKey(ms = Date.now()) {
  const tr = new Date(ms + 3 * 60 * 60 * 1000);
  return tr.toISOString().slice(0, 10);
}

function loadTelegramHistory() {
  try {
    if (!fs.existsSync(TELEGRAM_HISTORY_PATH)) return [];
    const parsed = JSON.parse(fs.readFileSync(TELEGRAM_HISTORY_PATH, 'utf8'));
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveTelegramHistory(entries) {
  const trimmed = entries.slice(-80);
  fs.writeFileSync(TELEGRAM_HISTORY_PATH, JSON.stringify(trimmed, null, 2) + '\n', 'utf8');
}

function buildDailyDeals(products) {
  const daySeed = getTurkeyDaySeed();
  const list = [];
  for (let catIdx = 0; catIdx < CATEGORY_ORDER.length; catIdx++) {
    const cat = CATEGORY_ORDER[catIdx];
    const inCat = products
      .filter((p) => {
        if (p.category !== cat.id) return false;
        const valid = p.offers.filter((o) => o.inStock && o.verified && o.price > 0);
        return valid.length > 0;
      })
      .sort((a, b) => {
        const ba = getCheapestOffer(a.offers.filter((o) => o.inStock && o.verified && o.price > 0))?.price ?? Infinity;
        const bb = getCheapestOffer(b.offers.filter((o) => o.inStock && o.verified && o.price > 0))?.price ?? Infinity;
        return ba - bb;
      });
    if (inCat.length > 0) {
      const pool = inCat.slice(0, Math.min(12, inCat.length));
      const pickIdx = (daySeed + catIdx * 3) % pool.length;
      list.push(pool[pickIdx]);
    }
  }
  return list;
}
const DEAL_THRESHOLD_PERCENT = 10;
const REQUEST_TIMEOUT_MS = 12000;
const DELAY_BETWEEN_REQUESTS_MS = 900;

const TR_MONTHS = ['Oca', 'Şub', 'Mar', 'Nis', 'May', 'Haz', 'Tem', 'Ağu', 'Eyl', 'Eki', 'Kas', 'Ara'];

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function getIstanbulIsoNow() {
  const now = new Date();
  const tr = new Date(now.getTime() + 3 * 60 * 60 * 1000);
  return tr.toISOString().replace('Z', '+03:00').slice(0, 19) + '+03:00';
}

function getTodayTrLabel() {
  const now = new Date();
  const tr = new Date(now.getTime() + 3 * 60 * 60 * 1000);
  const day = String(tr.getUTCDate()).padStart(2, '0');
  const mon = TR_MONTHS[tr.getUTCMonth()];
  return `${day} ${mon}`;
}

/**
 * Arama veya kategori sayfası olan URL'leri atla; yalnızca doğrudan ürün sayfalarını tara.
 */
function isDirectProductUrl(url) {
  if (!url || !url.startsWith('https://')) return false;
  const nonProductPatterns = [
    /hepsiburada\.com\/ara\?/i,
    /amazon\.com\.tr\/s\?/i,
    /trendyol\.com\/sr\?/i,
    /gaming\.gen\.tr\/\?s=/i,
    /gaming\.gen\.tr\/kategori\//i,
    /sinerji\.gen\.tr\/arama/i,
    /incehesap\.com\/q\//i,
    /incehesap\.com\/hazir-sistemler-fiyatlari\/?$/i,
    /vatanbilgisayar\.com\/arama\//i,
    /itopya\.com\/[a-z-]+_k\d+\/?$/i,
    /tebilon\.com\/ekran-karti\/?$/i,
  ];
  return !nonProductPatterns.some((re) => re.test(url));
}

/**
 * Türk Lirası ve uluslararası fiyat metinlerini tam sayı TL'ye çevirir.
 * Örn: "12.799,00" -> 12799, "12799.90" -> 12800, "12,799" -> 12799
 */
function parsePriceNumber(raw) {
  if (typeof raw === 'number' && Number.isFinite(raw)) {
    return Math.round(raw);
  }
  if (typeof raw !== 'string') return null;

  let s = raw.replace(/[^\d.,]/g, '').trim();
  if (!s) return null;

  // Hem nokta hem virgül varsa son ayırıcı ondalıktır
  if (s.includes('.') && s.includes(',')) {
    if (s.lastIndexOf(',') > s.lastIndexOf('.')) {
      // TR format: 12.799,90
      s = s.replace(/\./g, '').replace(',', '.');
    } else {
      // US format: 12,799.90
      s = s.replace(/,/g, '');
    }
  } else if (s.includes(',')) {
    const parts = s.split(',');
    if (parts[parts.length - 1].length === 2) {
      s = s.replace(',', '.');
    } else {
      s = s.replace(/,/g, '');
    }
  } else if (s.includes('.')) {
    const parts = s.split('.');
    if (parts[parts.length - 1].length === 3) {
      // Binlik ayırıcı: 12.799
      s = s.replace(/\./g, '');
    }
  }

  const num = Number.parseFloat(s);
  if (!Number.isFinite(num) || num <= 0) return null;
  return Math.round(num);
}

/**
 * HTML içindeki JSON-LD bloklarından Product fiyatını ve stok durumunu çıkarır.
 */
function extractFromJsonLd(html) {
  const regex = /<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi;
  let match;

  while ((match = regex.exec(html)) !== null) {
    const rawJson = match[1].trim();
    if (!rawJson) continue;

    let parsed;
    try {
      parsed = JSON.parse(rawJson);
    } catch {
      continue;
    }

    const nodes = [];
    const collect = (obj) => {
      if (!obj || typeof obj !== 'object') return;
      if (Array.isArray(obj)) {
        obj.forEach(collect);
        return;
      }
      nodes.push(obj);
      if (Array.isArray(obj['@graph'])) obj['@graph'].forEach(collect);
    };
    collect(parsed);

    for (const node of nodes) {
      const type = Array.isArray(node['@type']) ? node['@type'].join(',') : String(node['@type'] || '');
      if (!/Product/i.test(type)) continue;

      const offersRaw = node.offers;
      if (!offersRaw) continue;
      const offerList = Array.isArray(offersRaw) ? offersRaw : [offersRaw];

      for (const off of offerList) {
        if (!off || typeof off !== 'object') continue;
        const price =
          parsePriceNumber(off.price) ??
          parsePriceNumber(off.lowPrice) ??
          parsePriceNumber(off.priceSpecification?.price);

        if (price && price >= 500) {
          const avail = String(off.availability || '');
          const inStock = avail ? !/OutOfStock|Discontinued|SoldOut/i.test(avail) : true;
          return { price, inStock, source: 'json-ld' };
        }
      }
    }
  }

  return null;
}

/**
 * OpenGraph / itemprop meta etiketlerinden fiyat çıkarır.
 */
function extractFromMeta(html) {
  const patterns = [
    /<meta[^>]+property=["']product:price:amount["'][^>]+content=["']([^"']+)["']/i,
    /<meta[^>]+content=["']([^"']+)["'][^>]+property=["']product:price:amount["']/i,
    /<meta[^>]+property=["']og:price:amount["'][^>]+content=["']([^"']+)["']/i,
    /<meta[^>]+itemprop=["']price["'][^>]+content=["']([^"']+)["']/i,
    /<meta[^>]+content=["']([^"']+)["'][^>]+itemprop=["']price["']/i,
    /data-price=["']([^"']+)["']/i,
  ];

  for (const re of patterns) {
    const m = html.match(re);
    if (m && m[1]) {
      const price = parsePriceNumber(m[1]);
      if (price && price >= 500) {
        return { price, inStock: true, source: 'meta' };
      }
    }
  }

  return null;
}

function extractImageFromHtml(html, baseUrl) {
  const metaPatterns = [
    /<meta[^>]+property=["']og:image["'][^>]+content=["']([^"']+)["']/i,
    /<meta[^>]+content=["']([^"']+)["'][^>]+property=["']og:image["']/i,
    /<meta[^>]+name=["']twitter:image["'][^>]+content=["']([^"']+)["']/i,
    /<meta[^>]+content=["']([^"']+)["'][^>]+name=["']twitter:image["']/i,
  ];
  for (const re of metaPatterns) {
    const m = html.match(re);
    if (m && m[1]) {
      const raw = m[1].trim();
      if (/^https?:\/\//i.test(raw) && !/logo|favicon|placeholder/i.test(raw)) return raw;
      if (raw.startsWith('//')) return `https:${raw}`;
      if (raw.startsWith('/') && baseUrl) {
        try {
          return new URL(raw, baseUrl).href;
        } catch {}
      }
    }
  }
  const ldImg = html.match(/"image"\s*:\s*(?:\[\s*)?"(https?:\/\/[^"]+)"/i);
  if (ldImg && ldImg[1] && !/logo|favicon|placeholder/i.test(ldImg[1])) {
    return ldImg[1];
  }
  return null;
}

/**
 * Sayfayı çekip fiyatı ayrıştırır.
 */
async function fetchLivePrice(url, currentPrice) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const res = await fetch(url, {
      method: 'GET',
      redirect: 'follow',
      signal: controller.signal,
      headers: {
        'User-Agent':
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
        Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
        'Accept-Language': 'tr-TR,tr;q=0.9,en-US;q=0.8,en;q=0.7',
        'Cache-Control': 'no-cache',
      },
    });

    if (!res.ok) {
      return { status: 'http-error', code: res.status };
    }

    const html = await res.text();
    const extracted = extractFromJsonLd(html) || extractFromMeta(html);

    if (!extracted) {
      return { status: 'not-found' };
    }

    // Fiyat tutarlılık koruması: taksit veya hatalı çok küçük parse'ları (< %25 veya < 500 TL) reddet
    if (currentPrice > 0) {
      const ratio = extracted.price / currentPrice;
      if (ratio < 0.25 || extracted.price > 250000) {
        return {
          status: 'sanity-rejected',
          parsedPrice: extracted.price,
          currentPrice,
        };
      }
    }

    return {
      status: 'ok',
      price: extracted.price,
      inStock: extracted.inStock,
      source: extracted.source,
      image: extractImageFromHtml(html, url),
    };
  } catch (err) {
    return { status: 'network-error', message: err.name === 'AbortError' ? 'timeout' : err.message };
  } finally {
    clearTimeout(timer);
  }
}

function getCheapestOffer(offers) {
  const inStock = offers.filter((o) => o.inStock);
  const pool = inStock.length > 0 ? inStock : offers;
  return [...pool].sort((a, b) => a.price - b.price)[0];
}

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

async function verifyBeforeTelegram(product, best, freshlyVerifiedUrls) {
  if (!product || !best || !best.url || !best.inStock || !best.verified) return false;

  // 1. Mağaza ürün sayfasında ANLIK son fiyat + stok kontrolü
  const live = await fetchLivePrice(best.url, best.price);
  if (live.status !== 'ok' || !live.inStock) {
    console.warn(`[Telegram Koruması] Atlandı (canlı doğrulanamadı/stok dışı): ${product.name} (${best.store})`);
    return false;
  }

  if (live.image && (!product.image || !product.image.startsWith('http'))) {
    product.image = live.image;
  }

  // 2. Sitemizdeki fiyatla birebir eşleşme kontrolü (en fazla 1 TL yuvarlama farkı)
  if (Math.abs(live.price - best.price) > 1) {
    console.warn(
      `[Telegram Koruması] Fiyat uyuşmazlığı! Site: ${best.price} TL, Mağaza: ${live.price} TL -> ${product.name} atlandı.`
    );
    return false;
  }

  // 3. Bu taramada da doğrulandığından emin ol
  if (freshlyVerifiedUrls.size > 0 && !freshlyVerifiedUrls.has(best.url)) {
    console.warn(`[Telegram Koruması] Taze doğrulanmayan teklif atlandı: ${product.name}`);
    return false;
  }

  console.log(`[Telegram Koruması] Fiyat %100 doğrulandı: ${product.name} -> ${best.price} TL (${best.store})`);
  return true;
}

async function sendTelegramPhotoMultipart({ token, chatId, buffer, filename, mimeType, caption, replyMarkup }) {
  const form = new FormData();
  form.append('chat_id', String(chatId));
  form.append('caption', caption);
  form.append('parse_mode', 'HTML');
  form.append('reply_markup', JSON.stringify(replyMarkup));
  form.append('photo', new Blob([buffer], { type: mimeType || 'image/jpeg' }), filename || 'product.jpg');

  const res = await fetch(`https://api.telegram.org/bot${token}/sendPhoto`, {
    method: 'POST',
    body: form,
  });
  return res;
}

async function sendTelegramProductPost({ product, best, header, extraLine }) {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;
  if (!token || !chatId || !product || !best) return;

  const productUrl = `https://fpavcisi.com/urun/${product.slug}/`;
  const caption = [
    header,
    ``,
    `📦 <b>${escapeHtml(product.name)}</b>`,
    `💰 En Ucuz Fiyat: <b>${best.price.toLocaleString('tr-TR')} TL</b>`,
    `🏪 Mağaza: <b>${escapeHtml(best.store)}</b> (${product.offers.filter((o) => o.inStock && o.verified).length} satıcı kıyaslandı)`,
    ...(extraLine ? [extraLine] : []),
    ``,
    `👉 ${productUrl}`,
  ].join('\n');

  const replyMarkup = {
    inline_keyboard: [[{ text: '🛒 Fırsatı İncele & Mağazaları Gör', url: productUrl }]],
  };

  // 1. Önce ürün görselini sunucudan indirip doğrudan binary (multipart) olarak Telegram'a yükle (CDN/hotlink engelini aşar)
  if (product.image && product.image.startsWith('http')) {
    try {
      let referer = 'https://fpavcisi.com/';
      try {
        referer = new URL(best.url).origin + '/';
      } catch {}
      const imgRes = await fetch(product.image, {
        redirect: 'follow',
        headers: {
          'User-Agent':
            'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
          Accept: 'image/jpeg,image/png,image/*;q=0.8',
          Referer: referer,
        },
      });
      if (imgRes.ok) {
        const mimeType = (imgRes.headers.get('content-type') || 'image/jpeg').split(';')[0].trim();
        const arrayBuf = await imgRes.arrayBuffer();
        if (arrayBuf.byteLength > 1500 && mimeType.startsWith('image/') && !mimeType.includes('svg')) {
          const ext = mimeType.includes('png') ? 'png' : mimeType.includes('webp') ? 'webp' : 'jpg';
          const upRes = await sendTelegramPhotoMultipart({
            token,
            chatId,
            buffer: Buffer.from(arrayBuf),
            filename: `${product.slug || 'product'}.${ext}`,
            mimeType,
            caption,
            replyMarkup,
          });
          if (upRes.ok) {
            console.log(`[Telegram] Görselli ürün gönderisi (multipart) paylaşıldı: ${product.name}`);
            return;
          }
          console.warn('[Telegram] Multipart sendPhoto başarısız:', await upRes.text());
        }
      }
    } catch (err) {
      console.warn('[Telegram] Ürün görseli indirilemedi:', err.message);
    }

    // 2. Doğrudan URL ile sendPhoto dene
    const photoRes = await fetch(`https://api.telegram.org/bot${token}/sendPhoto`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: chatId,
        photo: product.image,
        caption,
        parse_mode: 'HTML',
        reply_markup: replyMarkup,
      }),
    });

    if (photoRes.ok) {
      console.log(`[Telegram] Görselli ürün gönderisi (URL) paylaşıldı: ${product.name}`);
      return;
    }
    console.warn('[Telegram] URL sendPhoto başarısız, marka görseline düşülüyor:', await photoRes.text());
  }

  // 3. Hiçbir gönderi resimsiz gitmesin: yerel F/P Avcısı kapak görseliyle sendPhoto gönder
  const fallbackImgPath = path.join(process.cwd(), 'public', 'og-image.jpg');
  if (fs.existsSync(fallbackImgPath)) {
    const fallbackRes = await sendTelegramPhotoMultipart({
      token,
      chatId,
      buffer: fs.readFileSync(fallbackImgPath),
      filename: 'fpavcisi.jpg',
      mimeType: 'image/jpeg',
      caption,
      replyMarkup,
    });
    if (fallbackRes.ok) {
      console.log(`[Telegram] Marka görselli ürün gönderisi paylaşıldı: ${product.name}`);
      return;
    }
    console.error('[Telegram] Fallback sendPhoto başarısız:', await fallbackRes.text());
  }
}

async function main() {
  const raw = fs.readFileSync(PRODUCTS_PATH, 'utf8');
  const products = JSON.parse(raw);

  const nowIso = getIstanbulIsoNow();
  const todayLabel = getTodayTrLabel();

  let scanned = 0;
  let updated = 0;
  let unchanged = 0;
  let skipped = 0;
  let blocked = 0;
  let anyFileChange = false;

  const priceDrops = [];
  const freshlyVerifiedUrls = new Set();

  for (const product of products) {
    const prevBest = getCheapestOffer(product.offers)?.price ?? 0;

    for (const offer of product.offers) {
      if (!isDirectProductUrl(offer.url)) {
        skipped++;
        continue;
      }

      scanned++;
      const result = await fetchLivePrice(offer.url, offer.price);

      if (result.status === 'ok') {
        const oldPrice = offer.price;
        offer.verified = true;
        offer.updatedAt = nowIso;
        if (result.image && (!product.image || !product.image.startsWith('http'))) {
          product.image = result.image;
          anyFileChange = true;
        }
        if (result.inStock) {
          freshlyVerifiedUrls.add(offer.url);
        }
        if (result.price !== oldPrice || result.inStock !== offer.inStock) {
          offer.price = result.price;
          offer.inStock = result.inStock;
          updated++;
          anyFileChange = true;
          console.log(
            `[GÜNCELLENDİ] ${product.name} | ${offer.store}: ${oldPrice} TL -> ${result.price} TL (${result.source}, stok: ${result.inStock})`
          );
        } else {
          unchanged++;
          anyFileChange = true;
          console.log(`[DOĞRULANDI] ${product.name} | ${offer.store}: ${oldPrice} TL (${result.source})`);
        }
      } else if (result.status === 'http-error' && result.code === 404) {
        if (offer.inStock || offer.verified) {
          offer.inStock = false;
          offer.verified = false;
          offer.updatedAt = nowIso;
          updated++;
          anyFileChange = true;
          console.log(`[STOK DIŞI / 404] ${product.name} | ${offer.store} kaldırıldı (inStock=false)`);
        }
      } else if (result.status === 'http-error' && (result.code === 403 || result.code === 429 || result.code === 503)) {
        blocked++;
        // 48 saatten uzun süredir canlı doğrulanamayan teklifleri bayat fiyat riskine karşı gizle
        if (offer.verified && offer.updatedAt) {
          const ageHours = (Date.now() - new Date(offer.updatedAt).getTime()) / (1000 * 60 * 60);
          if (Number.isFinite(ageHours) && ageHours > 48) {
            offer.verified = false;
            anyFileChange = true;
            console.log(`[BAYAT FİYAT GİZLENDİ >48s] ${offer.store} | ${offer.url}`);
          }
        }
        console.log(`[WAF/BOT KORUMASI ${result.code}] ${offer.store} | ${offer.url}`);
      } else {
        console.log(`[ATLANDI: ${result.status}] ${offer.store} | ${offer.url}`, result.parsedPrice ?? result.code ?? result.message ?? '');
      }

      await sleep(DELAY_BETWEEN_REQUESTS_MS);
    }

    // En ucuz stoktaki fiyat değiştiyse priceHistory ve marketAvgPrice'ı güncelle
    const inStockOffers = product.offers.filter((o) => o.inStock && o.price > 0);
    const newBestOffer = inStockOffers.sort((a, b) => a.price - b.price)[0];
    if (newBestOffer && newBestOffer.price > 0) {
      const avgInStock = Math.round(
        inStockOffers.reduce((sum, o) => sum + o.price, 0) / inStockOffers.length
      );
      if (avgInStock > product.marketAvgPrice) {
        product.marketAvgPrice = avgInStock;
        anyFileChange = true;
      }

      const history = Array.isArray(product.priceHistory) ? product.priceHistory : [];
      const lastPoint = history[history.length - 1];

      if (newBestOffer.price !== prevBest) {
        if (lastPoint && lastPoint.date === todayLabel) {
          lastPoint.minPrice = newBestOffer.price;
        } else {
          history.push({ date: todayLabel, minPrice: newBestOffer.price });
          if (history.length > 14) history.shift();
        }
        product.priceHistory = history;
        anyFileChange = true;

        if (newBestOffer.price < prevBest) {
          priceDrops.push({
            product,
            best: newBestOffer,
            oldPrice: prevBest,
            dropPct: Math.round(((prevBest - newBestOffer.price) / prevBest) * 100),
          });
        }
      }
    }
  }

  if (anyFileChange) {
    fs.writeFileSync(PRODUCTS_PATH, JSON.stringify(products, null, 2) + '\n', 'utf8');
    console.log(`\nproducts.json güncellendi (${updated} teklif değişti).`);
  } else {
    console.log('\nFiyatlarda değişiklik yok; products.json korundu.');
  }

  console.log(
    `Özet => Taranan: ${scanned} | Güncellenen: ${updated} | Aynı: ${unchanged} | WAF/403: ${blocked} | Arama/Kategori Atlanan: ${skipped}`
  );

  // Her 6 saatlik taramada "Günün Fırsat Ürünleri"nden farklı kategoride, son 7 günde paylaşılmamış
  // ve anlık mağaza & site fiyatı %100 doğrulanan görselli 1 ürün paylaş
  if (process.env.TELEGRAM_BOT_TOKEN && process.env.TELEGRAM_CHAT_ID) {
    const history = loadTelegramHistory();
    const sevenDaysMs = 7 * 24 * 60 * 60 * 1000;
    const recentSlugs = new Set(
      history
        .filter((h) => h.slug && h.postedAt && Date.now() - new Date(h.postedAt).getTime() < sevenDaysMs)
        .map((h) => h.slug)
    );
    const todayKey = getTurkeyDateKey();
    const todayCategories = new Set(
      history
        .filter((h) => h.category && h.postedAt && getTurkeyDateKey(new Date(h.postedAt).getTime()) === todayKey)
        .map((h) => h.category)
    );
    const lastCategory = history.length > 0 ? history[history.length - 1].category : null;

    let sent = false;

    // 1. Öncelik: Ana sayfadaki "Günün Fırsat Ürünleri" (her kategoriden günün en uygun ürünü)
    const dailyDeals = buildDailyDeals(products);
    const slotOffset = Math.floor((Date.now() + 3 * 60 * 60 * 1000) / (6 * 60 * 60 * 1000));
    const rotatedDaily = dailyDeals.length > 0
      ? dailyDeals.map((_, i) => dailyDeals[(slotOffset + i) % dailyDeals.length])
      : [];

    // Bugün henüz paylaşılmamış kategorileri öne al, son 7 günde paylaşılan ürünleri kesinlikle ele
    const prioritizedDaily = [
      ...rotatedDaily.filter((p) => !recentSlugs.has(p.slug) && !todayCategories.has(p.category) && p.category !== lastCategory),
      ...rotatedDaily.filter((p) => !recentSlugs.has(p.slug) && (todayCategories.has(p.category) || p.category === lastCategory)),
    ];

    for (const picked of prioritizedDaily) {
      const validOffers = picked.offers
        .filter((o) => o.inStock && o.verified && o.price > 0)
        .sort((a, b) => a.price - b.price);
      const best = validOffers[0];
      if (!best) continue;
      const highest = validOffers[validOffers.length - 1];
      const diff = highest ? highest.price - best.price : 0;

      const ok = await verifyBeforeTelegram(picked, best, freshlyVerifiedUrls);
      if (!ok) continue;

      const dropInfo = priceDrops.find((d) => d.product.slug === picked.slug && d.dropPct >= 3);
      const catLabel = getCategoryLabel(picked.category);
      await sendTelegramProductPost({
        product: picked,
        best,
        header: dropInfo
          ? `🔥 <b>Günün Fırsat Ürünü (${catLabel}) — -%${dropInfo.dropPct} İndirim!</b>`
          : `🔥 <b>Günün Fırsat Ürünü — ${catLabel}</b>`,
        extraLine: dropInfo
          ? `📊 Önceki Fiyat: <s>${dropInfo.oldPrice.toLocaleString('tr-TR')} TL</s>`
          : diff > 0
            ? `💸 Mağazalar arası fiyat farkı: <b>${diff.toLocaleString('tr-TR')} TL tasarruf</b>`
            : undefined,
      });

      history.push({
        slug: picked.slug,
        category: picked.category,
        price: best.price,
        postedAt: new Date().toISOString(),
      });
      saveTelegramHistory(history);
      sent = true;
      break;
    }

    // 2. Yedek: Günün fırsat ürünlerinden canlı doğrulanabilen kalmazsa son 7 günde paylaşılmamış diğer F/P ürünleri
    if (!sent) {
      const fallbackPool = products
        .filter((p) => {
          if (recentSlugs.has(p.slug)) return false;
          const valid = p.offers.filter((o) => o.inStock && o.verified && o.price > 0);
          return p.image && valid.length >= 1 && valid.some((o) => freshlyVerifiedUrls.has(o.url));
        })
        .sort((a, b) => {
          const catA = todayCategories.has(a.category) ? 1 : 0;
          const catB = todayCategories.has(b.category) ? 1 : 0;
          if (catA !== catB) return catA - catB;
          return b.fpScore - a.fpScore || a.slug.localeCompare(b.slug);
        });

      for (const picked of fallbackPool.slice(0, 15)) {
        const validOffers = picked.offers
          .filter((o) => o.inStock && o.verified && o.price > 0)
          .sort((a, b) => a.price - b.price);
        const best = validOffers[0];
        if (!best) continue;
        const highest = validOffers[validOffers.length - 1];
        const diff = highest ? highest.price - best.price : 0;

        const ok = await verifyBeforeTelegram(picked, best, freshlyVerifiedUrls);
        if (!ok) continue;

        const catLabel = getCategoryLabel(picked.category);
        await sendTelegramProductPost({
          product: picked,
          best,
          header: `🔥 <b>Günün Öne Çıkan Fırsatı — ${catLabel}</b>`,
          extraLine:
            diff > 0
              ? `💸 Mağazalar arası fiyat farkı: <b>${diff.toLocaleString('tr-TR')} TL tasarruf</b>`
              : undefined,
        });

        history.push({
          slug: picked.slug,
          category: picked.category,
          price: best.price,
          postedAt: new Date().toISOString(),
        });
        saveTelegramHistory(history);
        sent = true;
        break;
      }
    }

    if (!sent) {
      console.log('[Telegram Koruması] Tekrarsız ve canlı fiyatı %100 doğrulanabilen aday bulunamadı; paylaşım atlandı.');
    }
  }
}

main().catch((err) => {
  console.error('Fiyat tarama botu hatası:', err);
  process.exit(1);
});
