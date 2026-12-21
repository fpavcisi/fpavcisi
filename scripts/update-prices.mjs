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

async function sendTelegramMessage(text) {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;
  if (!token || !chatId) return;

  const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      chat_id: chatId,
      text,
      parse_mode: 'HTML',
      disable_web_page_preview: false,
    }),
  });

  if (!res.ok) {
    console.error('[Telegram] Mesaj gönderilemedi:', await res.text());
  } else {
    console.log('[Telegram] Fırsat bildirimi gönderildi.');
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

  // Gerçek fiyat düşüşü veya %10+ piyasa altı fırsat varsa Telegram'a bildir
  if (process.env.TELEGRAM_BOT_TOKEN && process.env.TELEGRAM_CHAT_ID) {
    const topDrop = priceDrops.sort((a, b) => b.dropPct - a.dropPct)[0];
    if (topDrop && topDrop.dropPct >= 3) {
      const msg = [
        `📉 <b>F/P Avcısı Fiyat Düşüşü (-%${topDrop.dropPct})</b>`,
        ``,
        `📦 <b>${topDrop.product.name}</b>`,
        `💰 Yeni En Ucuz: <b>${topDrop.best.price.toLocaleString('tr-TR')} TL</b> (${topDrop.best.store})`,
        `📊 Önceki Fiyat: <s>${topDrop.oldPrice.toLocaleString('tr-TR')} TL</s>`,
        ``,
        `🔗 Ürüne git: https://fpavcisi.com/urun/${topDrop.product.slug}/`,
      ].join('\n');
      await sendTelegramMessage(msg);
    } else {
      const hotDeals = products
        .map((product) => {
          const best = getCheapestOffer(product.offers);
          const discountPct = Math.round(((product.marketAvgPrice - best.price) / product.marketAvgPrice) * 100);
          return { product, best, discountPct };
        })
        .filter((d) => d.discountPct >= DEAL_THRESHOLD_PERCENT)
        .sort((a, b) => b.discountPct - a.discountPct);

      if (hotDeals.length > 0 && updated > 0) {
        const top = hotDeals[0];
        const msg = [
          `🔥 <b>F/P Avcısı Süper Fırsat (-%${top.discountPct})</b>`,
          ``,
          `📦 <b>${top.product.name}</b>`,
          `💰 En Ucuz: <b>${top.best.price.toLocaleString('tr-TR')} TL</b> (${top.best.store})`,
          `📊 Piyasa Ortalaması: <s>${top.product.marketAvgPrice.toLocaleString('tr-TR')} TL</s>`,
          ``,
          `🔗 Tüm mağazaları kıyasla: https://fpavcisi.com/urun/${top.product.slug}/`,
        ].join('\n');
        await sendTelegramMessage(msg);
      }
    }
  }
}

main().catch((err) => {
  console.error('Fiyat tarama botu hatası:', err);
  process.exit(1);
});
