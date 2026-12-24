/**
 * fpavcisi.com — 6 Saatlik Geniş Kapsamlı Ürün Keşif & Birebir Model Eşleştirme Botu
 *
 * - Vatan Bilgisayar ve İtopya'daki TÜM donanım kategorilerini tarar
 * - Yalnızca AYNI MARKA ve AYNI TAM MODEL ürünlerini eşleştirir (farklı markalar asla aynı ürün altında karıştırılmaz)
 * - Yalnızca canlı doğrulanmış (verified: true), stokta olan (inStock: true) ve doğrudan ürün sayfasına giden
 *   teklifleri ekler/günceller.
 */

import fs from 'node:fs';
import path from 'node:path';
import { isTitleValidForCategory } from './category-validator.mjs';

const PRODUCTS_PATH = path.resolve(process.cwd(), 'src/data/products.json');
const REQUEST_TIMEOUT_MS = 12000;
const DELAY_MS = 350;
const MAX_PRODUCTS_PER_CATEGORY = 95;
const MAX_VATAN_ITEMS_PER_CAT = 18;
const MAX_N11_ITEMS_PER_CAT = 15;
const MAX_ITOPYA_ITEMS_PER_CAT = 8;
const MAX_HB_ITEMS_PER_CAT = 15;
const MAX_GG_ITEMS_PER_CAT = 12;
const MAX_TB_ITEMS_PER_CAT = 10;
const MAX_INV_ITEMS_PER_CAT = 10;
const MAX_GAMEGARAJ_ITEMS_PER_CAT = 10;
const MAX_VIZYON_ITEMS_PER_CAT = 12;
const MAX_NOVA_ITEMS_PER_CAT = 12;

const TR_MONTHS = ['Oca', 'Şub', 'Mar', 'Nis', 'May', 'Haz', 'Tem', 'Ağu', 'Eyl', 'Eki', 'Kas', 'Ara'];

const VATAN_CATEGORIES = [
  { category: 'gpu', url: 'https://www.vatanbilgisayar.com/ekran-kartlari/', minPrice: 4000 },
  { category: 'gpu', url: 'https://www.vatanbilgisayar.com/ekran-kartlari/?srt=NEW', minPrice: 4000 },
  { category: 'cpu', url: 'https://www.vatanbilgisayar.com/islemciler/', minPrice: 2500 },
  { category: 'motherboard', url: 'https://www.vatanbilgisayar.com/anakart/', minPrice: 2000 },
  { category: 'ram', url: 'https://www.vatanbilgisayar.com/bilgisayar-ram-bellek/', minPrice: 800 },
  { category: 'ssd', url: 'https://www.vatanbilgisayar.com/solid-state-disk/', minPrice: 1200 },
  { category: 'psu', url: 'https://www.vatanbilgisayar.com/guc-kaynaklari-power/', minPrice: 1500 },
  { category: 'case', url: 'https://www.vatanbilgisayar.com/bilgisayar-kasasi/', minPrice: 1500 },
  { category: 'cooling', url: 'https://www.vatanbilgisayar.com/sogutma-sistemleri/', minPrice: 700 },
  { category: 'monitor', url: 'https://www.vatanbilgisayar.com/bilgisayar-monitorleri/', minPrice: 2500 },
  { category: 'keyboard', url: 'https://www.vatanbilgisayar.com/klavyeler/', minPrice: 600 },
  { category: 'mouse', url: 'https://www.vatanbilgisayar.com/mouse/', minPrice: 500 },
  { category: 'laptop', url: 'https://www.vatanbilgisayar.com/notebook/', minPrice: 15000 },
  { category: 'prebuilt', url: 'https://www.vatanbilgisayar.com/oem-hazir-sistemler/', minPrice: 15000 },
];

const N11_CATEGORIES = [
  { category: 'gpu', url: 'https://www.n11.com/bilgisayar/bilgisayar-bilesenleri/ekran-karti', minPrice: 4000 },
  { category: 'cpu', url: 'https://www.n11.com/bilgisayar/bilgisayar-bilesenleri/islemci', minPrice: 2500 },
  { category: 'motherboard', url: 'https://www.n11.com/bilgisayar/bilgisayar-bilesenleri/anakart', minPrice: 2000 },
  { category: 'ram', url: 'https://www.n11.com/bilgisayar/bilgisayar-bilesenleri/bellek-ram', minPrice: 800 },
  { category: 'ssd', url: 'https://www.n11.com/bilgisayar/bilgisayar-bilesenleri/ssd-solid-state-drive', minPrice: 1200 },
  { category: 'psu', url: 'https://www.n11.com/bilgisayar/bilgisayar-bilesenleri/guc-kaynagi', minPrice: 1500 },
  { category: 'case', url: 'https://www.n11.com/bilgisayar/bilgisayar-bilesenleri/bilgisayar-kasasi', minPrice: 1500 },
  { category: 'cooling', url: 'https://www.n11.com/bilgisayar/bilgisayar-bilesenleri/sogutucu-ve-fan', minPrice: 700 },
  { category: 'monitor', url: 'https://www.n11.com/bilgisayar/cevre-birimleri/monitor-ve-ekran', minPrice: 2500 },
  { category: 'keyboard', url: 'https://www.n11.com/bilgisayar/cevre-birimleri/klavye', minPrice: 600 },
  { category: 'mouse', url: 'https://www.n11.com/bilgisayar/cevre-birimleri/mouse', minPrice: 500 },
  { category: 'headset', url: 'https://www.n11.com/bilgisayar/cevre-birimleri/oyuncu-kulakligi', minPrice: 600 },
  { category: 'laptop', url: 'https://www.n11.com/bilgisayar/dizustu-bilgisayar', minPrice: 15000 },
  { category: 'prebuilt', url: 'https://www.n11.com/bilgisayar/masaustu-bilgisayar', minPrice: 12000 },
];

const ITOPYA_CATEGORIES = [
  { category: 'gpu', url: 'https://www.itopya.com/ekran-karti_k11', minPrice: 4000 },
  { category: 'cpu', url: 'https://www.itopya.com/islemci_k8', minPrice: 2500 },
  { category: 'motherboard', url: 'https://www.itopya.com/anakart_k9', minPrice: 2000 },
  { category: 'ram', url: 'https://www.itopya.com/ram_k10', minPrice: 800 },
  { category: 'ssd', url: 'https://www.itopya.com/monitor_k20', minPrice: 1200 },
  { category: 'cooling', url: 'https://www.itopya.com/islemci-sogutucular_k17', minPrice: 700 },
  { category: 'keyboard', url: 'https://www.itopya.com/klavye_k29', minPrice: 600 },
  { category: 'mouse', url: 'https://www.itopya.com/mouse_k30', minPrice: 500 },
  { category: 'headset', url: 'https://www.itopya.com/kulaklik_k31', minPrice: 600 },
];

const HEPSIBURADA_CATEGORIES = [
  { category: 'gpu', url: 'https://www.hepsiburada.com/ekran-kartlari-c-204', minPrice: 4000 },
  { category: 'cpu', url: 'https://www.hepsiburada.com/islemciler-c-46', minPrice: 2500 },
  { category: 'motherboard', url: 'https://www.hepsiburada.com/anakartlar-c-152', minPrice: 2000 },
  { category: 'ram', url: 'https://www.hepsiburada.com/bilgisayar-ram-bellek-c-47', minPrice: 800 },
  { category: 'ssd', url: 'https://www.hepsiburada.com/ssd-solid-state-drive-c-114814', minPrice: 1200 },
  { category: 'psu', url: 'https://www.hepsiburada.com/power-supply-psu-c-1012', minPrice: 1500 },
  { category: 'case', url: 'https://www.hepsiburada.com/bilgisayar-kasalari-c-1013', minPrice: 1500 },
  { category: 'cooling', url: 'https://www.hepsiburada.com/islemci-sogutuculari-c-1125', minPrice: 700 },
  { category: 'monitor', url: 'https://www.hepsiburada.com/monitorler-c-57', minPrice: 2500 },
  { category: 'keyboard', url: 'https://www.hepsiburada.com/klavyeler-c-51', minPrice: 600 },
  { category: 'mouse', url: 'https://www.hepsiburada.com/mouse-c-52', minPrice: 500 },
  { category: 'headset', url: 'https://www.hepsiburada.com/oyuncu-kulakliklari-c-60004547', minPrice: 600 },
  { category: 'laptop', url: 'https://www.hepsiburada.com/laptop-notebook-dizustu-bilgisayarlar-c-98', minPrice: 15000 },
  { category: 'prebuilt', url: 'https://www.hepsiburada.com/masaustu-bilgisayarlar-c-34', minPrice: 12000 },
];

const GAMINGGEN_CATEGORIES = [
  { category: 'gpu', url: 'https://www.gaming.gen.tr/kategori/bilgisayar-bilesenleri/ekran-karti/', minPrice: 4000 },
  { category: 'cpu', url: 'https://www.gaming.gen.tr/kategori/bilgisayar-bilesenleri/islemci/', minPrice: 2500 },
  { category: 'motherboard', url: 'https://www.gaming.gen.tr/kategori/bilgisayar-bilesenleri/anakart/', minPrice: 2000 },
  { category: 'ram', url: 'https://www.gaming.gen.tr/kategori/bilgisayar-bilesenleri/ram-bellek/', minPrice: 800 },
  { category: 'ssd', url: 'https://www.gaming.gen.tr/kategori/bilgisayar-bilesenleri/ssd/', minPrice: 1200 },
  { category: 'psu', url: 'https://www.gaming.gen.tr/kategori/bilgisayar-bilesenleri/guc-kaynagi-psu/', minPrice: 1500 },
  { category: 'case', url: 'https://www.gaming.gen.tr/kategori/bilgisayar-bilesenleri/kasa/', minPrice: 1500 },
  { category: 'cooling', url: 'https://www.gaming.gen.tr/kategori/bilgisayar-bilesenleri/islemci-sogutucu/', minPrice: 700 },
  { category: 'monitor', url: 'https://www.gaming.gen.tr/kategori/monitor/', minPrice: 2500 },
  { category: 'keyboard', url: 'https://www.gaming.gen.tr/kategori/cevre-birimleri/klavye/', minPrice: 600 },
  { category: 'mouse', url: 'https://www.gaming.gen.tr/kategori/cevre-birimleri/mouse/', minPrice: 500 },
  { category: 'headset', url: 'https://www.gaming.gen.tr/kategori/cevre-birimleri/kulaklik/', minPrice: 600 },
  { category: 'prebuilt', url: 'https://www.gaming.gen.tr/kategori/hazir-sistemler/', minPrice: 15000 },
];

const TEKNOBIYOTIK_CATEGORIES = [
  { category: 'gpu', url: 'https://www.teknobiyotik.com/donanim/ekran-kart.html', minPrice: 4000 },
  { category: 'cpu', url: 'https://www.teknobiyotik.com/donanim/islemci-cpu.html', minPrice: 2500 },
  { category: 'motherboard', url: 'https://www.teknobiyotik.com/donanim/anakart-mainboard.html', minPrice: 2000 },
  { category: 'ram', url: 'https://www.teknobiyotik.com/donanim/ram-bellek.html', minPrice: 800 },
  { category: 'psu', url: 'https://www.teknobiyotik.com/donanim/psu-guc-kaynagi-power-supply.html', minPrice: 1500 },
  { category: 'case', url: 'https://www.teknobiyotik.com/donanim/pc-kasa.html', minPrice: 1500 },
  { category: 'cooling', url: 'https://www.teknobiyotik.com/donanim/islemci-sogutucu.html', minPrice: 700 },
];

const INVENTUS_CATEGORIES = [
  { category: 'gpu', url: 'https://inventus.com.tr/mi_products/ProductList.aspx?DTID=21', minPrice: 4000 },
  { category: 'cpu', url: 'https://inventus.com.tr/mi_products/ProductList.aspx?DTID=2', minPrice: 2500 },
  { category: 'motherboard', url: 'https://inventus.com.tr/mi_products/ProductList.aspx?DTID=1', minPrice: 2000 },
  { category: 'ram', url: 'https://inventus.com.tr/mi_products/ProductList.aspx?DTID=26', minPrice: 800 },
  { category: 'ssd', url: 'https://inventus.com.tr/mi_products/ProductList.aspx?DTID=2267', minPrice: 1200 },
  { category: 'psu', url: 'https://inventus.com.tr/mi_products/ProductList.aspx?DTID=41', minPrice: 1500 },
  { category: 'case', url: 'https://inventus.com.tr/mi_products/ProductList.aspx?DTID=40', minPrice: 1500 },
  { category: 'cooling', url: 'https://inventus.com.tr/mi_products/ProductList.aspx?DTID=1979', minPrice: 700 },
  { category: 'monitor', url: 'https://inventus.com.tr/mi_products/ProductList.aspx?DTID=2215', minPrice: 2500 },
  { category: 'keyboard', url: 'https://inventus.com.tr/mi_products/ProductList.aspx?DTID=43', minPrice: 600 },
  { category: 'mouse', url: 'https://inventus.com.tr/mi_products/ProductList.aspx?DTID=44', minPrice: 500 },
  { category: 'headset', url: 'https://inventus.com.tr/mi_products/ProductList.aspx?DTID=34', minPrice: 600 },
];

const GAMEGARAJ_CATEGORIES = [
  { category: 'gpu', url: 'https://www.gamegaraj.com/bilgisayar-parcalari/ekran-karti/?stock=true', minPrice: 4000 },
  { category: 'motherboard', url: 'https://www.gamegaraj.com/bilgisayar-parcalari/anakart/?stock=true', minPrice: 2000 },
  { category: 'monitor', url: 'https://www.gamegaraj.com/oyuncu-monitoru/?stock=true', minPrice: 2500 },
  { category: 'laptop', url: 'https://www.gamegaraj.com/laptop/gaming-laptop/?stock=true', minPrice: 15000 },
  { category: 'prebuilt', url: 'https://www.gamegaraj.com/oem-paketler/?stock=true', minPrice: 15000 },
];

const VIZYON_CATEGORIES = [
  { category: 'gpu', url: 'https://www.vizyonbilgisayar.com/ekran-karti', minPrice: 4000 },
  { category: 'cpu', url: 'https://www.vizyonbilgisayar.com/islemci', minPrice: 2500 },
  { category: 'motherboard', url: 'https://www.vizyonbilgisayar.com/anakart', minPrice: 2000 },
  { category: 'ram', url: 'https://www.vizyonbilgisayar.com/ram', minPrice: 800 },
  { category: 'ssd', url: 'https://www.vizyonbilgisayar.com/ssd', minPrice: 1200 },
  { category: 'psu', url: 'https://www.vizyonbilgisayar.com/guc-kaynagi', minPrice: 1500 },
  { category: 'case', url: 'https://www.vizyonbilgisayar.com/bilgisayar-kasasi', minPrice: 1500 },
  { category: 'monitor', url: 'https://www.vizyonbilgisayar.com/monitor', minPrice: 2500 },
  { category: 'keyboard', url: 'https://www.vizyonbilgisayar.com/klavye', minPrice: 600 },
  { category: 'mouse', url: 'https://www.vizyonbilgisayar.com/mouse', minPrice: 500 },
  { category: 'headset', url: 'https://www.vizyonbilgisayar.com/kulaklik', minPrice: 600 },
  { category: 'laptop', url: 'https://www.vizyonbilgisayar.com/notebook', minPrice: 15000 },
];

const NOVA_CATEGORIES = [
  { category: 'gpu', url: 'https://www.novabilgisayar.com/Ekran-Kartlari', minPrice: 4000 },
  { category: 'cpu', url: 'https://www.novabilgisayar.com/Islemciler', minPrice: 2500 },
  { category: 'motherboard', url: 'https://www.novabilgisayar.com/Anakartlar', minPrice: 2000 },
  { category: 'ssd', url: 'https://www.novabilgisayar.com/SSD-Diskler', minPrice: 1200 },
  { category: 'monitor', url: 'https://www.novabilgisayar.com/Monitorler', minPrice: 2500 },
  { category: 'mouse', url: 'https://www.novabilgisayar.com/Mouse', minPrice: 500 },
  { category: 'headset', url: 'https://www.novabilgisayar.com/Kulakliklar', minPrice: 600 },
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

const STOP_WORDS = new Set([
  'ekran', 'karti', 'kartı', 'islemci', 'işlemci', 'anakart', 'bellek', 'ram', 'ssd', 'nvme',
  'guc', 'güç', 'kaynagi', 'kaynağı', 'kasa', 'kasasi', 'kasası', 'oyuncu', 'gaming', 'monitor',
  'monitör', 'klavye', 'klavyesi', 'mouse', 'kulaklik', 'kulaklık', 'kulakligi', 'kulaklığı',
  'sogutucu', 'soğutucu', 'sivi', 'sıvı', 'hava', 'notebook', 'laptop', 'bilgisayar', 'bit',
  'edition', 'series', 'turkce', 'türkçe', 'siyah', 'black', 'tray', 'fansiz', 'fansız', 'kablolu',
]);

function extractModelTokens(str) {
  return new Set(
    str
      .toLowerCase()
      .replace(/ğ/g, 'g')
      .replace(/ü/g, 'u')
      .replace(/ş/g, 's')
      .replace(/ı/g, 'i')
      .replace(/ö/g, 'o')
      .replace(/ç/g, 'c')
      .replace(/[^a-z0-9]+/g, ' ')
      .split(/\s+/)
      .filter((t) => t.length >= 2 && !STOP_WORDS.has(t))
  );
}

function extractKeyModifiers(str) {
  const s = str.toLowerCase();
  return {
    gb: s.match(/\b(\d+)\s*gb\b/)?.[1] ?? '',
    tb: s.match(/\b(\d+)\s*tb\b/)?.[1] ?? '',
    ti: /\bti\b/.test(s),
    super: /\bsuper\b/.test(s),
    xt: /\bxt\b/.test(s),
    xtx: /\bxtx\b/.test(s),
    gre: /\bgre\b/.test(s),
    x3d: /x3d/.test(s),
    white: /\b(white|beyaz)\b/.test(s),
    wifi: /\bwifi\b/.test(s),
  };
}

const GENERIC_SKU_STOP = new Set([
  'gddr6', 'gddr6x', 'gddr7', 'ddr4', 'ddr5', 'pcie4', 'pcie5', 'sata3', 'usb3', 'wifi6', 'wifi6e', 'wifi7',
  'atx3', '1080p', '1440p', '2160p', '128bit', '192bit', '256bit', '384bit', '512bit',
  '144hz', '165hz', '180hz', '200hz', '240hz', '280hz', '300hz', '360hz', '480hz',
  '16gb', '32gb', '64gb', '12gb', '24gb', '500gb', '512gb', '1000gb', '2000gb', '1tb', '2tb', '4tb',
  'lga1700', 'lga1851', 'am4', 'am5', 'nvme', 'gen4', 'gen5', 'm2', 'rgb', 'argb', 'matx', 'eatx', 'mitx',
  'rtx3050', 'rtx3060', 'rtx4060', 'rtx4070', 'rtx5060', 'rtx5070', 'rtx5080', 'rtx5090',
  'rx7600', 'rx7700', 'rx7800', 'rx9060', 'rx9070', 'dlss4', 'fsr3', 'fsr4', 'w11h', 'w11p', 'freedos',
]);

function extractSkuCodes(str) {
  const tokens = String(str || '')
    .toUpperCase()
    .replace(/[^A-Z0-9-]+/g, ' ')
    .split(/\s+/)
    .map((t) => t.replace(/^-+|-+$/g, ''))
    .filter((t) => t.length >= 6 && /[A-Z]/.test(t) && /\d/.test(t));

  const codes = new Set();
  for (const t of tokens) {
    const clean = t.toLowerCase().replace(/-/g, '');
    if (clean.length < 6 || GENERIC_SKU_STOP.has(clean)) continue;
    // En az 2 harf ve 2 rakam içeren özgün üretici/model kodları (ör. VG249Q3A, CMK32GX5M2B6000C30, MZ-V9P2T0BW)
    const letters = (clean.match(/[a-z]/g) || []).length;
    const digits = (clean.match(/\d/g) || []).length;
    if (letters >= 2 && digits >= 2) {
      codes.add(clean);
    }
  }
  return codes;
}

function isSameExactProduct(existing, candidate) {
  if (existing.category !== candidate.category) return false;
  // Marka birebir aynı olmalı (ASUS ile MSI asla eşleşmez)
  if (existing.brand.toLowerCase() !== candidate.brand.toLowerCase()) return false;

  // Kritik model/kapasite/renk farkları varsa (8GB vs 16GB, Ti vs düz, White vs Black) eşleştirme
  const m1 = extractKeyModifiers(existing.name);
  const m2 = extractKeyModifiers(candidate.name);
  if (m1.gb && m2.gb && m1.gb !== m2.gb) return false;
  if (m1.tb && m2.tb && m1.tb !== m2.tb) return false;
  if (m1.ti !== m2.ti || m1.super !== m2.super || m1.xt !== m2.xt || m1.xtx !== m2.xtx) return false;
  if (m1.gre !== m2.gre || m1.x3d !== m2.x3d || m1.white !== m2.white || m1.wifi !== m2.wifi) return false;

  // 1. Özgün üretici SKU/MPN kodu birebir eşleşiyorsa (ör. VG249Q3A, PRO-B650M-P, SN850X)
  const sku1 = extractSkuCodes(existing.name);
  const sku2 = extractSkuCodes(candidate.name);
  if (sku1.size > 0 && sku2.size > 0) {
    for (const code of sku1) {
      if (sku2.has(code)) return true;
    }
  }

  // 2. Model token örtüşmesi
  const t1 = extractModelTokens(existing.name);
  const t2 = extractModelTokens(candidate.name);
  if (t1.size === 0 || t2.size === 0) return false;

  let overlap = 0;
  for (const t of t1) {
    if (t2.has(t)) overlap++;
  }
  const ratio = overlap / Math.max(Math.min(t1.size, t2.size), 1);
  return ratio >= 0.8;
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

function urlMatchesTitle(url, title) {
  const norm = (s) =>
    String(s || '')
      .toLowerCase()
      .replace(/ğ/g, 'g')
      .replace(/ü/g, 'u')
      .replace(/ş/g, 's')
      .replace(/ı/g, 'i')
      .replace(/ö/g, 'o')
      .replace(/ç/g, 'c')
      .replace(/[^a-z0-9]+/g, ' ')
      .trim();
  const tokens = norm(title)
    .split(' ')
    .filter((t) => t.length >= 3);
  const urlPath = norm(String(url || '').replace(/^https?:\/\/[^/]+/, ''));
  const overlap = tokens.filter((t) => urlPath.includes(t));
  return overlap.length >= 2;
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

    // Yalnızca ürün kartının kendi product-list-link bağlantısını al (banner/kampanya linklerini asla alma)
    const hrefMatch =
      block.match(/<a[^>]+class=["'][^"']*product-list[-_]+link[^"']*["'][^>]+href=["']((?:https:\/\/www\.vatanbilgisayar\.com)?\/[a-z0-9-]+\.html)["']/i) ||
      block.match(/<a[^>]+href=["']((?:https:\/\/www\.vatanbilgisayar\.com)?\/[a-z0-9-]+\.html)["'][^>]+class=["'][^"']*product-list[-_]+link[^"']*["']/i);
    const titleMatch = block.match(/product-list__product-name[\s\S]*?<h3[^>]*>([\s\S]*?)<\/h3>/i);
    const priceMatch = block.match(/product-list__price[^>]*>([\d.,]+)/i);
    const imgMatch =
      block.match(/data-src=["'](https?:\/\/[^"']+\.(?:jpg|jpeg|png|webp)[^"']*)["']/i) ||
      block.match(/<img[^>]+src=["'](https?:\/\/[^"']+\.(?:jpg|jpeg|png|webp)[^"']*)["']/i);

    if (!hrefMatch || !titleMatch || !priceMatch) continue;

    const rawHref = hrefMatch[1];
    const url = rawHref.startsWith('http') ? rawHref : `https://www.vatanbilgisayar.com${rawHref}`;
    const name = decodeHtml(titleMatch[1]);
    const price = parsePriceNumber(priceMatch[1]);

    if (!name || !price || price < catConfig.minPrice || price > 250000) continue;
    if (!urlMatchesTitle(url, name)) continue;

    items.push({
      store: 'Vatan Bilgisayar',
      category: catConfig.category,
      name,
      brand: detectBrand(name),
      price,
      url,
      image: imgMatch ? imgMatch[1] : undefined,
      inStock: true,
    });
  }

  return items;
}

/**
 * N11 kategori sayfasındaki Schema.org ItemList JSON-LD verisinden stoktaki ürünleri çıkarır.
 */
async function discoverN11Category(catConfig) {
  const html = await fetchHtml(catConfig.url);
  if (!html) return [];

  const items = [];
  const ldMatches = [...html.matchAll(/<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)];

  for (const m of ldMatches) {
    try {
      const parsed = JSON.parse(m[1].trim());
      if (parsed['@type'] !== 'ItemList' || !Array.isArray(parsed.itemListElement)) continue;

      for (const entry of parsed.itemListElement) {
        if (items.length >= MAX_N11_ITEMS_PER_CAT) break;
        const prod = entry?.item;
        if (!prod || !prod.name || !prod.url) continue;

        const off = Array.isArray(prod.offers) ? prod.offers[0] : prod.offers;
        const price = parsePriceNumber(off?.price) ?? parsePriceNumber(off?.lowPrice);
        const avail = String(off?.availability || '');
        const inStock = avail ? !/OutOfStock|Discontinued|SoldOut/i.test(avail) : true;
        const name = decodeHtml(prod.name);
        const url = String(off?.url || prod.url);

        if (!inStock || !url.startsWith('https://www.n11.com/urun/')) continue;
        if (!price || price < catConfig.minPrice || price > 250000) continue;

        const imgRaw = Array.isArray(prod.image) ? prod.image[0] : prod.image;
        const image = typeof imgRaw === 'string' && imgRaw.startsWith('http') ? imgRaw : undefined;

        items.push({
          store: 'N11',
          category: catConfig.category,
          name,
          brand: prod.brand?.name ? decodeHtml(prod.brand.name) : detectBrand(name),
          price,
          url,
          image,
          inStock: true,
        });
      }
    } catch {
      // ignore invalid JSON-LD
    }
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

          const imgRaw = Array.isArray(n.image) ? n.image[0] : n.image;
          const image = typeof imgRaw === 'string' && imgRaw.startsWith('http') ? imgRaw : undefined;

          if (inStock && name && price && price >= catConfig.minPrice && price <= 250000) {
            items.push({
              store: 'İtopya',
              category: catConfig.category,
              name,
              brand: detectBrand(name),
              price,
              url,
              image,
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

/**
 * Hepsiburada kategori sayfasındaki Schema.org ItemList JSON-LD üzerinden stoktaki ürünleri çeker.
 */
async function discoverHepsiburadaCategory(catConfig) {
  const html = await fetchHtml(catConfig.url);
  if (!html) return [];

  const items = [];
  const scripts = html.match(/<script[^>]+type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi) || [];

  for (const script of scripts) {
    const inner = script.replace(/^<script[^>]*>/i, '').replace(/<\/script>$/i, '').trim();
    try {
      const parsed = JSON.parse(inner);
      if (parsed?.['@type'] !== 'ItemList' || !Array.isArray(parsed.itemListElement)) continue;

      for (const entry of parsed.itemListElement) {
        if (items.length >= MAX_HB_ITEMS_PER_CAT) break;
        const prod = entry?.item;
        if (!prod || prod['@type'] !== 'Product') continue;

        const offer = Array.isArray(prod.offers) ? prod.offers[0] : prod.offers;
        const avail = String(offer?.availability || '');
        if (avail && !/InStock/i.test(avail)) continue;

        const name = decodeHtml(prod.name || '');
        const url = String(offer?.url || prod.url || '').split('?')[0];
        const price = parsePriceNumber(offer?.price);
        const rawImg = Array.isArray(prod.image) ? prod.image[0] : prod.image;
        const image = typeof rawImg === 'string' && rawImg.startsWith('http') ? rawImg : undefined;

        if (!name || !url.startsWith('http') || !price || price < catConfig.minPrice || price > 250000) continue;
        if (!urlMatchesTitle(url, name)) continue;

        items.push({
          store: 'Hepsiburada',
          category: catConfig.category,
          name,
          brand: prod.brand?.name ? decodeHtml(prod.brand.name) : detectBrand(name),
          price,
          url,
          image,
          inStock: true,
        });
      }
    } catch {
      // ignore invalid JSON-LD
    }
  }

  return items;
}

/**
 * Gaming.Gen.TR kategori sayfasındaki WooCommerce ürün kartlarından stoktaki ürünleri çeker.
 */
async function discoverGamingGenCategory(catConfig) {
  const html = await fetchHtml(catConfig.url);
  if (!html) return [];

  const items = [];
  const cards = html.split(/<li[^>]+class=["'][^"']*\bproduct\b[^"']*["']/i).slice(1);

  for (const rawCard of cards) {
    if (items.length >= MAX_GG_ITEMS_PER_CAT) break;
    const endIdx = rawCard.indexOf('</li>');
    const card = endIdx > 0 ? rawCard.slice(0, endIdx) : rawCard.slice(0, 3500);

    if (/outofstock|Stokta Yok|Tükendi/i.test(card)) continue;
    if (!/Sepete Ekle|add_to_cart_button/i.test(card)) continue;

    const hrefMatch = card.match(/href=["'](https:\/\/www\.gaming\.gen\.tr\/urun\/[^"']+)["']/i);
    const titleMatch = card.match(/woocommerce-loop-product__title[^>]*>([\s\S]*?)<\/h2>/i);
    const priceBlock = card.match(/<span class=["']price["']>([\s\S]*?)<\/span>\s*<\/a>/i)?.[1] || card;
    const insPrice = priceBlock.match(/<ins[^>]*>[\s\S]*?<bdi>([\d.,]+)/i);
    const regPrice = priceBlock.match(/<bdi>([\d.,]+)/i);
    const imgMatch =
      card.match(/class=["'][^"']*attachment-woocommerce_thumbnail[^"']*["'][^>]*src=["'](https?:\/\/[^"']+)["']/i) ||
      card.match(/<img[^>]+src=["'](https:\/\/www\.gaming\.gen\.tr\/wp-content\/uploads\/[^"']+\.(?:jpg|jpeg|png|webp))["']/i);

    if (!hrefMatch || !titleMatch || (!insPrice && !regPrice)) continue;

    const url = hrefMatch[1].split('?')[0];
    const name = decodeHtml(titleMatch[1]);
    const price = parsePriceNumber((insPrice || regPrice)[1]);

    if (!name || !price || price < catConfig.minPrice || price > 250000) continue;
    if (!urlMatchesTitle(url, name)) continue;

    items.push({
      store: 'Gaming.Gen.TR',
      category: catConfig.category,
      name,
      brand: detectBrand(name),
      price,
      url,
      image: imgMatch ? imgMatch[1] : undefined,
      inStock: true,
    });
  }

  return items;
}

/**
 * Teknobiyotik kategori sayfasından stoktaki ürünleri çeker.
 */
async function discoverTeknobiyotikCategory(catConfig) {
  const html = await fetchHtml(catConfig.url);
  if (!html) return [];

  const items = [];
  const blocks = html.split(/class=["'][^"']*product-image["']/i).slice(1);

  for (const rawBlock of blocks) {
    if (items.length >= MAX_TB_ITEMS_PER_CAT) break;
    const block = rawBlock.slice(0, 3500);
    if (/Stokta Yok|Tükendi|out-of-stock/i.test(block)) continue;

    const linkMatch = block.match(/<h3[^>]+class=["'][^"']*product-name["'][^>]*>[\s\S]*?<a[^>]+href=["'](https:\/\/www\.teknobiyotik\.com\/[^"']+\.html)["'][^>]+title=["']([^"']+)["']/i);
    const specialPrice = block.match(/special-price[\s\S]*?<span[^>]+class=["']price["'][^>]*>([\d.,]+)/i);
    const regPrice = block.match(/<span[^>]+class=["']price["'][^>]*>([\d.,]+)/i);
    const imgMatch = block.match(/<img[^>]+src=["'](https:\/\/www\.teknobiyotik\.com\/media\/catalog\/product\/[^"']+\.(?:jpg|jpeg|png|webp))["']/i);

    if (!linkMatch || (!specialPrice && !regPrice)) continue;

    const url = linkMatch[1].split('?')[0];
    const name = decodeHtml(linkMatch[2]);
    const price = parsePriceNumber((specialPrice || regPrice)[1]);

    if (!name || !price || price < catConfig.minPrice || price > 250000) continue;
    if (!urlMatchesTitle(url, name)) continue;

    items.push({
      store: 'Teknobiyotik',
      category: catConfig.category,
      name,
      brand: detectBrand(name),
      price,
      url,
      image: imgMatch ? imgMatch[1] : undefined,
      inStock: true,
    });
  }

  return items;
}

/**
 * İnventus kategori tablosundan (ProductList.aspx?DTID=...) stoktaki ürünleri çeker.
 */
async function discoverInventusCategory(catConfig) {
  const html = await fetchHtml(catConfig.url);
  if (!html) return [];

  const items = [];
  const rows = html.split(/<tr><td><div class=["']alc["']>/i).slice(1);

  for (const row of rows) {
    if (items.length >= MAX_INV_ITEMS_PER_CAT) break;
    // Yalnızca Sepete Ekle (ATC) butonu olan stoktaki ürünler
    if (!/onclick=['"]ATC\(["']?\d+/i.test(row)) continue;

    const linkMatch = row.match(/<strong>\s*<a[^>]+href=["'](\/mi_products\/Product\.aspx\?PID=\d+)["'][^>]*>([\s\S]*?)<\/a>\s*<\/strong>/i);
    const priceMatch = row.match(/class=["']lblrowUrunFiyat1["'][^>]*>([\d.,]+)/i);
    const imgMatch = row.match(/<img[^>]+src=["']((?:https?:)?\/\/inventus\.com\.tr\/images\/products\/[^"']+)["']/i);

    if (!linkMatch || !priceMatch) continue;

    const url = `https://inventus.com.tr${linkMatch[1]}`;
    const name = decodeHtml(linkMatch[2]);
    const price = parsePriceNumber(priceMatch[1]);
    const rawImg = imgMatch ? imgMatch[1] : undefined;
    const image = rawImg ? (rawImg.startsWith('//') ? `https:${rawImg}` : rawImg) : undefined;

    if (!name || !price || price < catConfig.minPrice || price > 250000) continue;

    items.push({
      store: 'İnventus',
      category: catConfig.category,
      name,
      brand: detectBrand(name),
      price,
      url,
      image,
      inStock: true,
    });
  }

  return items;
}

/**
 * GameGaraj kategori sayfasından (?stock=true) stoktaki ürünleri çeker.
 */
async function discoverGameGarajCategory(catConfig) {
  const html = await fetchHtml(catConfig.url);
  if (!html) return [];

  const items = [];
  const cards = html.split(/js-product-card-fold-image/i).slice(1);

  for (const rawCard of cards) {
    if (items.length >= MAX_GAMEGARAJ_ITEMS_PER_CAT) break;
    const card = rawCard.slice(0, 3200);
    if (/Stokta Yok|Tükendi|role="alert"/i.test(card)) continue;

    const linkMatch = card.match(/<a[^>]+href=["'](\/[^"']+\/)["'][^>]+title=["']([^"']+)["'][^>]*class=["'][^"']*btn-product-review/i);
    const priceMatch = card.match(/([\d]{1,3}(?:\.[\d]{3})+(?:,[\d]{2})?)\s*(?:TL|₺)/i);
    const imgMatch = rawCard.slice(0, 300).match(/data-src=["'](https:\/\/[^"']+)["']/i) ||
      card.match(/data-src=["'](https:\/\/gamegaraj\.mncdn\.com\/[^"']+)["']/i);

    if (!linkMatch || !priceMatch) continue;

    const url = `https://www.gamegaraj.com${linkMatch[1]}`;
    const name = decodeHtml(linkMatch[2]);
    const price = parsePriceNumber(priceMatch[1]);

    if (!name || !price || price < catConfig.minPrice || price > 250000) continue;
    if (!urlMatchesTitle(url, name)) continue;

    items.push({
      store: 'GameGaraj',
      category: catConfig.category,
      name,
      brand: detectBrand(name),
      price,
      url,
      image: imgMatch ? imgMatch[1] : undefined,
      inStock: true,
    });
  }

  return items;
}

/**
 * Vizyon Bilgisayar kategori sayfasından stoktaki ürünleri (Sepete Ekle + Ürün Kodu + 1000px görsel) çeker.
 */
async function discoverVizyonCategory(catConfig) {
  const html = await fetchHtml(catConfig.url);
  if (!html) return [];

  const items = [];
  const cards = html.split(/image-wrapper">/i).slice(1);

  for (const rawCard of cards) {
    if (items.length >= MAX_VIZYON_ITEMS_PER_CAT) break;
    const card = rawCard.slice(0, 5000);
    if (!/btn-cart|addCart\(/i.test(card)) continue;
    if (/Stokta Yok|Tükendi|Haber Ver/i.test(card)) continue;

    const linkMatch = card.match(/<a[^>]+href=["'](https:\/\/www\.vizyonbilgisayar\.com\/[^"']+)["'][^>]+class=["'][^"']*c-p-i-link["'][^>]+title=["']([^"']+)["']/i);
    const priceMatch = card.match(/class=["']sale-price\s*["'][^>]*>([\d.,]+)\s*TL/i);
    const imgMatch = card.match(/<img[^>]+src=["'](https:\/\/percdn\.com\/[^"']+)["'][^>]+class=["'][^"']*main-image["']/i);

    if (!linkMatch || !priceMatch) continue;

    const url = linkMatch[1].split('?')[0];
    const name = decodeHtml(linkMatch[2]);
    const price = parsePriceNumber(priceMatch[1]);

    if (!name || !price || price < catConfig.minPrice || price > 250000) continue;
    if (!urlMatchesTitle(url, name)) continue;

    items.push({
      store: 'Vizyon Bilgisayar',
      category: catConfig.category,
      name,
      brand: detectBrand(name),
      price,
      url,
      image: imgMatch ? imgMatch[1] : undefined,
      inStock: true,
    });
  }

  return items;
}

/**
 * Nova Bilgisayar kategori sayfasından yalnızca STOKTA rozetli ürünleri çeker.
 */
async function discoverNovaCategory(catConfig) {
  const html = await fetchHtml(catConfig.url);
  if (!html) return [];

  const items = [];
  const cards = html.split(/class=["']product-img-wrap["']/i).slice(1);

  for (const rawCard of cards) {
    if (items.length >= MAX_NOVA_ITEMS_PER_CAT) break;
    const card = rawCard.slice(0, 3000);
    if (!/stock-badge[^>]*>\s*STOKTA\s*</i.test(card)) continue;

    const linkMatch = card.match(/<h3[^>]+class=["']product-title["'][^>]*>\s*<a[^>]+href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/i);
    const priceMatch = card.match(/class=["']price-val["'][^>]*>([\d.,]+)</i);
    const imgMatch = card.match(/<img[^>]+src=["']([^"']+)["']/i);

    if (!linkMatch || !priceMatch) continue;

    const relUrl = linkMatch[1].replace(/^\/+/, '');
    const url = relUrl.startsWith('http') ? relUrl : `https://www.novabilgisayar.com/${relUrl}`;
    const name = decodeHtml(linkMatch[2]);
    const price = parsePriceNumber(priceMatch[1]);
    const rawImg = imgMatch ? imgMatch[1].trim() : '';
    const image = rawImg
      ? rawImg.startsWith('http')
        ? rawImg
        : `https://www.novabilgisayar.com/${rawImg.replace(/^\/+/, '')}`
      : undefined;

    if (!name || !price || price < catConfig.minPrice || price > 250000) continue;
    if (!urlMatchesTitle(url, name)) continue;

    items.push({
      store: 'Nova Bilgisayar',
      category: catConfig.category,
      name,
      brand: detectBrand(name),
      price,
      url,
      image,
      inStock: true,
    });
  }

  return items;
}

function mergeDuplicateProducts(products) {
  const merged = [];
  let mergeCount = 0;

  for (const prod of products) {
    const match = merged.find((existing) => isSameExactProduct(existing, prod));
    if (!match) {
      merged.push(prod);
      continue;
    }

    // Farklı mağaza tekliflerini tek üründe birleştir
    if (!match.image && prod.image) match.image = prod.image;
    for (const off of prod.offers || []) {
      const exists = match.offers.some((o) => o.url === off.url || (o.store === off.store && o.price === off.price));
      if (!exists) {
        match.offers.push(off);
      }
    }
    const active = match.offers.filter((o) => o.inStock && o.verified && o.price > 0);
    if (active.length > 0) {
      match.marketAvgPrice = Math.round(active.reduce((s, o) => s + o.price, 0) / active.length);
      const minP = Math.min(...active.map((o) => o.price));
      if (Array.isArray(match.priceHistory) && match.priceHistory.length > 0) {
        match.priceHistory[match.priceHistory.length - 1].minPrice = minP;
      }
    }
    mergeCount++;
  }

  return { merged, mergeCount };
}

function findMatchingProduct(products, candidate) {
  // 1. Aynı URL zaten varsa doğrudan eşleştir
  for (const p of products) {
    if (p.offers.some((o) => o.url === candidate.url)) return p;
  }

  // 2. Yalnızca birebir aynı marka + aynı tam model eşleşmesi
  for (const p of products) {
    if (isSameExactProduct(p, candidate)) return p;
  }

  return null;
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

  console.log('N11 kategorileri taranıyor...');
  for (const cat of N11_CATEGORIES) {
    const found = await discoverN11Category(cat);
    console.log(`  [N11] ${cat.category}: ${found.length} stokta ürün bulundu`);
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

  console.log('Hepsiburada kategorileri taranıyor...');
  for (const cat of HEPSIBURADA_CATEGORIES) {
    const found = await discoverHepsiburadaCategory(cat);
    console.log(`  [Hepsiburada] ${cat.category}: ${found.length} stokta ürün bulundu`);
    discovered.push(...found);
    await sleep(DELAY_MS);
  }

  console.log('Gaming.Gen.TR kategorileri taranıyor...');
  for (const cat of GAMINGGEN_CATEGORIES) {
    const found = await discoverGamingGenCategory(cat);
    console.log(`  [Gaming.Gen.TR] ${cat.category}: ${found.length} stokta ürün bulundu`);
    discovered.push(...found);
    await sleep(DELAY_MS);
  }

  console.log('Teknobiyotik kategorileri taranıyor...');
  for (const cat of TEKNOBIYOTIK_CATEGORIES) {
    const found = await discoverTeknobiyotikCategory(cat);
    console.log(`  [Teknobiyotik] ${cat.category}: ${found.length} stokta ürün bulundu`);
    discovered.push(...found);
    await sleep(DELAY_MS);
  }

  console.log('İnventus kategorileri taranıyor...');
  for (const cat of INVENTUS_CATEGORIES) {
    const found = await discoverInventusCategory(cat);
    console.log(`  [İnventus] ${cat.category}: ${found.length} stokta ürün bulundu`);
    discovered.push(...found);
    await sleep(DELAY_MS);
  }

  console.log('GameGaraj kategorileri taranıyor...');
  for (const cat of GAMEGARAJ_CATEGORIES) {
    const found = await discoverGameGarajCategory(cat);
    console.log(`  [GameGaraj] ${cat.category}: ${found.length} stokta ürün bulundu`);
    discovered.push(...found);
    await sleep(DELAY_MS);
  }

  console.log('Vizyon Bilgisayar kategorileri taranıyor...');
  for (const cat of VIZYON_CATEGORIES) {
    const found = await discoverVizyonCategory(cat);
    console.log(`  [Vizyon Bilgisayar] ${cat.category}: ${found.length} stokta ürün bulundu`);
    discovered.push(...found);
    await sleep(DELAY_MS);
  }

  console.log('Nova Bilgisayar kategorileri taranıyor...');
  for (const cat of NOVA_CATEGORIES) {
    const found = await discoverNovaCategory(cat);
    console.log(`  [Nova Bilgisayar] ${cat.category}: ${found.length} stokta ürün bulundu`);
    discovered.push(...found);
    await sleep(DELAY_MS);
  }

  let addedProducts = 0;
  let addedOffers = 0;
  let updatedOffers = 0;
  let skippedCategoryMismatch = 0;

  for (const item of discovered) {
    // Başlık ile kategori uyuşmuyorsa (ör: anakart kategorisinden başka ürün geldiyse) reddet
    if (!isTitleValidForCategory(item.name, item.category)) {
      skippedCategoryMismatch++;
      continue;
    }

    const existing = findMatchingProduct(products, item);

    if (existing) {
      if (!existing.image && item.image) {
        existing.image = item.image;
        updatedOffers++;
      }
      const sameUrl = existing.offers.find((o) => o.url === item.url);
      if (sameUrl) {
        if (sameUrl.price !== item.price || !sameUrl.inStock || !sameUrl.verified) {
          sameUrl.price = item.price;
          sameUrl.inStock = true;
          sameUrl.verified = true;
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

    const slug = slugify(item.name);
    if (!slug || products.some((p) => p.slug === slug)) continue;

    products.push({
      id: `${item.category}-${slug.slice(0, 32)}`,
      slug,
      name: item.name,
      brand: item.brand,
      category: item.category,
      ...(item.image ? { image: item.image } : {}),
      shortDesc: `${item.name} için stoktaki mağaza fiyatları ve doğrudan satın alma bağlantıları.`,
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

  const { merged: finalProducts, mergeCount } = mergeDuplicateProducts(products);

  if (addedProducts > 0 || addedOffers > 0 || updatedOffers > 0 || mergeCount > 0) {
    fs.writeFileSync(PRODUCTS_PATH, JSON.stringify(finalProducts, null, 2) + '\n', 'utf8');
    console.log(
      `\nKeşif tamamlandı => Yeni ürün/model: ${addedProducts} | Yeni satıcı teklifi: ${addedOffers} | Güncellenen teklif: ${updatedOffers} | SKU ile birleştirilen ürün: ${mergeCount} | Kategori uyumsuzluğu nedeniyle elenen: ${skippedCategoryMismatch}`
    );
  } else {
    console.log('\nKeşif tamamlandı => Yeni değişiklik yok.');
  }
}

main().catch((err) => {
  console.error('Ürün keşif botu hatası:', err);
  process.exit(1);
});
