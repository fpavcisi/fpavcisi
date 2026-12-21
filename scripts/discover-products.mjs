/**
 * fpavcisi.com — 6 Saatlik Geniş Kapsamlı Ürün Keşif & Çoklu Satıcı Eşleştirme Botu
 *
 * - Vatan Bilgisayar ve İtopya'daki TÜM donanım kategorilerini tarar (her kategoride 15-25+ ürün)
 * - Aynı chipset/model ürünlerini (örn. RTX 5060, RTX 4060, Ryzen 5 7500F, B650M vb.) akıllı şekilde gruplar,
 *   böylece bir ürüne tıklandığında tüm satıcılar en ucuzdan pahalıya alt alta listelenir!
 * - Yalnızca canlı doğrulanmış (verified: true), stokta olan (inStock: true) ve doğrudan ürün sayfasına giden
 *   teklifleri ekler/günceller.
 */

import fs from 'node:fs';
import path from 'node:path';

const PRODUCTS_PATH = path.resolve(process.cwd(), 'src/data/products.json');
const REQUEST_TIMEOUT_MS = 12000;
const DELAY_MS = 350;
const MAX_PRODUCTS_PER_CATEGORY = 24;
const MAX_VATAN_ITEMS_PER_CAT = 18;
const MAX_ITOPYA_ITEMS_PER_CAT = 8;

const TR_MONTHS = ['Oca', 'Şub', 'Mar', 'Nis', 'May', 'Haz', 'Tem', 'Ağu', 'Eyl', 'Eki', 'Kas', 'Ara'];

const VATAN_CATEGORIES = [
  { category: 'gpu', url: 'https://www.vatanbilgisayar.com/ekran-kartlari/', minPrice: 4000 },
  { category: 'cpu', url: 'https://www.vatanbilgisayar.com/islemciler/', minPrice: 2500 },
  { category: 'motherboard', url: 'https://www.vatanbilgisayar.com/anakartlar/', minPrice: 2000 },
  { category: 'ram', url: 'https://www.vatanbilgisayar.com/bilgisayar-ram-bellek/', minPrice: 800 },
  { category: 'ssd', url: 'https://www.vatanbilgisayar.com/solid-state-disk/', minPrice: 1200 },
  { category: 'psu', url: 'https://www.vatanbilgisayar.com/guc-kaynaklari-power/', minPrice: 1500 },
  { category: 'case', url: 'https://www.vatanbilgisayar.com/bilgisayar-kasasi/', minPrice: 1500 },
  { category: 'cooling', url: 'https://www.vatanbilgisayar.com/sogutma-sistemleri/', minPrice: 700 },
  { category: 'monitor', url: 'https://www.vatanbilgisayar.com/bilgisayar-monitorleri/', minPrice: 2500 },
  { category: 'keyboard', url: 'https://www.vatanbilgisayar.com/klavyeler/', minPrice: 600 },
  { category: 'mouse', url: 'https://www.vatanbilgisayar.com/mouse/', minPrice: 500 },
  { category: 'headset', url: 'https://www.vatanbilgisayar.com/mikrofonlu-kulaklik/', minPrice: 600 },
  { category: 'laptop', url: 'https://www.vatanbilgisayar.com/notebook/', minPrice: 15000 },
];

const ITOPYA_CATEGORIES = [
  { category: 'gpu', url: 'https://www.itopya.com/ekran-karti_k11', minPrice: 4000 },
  { category: 'cpu', url: 'https://www.itopya.com/islemci_k8', minPrice: 2500 },
  { category: 'motherboard', url: 'https://www.itopya.com/anakart_k9', minPrice: 2000 },
  { category: 'ram', url: 'https://www.itopya.com/ram_k10', minPrice: 800 },
  { category: 'ssd', url: 'https://www.itopya.com/ssd_k23', minPrice: 1200 },
  { category: 'psu', url: 'https://www.itopya.com/power-supply_k15', minPrice: 1500 },
  { category: 'case', url: 'https://www.itopya.com/bilgisayar-kasasi_k14', minPrice: 1500 },
  { category: 'cooling', url: 'https://www.itopya.com/islemci-sogutucular_k17', minPrice: 700 },
  { category: 'monitor', url: 'https://www.itopya.com/monitor_k20', minPrice: 2500 },
  { category: 'keyboard', url: 'https://www.itopya.com/klavye_k29', minPrice: 600 },
  { category: 'mouse', url: 'https://www.itopya.com/mouse_k30', minPrice: 500 },
  { category: 'headset', url: 'https://www.itopya.com/kulaklik_k31', minPrice: 600 },
];

const KNOWN_BRANDS = [
  'ASUS', 'MSI', 'Gigabyte', 'Sapphire', 'Palit', 'Gainward', 'Zotac', 'Inno3D', 'XFX', 'PowerColor', 'PNY',
  'AMD', 'Intel', 'Kingston', 'Corsair', 'G.Skill', 'Crucial', 'Lexar', 'Samsung', 'Kioxia', 'WD', 'Goodram',
  'FSP', 'DeepCool', 'Thermalright', 'NZXT', 'Cooler Master', 'Thermaltake', 'Lian Li', 'Rampage', 'Cougar', 'BitFenix',
  'AOC', 'LG', 'Dell', 'ViewSonic', 'Acer', 'HP', 'Lenovo', 'Monster', 'Casper', 'GameBooster',
  'Logitech', 'Razer', 'SteelSeries', 'HyperX', 'Redragon', 'Aula', 'Wraith', 'ATK', 'VGN', 'Glorious',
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

/**
 * Ekran kartı ve işlemcilerde aynı chipset/modeli tespit ederek
 * farklı mağaza & marka tekliflerini tek model başlığı altında toplar.
 * Örn: "MSI GeForce RTX 5060 ..." ve "Gigabyte RTX 5060 ..." -> "NVIDIA GeForce RTX 5060"
 */
function extractCanonicalGroup(name, category) {
  if (category === 'gpu') {
    const rtx = name.match(/\b(RTX\s*\d{4}(?:\s*Ti)?(?:\s*SUPER)?)\b/i);
    if (rtx) {
      const model = rtx[1].replace(/\s+/g, ' ').toUpperCase().replace('TI', 'Ti');
      return {
        key: `gpu-${slugify(model)}`,
        title: `NVIDIA GeForce ${model} Ekran Kartı`,
        brand: 'NVIDIA',
      };
    }
    const rx = name.match(/\b(RX\s*\d{4}(?:\s*XT|\s*XTX|\s*GRE)?)\b/i);
    if (rx) {
      const model = rx[1].replace(/\s+/g, ' ').toUpperCase();
      return {
        key: `gpu-${slugify(model)}`,
        title: `AMD Radeon ${model} Ekran Kartı`,
        brand: 'AMD',
      };
    }
  }

  if (category === 'cpu') {
    const ryzen = name.match(/\b(Ryzen\s*[3579]\s*\d{4}[A-Z0-9]*)\b/i);
    if (ryzen) {
      const model = ryzen[1].replace(/\s+/g, ' ');
      return {
        key: `cpu-${slugify(model)}`,
        title: `AMD ${model} İşlemci`,
        brand: 'AMD',
      };
    }
    const intel = name.match(/\b(Core\s*(?:Ultra\s*[579]|i[3579])[-\s]*\d{3,5}[A-Z]*)\b/i);
    if (intel) {
      const model = intel[1].replace(/\s+/g, ' ');
      return {
        key: `cpu-${slugify(model)}`,
        title: `Intel ${model} İşlemci`,
        brand: 'Intel',
      };
    }
  }

  return null;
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
    specs['Durum'] = 'Stokta (Canlı)';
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
 * Vatan Bilgisayar kategori sayfasındaki TÜM stoktaki ürünleri (isim, fiyat, doğrudan .html linki) çıkarır.
 */
async function discoverVatanCategory(catConfig) {
  const html = await fetchHtml(catConfig.url);
  if (!html) return [];

  const items = [];
  // Vatan kartları "product-list--list-page" sınıfıyla ayrılır
  const blocks = html.split(/product-list--list-page/i).slice(1);

  for (const block of blocks) {
    if (items.length >= MAX_VATAN_ITEMS_PER_CAT) break;
    if (/Tükendi|Stokta Yok|Tükendi!/i.test(block)) continue;

    const hrefMatch = block.match(/href=["']((?:https:\/\/www\.vatanbilgisayar\.com)?\/[a-z0-9-]+\.html)["']/i);
    const titleMatch = block.match(/product-list__product-name[\s\S]*?<h3[^>]*>([\s\S]*?)<\/h3>/i);
    const priceMatch = block.match(/product-list__price[^>]*>([\d.,]+)/i);

    if (!hrefMatch || !titleMatch || !priceMatch) continue;

    const rawHref = hrefMatch[1];
    const url = rawHref.startsWith('http') ? rawHref : `https://www.vatanbilgisayar.com${rawHref}`;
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

  for (const rel of relLinks.slice(0, MAX_ITOPYA_ITEMS_PER_CAT + 4)) {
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

function findMatchingProduct(products, candidate, group) {
  // 1. Aynı URL zaten varsa doğrudan eşleştir
  for (const p of products) {
    if (p.offers.some((o) => o.url === candidate.url)) return p;
  }

  // 2. GPU / CPU gibi aynı chipset/model grubuna (örn. RTX 5060, Ryzen 5 7500F) eşleştir
  if (group) {
    const byGroup = products.find((p) => p.id === group.key || p.slug === group.key);
    if (byGroup) return byGroup;
  }

  // 3. Aynı kategoride yüksek token benzerliği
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
    const group = extractCanonicalGroup(item.name, item.category);
    const existing = findMatchingProduct(products, item, group);

    if (existing) {
      const sameUrl = existing.offers.find((o) => o.url === item.url);
      if (sameUrl) {
        if (sameUrl.price !== item.price || !sameUrl.inStock || !sameUrl.verified) {
          sameUrl.price = item.price;
          sameUrl.inStock = true;
          sameUrl.verified = true;
          sameUrl.variantTitle = item.name;
          sameUrl.updatedAt = nowIso;
          updatedOffers++;
        }
      } else {
        existing.offers.push({
          store: item.store,
          price: item.price,
          shipping: 'Ücretsiz Kargo',
          inStock: true,
          verified: true,
          variantTitle: item.name,
          url: item.url,
          updatedAt: nowIso,
        });
        addedOffers++;
      }

      // Piyasa ortalaması ve en düşük fiyat geçmişini güncel tut
      const activeOffers = existing.offers.filter((o) => o.inStock && o.verified && o.price > 0);
      if (activeOffers.length > 0) {
        const minP = Math.min(...activeOffers.map((o) => o.price));
        existing.marketAvgPrice = Math.round(
          activeOffers.reduce((s, o) => s + o.price, 0) / activeOffers.length
        );
        if (Array.isArray(existing.priceHistory) && existing.priceHistory.length > 0) {
          existing.priceHistory[existing.priceHistory.length - 1].minPrice = minP;
        }
      }
      continue;
    }

    const activeInCat = products.filter(
      (p) => p.category === item.category && p.offers.some((o) => o.inStock && o.verified && o.price > 0)
    ).length;
    if (activeInCat >= MAX_PRODUCTS_PER_CATEGORY) continue;

    const title = group ? group.title : item.name;
    const brand = group ? group.brand : item.brand;
    const slug = group ? group.key : slugify(item.name);
    if (!slug || products.some((p) => p.slug === slug)) continue;

    products.push({
      id: group ? group.key : `${item.category}-${slug.slice(0, 28)}`,
      slug,
      name: title,
      brand,
      category: item.category,
      shortDesc: `${title} için tüm mağazalardaki en ucuz stoktaki satıcılar ve canlı fiyat karşılaştırması.`,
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
          variantTitle: item.name,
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
      `\nKeşif tamamlandı => Yeni ürün/model: ${addedProducts} | Yeni satıcı teklifi: ${addedOffers} | Güncellenen teklif: ${updatedOffers}`
    );
  } else {
    console.log('\nKeşif tamamlandı => Yeni değişiklik yok.');
  }
}

main().catch((err) => {
  console.error('Ürün keşif botu hatası:', err);
  process.exit(1);
});
