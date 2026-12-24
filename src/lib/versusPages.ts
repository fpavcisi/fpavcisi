import { CategoryId, Product } from '@/data/types';
import { getBestOffer } from '@/lib/catalog';

export interface VersusPageConfig {
  slug: string;
  title: string;
  h1: string;
  description: string;
  category: CategoryId;
  leftLabel: string;
  leftKeywords: string[];
  rightLabel: string;
  rightKeywords: string[];
  verdict: string;
  faqs: { q: string; a: string }[];
}

export const VERSUS_PAGES: VersusPageConfig[] = [
  {
    slug: 'rtx-5060-vs-rtx-5070',
    title: 'RTX 5060 vs RTX 5070 Karşılaştırma ve Canlı Fiyatlar 2026',
    h1: 'RTX 5060 vs RTX 5070: Hangisi Alınır?',
    description:
      'NVIDIA GeForce RTX 5060 ile RTX 5070 arasında fiyat farkı, 1080p/2K oyun performansı ve Türkiye mağazalarındaki en ucuz canlı fiyatlar.',
    category: 'gpu',
    leftLabel: 'RTX 5060',
    leftKeywords: ['rtx 5060', 'rtx5060'],
    rightLabel: 'RTX 5070',
    rightKeywords: ['rtx 5070', 'rtx5070'],
    verdict:
      '1080p çözünürlükte bütçeyi zorlamadan yüksek FPS istiyorsanız RTX 5060 F/P şampiyonudur. 2K (1440p) yüksek/ultra ayarlarda uzun yıllar kart değiştirmeden oynamak istiyorsanız RTX 5070 çok daha güçlü bir yatırımdır.',
    faqs: [
      {
        q: 'RTX 5060 ile RTX 5070 arasında ne kadar performans farkı var?',
        a: 'RTX 5070, daha geniş bellek veri yolu ve daha fazla CUDA çekirdeği sayesinde özellikle 2K çözünürlükte RTX 5060’a göre belirgin şekilde daha yüksek FPS sunar.',
      },
      {
        q: '1080p monitör için RTX 5070 gerekli mi?',
        a: '1080p 180Hz/240Hz rekabetçi oyunlar için RTX 5060 fazlasıyla yeterlidir; 2K monitöre geçmeyi planlıyorsanız RTX 5070 tercih etmeniz daha mantıklı olur.',
      },
    ],
  },
  {
    slug: 'rtx-4060-vs-rtx-5060',
    title: 'RTX 4060 vs RTX 5060 Karşılaştırma ve En Ucuz Fiyatlar 2026',
    h1: 'RTX 4060 vs RTX 5060: Fiyat Farkına Değer mi?',
    description:
      'RTX 4060 ve yeni nesil GDDR7 RTX 5060 ekran kartlarının canlı fiyat karşılaştırması ve F/P analizi.',
    category: 'gpu',
    leftLabel: 'RTX 4060',
    leftKeywords: ['rtx 4060', 'rtx4060'],
    rightLabel: 'RTX 5060',
    rightKeywords: ['rtx 5060', 'rtx5060'],
    verdict:
      'İki kart arasındaki fiyat farkı azsa GDDR7 bellek ve DLSS 4 Multi Frame Generation desteği nedeniyle kesinlikle RTX 5060 tercih edilmelidir. RTX 4060 yalnızca çok ciddi bir indirim yakalandığında avantajlıdır.',
    faqs: [
      {
        q: 'RTX 5060’ın RTX 4060’a göre en büyük artısı nedir?',
        a: 'Yeni Blackwell mimarisi, daha hızlı GDDR7 bellek bant genişliği ve DLSS 4 Multi Frame Generation desteği en büyük avantajlarıdır.',
      },
    ],
  },
  {
    slug: 'rtx-5070-vs-rx-9070',
    title: 'RTX 5070 vs RX 9070 Karşılaştırma ve En Ucuz Fiyatlar 2026',
    h1: 'RTX 5070 vs AMD Radeon RX 9070 Karşılaştırma',
    description:
      '2K oyun için NVIDIA RTX 5070 ile AMD Radeon RX 9070 serisinin VRAM, Ray Tracing ve Türkiye mağaza fiyatları karşılaştırması.',
    category: 'gpu',
    leftLabel: 'RTX 5070',
    leftKeywords: ['rtx 5070', 'rtx5070'],
    rightLabel: 'RX 9070',
    rightKeywords: ['rx 9070', '9070'],
    verdict:
      'DLSS 4, yayın/render (NVENC) ve Ray Tracing önceliğinizse RTX 5070 öne çıkar. Saf rasterizasyon performansı ve VRAM/TL dengesi arıyorsanız AMD Radeon RX 9070 serisi çok güçlü bir alternatiftir.',
    faqs: [
      {
        q: 'RX 9070 mi yoksa RTX 5070 mi daha ucuz?',
        a: 'Fiyatlar kampanyalara göre haftalık değişir; sayfadaki canlı en ucuz mağaza kartlarından iki serinin güncel başlangıç fiyatlarını anında görebilirsiniz.',
      },
    ],
  },
  {
    slug: 'ryzen-5-5600-vs-ryzen-5-7500f',
    title: 'Ryzen 5 5600 vs Ryzen 5 7500F Karşılaştırma ve Fiyatlar 2026',
    h1: 'AMD Ryzen 5 5600 vs Ryzen 5 7500F: AM4 mü AM5 mi?',
    description:
      'F/P efsanesi Ryzen 5 5600 (AM4) ile yeni nesil DDR5 destekli Ryzen 5 7500F (AM5) işlemcilerin canlı fiyat ve platform karşılaştırması.',
    category: 'cpu',
    leftLabel: 'Ryzen 5 5600',
    leftKeywords: ['5600'],
    rightLabel: 'Ryzen 5 7500F',
    rightKeywords: ['7500f', '7600'],
    verdict:
      'Mevcut bir AM4 anakartınız varsa Ryzen 5 5600 en ucuz yükseltmedir. Sıfırdan yeni bir bilgisayar topluyorsanız DDR5 ve gelecek işlemci desteği için Ryzen 5 7500F (AM5) çok daha akıllıca bir seçimdir.',
    faqs: [
      {
        q: 'Ryzen 5 7500F hangi anakartla uyumludur?',
        a: 'Ryzen 5 7500F, AM5 soketli A620, B650, B850 veya X670/X870 anakartlar ve DDR5 RAM ile uyumludur.',
      },
    ],
  },
  {
    slug: 'ryzen-5-7500f-vs-ryzen-7-7800x3d',
    title: 'Ryzen 5 7500F vs Ryzen 7 7800X3D Karşılaştırma 2026',
    h1: 'Ryzen 5 7500F vs Ryzen 7 7800X3D: Oyun Performansı ve Fiyat',
    description:
      'AM5 platformunda F/P lideri Ryzen 5 7500F ile 3D V-Cache oyun canavarı Ryzen 7 7800X3D karşılaştırması.',
    category: 'cpu',
    leftLabel: 'Ryzen 5 7500F',
    leftKeywords: ['7500f', '7600'],
    rightLabel: 'Ryzen 7 7800X3D',
    rightKeywords: ['7800x3d', '9800x3d'],
    verdict:
      'RTX 4060 / RTX 5060 / RTX 5070 gibi kartlarla 7500F fazlasıyla yeterlidir ve aradaki bütçe farkını ekran kartına yatırmak daha çok FPS verir. RTX 5070 Ti / 5080 veya 360Hz+ e-spor hedefliyorsanız 7800X3D rakipsizdir.',
    faqs: [
      {
        q: 'Ryzen 7 7800X3D için sıvı soğutma şart mı?',
        a: 'Şart değildir; güçlü bir çift kule hava soğutucu veya 240mm sıvı soğutucu ile çok serin çalışır.',
      },
    ],
  },
  {
    slug: 'intel-i5-vs-amd-ryzen-5',
    title: 'Intel Core i5 vs AMD Ryzen 5 Karşılaştırma ve En Ucuz Fiyatlar',
    h1: 'Intel Core i5 vs AMD Ryzen 5: Hangisi Daha F/P?',
    description:
      'Orta segment oyun ve çoklu görev bilgisayarlarında Intel Core i5 ile AMD Ryzen 5 işlemcilerin canlı fiyat karşılaştırması.',
    category: 'cpu',
    leftLabel: 'Intel Core i5',
    leftKeywords: ['i5', 'core 5', 'ultra 5'],
    rightLabel: 'AMD Ryzen 5',
    rightKeywords: ['ryzen 5'],
    verdict:
      'Oyun odaklı uzun ömürlü anakart desteği için AMD Ryzen 5 (AM5), çok çekirdekli hibrit üretkenlik ve uygun fiyatlı LGA1700 fırsatları için Intel Core i5 tercih edilebilir.',
    faqs: [
      {
        q: 'Oyun için Intel mi AMD işlemci mi daha iyi?',
        a: 'Aynı fiyat bandında her iki marka da çok yakın oyun performansı verir; seçim yaparken işlemci + anakart + RAM toplam maliyetine bakmak en doğrusudur.',
      },
    ],
  },
  {
    slug: 'ddr4-vs-ddr5-ram',
    title: 'DDR4 vs DDR5 RAM Karşılaştırma ve En Ucuz Fiyatlar 2026',
    h1: 'DDR4 vs DDR5 RAM: Fiyat Farkına Değer mi?',
    description:
      'DDR4 3200MHz ve DDR5 6000MHz oyuncu RAM kitlerinin Türkiye mağazalarındaki en ucuz canlı fiyatları.',
    category: 'ram',
    leftLabel: 'DDR4 RAM',
    leftKeywords: ['ddr4'],
    rightLabel: 'DDR5 RAM',
    rightKeywords: ['ddr5'],
    verdict:
      'Yeni sistem topluyorsanız DDR5 geleceğe dönük standarttır. Mevcut DDR4 anakartınızı yükseltiyorsanız 2x8GB veya 2x16GB DDR4 kitler en ekonomik yoldur.',
    faqs: [
      {
        q: 'DDR5 RAM DDR4 anakarta takılır mı?',
        a: 'Hayır, DDR4 ve DDR5 belleklerin pin dizilimi ve çentik konumu farklıdır; yalnızca anakartınızın desteklediği tipi almalısınız.',
      },
    ],
  },
  {
    slug: '180hz-vs-240hz-monitor',
    title: '180Hz vs 240Hz Gaming Monitör Karşılaştırma ve Fiyatlar 2026',
    h1: '180Hz vs 240Hz Gaming Monitör: Hangisini Seçmeli?',
    description:
      '180Hz ve 240Hz Fast IPS oyuncu monitörlerinin fiyat/performans karşılaştırması ve stoktaki en ucuz modeller.',
    category: 'monitor',
    leftLabel: '180Hz Monitör',
    leftKeywords: ['180hz', '180 hz'],
    rightLabel: '240Hz Monitör',
    rightKeywords: ['240hz', '240 hz', '280hz'],
    verdict:
      'Genel oyun ve günlük kullanım için 180Hz Fast IPS monitörler çok daha uygun fiyatlıdır. Sisteminiz CS2/Valorant gibi oyunlarda sabit 240+ FPS veriyorsa 240Hz ek akıcılık sağlar.',
    faqs: [
      {
        q: '240Hz monitör için HDMI mı DisplayPort mu kullanmalıyım?',
        a: 'Tam yenileme hızı ve G-Sync/FreeSync desteği için mümkünse DisplayPort 1.4 kablosu kullanmanız önerilir.',
      },
    ],
  },
  {
    slug: 'rtx-5070-ti-vs-rx-9070-xt',
    title: 'RTX 5070 Ti vs RX 9070 XT Karşılaştırma ve Canlı Fiyatlar 2026',
    h1: 'RTX 5070 Ti vs AMD Radeon RX 9070 XT: Hangisi Alınır?',
    description:
      '16GB VRAM sınıfında RTX 5070 Ti ve AMD Radeon RX 9070 XT ekran kartlarının 2K/4K performansı ve Türkiye canlı fiyat karşılaştırması.',
    category: 'gpu',
    leftLabel: 'RTX 5070 Ti',
    leftKeywords: ['5070 ti', '5070ti'],
    rightLabel: 'RX 9070 XT',
    rightKeywords: ['9070 xt', '9070xt'],
    verdict:
      'Fiyat farkı 6.000 TL üzerinde açıldığında saf oyun F/P oranı için RX 9070 XT öne çıkar. DLSS 4 Multi Frame Generation, Ray Tracing ve yayın/CUDA işleri için RTX 5070 Ti daha güçlü bir tercihtir.',
    faqs: [
      {
        q: 'RTX 5070 Ti ve RX 9070 XT için kaç Watt PSU gerekir?',
        a: 'Her iki kart için de kaliteli, 80+ Gold sertifikalı en az 750W–850W güç kaynağı önerilir.',
      },
    ],
  },
  {
    slug: 'ryzen-7-9800x3d-vs-i7-14700k',
    title: 'Ryzen 7 9800X3D vs Intel i7-14700K Karşılaştırma 2026',
    h1: 'Ryzen 7 9800X3D vs Intel Core i7-14700K: Oyun ve Render',
    description:
      '3D V-Cache oyun kralı Ryzen 7 9800X3D ile 20 çekirdekli Intel Core i7-14700K işlemcilerin canlı fiyat ve performans karşılaştırması.',
    category: 'cpu',
    leftLabel: 'Ryzen 7 9800X3D',
    leftKeywords: ['9800x3d', '7800x3d'],
    rightLabel: 'Intel i7-14700K',
    rightKeywords: ['14700k', '14700kf', 'i7-14700'],
    verdict:
      'Saf oyun ve yüksek Hz rekabetçi performans için Ryzen 7 9800X3D liderdir. Video kurgu, 3D render ve çoklu görev ağırlıklı kullanımda Intel i7-14700K daha yüksek çok çekirdek gücü sunar.',
    faqs: [
      {
        q: 'Ryzen 7 9800X3D hangi anakartla çalışır?',
        a: 'AM5 soketli B650, B850, X670 ve X870 anakartlarla (güncel BIOS ile) tam uyumludur.',
      },
    ],
  },
  {
    slug: 'rtx-5060-ti-vs-rx-9060-xt',
    title: 'RTX 5060 Ti vs RX 9060 XT Karşılaştırma ve En Ucuz Fiyatlar',
    h1: 'RTX 5060 Ti vs AMD Radeon RX 9060 XT Karşılaştırma',
    description:
      'Orta segmentte RTX 5060 Ti ile AMD Radeon RX 9060 XT ekran kartlarının VRAM, DLSS 4 / FSR 4 ve Türkiye canlı fiyat karşılaştırması.',
    category: 'gpu',
    leftLabel: 'RTX 5060 Ti',
    leftKeywords: ['5060 ti', '5060ti', 'rtx 5060'],
    rightLabel: 'RX 9060 XT',
    rightKeywords: ['9060 xt', '9060xt', 'rx 7600'],
    verdict:
      '1080p ultra ve giriş seviyesi 2K oyun için 16GB VRAM versiyonlu modeller uzun ömürlüdür. DLSS 4 ekosistemi için RTX 5060 Ti, daha uygun başlangıç fiyatı için RX 9060 XT tercih edilebilir.',
    faqs: [
      {
        q: 'RTX 5060 Ti 8GB mı yoksa 16GB mı alınmalı?',
        a: '2026 ve sonrası güncel oyunlarda doku paketleri büyüdüğü için bütçe elveriyorsa kesinlikle 16GB sürüm önerilir.',
      },
    ],
  },
  {
    slug: '1tb-vs-2tb-nvme-ssd',
    title: '1TB vs 2TB NVMe SSD Karşılaştırma ve Canlı Fiyatlar 2026',
    h1: '1TB vs 2TB NVMe M.2 SSD: Hangisi Daha Mantıklı?',
    description:
      'PCIe 4.0 1TB ve 2TB NVMe M.2 SSD modellerinin GB başına maliyet, TBW ömrü ve Türkiye mağaza fiyatları karşılaştırması.',
    category: 'ssd',
    leftLabel: '1TB NVMe SSD',
    leftKeywords: ['1tb', '1 tb', '1000gb'],
    rightLabel: '2TB NVMe SSD',
    rightKeywords: ['2tb', '2 tb', '2000gb'],
    verdict:
      'Sadece birkaç oyun oynuyorsanız 1TB Gen4 SSD bütçe dostudur. Çok sayıda güncel AAA oyun yüklüyorsanız 2TB SSD hem GB başına daha ekonomik hem de 2 kat yüksek yazma ömrüne sahiptir.',
    faqs: [
      {
        q: 'PCIe 4.0 SSD, PCIe 3.0 anakarta takılır mı?',
        a: 'Evet, M.2 NVMe yuvaları geriye dönük uyumludur; PCIe 3.0 hız sınırında (~3500 MB/s) sorunsuz çalışır.',
      },
    ],
  },
];

export function getVersusBySlug(slug: string): VersusPageConfig | undefined {
  return VERSUS_PAGES.find((v) => v.slug === slug);
}

export function matchVersusSide(allProducts: Product[], category: CategoryId, keywords: string[]): Product[] {
  return allProducts
    .filter((p) => {
      if (p.category !== category) return false;
      const hay = `${p.name} ${p.brand}`.toLowerCase();
      return keywords.some((kw) => hay.includes(kw.toLowerCase()));
    })
    .sort((a, b) => getBestOffer(a).price - getBestOffer(b).price)
    .slice(0, 4);
}
