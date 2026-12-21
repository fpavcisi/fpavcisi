/**
 * fpavcisi.com — Otomatik IndexNow Bildirim Scripti
 *
 * 6 saatlik fiyat güncellemesi sonrası en güncel sayfaları Bing, Yandex ve IndexNow
 * destekli arama motorlarına anında bildirir.
 */

import fs from 'node:fs';
import path from 'node:path';

const HOST = 'fpavcisi.com';
const KEY = 'fpavcisi2026indexnowkey8f4a9c2e1b';
const KEY_LOCATION = `https://${HOST}/${KEY}.txt`;
const PRODUCTS_PATH = path.resolve(process.cwd(), 'src/data/products.json');

async function main() {
  const products = JSON.parse(fs.readFileSync(PRODUCTS_PATH, 'utf8'));

  // En son güncellenen 50 ürün + ana sayfalar
  const recentUrls = products
    .filter((p) => (p.offers || []).some((o) => o.inStock && o.verified && o.price > 0))
    .slice(0, 50)
    .map((p) => `https://${HOST}/urun/${p.slug}/`);

  const urlList = [
    `https://${HOST}/`,
    `https://${HOST}/pc-topla/`,
    `https://${HOST}/karsilastir/`,
    `https://${HOST}/rehber/`,
    ...recentUrls,
  ];

  const res = await fetch('https://api.indexnow.org/indexnow', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify({
      host: HOST,
      key: KEY,
      keyLocation: KEY_LOCATION,
      urlList,
    }),
  });

  console.log(`[IndexNow] HTTP ${res.status} (${urlList.length} URL bildirildi)`);
}

main().catch((err) => {
  console.warn('[IndexNow] Bildirim atlandı:', err.message);
});
