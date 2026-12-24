/**
 * fpavcisi.com — Instagram 4:5 (1080x1350) Carousel Görsel Üretici
 * Canlı products.json verisinden popüler ürünleri alır, gerçek fotoğraflarıyla
 * 6 slaytlık profesyonel Instagram carousel PNG'leri üretir.
 */

import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const THEME = (process.argv[2] || 'populer').toLowerCase();
const EDGE_PATH = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const PRODUCTS_PATH = path.resolve(process.cwd(), 'src/data/products.json');
const LOGO_PATH = path.resolve(process.cwd(), 'public/icon.jpg');
const OUT_DIR = path.resolve(
  process.cwd(),
  THEME === 'populer' ? 'instagram-carousel' : `instagram-carousel/${THEME}`
);
const TMP_HTML_DIR = path.resolve(OUT_DIR, '_tmp');

fs.mkdirSync(OUT_DIR, { recursive: true });
fs.mkdirSync(TMP_HTML_DIR, { recursive: true });

const products = JSON.parse(fs.readFileSync(PRODUCTS_PATH, 'utf8'));
const logoDataUri = `data:image/jpeg;base64,${fs.readFileSync(LOGO_PATH).toString('base64')}`;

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
  const upgraded = url
    .replace(/_small\.jpg$/i, '_large.jpg')
    .replace(/\/222-222\//, '/550-550/');
  for (const candidate of [upgraded, url]) {
    try {
      const res = await fetch(candidate, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131.0.0.0 Safari/537.36',
        },
      });
      if (!res.ok) continue;
      const ct = res.headers.get('content-type') || 'image/jpeg';
      if (!ct.startsWith('image/')) continue;
      const buf = Buffer.from(await res.arrayBuffer());
      if (buf.length < 2000) continue;
      return `data:${ct};base64,${buf.toString('base64')}`;
    } catch {
      // try fallback
    }
  }
  return null;
}

function pickProduct(category, filterFn) {
  const candidates = products
    .filter((p) => p.category === category && p.image && (!filterFn || filterFn(p)))
    .map((p) => {
      const valid = (p.offers || [])
        .filter((o) => o.inStock && o.verified && o.price > 0)
        .sort((a, b) => a.price - b.price);
      if (valid.length === 0) return null;
      return {
        product: p,
        best: valid[0],
        highest: valid[valid.length - 1],
        count: valid.length,
        diff: valid[valid.length - 1].price - valid[0].price,
      };
    })
    .filter(Boolean)
    .sort((a, b) => b.count - a.count || b.diff - a.diff);

  return candidates[0];
}

const BASE_CSS = `
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body {
    width: 1080px;
    height: 1350px;
    overflow: hidden;
    background: #020617;
    color: #f8fafc;
    font-family: 'Segoe UI', -apple-system, BlinkMacSystemFont, Roboto, sans-serif;
  }
  .slide {
    position: relative;
    width: 1080px;
    height: 1350px;
    padding: 64px;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    background:
      radial-gradient(circle at 85% 15%, rgba(16, 185, 129, 0.22), transparent 45%),
      radial-gradient(circle at 15% 85%, rgba(14, 165, 233, 0.16), transparent 45%),
      linear-gradient(160deg, #061322 0%, #020617 65%, #051620 100%);
  }
  .topbar {
    display: flex;
    align-items: center;
    justify-content: space-between;
  }
  .brand {
    display: flex;
    align-items: center;
    gap: 16px;
  }
  .brand img {
    width: 64px;
    height: 64px;
    border-radius: 16px;
    border: 2px solid rgba(52, 211, 153, 0.45);
  }
  .brand-name {
    font-size: 32px;
    font-weight: 900;
    letter-spacing: -0.5px;
  }
  .brand-name span { color: #34d399; }
  .brand-sub {
    font-size: 18px;
    color: #94a3b8;
    font-weight: 600;
  }
  .pill {
    background: rgba(16, 185, 129, 0.14);
    border: 2px solid rgba(52, 211, 153, 0.4);
    color: #6ee7b7;
    padding: 12px 24px;
    border-radius: 999px;
    font-size: 22px;
    font-weight: 800;
  }
  .footer {
    display: flex;
    align-items: center;
    justify-content: space-between;
    border-top: 2px solid rgba(148, 163, 184, 0.16);
    padding-top: 28px;
    font-size: 22px;
    color: #94a3b8;
    font-weight: 700;
  }
  .footer strong { color: #34d399; }
  .dots {
    display: flex;
    gap: 10px;
  }
  .dot {
    width: 12px;
    height: 12px;
    border-radius: 999px;
    background: #334155;
  }
  .dot.active {
    width: 36px;
    background: #10b981;
  }
`;

function renderDots(activeIdx, total) {
  return `<div class="dots">${Array.from({ length: total })
    .map((_, i) => `<span class="dot ${i === activeIdx ? 'active' : ''}"></span>`)
    .join('')}</div>`;
}

function buildCoverHtml(totalSlides) {
  return `<!doctype html><html><head><meta charset="utf-8"><style>${BASE_CSS}
    .hero { margin: auto 0; display: flex; flex-direction: column; gap: 30px; }
    .tag {
      align-self: flex-start;
      background: #f59e0b;
      color: #020617;
      font-weight: 900;
      font-size: 24px;
      padding: 12px 26px;
      border-radius: 14px;
      letter-spacing: 0.6px;
    }
    h1 {
      font-size: 86px;
      line-height: 1.04;
      font-weight: 900;
      letter-spacing: -2px;
    }
    h1 span { color: #34d399; }
    .desc {
      font-size: 32px;
      color: #cbd5e1;
      line-height: 1.45;
      max-width: 900px;
    }
    .stats {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 20px;
      margin-top: 16px;
    }
    .stat {
      background: rgba(15, 23, 42, 0.85);
      border: 2px solid rgba(51, 65, 85, 0.8);
      border-radius: 24px;
      padding: 28px;
    }
    .stat-num { font-size: 46px; font-weight: 900; color: #34d399; }
    .stat-lbl { font-size: 20px; color: #94a3b8; font-weight: 700; margin-top: 6px; }
    .swipe {
      align-self: flex-start;
      margin-top: 12px;
      background: #10b981;
      color: #020617;
      font-size: 28px;
      font-weight: 900;
      padding: 20px 38px;
      border-radius: 20px;
    }
  </style></head><body>
    <div class="slide">
      <div class="topbar">
        <div class="brand">
          <img src="${logoDataUri}" />
          <div>
            <div class="brand-name">F/P <span>Avcısı</span></div>
            <div class="brand-sub">fpavcisi.com</div>
          </div>
        </div>
        <div class="pill">CANLI FİYATLAR</div>
      </div>

      <div class="hero">
        <div class="tag">${
          THEME === 'monitor'
            ? '🔥 EN UCUZ 180Hz / 240Hz MONİTÖRLER'
            : THEME === 'gaming-laptop'
              ? '🔥 EN UCUZ RTX GAMING LAPTOPLAR'
              : THEME === 'hazir-sistem'
                ? '🔥 EN UCUZ RTX / RX HAZIR SİSTEMLER'
                : '🔥 GÜNÜN POPÜLER FIRSATLARI'
        }</div>
        <h1>${
          THEME === 'monitor'
            ? '180Hz &amp; 240Hz<br/><span>En Ucuz</span><br/>Monitörler!'
            : 'Aynı Parçaya<br/><span>Binlerce TL</span><br/>Fazla Ödeme!'
        }</h1>
        <p class="desc">10 büyük Türkiye mağazasındaki en popüler bilgisayar parçalarının anlık en ucuz fiyatlarını senin için kıyasladık.</p>

        <div class="stats">
          <div class="stat"><div class="stat-num">850+</div><div class="stat-lbl">Stokta Ürün</div></div>
          <div class="stat"><div class="stat-num">10</div><div class="stat-lbl">Canlı Mağaza</div></div>
          <div class="stat"><div class="stat-num">%25'e</div><div class="stat-lbl">Varan Fark</div></div>
        </div>

        <div class="swipe">Fırsatları Görmek İçin Kaydır →</div>
      </div>

      <div class="footer">
        <div><strong>@fpavcisicom</strong> • fpavcisi.com</div>
        ${renderDots(0, totalSlides)}
      </div>
    </div>
  </body></html>`;
}

function buildProductHtml({ idx, totalSlides, catLabel, item, imgDataUri }) {
  const { product, best, count, diff } = item;
  return `<!doctype html><html><head><meta charset="utf-8"><style>${BASE_CSS}
    .body {
      margin: auto 0;
      display: flex;
      flex-direction: column;
      gap: 28px;
    }
    .photo-box {
      width: 100%;
      height: 500px;
      background: #ffffff;
      border-radius: 32px;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 36px;
      position: relative;
      box-shadow: 0 25px 60px rgba(0,0,0,0.45);
    }
    .photo-box img {
      width: 82%;
      height: 82%;
      object-fit: contain;
    }
    .cat-badge {
      position: absolute;
      top: 24px;
      left: 24px;
      background: #0f172a;
      color: #f8fafc;
      font-size: 22px;
      font-weight: 800;
      padding: 10px 22px;
      border-radius: 14px;
    }
    .cheap-badge {
      position: absolute;
      top: 24px;
      right: 24px;
      background: #10b981;
      color: #020617;
      font-size: 22px;
      font-weight: 900;
      padding: 10px 22px;
      border-radius: 14px;
    }
    .title {
      font-size: 40px;
      line-height: 1.22;
      font-weight: 900;
      color: #ffffff;
      display: -webkit-box;
      -webkit-line-clamp: 3;
      -webkit-box-orient: vertical;
      overflow: hidden;
    }
    .price-card {
      background: rgba(15, 23, 42, 0.9);
      border: 2px solid rgba(16, 185, 129, 0.45);
      border-radius: 28px;
      padding: 32px 36px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 20px;
    }
    .store-lbl {
      font-size: 24px;
      color: #94a3b8;
      font-weight: 700;
    }
    .store-lbl strong { color: #34d399; }
    .price {
      font-size: 68px;
      font-weight: 900;
      color: #ffffff;
      letter-spacing: -1.5px;
      margin-top: 4px;
    }
    .diff-box {
      background: rgba(245, 158, 11, 0.16);
      border: 2px solid rgba(245, 158, 11, 0.5);
      color: #fcd34d;
      border-radius: 20px;
      padding: 18px 24px;
      text-align: center;
      min-width: 240px;
    }
    .diff-num { font-size: 32px; font-weight: 900; }
    .diff-sub { font-size: 18px; font-weight: 700; margin-top: 4px; color: #fde68a; }
  </style></head><body>
    <div class="slide">
      <div class="topbar">
        <div class="brand">
          <img src="${logoDataUri}" />
          <div>
            <div class="brand-name">F/P <span>Avcısı</span></div>
            <div class="brand-sub">fpavcisi.com</div>
          </div>
        </div>
        <div class="pill">${idx} / ${totalSlides - 2} FIRSAT</div>
      </div>

      <div class="body">
        <div class="photo-box">
          <div class="cat-badge">${escapeHtml(catLabel)}</div>
          <div class="cheap-badge">✓ EN UCUZ</div>
          <img src="${imgDataUri}" />
        </div>

        <div class="title">${escapeHtml(product.name)}</div>

        <div class="price-card">
          <div>
            <div class="store-lbl">En Ucuz Mağaza: <strong>${escapeHtml(best.store)}</strong> (${count} satıcı)</div>
            <div class="price">${formatTRY(best.price)}</div>
          </div>
          ${
            diff > 100
              ? `<div class="diff-box">
                  <div class="diff-num">${formatTRY(diff)}</div>
                  <div class="diff-sub">Mağazalar Arası Fark</div>
                </div>`
              : `<div class="diff-box">
                  <div class="diff-num">STOKTA</div>
                  <div class="diff-sub">Canlı Doğrulandı</div>
                </div>`
          }
        </div>
      </div>

      <div class="footer">
        <div>Tüm satıcıları gör: <strong>fpavcisi.com</strong></div>
        ${renderDots(idx, totalSlides)}
      </div>
    </div>
  </body></html>`;
}

function buildOutroHtml(totalSlides) {
  return `<!doctype html><html><head><meta charset="utf-8"><style>${BASE_CSS}
    .center {
      margin: auto 0;
      text-align: center;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 28px;
    }
    .big-logo {
      width: 170px;
      height: 170px;
      border-radius: 40px;
      border: 4px solid rgba(52, 211, 153, 0.6);
      box-shadow: 0 20px 60px rgba(16, 185, 129, 0.35);
    }
    h2 {
      font-size: 74px;
      font-weight: 900;
      line-height: 1.08;
      letter-spacing: -1.5px;
    }
    h2 span { color: #34d399; }
    .sub {
      font-size: 30px;
      color: #cbd5e1;
      max-width: 820px;
      line-height: 1.45;
    }
    .cta-box {
      width: 100%;
      background: rgba(15, 23, 42, 0.9);
      border: 2px solid rgba(52, 211, 153, 0.45);
      border-radius: 28px;
      padding: 36px;
      display: flex;
      flex-direction: column;
      gap: 18px;
      margin-top: 10px;
    }
    .cta-row {
      font-size: 32px;
      font-weight: 800;
      color: #ffffff;
    }
    .cta-row span { color: #34d399; }
    .btn {
      background: #10b981;
      color: #020617;
      font-size: 30px;
      font-weight: 900;
      padding: 22px 44px;
      border-radius: 20px;
      margin-top: 8px;
    }
  </style></head><body>
    <div class="slide">
      <div class="topbar">
        <div class="brand">
          <img src="${logoDataUri}" />
          <div>
            <div class="brand-name">F/P <span>Avcısı</span></div>
            <div class="brand-sub">fpavcisi.com</div>
          </div>
        </div>
        <div class="pill">ÜCRETSİZ KIYASLA</div>
      </div>

      <div class="center">
        <img class="big-logo" src="${logoDataUri}" />
        <h2>Almadan Önce<br/><span>fpavcisi.com</span>'a Bak!</h2>
        <p class="sub">Her gece 00:00'da yenilenen günün fırsatları, uyumlu PC toplama ve anlık Telegram bildirimleri.</p>

        <div class="cta-box">
          <div class="cta-row">🌐 Web Sitesi: <span>fpavcisi.com</span></div>
          <div class="cta-row">📲 Telegram Kanalı: <span>@fpavcisi</span></div>
          <div class="cta-row">📸 Instagram: <span>@fpavcisicom</span></div>
        </div>

        <div class="btn">🔖 Kaydet • Arkadaşına Gönder • Takip Et</div>
      </div>

      <div class="footer">
        <div><strong>@fpavcisicom</strong> — Bilgisayar &amp; Donanım F/P Motoru</div>
        ${renderDots(totalSlides - 1, totalSlides)}
      </div>
    </div>
  </body></html>`;
}

function renderSlide(html, outPngPath, tmpName) {
  const htmlPath = path.join(TMP_HTML_DIR, tmpName);
  fs.writeFileSync(htmlPath, html, 'utf8');
  const fileUrl = `file:///${htmlPath.replace(/\\/g, '/')}`;
  execFileSync(
    EDGE_PATH,
    [
      '--headless=new',
      '--disable-gpu',
      '--hide-scrollbars',
      '--force-device-scale-factor=1',
      '--window-size=1080,1350',
      `--screenshot=${outPngPath}`,
      fileUrl,
    ],
    { stdio: 'ignore', timeout: 25000 }
  );
}

function pickTopN(category, n, filterFn) {
  return products
    .filter((p) => p.category === category && p.image && (!filterFn || filterFn(p)))
    .map((p) => {
      const valid = (p.offers || [])
        .filter((o) => o.inStock && o.verified && o.price > 0)
        .sort((a, b) => a.price - b.price);
      if (valid.length === 0) return null;
      return {
        product: p,
        best: valid[0],
        highest: valid[valid.length - 1],
        count: valid.length,
        diff: valid[valid.length - 1].price - valid[0].price,
      };
    })
    .filter(Boolean)
    .sort((a, b) => a.best.price - b.best.price)
    .slice(0, n);
}

async function main() {
  let picks = [];
  if (THEME === 'hazir-sistem') {
    picks = pickTopN('prebuilt', 4, (p) => /rtx\s*[345]\d{3}|rx\s*[679]\d{3}/i.test(p.name)).map((item) => ({
      label: 'Hazır Sistem',
      item,
    }));
  } else if (THEME === 'gaming-laptop') {
    picks = pickTopN('laptop', 4, (p) => /rtx/i.test(p.name)).map((item) => ({
      label: 'Gaming Laptop',
      item,
    }));
  } else if (THEME === 'monitor') {
    picks = pickTopN('monitor', 4, (p) => /180\s*hz|200\s*hz|240\s*hz|280\s*hz/i.test(p.name)).map((item) => ({
      label: 'Gaming Monitör',
      item,
    }));
  } else {
    picks = [
      { label: 'Ekran Kartı', item: pickProduct('gpu', (p) => /rtx 5060|rtx 5070/i.test(p.name)) || pickProduct('gpu') },
      { label: 'İşlemci', item: pickProduct('cpu', (p) => /ryzen 5 5600|7500f|7800x3d/i.test(p.name)) || pickProduct('cpu') },
      { label: 'Gaming Monitör', item: pickProduct('monitor', (p) => /180\s*hz|200\s*hz|240\s*hz/i.test(p.name)) || pickProduct('monitor') },
      { label: 'SSD Depolama', item: pickProduct('ssd', (p) => /1\s*tb/i.test(p.name)) || pickProduct('ssd') },
    ].filter((x) => x.item);
  }

  const totalSlides = picks.length + 2;

  // Slide 1: Cover
  renderSlide(buildCoverHtml(totalSlides), path.join(OUT_DIR, '01-kapak.png'), '01.html');
  console.log('✓ 01-kapak.png');

  // Slides 2..5: Products
  for (let i = 0; i < picks.length; i++) {
    const { label, item } = picks[i];
    const dataUri = (await fetchImageDataUri(item.product.image)) || logoDataUri;
    const fname = `0${i + 2}-${item.product.category}.png`;
    renderSlide(
      buildProductHtml({ idx: i + 1, totalSlides, catLabel: label, item, imgDataUri: dataUri }),
      path.join(OUT_DIR, fname),
      `0${i + 2}.html`
    );
    console.log(`✓ ${fname} -> ${item.product.name} (${formatTRY(item.best.price)} @ ${item.best.store})`);
  }

  // Slide 6: Outro
  const outroName = `0${totalSlides}-kapanis.png`;
  renderSlide(buildOutroHtml(totalSlides), path.join(OUT_DIR, outroName), 'outro.html');
  console.log(`✓ ${outroName}`);

  fs.rmSync(TMP_HTML_DIR, { recursive: true, force: true });
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
