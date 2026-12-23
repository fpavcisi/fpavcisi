import fs from 'node:fs';
import path from 'node:path';

const PRODUCTS_PATH = path.join(process.cwd(), 'src', 'data', 'products.json');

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

async function main() {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;
  if (!token || !chatId) {
    console.error('TELEGRAM_BOT_TOKEN veya TELEGRAM_CHAT_ID eksik.');
    process.exit(1);
  }

  const products = JSON.parse(fs.readFileSync(PRODUCTS_PATH, 'utf8'));
  const targetSlug = (process.env.PRODUCT_SLUG || '').trim();

  let picked = targetSlug ? products.find((p) => p.slug === targetSlug) : null;
  if (!picked) {
    const pool = products
      .filter((p) => {
        const valid = p.offers.filter((o) => o.inStock && o.verified && o.price > 0);
        return p.image && p.image.startsWith('http') && valid.length >= 2;
      })
      .sort((a, b) => b.fpScore - a.fpScore || a.slug.localeCompare(b.slug));
    const idx = Math.floor(Date.now() / (60 * 60 * 1000)) % Math.max(1, pool.length);
    picked = pool[idx];
  }

  if (!picked) {
    console.error('Uygun ürün bulunamadı.');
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
  const caption = [
    `🔥 <b>F/P Avcısı — Günün Öne Çıkan Fırsatı</b>`,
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
            console.log(`[Telegram] Görselli paylaşım başarılı (multipart): ${picked.name}`);
            return;
          }
          console.warn('[Telegram] Multipart reddedildi:', await up.text());
        }
      }
    } catch (e) {
      console.warn('[Telegram] Görsel indirme hatası:', e.message);
    }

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
      console.log(`[Telegram] Görselli paylaşım başarılı (URL): ${picked.name}`);
      return;
    }
    console.warn('[Telegram] URL sendPhoto reddedildi:', await urlRes.text());
  }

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
  console.log(`[Telegram] Marka görselli paylaşım başarılı: ${picked.name}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
