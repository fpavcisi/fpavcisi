import { Product } from '@/data/types';
import { formatTRY, getBestOffer, getCategoryLabel } from '@/lib/catalog';

export interface SpecItem {
  label: string;
  value: string;
}

export interface SpecGroup {
  title: string;
  items: SpecItem[];
}

export function getDetailedSpecs(product: Product): SpecGroup[] {
  const name = product.name;
  const lower = name.toLowerCase();
  const existing = product.specs ?? {};
  const best = getBestOffer(product);

  const general: SpecItem[] = [
    { label: 'Marka', value: product.brand },
    { label: 'Kategori', value: getCategoryLabel(product.category) },
    { label: 'Stok Durumu', value: 'Stokta' },
    { label: 'Satıcı Sayısı', value: `${product.offers.length} mağaza` },
    { label: 'En Düşük Fiyat', value: formatTRY(best.price) },
  ];

  const technical: SpecItem[] = [];
  const addedLabels = new Set<string>();

  const addSpec = (label: string, value?: string | null) => {
    if (!value) return;
    const clean = value.trim();
    if (!clean) return;
    const norm = label.toLowerCase();
    if (addedLabels.has(norm)) return;
    addedLabels.add(norm);
    technical.push({ label, value: clean });
  };

  // Önce ürünün kendi tanımlı teknik özelliklerini ekle (Durum/Marka gibi tekrarları atla)
  for (const [k, v] of Object.entries(existing)) {
    if (/^(marka|durum)$/i.test(k.trim())) continue;
    addSpec(k, v);
  }

  // Kategoriye özel başlıktan zengin teknik özellik çıkarımı
  switch (product.category) {
    case 'gpu': {
      const chip = name.match(/\b((?:GeForce\s+)?RTX\s*\d{4}(?:\s*Ti)?(?:\s*SUPER)?|(?:Radeon\s+)?RX\s*\d{4}(?:\s*XT|\s*XTX|\s*GRE)?|GT\s*\d{3,4}|ARC\s*[AB]\d{3})\b/i);
      if (chip) addSpec('Grafik İşlemci (GPU)', chip[1].replace(/\s+/g, ' ').toUpperCase());

      const vram = name.match(/\b(\d+)\s*GB\b/i);
      const memType = name.match(/\b(GDDR7|GDDR6X|GDDR6|GDDR5|DDR3)\b/i);
      if (vram && memType) addSpec('VRAM', `${vram[1]} GB ${memType[1].toUpperCase()}`);
      else if (vram) addSpec('Bellek Kapasitesi', `${vram[1]} GB`);

      const bit = name.match(/\b(\d{2,3})\s*-?\s*Bit\b/i);
      if (bit) addSpec('Bellek Veri Yolu', `${bit[1]}-bit`);

      if (/dlss\s*4/i.test(name)) addSpec('Görüntü Teknolojisi', 'NVIDIA DLSS 4 + Ray Tracing');
      else if (/dlss\s*3|rtx\s*40/i.test(name)) addSpec('Görüntü Teknolojisi', 'NVIDIA DLSS 3 + Ray Tracing');
      else if (/rtx\s*50/i.test(name)) addSpec('Görüntü Teknolojisi', 'NVIDIA DLSS 4 + Ray Tracing');
      else if (/fsr|rx\s*[79]\d{3}/i.test(name)) addSpec('Görüntü Teknolojisi', 'AMD FSR + Ray Tracing');

      if (/\bOC\b/i.test(name)) addSpec('Fabrika Hız Aşırtma', 'OC (Overclocked)');
      if (/3x|triple|tuf|gaming oc|aorus|rog|vanguard|suprim/i.test(lower)) addSpec('Soğutma Tasarımı', '3 Fanlı Aktif Soğutma');
      else if (/2x|dual|ventus|pulse|twin|eagle|windforce/i.test(lower)) addSpec('Soğutma Tasarımı', 'Çift Fanlı Aktif Soğutma');

      if (product.compatibility?.recommendedPsu) {
        addSpec('Önerilen PSU', `${product.compatibility.recommendedPsu}W ve üzeri`);
      }
      break;
    }

    case 'cpu': {
      const socket = product.compatibility?.socket || name.match(/\b(AM5|AM4|LGA\s*1851|LGA\s*1700|1700P)\b/i)?.[1];
      if (socket) addSpec('Soket Yapısı', socket.toUpperCase().replace(/\s+/g, ''));

      const ghz = name.match(/\b(\d(?:[.,]\d{1,2})?)\s*GHz\b/i);
      if (ghz) addSpec('Temel Frekans', `${ghz[1]} GHz`);

      const cores = name.match(/\b(\d{1,2})\s*(?:Çekirdek|Core)\b/i);
      if (cores) addSpec('Çekirdek Sayısı', `${cores[1]} Çekirdek`);

      const cache = name.match(/\b(\d{2,3})\s*MB\b/i);
      if (cache) addSpec('Önbellek', `${cache[1]} MB`);

      const nm = name.match(/\b(\d)\s*nm\b/i);
      if (nm) addSpec('Üretim Teknolojisi', `${nm[1]} nm`);

      if (/tray|mpk|fansız|fansiz/i.test(lower)) addSpec('Kutu / Fan Durumu', 'Tray / MPK (Soğutucu Hariç)');
      else if (/box|kutulu|wraith/i.test(lower)) addSpec('Kutu / Fan Durumu', 'Kutulu (Box)');

      if (/x3d/i.test(lower)) addSpec('Özel Mimari', 'AMD 3D V-Cache');
      if (product.compatibility?.wattage) addSpec('TDP', `${product.compatibility.wattage}W`);
      break;
    }

    case 'motherboard': {
      const chipset = name.match(/\b([ABXZ]\d{3}M?)\b/i);
      if (chipset) addSpec('Yonga Seti', chipset[1].toUpperCase());

      const socket = product.compatibility?.socket || name.match(/\b(AM5|AM4|LGA\s*1851|LGA\s*1700|1700P)\b/i)?.[1];
      if (socket) addSpec('Soket', socket.toUpperCase().replace(/\s+/g, ''));

      const ddr = product.compatibility?.ramType || name.match(/\b(DDR5|DDR4)\b/i)?.[1];
      if (ddr) addSpec('RAM Tipi', ddr.toUpperCase());

      const mhz = name.match(/\b(\d{4})\s*MHz/i);
      if (mhz) addSpec('Maks. RAM Frekansı', `${mhz[1]} MHz (OC)`);

      if (/mini-?itx|mitx/i.test(lower)) addSpec('Form Faktörü', 'Mini-ITX');
      else if (/matx|micro-?atx|\b[abxz]\d{3}m\b/i.test(lower)) addSpec('Form Faktörü', 'Micro-ATX');
      else if (/\batx\b/i.test(lower)) addSpec('Form Faktörü', 'ATX');

      if (/wifi|wi-fi/i.test(lower)) addSpec('Kablosuz Bağlantı', 'Dahili Wi-Fi + Bluetooth');
      if (/m\.?2/i.test(lower)) addSpec('Depolama Slotu', 'NVMe M.2 Destekli');
      break;
    }

    case 'ram': {
      const kit = name.match(/\b(\d+\s*x\s*\d+\s*GB|\d+\s*GB)\b/i);
      if (kit) addSpec('Kapasite', kit[1].toUpperCase());

      const ddr = product.compatibility?.ramType || name.match(/\b(DDR5|DDR4)\b/i)?.[1];
      if (ddr) addSpec('Bellek Tipi', ddr.toUpperCase());

      const mhz = name.match(/\b(\d{4})\s*MHz/i);
      if (mhz) addSpec('Frekans', `${mhz[1]} MHz`);

      const cl = name.match(/\b(CL\d{2})\b/i);
      if (cl) addSpec('Gecikme (CL)', cl[1].toUpperCase());

      if (/expo/i.test(lower) && /xmp/i.test(lower)) addSpec('Profil Desteği', 'AMD EXPO & Intel XMP');
      else if (/expo/i.test(lower)) addSpec('Profil Desteği', 'AMD EXPO');
      else if (/xmp/i.test(lower)) addSpec('Profil Desteği', 'Intel XMP');

      if (/rgb/i.test(lower)) addSpec('Aydınlatma', 'RGB LED');
      break;
    }

    case 'ssd': {
      const cap = name.match(/\b(\d+\s*(?:TB|GB))\b/i);
      if (cap) addSpec('Kapasite', cap[1].toUpperCase());

      if (/pcie\s*5|gen\s*5/i.test(lower)) addSpec('Arayüz', 'PCIe 5.0 x4 NVMe');
      else if (/pcie\s*4|gen\s*4|nvme|m\.?2/i.test(lower)) addSpec('Arayüz', 'PCIe 4.0 x4 NVMe');
      else if (/sata/i.test(lower)) addSpec('Arayüz', 'SATA III (6 Gb/s)');

      if (/2280|m\.?2/i.test(lower)) addSpec('Form Faktörü', 'M.2 2280');
      else if (/2\.5/i.test(lower)) addSpec('Form Faktörü', '2.5 inç');

      const speed = name.match(/(\d{4})\s*\/\s*(\d{4})\s*MB/i);
      if (speed) addSpec('Okuma / Yazma', `${speed[1]} / ${speed[2]} MB/s`);
      break;
    }

    case 'psu': {
      const watt = name.match(/\b(\d{3,4})\s*W\b/i);
      if (watt) addSpec('Güç Kapasitesi', `${watt[1]}W`);

      const cert = name.match(/\b80\s*\+?\s*(Titanium|Platinum|Gold|Silver|Bronze)\b/i);
      if (cert) addSpec('Verimlilik Sertifikası', `80+ ${cert[1]}`);
      else if (/80\+/i.test(lower)) addSpec('Verimlilik Sertifikası', '80+ Sertifikalı');

      if (/full\s*mod|tam\s*mod/i.test(lower)) addSpec('Kablo Yapısı', 'Tam Modüler');
      else if (/yarı\s*mod|semi/i.test(lower)) addSpec('Kablo Yapısı', 'Yarı Modüler');
      else addSpec('Kablo Yapısı', 'Sabit Kablolu');

      if (/pcie\s*5|atx\s*3/i.test(lower)) addSpec('Standart', 'ATX 3.0 / PCIe 5.0 Uyumlu');
      break;
    }

    case 'case': {
      if (/full\s*-?\s*tower/i.test(lower)) addSpec('Kasa Tipi', 'Full-Tower');
      else if (/mid\s*-?\s*tower|\batx\b/i.test(lower)) addSpec('Kasa Tipi', 'Mid-Tower (ATX)');
      else if (/matx|micro-?atx/i.test(lower)) addSpec('Kasa Tipi', 'Micro-ATX Tower');

      if (/mesh/i.test(lower)) addSpec('Ön Panel', 'Mesh (Yüksek Hava Akışı)');
      if (/temper|cam/i.test(lower)) addSpec('Yan Panel', 'Temperli Cam');
      else if (/akrilik/i.test(lower)) addSpec('Yan Panel', 'Akrilik');

      const fans = name.match(/\b(\d)\s*x\s*120\s*mm/i);
      if (fans) addSpec('Dahili Fan', `${fans[1]}x 120mm Fan`);
      if (/usb-?c|type-?c/i.test(lower)) addSpec('Ön Bağlantı', 'USB Type-C + USB 3.2');
      if (/argb|rgb/i.test(lower)) addSpec('Aydınlatma', 'ARGB / RGB Fan');
      break;
    }

    case 'cooling': {
      if (/sıvı|sivi|liquid|aio|frozen|coreliquid|240mm|360mm/i.test(lower)) {
        addSpec('Soğutma Tipi', 'Hepsi Bir Arada (AIO) Sıvı Soğutucu');
      } else {
        addSpec('Soğutma Tipi', 'Kule Tipi Hava Soğutucu');
      }
      const rad = name.match(/\b(120|240|280|360|420)\s*mm\b/i);
      if (rad) addSpec('Radyatör / Fan Boyutu', `${rad[1]} mm`);
      if (/argb/i.test(lower)) addSpec('Aydınlatma', 'ARGB');
      else if (/rgb/i.test(lower)) addSpec('Aydınlatma', 'RGB');
      addSpec('Soket Desteği', 'AMD AM5/AM4 & Intel LGA1700');
      break;
    }

    case 'monitor': {
      const size = name.match(/\b(\d{2}(?:[.,]\d)?)\s*(?:"|inç|inc)\b/i);
      if (size) addSpec('Ekran Boyutu', `${size[1]}"`);

      if (/4k|uhd|3840/i.test(lower)) addSpec('Çözünürlük', '3840x2160 (4K UHD)');
      else if (/2k|qhd|wqhd|2560/i.test(lower)) addSpec('Çözünürlük', '2560x1440 (2K QHD)');
      else if (/fhd|1920|1080/i.test(lower)) addSpec('Çözünürlük', '1920x1080 (Full HD)');

      if (/oled|qd-oled/i.test(lower)) addSpec('Panel Tipi', 'OLED');
      else if (/fast\s*ips/i.test(lower)) addSpec('Panel Tipi', 'Fast IPS');
      else if (/rapid\s*ips/i.test(lower)) addSpec('Panel Tipi', 'Rapid IPS');
      else if (/\bips\b/i.test(lower)) addSpec('Panel Tipi', 'IPS');
      else if (/\bva\b/i.test(lower)) addSpec('Panel Tipi', 'VA');

      const hz = name.match(/\b(\d{2,3})\s*Hz\b/i);
      if (hz) addSpec('Yenileme Hızı', `${hz[1]} Hz`);

      const ms = name.match(/\b(0[.,]\d|\d)\s*ms\b/i);
      if (ms) addSpec('Tepki Süresi', `${ms[1]} ms`);

      if (/pivot/i.test(lower)) addSpec('Ergonomi', 'Pivot + Yükseklik Ayarı');
      if (/freesync|g-sync|adaptive/i.test(lower)) addSpec('Senkronizasyon', 'Adaptive-Sync / FreeSync / G-Sync');
      break;
    }

    case 'keyboard': {
      if (/tkl/i.test(lower)) addSpec('Form Faktörü', 'TKL (Numerik Tuşsuz)');
      else if (/%60|60%|mini/i.test(lower)) addSpec('Form Faktörü', '%60 Kompakt');
      else if (/%75|75%/i.test(lower)) addSpec('Form Faktörü', '%75 Kompakt');
      else addSpec('Form Faktörü', 'Tam Boyut');

      if (/türkçe|turkce|\btr\b/i.test(lower)) addSpec('Klavye Düzeni', 'Türkçe Q');
      if (/mekanik|red\s*switch|blue\s*switch|brown\s*switch|hall/i.test(lower)) addSpec('Tuş Teknolojisi', 'Mekanik Switch');
      else if (/optik/i.test(lower)) addSpec('Tuş Teknolojisi', 'Optik Switch');

      if (/kablosuz|wireless|bluetooth/i.test(lower)) addSpec('Bağlantı', 'Kablosuz');
      else addSpec('Bağlantı', 'USB Kablolu');

      if (/rgb/i.test(lower)) addSpec('Aydınlatma', 'RGB');
      break;
    }

    case 'mouse': {
      if (/kablosuz|wireless|lightspeed|hyperspeed|superlight/i.test(lower)) addSpec('Bağlantı', 'Kablosuz (Düşük Gecikme)');
      else addSpec('Bağlantı', 'Kablolu USB');

      const dpi = name.match(/\b(\d{1,2}[.,]?\d{3})\s*DPI\b/i);
      if (dpi) addSpec('Maks. Hassasiyet', `${dpi[1]} DPI`);

      const weight = name.match(/\b(\d{2,3})\s*g\b/i);
      if (weight) addSpec('Ağırlık', `${weight[1]}g`);

      if (/optik/i.test(lower)) addSpec('Switch / Sensör', 'Optik');
      if (/rgb/i.test(lower)) addSpec('Aydınlatma', 'RGB');
      break;
    }

    case 'headset': {
      if (/7\.1/i.test(lower)) addSpec('Ses Desteği', '7.1 Surround');
      else if (/dts/i.test(lower)) addSpec('Ses Desteği', 'DTS Headphone:X');
      else if (/360/i.test(lower)) addSpec('Ses Desteği', '360° Uzamsal Ses');

      const driver = name.match(/\b(40|50|53)\s*mm\b/i);
      if (driver) addSpec('Sürücü Çapı', `${driver[1]} mm`);

      if (/kablosuz|wireless|bluetooth/i.test(lower)) addSpec('Bağlantı', 'Kablosuz');
      else if (/usb/i.test(lower)) addSpec('Bağlantı', 'USB Kablolu');
      else addSpec('Bağlantı', '3.5mm Jak / Kablolu');

      addSpec('Mikrofon', 'Dahili Mikrofonlu');
      break;
    }

    case 'laptop': {
      const cpu = name.match(/\b(Ryzen\s*[579]\s*\d{4}[A-Z]*|Core\s*(?:Ultra\s*[579]|i[579])[-\s]*\d{4,5}[A-Z]*)\b/i);
      if (cpu) addSpec('İşlemci', cpu[1]);

      const gpu = name.match(/\b(RTX\s*\d{4}(?:\s*Ti)?|RX\s*\d{4})\b/i);
      if (gpu) addSpec('Ekran Kartı', gpu[1].toUpperCase());

      const ram = name.match(/\b(\d{1,2})\s*GB\s*(?:DDR[45]|RAM)?/i);
      if (ram) addSpec('RAM', `${ram[1]} GB`);

      const ssd = name.match(/\b(512\s*GB|1\s*TB|2\s*TB)\s*(?:NVMe|SSD)?/i);
      if (ssd) addSpec('Depolama', `${ssd[1].toUpperCase()} NVMe SSD`);

      const screen = name.match(/\b(1[4567](?:[.,]\d)?)\s*(?:"|inç|inc)/i);
      if (screen) addSpec('Ekran Boyutu', `${screen[1]}"`);

      if (/freedos/i.test(lower)) addSpec('İşletim Sistemi', 'FreeDOS');
      else if (/w11|windows\s*11/i.test(lower)) addSpec('İşletim Sistemi', 'Windows 11');
      break;
    }

    default:
      break;
  }

  const groups: SpecGroup[] = [];
  if (technical.length > 0) {
    groups.push({ title: 'Teknik Özellikler', items: technical });
  }
  groups.push({ title: 'Genel Bilgiler', items: general });

  return groups;
}
