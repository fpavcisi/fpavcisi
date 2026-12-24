/**
 * fpavcisi.com — Instagram 9:16 (1080x1920) Story Fiyat Kartı Üretici
 * Kullanım:
 *   node scripts/generate-instagram-story.mjs           (gpu, monitor, cpu için 3 story kartı)
 *   node scripts/generate-instagram-story.mjs gpu       (sadece ekran kartı)
 *   node scripts/generate-instagram-story.mjs prebuilt  (hazır sistem)
 */

import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const EDGE_PATH = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const PRODUCTS_PATH = path.resolve(process.cwd(), 'src/data/products.json');
const LOGO_PATH = path.resolve(process.cwd(), 'public/icon.jpg');
const OUT_DIR = path.resolve(process.cwd(), 'instagram-stories');
const TMP_DIR = path.resolve(OUT_DIR, '_tmp');

fs.mkdirSync(OUT_DIR, { recursive: true });
fs.mkdirSync(TMP_DIR, { recursive: true });

const products = JSON.parse(fs.readFileSync(PRODUCTS_PATH, 'utf8'));
const logoDataUri = `data:image/jpeg;base64,${fs.readFileSync(LOGO_PATH).toString('base64')}`;

const CATEGORY_META = {
  gpu: { label: 'EKRAN KARTI', title: 'GÜNÜN EN UCUZ EKRAN KARTI' },
  monitor: { label: 'GAMING MONİTÖR', title: 'GÜNÜN EN UCUZ MONİTÖRÜ' },
  cpu: { label: 'İŞLEMCİ', title: 'GÜNÜN EN UCUZ İŞLEMCİSİ' },
  prebuilt: { label: 'HAZIR SİSTEM', title: 'GÜNÜN EN F/P HAZIR SİSTEMİ' },
  laptop: { label: 'GAMING LAPTOP', title: 'GÜNÜN EN UCUZ GAMING LAPTOPU' },
};

function formatTRY(n) {
  return '₺' + Math.round(n).toLocaleString('tr-TR');
}

function escapeHtml(s) {
  return String(s || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

async function fetchImageDataUri(url) {
  try {
    const res = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131.0.0.0 Safari/537.36',
      },
    });
    if (!res.ok) return null;
    const ct = res.headers.get('content-type') || 'image/jpeg';
    if (!ct.startsWith('image/')) return null;
    const buf = Buffer.from(await res.arrayBuffer());
    if (buf.length < 1500) return null;
    return `data:${ct};base64,${buf.toString('base64')}`;
  } catch {
    return null;
  }
}

function pickBestForCategory(catId) {
  const candidates = products
    .filter((p) => p.category === catId && p.image && p.offers.some((o) => o.inStock && o.verified && o.price > 0))
    .map((p) => {
      const valid = p.offers.filter((o) => o.inStock && o.verified && o.price > 0).sort((a, b) => a.price - b.price);
      const best = valid[0];
      const highest = valid[valid.length - 1];
      return { p, best, diff: highest ? highest.price - best.price : 0, offerCount: valid.length };
    })
    .sort((a, b) => (b.offerCount >= 2 ? 1 : 0) - (a.offerCount >= 2 ? 1 : 0) || b.diff - a.diff || b.p.fpScore - a.p.fpScore);

  return candidates[0] || null;
}

function renderStoryHtml({ meta, item, imgDataUri }) {
  const { p, best, diff, offerCount } = item;
  const specs = Object.entries(p.specs || {}).slice(0, 3);
  return `<!DOCTYPE html>
<html lang="tr">
<head>
<meta charset="utf-8" />
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body {
    width: 1080px; height: 1920px; overflow: hidden;
    font-family: 'Segoe UI', system-ui, -apple-system, sans-serif;
    background: radial-gradient(circle at 50% 18%, #064e3b 0%, #020617 55%, #020617 100%);
    color: #f8fafc;
    display: flex; flex-direction: column; justify-content: space-between;
    padding: 88px 72px 110px;
  }
  .top { display: flex; align-items: center; justify-content: space-between; }
  .brand { display: flex; align-items: center; gap: 20px; }
  .brand img { width: 76px; height: 76px; border-radius: 20px; border: 2px solid #10b981; }
  .brand-name { font-size: 34px; font-weight: 900; letter-spacing: -0.5px; }
  .brand-name span { color: #34d399; }
  .brand-sub { font-size: 20px; color: #94a3b8; font-weight: 600; }
  .pill {
    background: rgba(16,185,129,0.16); border: 2px solid rgba(52,211,153,0.45);
    color: #34d399; font-size: 22px; font-weight: 800; padding: 12px 26px; border-radius: 999px;
  }
  .hero { text-align: center; margin-top: 28px; }
  .kicker { color: #fbbf24; font-size: 26px; font-weight: 900; letter-spacing: 2px; margin-bottom: 14px; }
  .headline { font-size: 56px; font-weight: 900; line-height: 1.12; }
  .card {
    margin-top: 36px; background: rgba(15,23,42,0.88); border: 2px solid rgba(51,65,85,0.9);
    border-radius: 40px; padding: 48px; box-shadow: 0 30px 90px rgba(0,0,0,0.55);
  }
  .photo-box {
    width: 100%; height: 560px; background: #ffffff; border-radius: 28px;
    display: flex; align-items: center; justify-content: center; padding: 36px; overflow: hidden;
  }
  .photo-box img { max-width: 100%; max-height: 100%; object-fit: contain; }
  .title { margin-top: 36px; font-size: 36px; font-weight: 800; line-height: 1.28; color: #ffffff; }
  .specs { display: flex; flex-wrap: wrap; gap: 14px; margin-top: 24px; }
  .spec {
    background: #020617; border: 1.5px solid #1e293b; border-radius: 14px;
    padding: 12px 20px; font-size: 22px; color: #cbd5e1; font-weight: 600;
  }
  .spec b { color: #34d399; }
  .price-row {
    margin-top: 34px; padding-top: 30px; border-top: 2px solid #1e293b;
    display: flex; align-items: flex-end; justify-content: space-between;
  }
  .store { font-size: 24px; color: #94a3b8; font-weight: 700; }
  .store b { color: #34d399; }
  .price { font-size: 76px; font-weight: 900; color: #ffffff; letter-spacing: -2px; line-height: 1; margin-top: 8px; }
  .badge {
    background: #10b981; color: #020617; font-size: 26px; font-weight: 900;
    padding: 18px 28px; border-radius: 20px; text-align: center;
  }
  .footer {
    text-align: center; background: rgba(16,185,129,0.14); border: 2px solid rgba(16,185,129,0.4);
    border-radius: 28px; padding: 30px 36px;
  }
  .cta { font-size: 34px; font-weight: 900; color: #34d399; }
  .cta-sub { margin-top: 8px; font-size: 24px; color: #cbd5e1; font-weight: 600; }
</style>
</head>
<body>
  <div class="top">
    <div class="brand">
      <img src="${logoDataUri}" alt="F/P Avcısı" />
      <div>
        <div class="brand-name">F/P <span>Avcısı</span></div>
        <div class="brand-sub">fpavcisi.com • Canlı Fiyat</div>
      </div>
    </div>
    <div class="pill">${meta.label}</div>
  </div>

  <div class="hero">
    <div class="kicker">🔥 CANLI FİYAT RADARI</div>
    <div class="headline">${meta.title}</div>
  </div>

  <div class="card">
    <div class="photo-box">
      <img src="${imgDataUri}" alt="${escapeHtml(p.name)}" />
    </div>
    <div class="title">${escapeHtml(p.name)}</div>
    <div class="specs">
      ${specs.map(([k, v]) => `<div class="spec">${escapeHtml(k)}: <b>${escapeHtml(v)}</b></div>`).join('')}
      <div class="spec">F/P Skoru: <b>${p.fpScore}/100</b></div>
    </div>
    <div class="price-row">
      <div>
        <div class="store">En Ucuz: <b>${escapeHtml(best.store)}</b> (${offerCount} mağaza)</div>
        <div class="price">${formatTRY(best.price)}</div>
      </div>
      <div class="badge">${diff > 0 ? `${formatTRY(diff)}<br/>TASARRUF` : 'EN UCUZ<br/>STOKTA'}</div>
    </div>
  </div>

  <div class="footer">
    <div class="cta">🔗 Tüm Mağazalar: fpavcisi.com</div>
    <div class="cta-sub">Anlık indirimler için Telegram: @fpavcisi</div>
  </div>
</body>
</html>`;
}

async function main() {
  const arg = (process.argv[2] || '').toLowerCase();
  const targets = arg && CATEGORY_META[arg] ? [arg] : ['gpu', 'monitor', 'cpu'];

  for (const catId of targets) {
    const item = pickBestForCategory(catId);
    if (!item) {
      console.warn(`Atlandı (${catId}): uygun ürün yok`);
      continue;
    }
    const imgDataUri = await fetchImageDataUri(item.p.image);
    if (!imgDataUri) {
      console.warn(`Atlandı (${catId}): görsel indirilemedi`);
      continue;
    }

    const htmlPath = path.join(TMP_DIR, `story-${catId}.html`);
    const outPath = path.join(OUT_DIR, `story-${catId}.png`);
    fs.writeFileSync(htmlPath, renderStoryHtml({ meta: CATEGORY_META[catId], item, imgDataUri }), 'utf8');

    execFileSync(
      EDGE_PATH,
      [
        '--headless=new',
        '--disable-gpu',
        '--hide-scrollbars',
        '--window-size=1080,1920',
        `--screenshot=${outPath}`,
        `file:///${htmlPath.replace(/\\/g, '/')}`,
      ],
      { stdio: 'ignore' }
    );

    console.log(`✓ story-${catId}.png -> ${item.p.name} (${formatTRY(item.best.price)} @ ${item.best.store})`);
  }

  fs.rmSync(TMP_DIR, { recursive: true, force: true });
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
