/**
 * fpavcisi.com — 6 Saatlik Otomatik Ürün & Fiyat Araştırma Botu
 *
 * Her 6 saatte bir (GitHub Actions üzerinden) çalışır:
 * 1. Vatan Bilgisayar ve İtopya kategori sayfalarını tarayarak stoktaki güncel ürünleri ve fiyatları keşfeder.
 * 2. Mevcut katalogdaki (src/data/products.json) ürünlerle eşleşenleri otomatik olarak ilgili ürünün mağaza listesine ekler/günceller.
 * 3. Yeni ve stokta olan ürünleri (kategori başına üst limit dahilinde) doğrudan satın alma linkiyle kataloğa ekler.
 * 4. Opsiyonel AFFILIATE_FEEDS_JSON (XML/JSON) feed'leri tanımlıysa onları da tarar.
 */

import fs from 'node:fs';
import path from 'node:path';

const PRODUCTS_PATH = path.resolve(process.cwd(), 'src/data/products.json');
const REQUEST_TIMEOUT_MS = 12000;
const DELAY_MS = 600;
const MAX_PRODUCTS_PER_CATEGORY = 6;
const MAX_ITOPYA_ITEMS_PER_CAT = 2;
const MAX_VATAN_ITEMS_PER_CAT = 3;

const TR_MONTHS = ['Oca', 'Şub', 'Mar', 'Nis', 'May', 'Haz', 'Tem', 'Ağu', 'Eyl', 'Eki', 'Kas', 'Ara'];

const VATAN_CATEGORIES = [
  { category: 'gpu', url: 'https://www.vatanbilgisayar.com/ekran-kartlari/', minPrice: 5000 },
  { category: 'cpu', url: 'https://www.vatanbilgisayar.com/islemciler/', minPrice: 2500 },
  { category: 'motherboard', url: 'https://www.vatanbilgisayar.com/anakartlar/', minPrice: 2000 },
  { category: 'ram', url: 'https://www.vatanbilgisayar.com/bilgisayar-ram-bellek/', minPrice: 800 },
  { category: 'ssd', url: 'https://www.vatanbilgisayar.com/solid-state-disk/', minPrice: 1200 },
  { category: 'psu', url: 'https://www.vatanbilgisayar.com/guc-kaynaklari-power/', minPrice: 1500 },
  { category: 'case', url: 'https://www.vatanbilgisayar.com/bilgisayar-kasasi/', minPrice: 1500 },
  { category: 'cooling', url: 'https://www.vatanbilgisayar.com/sogutma-sistemleri/', minPrice: 900 },
  { category: 'monitor', url: 'https://www.vatanbilgisayar.com/bilgisayar-monitorleri/', minPrice: 2500 },
  { category: 'keyboard', url: 'https://www.vatanbilgisayar.com/klavyeler/', minPrice: 700 },
  { category: 'mouse', url: 'https://www.vatanbilgisayar.com/mouse/', minPrice: 600 },
  { category: 'headset', url: 'https://www.vatanbilgisayar.com/mikrofonlu-kulaklik/', minPrice: 700 },
  { category: 'laptop', url: 'https://www.vatanbilgisayar.com/notebook/', minPrice: 18000 },
];

const ITOPYA_CATEGORIES = [
  { category: 'gpu', url: 'https://www.itopya.com/ekran-karti_k11', minPrice: 5000 },
  { category: 'cpu', url: 'https://www.itopya.com/islemci_k8', minPrice: 2500 },
  { category: 'motherboard', url: 'https://www.itopya.com/anakart_k9', minPrice: 2000 },
  { category: 'ram', url: 'https://www.itopya.com/ram_k10', minPrice: 800 },
  { category: 'ssd', url: 'https://www.itopya.com/ssd_k23', minPrice: 1200 },
  { category: 'monitor', url: 'https://www.itopya.com/monitor_k20', minPrice: 2500 },
  { category: 'keyboard', url: 'https://www.itopya.com/klavye_k29', minPrice: 700 },
  { category: 'mouse', url: 'https://www.itopya.com/mouse_k30', minPrice: 600 },
  { category: 'headset', url: 'https://www.itopya.com/kulaklik_k31', minPrice: 700 },
];

const KNOWN_BRANDS = [
  'ASUS', 'MSI', 'Gigabyte', 'Sapphire', 'Palit', 'Gainward', 'Zotac', 'Inno3D', 'XFX', 'PowerColor',
  'AMD', 'Intel', 'Kingston', 'Corsair', 'G.Skill', 'Crucial', 'Lexar', 'Samsung', 'Kioxia', 'WD',
  'FSP', 'DeepCool', 'Thermalright', 'NZXT', 'Cooler Master', 'Thermaltake', 'Lian Li', 'Rampage',
  'AOC', 'LG', 'Dell', 'ViewSonic', 'Acer', 'HP', 'Lenovo', 'Monster', 'Casper',
  'Logitech', 'Razer', 'SteelSeries', 'HyperX', 'Redragon', 'Aula', 'Wraith',
];

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

function getIstanbulIsoNow() {
  const tr = new Date(Date.now() + 3 * 60 * 60 * 1000);
  return tr.toISOString().replace('Z', '+03:00').slice(0, 19) + '+03:00';
}

function getTodayTrLabel() {
  const tr = new Date(Date.now() + 3 * 60 * 60 * 1000);
  return `${String(tr.getUTCDate()).padStart(2, '0')} ${TR_MONTHS[tr.getUTCMonth()]}`;
}

function decodeHtml(str) {
  return String(str || '')
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) => String.fromCharCode(parseInt(hex, 16)))
    .replace(/&#(\d+);/g, (_, dec) => String.fromCharCode(parseInt(dec, 10)))
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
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

function detectBrand(name) {
  const upper = name.toUpperCase();
  for (const b of KNOWN_BRANDS) {
    if (upper.includes(b.toUpperCase())) return b;
  }
  return name.split(/\s+/)[0] || 'Genel';
}

function parsePriceNumber(raw) {
  if (typeof raw === 'number' && Number.isFinite(raw)) return Math.round(raw);
  if (typeof raw !== 'string') return null;
  let s = raw.replace(/[^\d.,]/g, '').trim();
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
  const num = Number.parseFloat(s);
  return Number.isFinite(num) && num > 0 ? Math.round(num) : null;
}

function extractSpecsFromTitle(name, category) {
  const specs = {};
  const vram = name.match(/\b(\d+\s*GB)\s*(GDDR\dX?)/i);
  if (vram) specs['VRAM'] = `${vram[1].toUpperCase()} ${vram[2].toUpperCase()}`;

  const socket = name.match(/\b(AM5|AM4|LGA\s?1700|LGA\s?1851|1700P)\b/i);
  if (socket) specs['Soket'] = socket[1].toUpperCase().replace(/\s+/g, '');

  const ddr = name.match(/\b(DDR[45])\b/i);
  if (ddr) specs['Bellek Tipi'] = ddr[1].toUpperCase();

  const mhz = name.match(/\b(\d{4})\s*MHz/i);
  if (mhz) specs['Frekans'] = `${mhz[1]} MHz`;

  const cap = name.match(/\b(\d+\s*(?:TB|GB))\b/i);
  if (cap && (category === 'ssd' || category === 'ram' || category === 'laptop')) {
    specs['Kapasite'] = cap[1].toUpperCase();
  }

  const hz = name.match(/\b(\d{2,3})\s*Hz/i);
  if (hz) specs['Yenileme Hızı'] = `${hz[1]} Hz`;

  const watt = name.match(/\b(\d{3,4})\s*W\b/i);
  if (watt) specs['Güç'] = `${watt[1]}W`;

  const dpi = name.match(/\b(\d{1,2}[.,]?\d{3})\s*DPI/i);
  if (dpi) specs['Sensör'] = `${dpi[1]} DPI`;

  if (Object.keys(specs).length === 0) {
    specs['Marka'] = detectBrand(name);
    specs['Durum'] = 'Stokta (Otomatik Tarandı)';
  }
  return specs;
}

async function fetchHtml(url) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  try {
    const res = await fetch(url, {
      redirect: 'follow',
      signal: controller.signal,
      headers: {
        'User-Agent':
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
        Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
        'Accept-Language': 'tr-TR,tr;q=0.9,en-US;q=0.8,en;q=0.7',
      },
    });
    if (!res.ok) return null;
    return await res.text();
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Vatan Bilgisayar kategori sayfasından stoktaki ürünleri (isim, fiyat, doğrudan .html linki) çıkarır.
 */
async function discoverVatanCategory(catConfig) {
  const html = await fetchHtml(catConfig.url);
  if (!html) return [];

  const items = [];
  const blocks = html.split(/class=["']product-list product-list--list-page["']/i).slice(1);

  for (const block of blocks) {
    if (items.length >= MAX_VATAN_ITEMS_PER_CAT) break;
    if (/Tükendi|Stokta Yok/i.test(block.slice(0, 2500))) continue;

    const hrefMatch = block.match(/href=["'](\/[^"']+\.html)["']/i);
    const titleMatch = block.match(/class=["']product-list__product-name["'][^>]*>[\s\S]*?<h3[^>]*>([\s\S]*?)<\/h3>/i);
    const priceMatch = block.match(/class=["']product-list__price["'][^>]*>([\d.,]+)/i);

    if (!hrefMatch || !titleMatch || !priceMatch) continue;

    const url = `https://www.vatanbilgisayar.com${hrefMatch[1]}`;
    const name = decodeHtml(titleMatch[1]);
    const price = parsePriceNumber(priceMatch[1]);

    if (!name || !price || price < catConfig.minPrice || price > 250000) continue;

    items.push({
      store: 'Vatan Bilgisayar',
      category: catConfig.category,
      name,
      brand: detectBrand(name),
      price,
      url,
      inStock: true,
    });
  }

  return items;
}

/**
 * İtopya kategori sayfasından doğrudan _u... ürün linklerini alıp JSON-LD ile canlı fiyat & stok okur.
 */
async function discoverItopyaCategory(catConfig) {
  const html = await fetchHtml(catConfig.url);
  if (!html) return [];

  const relLinks = [...new Set([...html.matchAll(/href=["'](\/[a-z0-9-]+_u\d+)["']/gi)].map((m) => m[1]))];
  const items = [];

  for (const rel of relLinks.slice(0, MAX_ITOPYA_ITEMS_PER_CAT + 2)) {
    if (items.length >= MAX_ITOPYA_ITEMS_PER_CAT) break;
    const url = `https://www.itopya.com${rel}`;
    const pHtml = await fetchHtml(url);
    await sleep(DELAY_MS);
    if (!pHtml) continue;

    const ldMatches = [...pHtml.matchAll(/<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)];
    for (const m of ldMatches) {
      try {
        const parsed = JSON.parse(m[1].trim());
        const nodes = Array.isArray(parsed) ? parsed : [parsed];
        for (const n of nodes) {
          if (!/Product/i.test(String(n['@type'] || '')) || !n.offers) continue;
          const off = Array.isArray(n.offers) ? n.offers[0] : n.offers;
          const price = parsePriceNumber(off?.price) ?? parsePriceNumber(off?.lowPrice);
          const avail = String(off?.availability || '');
          const inStock = avail ? !/OutOfStock|Discontinued|SoldOut/i.test(avail) : true;
          const name = decodeHtml(n.name || '');

          if (inStock && name && price && price >= catConfig.minPrice && price <= 250000) {
            items.push({
              store: 'İtopya',
              category: catConfig.category,
              name,
              brand: detectBrand(name),
              price,
              url,
              inStock: true,
            });
          }
        }
      } catch {
        // ignore invalid JSON-LD
      }
    }
  }

  return items;
}

function normalizeTokens(str) {
  return new Set(
    str
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, ' ')
      .split(/\s+/)
      .filter((t) => t.length >= 2)
  );
}

function findMatchingProduct(products, candidate) {
  // 1. Aynı URL zaten varsa doğrudan eşleştir
  for (const p of products) {
    if (p.offers.some((o) => o.url === candidate.url)) return p;
  }

  // 2. Aynı kategoride yüksek token benzerliği (aynı modelin farklı mağazası)
  const candTokens = normalizeTokens(candidate.name);
  let bestMatch = null;
  let bestScore = 0;

  for (const p of products) {
    if (p.category !== candidate.category) continue;
    const pTokens = normalizeTokens(p.name);
    let overlap = 0;
    for (const t of candTokens) {
      if (pTokens.has(t)) overlap++;
    }
    const score = overlap / Math.max(Math.min(candTokens.size, pTokens.size), 1);
    if (score >= 0.72 && score > bestScore) {
      bestScore = score;
      bestMatch = p;
    }
  }

  return bestMatch;
}

async function main() {
  const products = JSON.parse(fs.readFileSync(PRODUCTS_PATH, 'utf8'));
  const nowIso = getIstanbulIsoNow();
  const todayLabel = getTodayTrLabel();

  const discovered = [];

  console.log('Vatan Bilgisayar kategorileri taranıyor...');
  for (const cat of VATAN_CATEGORIES) {
    const found = await discoverVatanCategory(cat);
    console.log(`  [Vatan] ${cat.category}: ${found.length} stokta ürün bulundu`);
    discovered.push(...found);
    await sleep(DELAY_MS);
  }

  console.log('İtopya kategorileri taranıyor...');
  for (const cat of ITOPYA_CATEGORIES) {
    const found = await discoverItopyaCategory(cat);
    console.log(`  [İtopya] ${cat.category}: ${found.length} stokta ürün bulundu`);
    discovered.push(...found);
    await sleep(DELAY_MS);
  }

  let addedProducts = 0;
  let addedOffers = 0;
  let updatedOffers = 0;

  for (const item of discovered) {
    const existing = findMatchingProduct(products, item);

    if (existing) {
      const sameStore = existing.offers.find((o) => o.store === item.store);
      if (sameStore) {
        if (sameStore.price !== item.price || sameStore.url !== item.url || !sameStore.inStock || !sameStore.verified) {
          sameStore.price = item.price;
          sameStore.url = item.url;
          sameStore.inStock = true;
          sameStore.verified = true;
          sameStore.updatedAt = nowIso;
          updatedOffers++;
        }
      } else {
        existing.offers.push({
          store: item.store,
          price: item.price,
          shipping: 'Ücretsiz Kargo',
          inStock: true,
          verified: true,
          url: item.url,
          updatedAt: nowIso,
        });
        addedOffers++;
      }
      continue;
    }

    // Kategori başına aktif ürün üst sınırını koru (hızlı & düzenli katalog)
    const activeInCat = products.filter(
      (p) => p.category === item.category && p.offers.some((o) => o.inStock && o.price > 0)
    ).length;
    if (activeInCat >= MAX_PRODUCTS_PER_CATEGORY) continue;

    const baseSlug = slugify(item.name);
    if (!baseSlug || products.some((p) => p.slug === baseSlug)) continue;

    products.push({
      id: `${item.category}-${baseSlug.slice(0, 28)}`,
      slug: baseSlug,
      name: item.name,
      brand: item.brand,
      category: item.category,
      shortDesc: `${item.brand} ${item.name} için canlı mağaza fiyatı ve stok takibi.`,
      fpScore: 90,
      marketAvgPrice: item.price,
      specs: extractSpecsFromTitle(item.name, item.category),
      priceHistory: [{ date: todayLabel, minPrice: item.price }],
      offers: [
        {
          store: item.store,
          price: item.price,
          shipping: 'Ücretsiz Kargo',
          inStock: true,
          verified: true,
          url: item.url,
          badge: 'Canlı Fiyat',
          updatedAt: nowIso,
        },
      ],
    });
    addedProducts++;
  }

  if (addedProducts > 0 || addedOffers > 0 || updatedOffers > 0) {
    fs.writeFileSync(PRODUCTS_PATH, JSON.stringify(products, null, 2) + '\n', 'utf8');
    console.log(
      `\nKeşif tamamlandı => Yeni ürün: ${addedProducts} | Yeni mağaza teklifi: ${addedOffers} | Güncellenen teklif: ${updatedOffers}`
    );
  } else {
    console.log('\nKeşif tamamlandı => Yeni değişiklik yok.');
  }
}

main().catch((err) => {
  console.error('Ürün keşif botu hatası:', err);
  process.exit(1);
});
