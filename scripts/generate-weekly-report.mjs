/**
 * fpavcisi.com — Otomatik Haftalık Canlı Türkiye Donanım Fiyat Raporu Üretici
 * src/data/products.json verilerinden gerçek en düşük fiyatları ve mağaza farklarını hesaplayıp
 * src/data/articles.json içindeki haftalık fiyat raporu makalesini otomatik güncel tutar.
 */

import fs from 'node:fs';
import path from 'node:path';

const PRODUCTS_PATH = path.resolve(process.cwd(), 'src/data/products.json');
const ARTICLES_PATH = path.resolve(process.cwd(), 'src/data/articles.json');
const REPORT_SLUG = 'haftalik-turkiye-donanim-fiyat-raporu-ve-en-ucuz-firsatlar';

function formatTRY(n) {
  return Math.round(n).toLocaleString('tr-TR') + ' TL';
}

function getActiveOffers(p) {
  return (p.offers || [])
    .filter((o) => o.inStock && o.verified && o.price > 0)
    .sort((a, b) => a.price - b.price);
}

function getCheapestInCat(products, catId) {
  const list = products
    .filter((p) => p.category === catId && getActiveOffers(p).length > 0)
    .map((p) => ({ p, best: getActiveOffers(p)[0] }))
    .sort((a, b) => a.best.price - b.best.price);
  return list[0] || null;
}

function main() {
  const products = JSON.parse(fs.readFileSync(PRODUCTS_PATH, 'utf8'));
  const articles = JSON.parse(fs.readFileSync(ARTICLES_PATH, 'utf8'));

  const activeProducts = products.filter((p) => getActiveOffers(p).length > 0);
  const storeSet = new Set(activeProducts.flatMap((p) => getActiveOffers(p).map((o) => o.store)));
  const multiStore = activeProducts
    .map((p) => {
      const offers = getActiveOffers(p);
      const spread = offers.length >= 2 ? offers[offers.length - 1].price - offers[0].price : 0;
      return { p, best: offers[0], spread, offerCount: offers.length };
    })
    .filter((x) => x.spread > 0)
    .sort((a, b) => b.spread - a.spread);

  const gpu = getCheapestInCat(activeProducts, 'gpu');
  const cpu = getCheapestInCat(activeProducts, 'cpu');
  const monitor = getCheapestInCat(activeProducts, 'monitor');
  const prebuilt = getCheapestInCat(activeProducts, 'prebuilt');
  const ssd = getCheapestInCat(activeProducts, 'ssd');
  const topSpread = multiStore[0];

  const nowTr = new Date(Date.now() + 3 * 60 * 60 * 1000);
  const isoDate = nowTr.toISOString().slice(0, 10);
  const trDate = nowTr.toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' });

  const reportArticle = {
    slug: REPORT_SLUG,
    title: `Güncel Türkiye Donanım Fiyat Raporu (${trDate}): En Ucuz Parçalar ve Mağaza Farkları`,
    summary: `${storeSet.size} büyük Türkiye mağazasındaki ${activeProducts.length} canlı ürün ve ${multiStore.length} çoklu mağaza karşılaştırmasından çıkan güncel dip fiyat raporu.`,
    tag: 'Fiyat Raporu',
    category: 'gpu',
    publishedAt: isoDate,
    readMinutes: 3,
    author: 'F/P Avcısı Veri Ekibi',
    editorVerdict: topSpread
      ? `Bu haftanın canlı verilerine göre aynı donanım modelinde mağazalar arası fark ${formatTRY(topSpread.spread)} seviyesine kadar çıkıyor. Satın almadan önce mutlaka tüm mağaza tekliflerini kıyaslayın.`
      : 'Canlı mağaza taramalarımıza göre parçaları tek mağaza yerine en ucuz satıcılardan bölerek almak binlerce TL tasarruf sağlıyor.',
    paragraphs: [
      `${trDate} itibarıyla fpavcisi.com üzerinde ${storeSet.size} güvenilir Türkiye mağazasından toplam ${activeProducts.length} stoktaki bilgisayar parçası, gaming laptop ve hazır sistem anlık olarak takip ediliyor. Bu rapor, canlı veritabanımızdaki en güncel başlangıç fiyatlarını ve gerçek mağaza farklarını özetliyor.`,
      `Kategori bazında stoktaki en uygun başlangıç fiyatlarına baktığımızda: ${gpu ? `ekran kartı tarafında ${gpu.p.name} (${formatTRY(gpu.best.price)} — ${gpu.best.store})` : 'ekran kartlarında'}, ${cpu ? `işlemci tarafında ${cpu.p.name} (${formatTRY(cpu.best.price)} — ${cpu.best.store})` : 'işlemcilerde'}, ${monitor ? `monitörlerde ${monitor.p.name} (${formatTRY(monitor.best.price)} — ${monitor.best.store})` : 'monitörlerde'} ve ${ssd ? `SSD tarafında ${ssd.p.name} (${formatTRY(ssd.best.price)} — ${ssd.best.store})` : 'SSD modellerinde'} öne çıkıyor.`,
      `${prebuilt ? `Hazır sistem arayanlar için şu an en uygun giriş seviyesi model ${prebuilt.best.store} mağazasında ${formatTRY(prebuilt.best.price)} fiyatla listeleniyor. ` : ''}${topSpread ? `Çoklu mağaza karşılaştırmalarında ise şu an en büyük fiyat farkı ${topSpread.p.name} modelinde yakalandı: en ucuz mağaza (${topSpread.best.store}) ile en pahalı satıcı arasında tam ${formatTRY(topSpread.spread)} fark bulunuyor.` : ''}`,
    ],
    keyPoints: [
      `Aktif takip: ${storeSet.size} mağazada ${activeProducts.length} stoktaki ürün ve ${multiStore.length} çoklu mağaza karşılaştırması.`,
      ...(topSpread ? [`Haftanın en büyük mağaza farkı: ${topSpread.p.name} — ${formatTRY(topSpread.spread)} tasarruf.`] : []),
      ...(gpu ? [`En ucuz stoktaki ekran kartı: ${formatTRY(gpu.best.price)} (${gpu.best.store}).`] : []),
      ...(prebuilt ? [`En ucuz stoktaki hazır sistem: ${formatTRY(prebuilt.best.price)} (${prebuilt.best.store}).`] : []),
    ],
  };

  const filtered = articles.filter((a) => a.slug !== REPORT_SLUG);
  const next = [reportArticle, ...filtered];
  fs.writeFileSync(ARTICLES_PATH, JSON.stringify(next, null, 2) + '\n', 'utf8');
  console.log(`[Fiyat Raporu] Güncellendi: ${reportArticle.title}`);
}

main();
