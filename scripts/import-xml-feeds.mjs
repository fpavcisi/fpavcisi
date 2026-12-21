/**
 * fpavcisi.com — Affiliate & Sponsorlu Mağaza XML Feed İçe Aktarma Botu
 *
 * - src/data/xml-feeds.json içindeki aktif XML linklerini tarar
 * - Google Merchant (<item>), Cimri/Akakçe/Ticimax/IdeaSoft (<Product>, <Urun>) formatlarını otomatik okur
 * - Affiliate/ref parametresini tüm ürün linklerine otomatik ekler
 * - Eklenen teklifleri sponsored: true olarak işaretler (aramalarda ve mağaza listesinde üstte çıkar)
 * - Yalnızca stokta olan ve geçerli fiyatlı donanım ürünlerini ekler/günceller
 */

import fs from 'node:fs';
import path from 'node:path';
import { isTitleValidForCategory } from './category-validator.mjs';

const PRODUCTS_PATH = path.resolve(process.cwd(), 'src/data/products.json');
const FEEDS_PATH = path.resolve(process.cwd(), 'src/data/xml-feeds.json');
const REQUEST_TIMEOUT_MS = 20000;
const MAX_ITEMS_PER_FEED = 150;

const TR_MONTHS = ['Oca', 'Şub', 'Mar', 'Nis', 'May', 'Haz', 'Tem', 'Ağu', 'Eyl', 'Eki', 'Kas', 'Ara'];

const KNOWN_BRANDS = [
  'ASUS', 'MSI', 'Gigabyte', 'Sapphire', 'Palit', 'Gainward', 'Zotac', 'Inno3D', 'XFX', 'PowerColor', 'PNY',
  'AMD', 'Intel', 'Kingston', 'Corsair', 'G.Skill', 'Crucial', 'Lexar', 'Samsung', 'Kioxia', 'WD', 'Goodram',
  'FSP', 'DeepCool', 'Thermalright', 'NZXT', 'Cooler Master', 'Thermaltake', 'Lian Li', 'Rampage', 'Cougar', 'BitFenix',
  'AOC', 'LG', 'Dell', 'ViewSonic', 'Acer', 'HP', 'Lenovo', 'Monster', 'Casper', 'GameBooster',
  'Logitech', 'Razer', 'SteelSeries', 'HyperX', 'Redragon', 'Aula', 'Wraith', 'ATK', 'VGN', 'Glorious',
];

function getIstanbulIsoNow() {
  const tr = new Date(Date.now() + 3 * 60 * 60 * 1000);
  return tr.toISOString().replace('Z', '+03:00').slice(0, 19) + '+03:00';
}

function getTodayTrLabel() {
  const tr = new Date(Date.now() + 3 * 60 * 60 * 1000);
  return `${String(tr.getUTCDate()).padStart(2, '0')} ${TR_MONTHS[tr.getUTCMonth()]}`;
}

function decodeXml(str) {
  return String(str || '')
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function slugify(text) {
  return text
    .toLowerCase()
    .replace(/ğ/g, 'g')
    .replace(/ü/g, 'u')
    .replace(/ş/g, 's')
    .replace(/ı/g, 'i')
    .replace(/ö/g, 'o')
    .replace(/ç/g, 'c')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 72);
}

function extractTag(block, tagNames) {
  for (const tag of tagNames) {
    const escaped = tag.replace(':', '\\:');
    const re = new RegExp(`<${escaped}(?:\\s[^>]*)?>([\\s\\S]*?)<\\/${escaped}>`, 'i');
    const m = block.match(re);
    if (m && m[1]) {
      const val = decodeXml(m[1]);
      if (val) return val;
    }
  }
  return '';
}

function parsePrice(raw) {
  if (!raw) return null;
  let s = String(raw).replace(/[^\d.,]/g, '').trim();
  if (!s) return null;
  if (s.includes('.') && s.includes(',')) {
    s = s.lastIndexOf(',') > s.lastIndexOf('.') ? s.replace(/\./g, '').replace(',', '.') : s.replace(/,/g, '');
  } else if (s.includes(',')) {
    const parts = s.split(',');
    s = parts[parts.length - 1].length === 2 ? s.replace(',', '.') : s.replace(/,/g, '');
  } else if (s.includes('.')) {
    const parts = s.split('.');
    if (parts[parts.length - 1].length === 3) s = s.replace(/\./g, '');
  }
  const n = Number.parseFloat(s);
  return Number.isFinite(n) && n > 100 ? Math.round(n) : null;
}

function detectBrand(name, xmlBrand) {
  if (xmlBrand && xmlBrand.length >= 2 && xmlBrand.length <= 24) return xmlBrand;
  const upper = name.toUpperCase();
  for (const b of KNOWN_BRANDS) {
    if (upper.includes(b.toUpperCase())) return b;
  }
  return name.split(/\s+/)[0] || 'Genel';
}

function detectCategory(title, xmlCategory) {
  const text = `${title} ${xmlCategory}`.toLowerCase();
  if (/(hazir sistem|hazır sistem|oem sistem|oyun bilgisayari|oyun bilgisayarı|masaüstü bilgisayar|masaustu bilgisayar|freedos.*rtx|rtx.*freedos)/i.test(text) && !/(laptop|notebook|dizüstü|dizustu)/i.test(text)) {
    return 'prebuilt';
  }
  if (/(laptop|notebook|dizüstü|dizustu|ultrabook|macbook)/i.test(text)) return 'laptop';
  if (/(ekran kartı|ekran karti|rtx\s*[345]\d{3}|rx\s*[679]\d{3}|gtx\s*1\d{3}|radeon|geforce)/i.test(text)) return 'gpu';
  if (/(işlemci|islemci|ryzen\s*[3579]|core\s*i[3579]|core\s*ultra)/i.test(text)) return 'cpu';
  if (/(anakart|motherboard|b650|b550|b760|b850|x670|x870|z790|h610|a620)/i.test(text)) return 'motherboard';
  if (/(ddr4|ddr5|ram bellek|bilgisayar belleği|masaüstü ram)/i.test(text)) return 'ram';
  if (/(nvme|m\.2|ssd|solid state)/i.test(text)) return 'ssd';
  if (/(güç kaynağı|guc kaynagi|power supply|psu|80\+\s*(bronze|gold|platinum|white))/i.test(text)) return 'psu';
  if (/(sıvı soğut|sivi sogut|işlemci soğutucu|islemci sogutucu|kule tipi|cpu cooler|aio)/i.test(text)) return 'cooling';
  if (/(bilgisayar kasası|bilgisayar kasasi|oyuncu kasası|atx kasa|mid tower|mesh kasa)/i.test(text)) return 'case';
  if (/(monitör|monitor|ips.*\d{2,3}\s*hz|oled.*\d{2,3}\s*hz)/i.test(text)) return 'monitor';
  if (/(klavye|keyboard)/i.test(text)) return 'keyboard';
  if (/(mouse|fare)/i.test(text)) return 'mouse';
  if (/(kulaklık|kulaklik|headset)/i.test(text)) return 'headset';
  return null;
}

function appendAffiliateParam(rawUrl, affiliateParam) {
  if (!affiliateParam || !affiliateParam.trim()) return rawUrl;
  try {
    const u = new URL(rawUrl);
    const cleaned = affiliateParam.trim().replace(/^[?&]+/, '');
    for (const pair of cleaned.split('&')) {
      const [k, v = ''] = pair.split('=');
      if (k && !u.searchParams.has(k)) {
        u.searchParams.set(k, decodeURIComponent(v));
      }
    }
    return u.toString();
  } catch {
    return rawUrl;
  }
}

function isInStock(stockStr, availabilityStr) {
  const avail = `${stockStr} ${availabilityStr}`.toLowerCase().trim();
  if (!avail) return true; // If feed omits stock, assume in stock unless explicitly 0/out
  if (/(out of stock|out_of_stock|tükendi|tukendi|stokta yok|yok|false|unavailable)/i.test(avail)) {
    return false;
  }
  const num = Number.parseInt(stockStr, 10);
  if (Number.isFinite(num) && num <= 0) return false;
  return true;
}

async function fetchXml(url) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  try {
    const res = await fetch(url, {
      signal: controller.signal,
      redirect: 'follow',
      headers: {
        'user-agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131.0.0.0 Safari/537.36',
        accept: 'application/xml,text/xml,application/rss+xml,*/*',
      },
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.text();
  } finally {
    clearTimeout(timer);
  }
}

function parseXmlItems(xml) {
  const blocks =
    xml.match(/<(?:item|Product|Urun|product|urun|entry)(?:\s[^>]*)?>[\s\S]*?<\/(?:item|Product|Urun|product|urun|entry)>/gi) ||
    [];

  const parsed = [];
  for (const block of blocks) {
    const title = extractTag(block, ['g:title', 'title', 'Name', 'UrunAdi', 'urun_adi', 'name', 'Title']);
    const rawPrice = extractTag(block, [
      'g:sale_price',
      'sale_price',
      'IndirimliFiyat',
      'indirimli_fiyat',
      'g:price',
      'price',
      'Price',
      'SatisFiyati',
      'Fiyat',
      'fiyat',
    ]);
    const rawUrl = extractTag(block, ['g:link', 'link', 'Url', 'url', 'UrunLink', 'UrunUrl', 'urun_link', 'ProductUrl']);
    const image = extractTag(block, ['g:image_link', 'image_link', 'Image', 'Image1', 'Resim', 'resim', 'Resim1', 'img']);
    const stock = extractTag(block, ['Stock', 'Stok', 'stok', 'StockAmount', 'quantity']);
    const availability = extractTag(block, ['g:availability', 'availability', 'StokDurumu']);
    const xmlBrand = extractTag(block, ['g:brand', 'brand', 'Brand', 'Marka', 'marka']);
    const xmlCategory = extractTag(block, ['g:product_type', 'g:google_product_category', 'Category', 'Kategori', 'kategori', 'category']);

    const price = parsePrice(rawPrice);
    if (!title || title.length < 6 || !price || !rawUrl || !rawUrl.startsWith('http')) continue;
    if (!isInStock(stock, availability)) continue;

    const category = detectCategory(title, xmlCategory);
    if (!category || !isTitleValidForCategory(title, category)) continue;

    parsed.push({
      title,
      price,
      url: rawUrl,
      image: image && image.startsWith('http') ? image : undefined,
      brand: detectBrand(title, xmlBrand),
      category,
    });
  }
  return parsed;
}

async function main() {
  if (!fs.existsSync(FEEDS_PATH)) {
    console.log('xml-feeds.json bulunamadı, atlanıyor.');
    return;
  }

  const feeds = JSON.parse(fs.readFileSync(FEEDS_PATH, 'utf8'));
  const activeFeeds = feeds.filter((f) => f && f.active && f.xmlUrl);

  if (activeFeeds.length === 0) {
    console.log('Aktif XML feed bulunamadı (src/data/xml-feeds.json boş).');
    return;
  }

  const products = JSON.parse(fs.readFileSync(PRODUCTS_PATH, 'utf8'));
  const nowIso = getIstanbulIsoNow();
  const todayLabel = getTodayTrLabel();

  let totalAdded = 0;
  let totalUpdated = 0;

  for (const feed of activeFeeds) {
    console.log(`XML taranıyor: ${feed.storeName} (${feed.xmlUrl})`);
    try {
      const xml = await fetchXml(feed.xmlUrl);
      const items = parseXmlItems(xml).slice(0, MAX_ITEMS_PER_FEED);
      console.log(`  [${feed.storeName}] ${items.length} stokta donanım ürünü bulundu.`);

      let feedImported = 0;
      for (const item of items) {
        const finalUrl = appendAffiliateParam(item.url, feed.affiliateParam);
        const slug = slugify(`${feed.storeName}-${item.title}`);

        // First try matching an existing product by exact URL or exact normalized name+brand
        let existing = products.find(
          (p) =>
            p.category === item.category &&
            (p.offers.some((o) => o.url === finalUrl || o.url === item.url) ||
              (p.brand.toLowerCase() === item.brand.toLowerCase() &&
                p.name.toLowerCase() === item.title.toLowerCase()))
        );

        const offerObj = {
          store: feed.storeName,
          price: item.price,
          shipping: 'Ücretsiz Kargo',
          inStock: true,
          verified: true,
          sponsored: feed.sponsored !== false,
          xmlFeedId: feed.id,
          variantTitle: item.title,
          url: finalUrl,
          updatedAt: nowIso,
        };

        if (existing) {
          if (item.image && !existing.image) existing.image = item.image;
          if (feed.sponsored !== false) existing.sponsored = true;

          const idx = existing.offers.findIndex(
            (o) => o.store.toLowerCase() === feed.storeName.toLowerCase()
          );
          if (idx >= 0) {
            existing.offers[idx] = offerObj;
            totalUpdated++;
          } else {
            existing.offers.push(offerObj);
            totalAdded++;
          }
        } else {
          const uniqueSlug = products.some((p) => p.slug === slug)
            ? `${slug}-${Math.random().toString(36).slice(2, 6)}`
            : slug;

          products.push({
            id: `xml-${feed.id}-${uniqueSlug.slice(0, 32)}`,
            slug: uniqueSlug,
            name: item.title,
            brand: item.brand,
            category: item.category,
            ...(item.image ? { image: item.image } : {}),
            sponsored: feed.sponsored !== false,
            shortDesc: `${feed.storeName} sponsorlu XML kataloğundan canlı doğrulanan ${item.brand} ürünü.`,
            fpScore: 88,
            marketAvgPrice: Math.round(item.price * 1.08),
            specs: {
              Marka: item.brand,
              Kaynak: feed.storeName,
            },
            priceHistory: [{ date: todayLabel, minPrice: item.price }],
            offers: [offerObj],
          });
          totalAdded++;
        }
        feedImported++;
      }

      feed.lastImportedCount = feedImported;
      feed.lastImportedAt = nowIso;
    } catch (err) {
      console.error(`  [${feed.storeName}] XML okuma hatası:`, err.message);
    }
  }

  fs.writeFileSync(PRODUCTS_PATH, JSON.stringify(products, null, 2) + '\n', 'utf8');
  fs.writeFileSync(FEEDS_PATH, JSON.stringify(feeds, null, 2) + '\n', 'utf8');
  console.log(`XML içe aktarma tamamlandı => Yeni: ${totalAdded} | Güncellenen: ${totalUpdated}`);
}

main().catch((err) => {
  console.error('XML bot hatası:', err);
  process.exit(1);
});
