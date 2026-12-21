import { CategoryId, Product } from '@/data/types';
import { getBestOffer, isSponsoredProduct } from '@/lib/catalog';

export interface BuyingGuide {
  slug: string;
  title: string;
  h1: string;
  description: string;
  publishedAt: string;
  readMinutes: number;
  category: CategoryId;
  matchKeywords?: string[];
  sections: {
    heading: string;
    paragraphs: string[];
    bullets?: string[];
  }[];
  faqs: { q: string; a: string }[];
}

export const BUYING_GUIDES: BuyingGuide[] = [
  {
    slug: 'fp-ekran-karti-secim-rehberi-2026',
    title: '2026 F/P Ekran Kartı Seçim Rehberi: RTX 5060, RTX 4060, RX 9070',
    h1: '2026 En İyi F/P Ekran Kartı Seçim Rehberi',
    description:
      '1080p, 2K (1440p) ve 4K oyun için 2026 yılında fiyat/performans oranı en yüksek ekran kartları, VRAM tavsiyeleri ve canlı en ucuz fiyatlar.',
    publishedAt: '2026-12-21',
    readMinutes: 5,
    category: 'gpu',
    sections: [
      {
        heading: '1080p ve 2K İçin Doğru VRAM Kapasitesi',
        paragraphs: [
          'Yeni nesil AAA oyunlarda yüksek doku paketleri nedeniyle 8GB VRAM artık 1080p için giriş seviyesi kabul ediliyor. 2K (2560x1440) çözünürlükte uzun ömürlü bir sistem kuruyorsanız en az 12GB veya 16GB VRAM sunan modellere yönelmeniz akıllıca olur.',
        ],
        bullets: [
          '1080p F/P Oyun: RTX 4060 / RTX 5060 8GB (DLSS Frame Generation desteği ile akıcı FPS)',
          '2K (1440p) Tatlı Nokta: RTX 5060 Ti 16GB, RTX 5070 12GB veya AMD Radeon RX 9070',
          '4K & Üst Seviye: RTX 5070 Ti 16GB, RTX 5080 ve üzeri modeller',
        ],
      },
      {
        heading: 'Aynı Çipte En Ucuz Markayı Seçerken Nelere Bakmalı?',
        paragraphs: [
          'Aynı GPU çekirdeğine (örneğin RTX 5060) sahip farklı markalar arasındaki oyun performansı genellikle %1-3 aralığındadır. Asıl fark soğutma bloğu, fan sesi ve garanti sürecindedir. Çift fanlı güvenilir bir model, çok daha pahalı üç fanlı bir modele göre çoğu zaman çok daha yüksek fiyat/performans sunar.',
        ],
      },
    ],
    faqs: [
      {
        q: '2026 yılında 8GB ekran kartı alınır mı?',
        a: '1080p çözünürlükte rekabetçi oyunlar (Valorant, CS2, LoL) ve orta-yüksek ayarlarda güncel oyunlar için 8GB RTX 4060/5060 hâlâ mantıklı bir F/P seçeneğidir. 2K çözünürlük için ise 12GB+ önerilir.',
      },
      {
        q: 'Ekran kartı alırken kaç Watt PSU gerekir?',
        a: 'RTX 4060 ve RTX 5060 sınıfı kartlar için kaliteli 550W-650W 80+ PSU yeterlidir. RTX 5070 ve RX 9070 sınıfı kartlarda en az 650W-750W 80+ Bronze/Gold güç kaynağı önerilir.',
      },
    ],
  },
  {
    slug: 'butceye-gore-oyun-bilgisayari-toplama-rehberi',
    title: '30.000 TL – 90.000 TL Bütçeye Göre Oyun Bilgisayarı Toplama Rehberi',
    h1: 'Bütçeye Göre F/P Oyun Bilgisayarı Toplama Rehberi',
    description:
      '30.000 TL, 45.000 TL, 65.000 TL ve 90.000 TL bütçelerde darboğazsız işlemci-ekran kartı eşleşmeleri ve en ucuz canlı parça fiyatları.',
    publishedAt: '2026-12-21',
    readMinutes: 6,
    category: 'prebuilt',
    sections: [
      {
        heading: 'Bütçe Dağılımında Altın Oran',
        paragraphs: [
          'Oyun odaklı bir bilgisayarda performansın en büyük belirleyicisi ekran kartı ve işlemci dengesidir. Toplam bütçenin yaklaşık %35-40’ını ekran kartına, %18-20’sini işlemciye ayırmak en yüksek FPS/TL oranını verir.',
        ],
        bullets: [
          '30.000 TL – 40.000 TL: Ryzen 5 5600 / 7500F + RTX 4060 veya RTX 5060, 16GB RAM, 500GB/1TB NVMe SSD',
          '45.000 TL – 65.000 TL: Ryzen 5 7500F / 7600 + AM5 B650 Anakart + 32GB DDR5 + RTX 5060 Ti / RTX 5070',
          '70.000 TL+: Ryzen 7 7800X3D + RTX 5070 Ti / RX 9070 XT + 240/360mm sıvı soğutma + 750W+ Gold PSU',
        ],
      },
      {
        heading: 'Tek Tek Parça mı, Hazır Sistem mi Daha Ucuz?',
        paragraphs: [
          'Bazı dönemlerde mağazaların kampanyalı OEM hazır sistemleri tek tek parça toplamaktan %10-15 daha ucuza gelebilir. Karar vermeden önce hem PC Toplama Sihirbazımızdaki toplam maliyeti hem de Hazır Sistemler kategorisindeki canlı fiyatları karşılaştırmanızı öneririz.',
        ],
      },
    ],
    faqs: [
      {
        q: 'PC toplarken parça uyumluluğunu nasıl kontrol ederim?',
        a: 'fpavcisi.com/pc-topla/ sayfasında işlemci soketi (AM4/AM5/LGA1700), anakart RAM tipi (DDR4/DDR5) ve güç kaynağı Watt yeterliliği otomatik olarak kontrol edilir.',
      },
      {
        q: 'AM4 mü yoksa AM5 platformu mu seçmeliyim?',
        a: 'Sınırlı bütçede AM4 hâlâ çok ucuzdur ancak yeni nesil yükseltme önü açık bir sistem istiyorsanız DDR5 destekli AM5 (B650/A620 + Ryzen 7000/9000) uzun vadede daha avantajlıdır.',
      },
    ],
  },
  {
    slug: 'ddr4-vs-ddr5-ram-ve-anakart-secim-rehberi',
    title: 'DDR4 mü DDR5 mi? 2026 RAM ve Anakart Seçim Rehberi',
    h1: 'DDR4 vs DDR5: 2026 RAM ve Anakart Seçim Rehberi',
    description:
      'DDR4 3200MHz ile DDR5 6000MHz arasındaki gerçek oyun FPS farkları, CL gecikme değerleri ve en ucuz RAM fiyatları.',
    publishedAt: '2026-12-21',
    readMinutes: 4,
    category: 'ram',
    sections: [
      {
        heading: 'DDR5 Ne Zaman Mantıklı?',
        paragraphs: [
          'Yeni bir AM5 (Ryzen 7000/9000) veya Intel LGA1700/1851 sistem kuruyorsanız DDR5 artık standart haline geldi. Özellikle 6000MHz CL30 veya CL36 çift kanal (2x16GB) kitler en dengeli fiyat/performansı sunar.',
        ],
        bullets: [
          'Çift kanal (2x8GB veya 2x16GB) kullanmak tek modülden belirgin şekilde daha yüksek bant genişliği sağlar.',
          'AMD AM5 işlemcilerde 6000MHz EXPO destekli RAM kitleri en stabil çalışma noktasıdır.',
          'Mevcut AM4 anakartınızı yükseltiyorsanız 3200MHz veya 3600MHz CL16 DDR4 kitler en ekonomik çözümdür.',
        ],
      },
    ],
    faqs: [
      {
        q: '16GB RAM 2026 yılında yeterli mi?',
        a: 'Günlük kullanım ve çoğu oyun için 16GB yeterlidir; ancak arkada tarayıcı, Discord ve yeni nesil AAA oyunları aynı anda çalıştırıyorsanız 32GB (2x16GB) çok daha rahat bir deneyim sunar.',
      },
    ],
  },
  {
    slug: 'gaming-monitor-secim-rehberi-180hz-240hz-ips',
    title: 'Gaming Monitör Seçim Rehberi: 180Hz, 240Hz, IPS vs VA Panel',
    h1: '2026 Gaming Monitör Seçim Rehberi (180Hz / 240Hz / 2K)',
    description:
      'Rekabetçi FPS ve hikayeli oyunlar için Fast IPS, VA ve OLED panel farkları, 24 inç vs 27 inç çözünürlük tavsiyeleri.',
    publishedAt: '2026-12-21',
    readMinutes: 5,
    category: 'monitor',
    sections: [
      {
        heading: 'Ekran Boyutu ve Çözünürlük Eşleşmesi',
        paragraphs: [
          '24 inç boyutunda 1080p (Full HD) keskin piksel yoğunluğu sunar ve FPS oyunları için idealdir. 27 inç ve üzeri bir monitör alıyorsanız piksellerin belirginleşmemesi için 2K QHD (2560x1440) çözünürlük tercih etmeniz önerilir.',
        ],
        bullets: [
          'Fast IPS: Canlı renkler, geniş görüş açısı ve düşük ghosting — oyuncular için en dengeli panel.',
          'VA Panel: Yüksek kontrast ve derin siyahlar, ancak ucuz modellerde koyu sahnelerde iz (black smearing) görülebilir.',
          '180Hz+: 60Hz/75Hz’den geçişte akıcılık farkı devasadır; günümüzde 180Hz Fast IPS monitörler çok uygun fiyatlara inmiştir.',
        ],
      },
    ],
    faqs: [
      {
        q: '180Hz ile 240Hz arasında çok fark var mı?',
        a: '60Hz’den 180Hz’e geçiş çok büyük fark yaratır. 180Hz ile 240Hz arası daha çok yüksek seviye CS2/Valorant oyuncularının hissedeceği bir akıcılık artışıdır.',
      },
    ],
  },
  {
    slug: 'nvme-m2-ssd-secim-rehberi-pcie-4',
    title: 'NVMe M.2 SSD Seçim Rehberi: PCIe 4.0, DRAM ve Okuma Hızları',
    h1: '2026 NVMe M.2 SSD Seçim Rehberi',
    description:
      'PCIe 3.0, PCIe 4.0 ve PCIe 5.0 NVMe SSD farkları, oyun yükleme süreleri ve 1TB/2TB en ucuz SSD fiyatları.',
    publishedAt: '2026-12-21',
    readMinutes: 4,
    category: 'ssd',
    sections: [
      {
        heading: 'Oyun İçin PCIe 4.0 Yeterli mi?',
        paragraphs: [
          'Günümüzde 5000–7400 MB/s okuma hızına sahip PCIe 4.0 NVMe SSD’ler hem Windows açılışında hem de büyük oyun haritalarının yüklenmesinde fazlasıyla hızlıdır. PCIe 5.0 modeller çok daha pahalıdır ve ekstra soğutma gerektirir; oyuncular için en yüksek F/P noktası 1TB veya 2TB PCIe 4.0 M.2 SSD’lerdir.',
        ],
      },
    ],
    faqs: [
      {
        q: 'Anakartım PCIe 3.0 destekliyor, PCIe 4.0 SSD takabilir miyim?',
        a: 'Evet, NVMe M.2 standardı geriye dönük uyumludur. PCIe 4.0 SSD’yi PCIe 3.0 slotta sorunsuz kullanabilirsiniz; yalnızca hız ~3500 MB/s ile sınırlanır.',
      },
    ],
  },
  {
    slug: 'islemci-sogutucu-rehberi-hava-mi-sivi-mi',
    title: 'İşlemci Soğutucu Rehberi: Kule Tipi Hava mı, 240/360mm Sıvı mı?',
    h1: 'İşlemci Soğutucu Rehberi: Hava Soğutma vs Sıvı Soğutma',
    description:
      'Ryzen ve Intel işlemciler için kule tipi hava soğutucu ile 240mm/360mm sıvı soğutucu karşılaştırması ve en ucuz fiyatlar.',
    publishedAt: '2026-12-21',
    readMinutes: 4,
    category: 'cooling',
    sections: [
      {
        heading: 'Hangi İşlemciye Hangi Soğutucu?',
        paragraphs: [
          '65W TDP’li Ryzen 5 5600, 7500F veya Core i5-14400F gibi işlemcilerde çift fanlı kaliteli bir kule tipi hava soğutucu fazlasıyla sessiz ve serin çalışır; pompa arızası riski olmadığı için uzun ömürlüdür. Ryzen 9 veya Intel i7/i9 K serisi yüksek ısı üreten işlemcilerde ise 240mm veya 360mm sıvı soğutma tercih edilmelidir.',
        ],
      },
    ],
    faqs: [
      {
        q: 'Kasa alırken sıvı soğutucu desteğine nasıl bakmalıyım?',
        a: 'Kasanızın teknik özelliklerinde üst panel (top) veya ön panel için 240mm / 360mm radyatör desteği yazmasına dikkat etmelisiniz.',
      },
    ],
  },
];

export function getGuideBySlug(slug: string): BuyingGuide | undefined {
  return BUYING_GUIDES.find((g) => g.slug === slug);
}

export function getGuideProducts(allProducts: Product[], guide: BuyingGuide): Product[] {
  return allProducts
    .filter((p) => p.category === guide.category)
    .sort((a, b) => {
      const sa = isSponsoredProduct(a) ? 1 : 0;
      const sb = isSponsoredProduct(b) ? 1 : 0;
      if (sa !== sb) return sb - sa;
      return getBestOffer(a).price - getBestOffer(b).price;
    })
    .slice(0, 6);
}
