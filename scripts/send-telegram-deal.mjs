import fs from 'node:fs';
import path from 'node:path';

const PRODUCTS_PATH = path.join(process.cwd(), 'src', 'data', 'products.json');
const TELEGRAM_HISTORY_PATH = path.join(process.cwd(), 'src', 'data', 'telegram-history.json');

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
  return new Date(ms + 3 * 60 * 60 * 1000).toISOString().slice(0, 10);
}

function loadHistory() {
  try {
    if (!fs.existsSync(TELEGRAM_HISTORY_PATH)) return [];
    const parsed = JSON.parse(fs.readFileSync(TELEGRAM_HISTORY_PATH, 'utf8'));
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveHistory(entries) {
  fs.writeFileSync(TELEGRAM_HISTORY_PATH, JSON.stringify(entries.slice(-80), null, 2) + '\n', 'utf8');
}

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function extractImageFromHtml(html, baseUrl) {
  const metaPatterns = [
    /<meta[^>]+property=["']og:image["'][^>]+content=["']([^"']+)["']/i,
    /<meta[^>]+content=["']([^"']+)["'][^>]+property=["']og:image["']/i,
    /<meta[^>]+name=["']twitter:image["'][^>]+content=["']([^"']+)["']/i,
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
  if (ldImg && ldImg[1] && !/logo|favicon|placeholder/i.test(ldImg[1])) return ldImg[1];
  return null;
}

async function sendPhotoMultipart({ token, chatId, buffer, filename, mimeType, caption, replyMarkup }) {
  const form = new FormData();
  form.append('chat_id', String(chatId));
  form.append('caption', caption);
  form.append('parse_mode', 'HTML');
  form.append('reply_markup', JSON.stringify(replyMarkup));
  form.append('photo', new Blob([buffer], { type: mimeType || 'image/jpeg' }), filename || 'product.jpg');
  return fetch(`https://api.telegram.org/bot${token}/sendPhoto`, { method: 'POST', body: form });
}

function buildDailyDeals(products) {
  const daySeed = getTurkeyDaySeed();
  const list = [];
  for (let catIdx = 0; catIdx < CATEGORY_ORDER.length; catIdx++) {
    const cat = CATEGORY_ORDER[catIdx];
    const inCat = products
      .filter((p) => p.category === cat.id && p.offers.some((o) => o.inStock && o.verified && o.price > 0))
      .sort((a, b) => {
        const ba = Math.min(...a.offers.filter((o) => o.inStock && o.verified && o.price > 0).map((o) => o.price));
        const bb = Math.min(...b.offers.filter((o) => o.inStock && o.verified && o.price > 0).map((o) => o.price));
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

async function main() {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;
  if (!token || !chatId) {
    console.error('TELEGRAM_BOT_TOKEN veya TELEGRAM_CHAT_ID eksik.');
    process.exit(1);
  }

  const products = JSON.parse(fs.readFileSync(PRODUCTS_PATH, 'utf8'));
  const history = loadHistory();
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

  const targetSlug = (process.env.PRODUCT_SLUG || '').trim();
  let picked = targetSlug ? products.find((p) => p.slug === targetSlug) : null;

  if (!picked) {
    const dailyDeals = buildDailyDeals(products);
    const slotOffset = Math.floor((Date.now() + 3 * 60 * 60 * 1000) / (6 * 60 * 60 * 1000));
    const rotated = dailyDeals.map((_, i) => dailyDeals[(slotOffset + i) % dailyDeals.length]);
    picked =
      rotated.find((p) => !recentSlugs.has(p.slug) && !todayCategories.has(p.category) && p.category !== lastCategory) ||
      rotated.find((p) => !recentSlugs.has(p.slug)) ||
      rotated[0];
  }

  if (!picked) {
    console.error('Uygun günün ürünü bulunamadı.');
    process.exit(1);
  }

  const validOffers = picked.offers
    .filter((o) => o.inStock && o.verified && o.price > 0)
    .sort((a, b) => a.price - b.price);
  const best = validOffers[0];
  const highest = validOffers[validOffers.length - 1];
  const diff = highest ? highest.price - best.price : 0;

  let imageUrl = picked.image;
  if (!imageUrl || !imageUrl.startsWith('http')) {
    try {
      const r = await fetch(best.url, {
        headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36' },
      });
      if (r.ok) imageUrl = extractImageFromHtml(await r.text(), best.url);
    } catch {}
  }

  const productUrl = `https://fpavcisi.com/urun/${picked.slug}/`;
  const catLabel = getCategoryLabel(picked.category);
  const caption = [
    `🔥 <b>Günün Fırsat Ürünü — ${catLabel}</b>`,
    ``,
    `📦 <b>${escapeHtml(picked.name)}</b>`,
    `💰 En Ucuz Fiyat: <b>${best.price.toLocaleString('tr-TR')} TL</b>`,
    `🏪 Mağaza: <b>${escapeHtml(best.store)}</b> (${validOffers.length} satıcı kıyaslandı)`,
    ...(diff > 0 ? [`💸 Mağazalar arası fiyat farkı: <b>${diff.toLocaleString('tr-TR')} TL tasarruf</b>`] : []),
    ``,
    `👉 ${productUrl}`,
  ].join('\n');

  const replyMarkup = {
    inline_keyboard: [[{ text: '🛒 Fırsatı İncele & Mağazaları Gör', url: productUrl }]],
  };

  let sent = false;

  if (imageUrl && imageUrl.startsWith('http')) {
    try {
      const referer = new URL(best.url).origin + '/';
      const imgRes = await fetch(imageUrl, {
        redirect: 'follow',
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
          Accept: 'image/jpeg,image/png,image/*;q=0.8',
          Referer: referer,
        },
      });
      if (imgRes.ok) {
        const mimeType = (imgRes.headers.get('content-type') || 'image/jpeg').split(';')[0].trim();
        const buf = Buffer.from(await imgRes.arrayBuffer());
        if (buf.byteLength > 1500 && mimeType.startsWith('image/') && !mimeType.includes('svg')) {
          const ext = mimeType.includes('png') ? 'png' : mimeType.includes('webp') ? 'webp' : 'jpg';
          const up = await sendPhotoMultipart({
            token,
            chatId,
            buffer: buf,
            filename: `${picked.slug}.${ext}`,
            mimeType,
            caption,
            replyMarkup,
          });
          if (up.ok) {
            console.log(`[Telegram] Günün ürünü paylaşıldı (multipart): ${picked.name} (${catLabel})`);
            sent = true;
          } else {
            console.warn('[Telegram] Multipart reddedildi:', await up.text());
          }
        }
      }
    } catch (e) {
      console.warn('[Telegram] Görsel indirme hatası:', e.message);
    }

    if (!sent) {
      const urlRes = await fetch(`https://api.telegram.org/bot${token}/sendPhoto`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chat_id: chatId,
          photo: imageUrl,
          caption,
          parse_mode: 'HTML',
          reply_markup: replyMarkup,
        }),
      });
      if (urlRes.ok) {
        console.log(`[Telegram] Günün ürünü paylaşıldı (URL): ${picked.name} (${catLabel})`);
        sent = true;
      } else {
        console.warn('[Telegram] URL sendPhoto reddedildi:', await urlRes.text());
      }
    }
  }

  if (!sent) {
    const fallbackPath = path.join(process.cwd(), 'public', 'og-image.jpg');
    const fb = await sendPhotoMultipart({
      token,
      chatId,
      buffer: fs.readFileSync(fallbackPath),
      filename: 'fpavcisi.jpg',
      mimeType: 'image/jpeg',
      caption,
      replyMarkup,
    });
    if (!fb.ok) {
      console.error('[Telegram] Fallback başarısız:', await fb.text());
      process.exit(1);
    }
    console.log(`[Telegram] Marka görselli günün ürünü paylaşıldı: ${picked.name} (${catLabel})`);
  }

  history.push({
    slug: picked.slug,
    category: picked.category,
    price: best.price,
    postedAt: new Date().toISOString(),
  });
  saveHistory(history);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
