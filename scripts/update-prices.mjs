/**
 * fpavcisi.com — Otomatik Fiyat Güncelleme & Fırsat (Telegram) Botu
 *
 * Kullanım:
 *   node scripts/update-prices.mjs
 *
 * GitHub Actions Secrets (opsiyonel):
 *   TELEGRAM_BOT_TOKEN - BotFather'dan alınan token
 *   TELEGRAM_CHAT_ID   - @fpavcisi veya kanal numeric ID'si
 */

import fs from 'node:fs';
import path from 'node:path';

const PRODUCTS_PATH = path.resolve(process.cwd(), 'src/data/products.json');
const DEAL_THRESHOLD_PERCENT = 10;

async function sendTelegramMessage(text) {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;
  if (!token || !chatId) {
    console.log('[Telegram] TELEGRAM_BOT_TOKEN veya TELEGRAM_CHAT_ID tanımlı değil; bildirim atlandı.');
    return;
  }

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

function getCheapestOffer(offers) {
  const inStock = offers.filter((o) => o.inStock);
  const pool = inStock.length > 0 ? inStock : offers;
  return [...pool].sort((a, b) => a.price - b.price)[0];
}

async function main() {
  const raw = fs.readFileSync(PRODUCTS_PATH, 'utf8');
  const products = JSON.parse(raw);

  // TODO: Mağaza XML / Affiliate JSON feed'lerinizi buraya bağlayabilirsiniz:
  // Örnek: GelirOrtakları, ReklamAction, Amazon PA-API, Hepsiburada / Trendyol XML feed'leri
  const hotDeals = [];

  for (const product of products) {
    const best = getCheapestOffer(product.offers);
    if (!best || !product.marketAvgPrice) continue;

    const discountPct = Math.round(
      ((product.marketAvgPrice - best.price) / product.marketAvgPrice) * 100
    );

    if (discountPct >= DEAL_THRESHOLD_PERCENT) {
      hotDeals.push({ product, best, discountPct });
    }
  }

  console.log(`Toplam ${products.length} ürün tarandı. %${DEAL_THRESHOLD_PERCENT}+ indirimli ${hotDeals.length} fırsat bulundu.`);

  if (hotDeals.length > 0 && process.env.TELEGRAM_BOT_TOKEN && process.env.TELEGRAM_CHAT_ID) {
    const top = hotDeals.sort((a, b) => b.discountPct - a.discountPct)[0];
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

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
