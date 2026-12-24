import { Product } from '@/data/types';

export interface GamingTierInfo {
  badge: string;
  resolution: string;
  tech: string;
  summary: string;
  tone: 'emerald' | 'sky' | 'amber' | 'purple';
}

export function getGamingTier(product: Product): GamingTierInfo | null {
  if (product.category !== 'gpu' && product.category !== 'laptop' && product.category !== 'prebuilt') {
    return null;
  }
  const n = product.name.toLowerCase();

  if (/\b(rtx\s*5090|rtx\s*5080|rtx\s*4090|rtx\s*4080|rx\s*7900\s*xtx)\b/.test(n)) {
    return {
      badge: '4K Ultra',
      resolution: '4K (2160p) Ultra & 2K 240Hz+',
      tech: /rx\s*7900/.test(n) ? 'FSR 3 / Frame Gen' : 'DLSS 4 & Ray Tracing',
      summary: 'En ağır AAA oyunlarda 4K Ultra ayarlar, 3D render ve profesyonel yayıncılık için üst seviye performans.',
      tone: 'purple',
    };
  }

  if (/\b(rtx\s*5070\s*ti|rtx\s*5070|rtx\s*4070\s*ti|rtx\s*4070\s*super|rtx\s*4070|rx\s*9070\s*xt|rx\s*9070|rx\s*7800\s*xt|rx\s*7900\s*xt|rx\s*7900\s*gre)\b/.test(n)) {
    return {
      badge: '2K QHD Ultra',
      resolution: '2K (1440p) Ultra / 4K Dengeli',
      tech: /rx\s*9070/.test(n) ? 'FSR 4 & 16GB Sınıfı' : /rx\s*7/.test(n) ? 'FSR 3 & Yüksek VRAM' : 'DLSS 4 / Frame Gen',
      summary: '2K (1440p) 144Hz–240Hz monitörlerde ultra ayarlarda akıcı oyun deneyimi için ideal F/P sınıfı.',
      tone: 'emerald',
    };
  }

  if (/\b(rtx\s*5060\s*ti|rtx\s*5060|rtx\s*4060\s*ti|rtx\s*4060|rx\s*9060\s*xt|rx\s*9060|rx\s*7700\s*xt|rx\s*7600\s*xt|rx\s*7600|rx\s*6700|rx\s*6650|rx\s*6600)\b/.test(n)) {
    return {
      badge: '1080p Ultra',
      resolution: '1080p Ultra & 2K Orta-Yüksek',
      tech: /rtx\s*5060/.test(n) ? 'DLSS 4 Multi Frame Gen' : /rtx\s*4060/.test(n) ? 'DLSS 3 Frame Gen' : 'FSR 3 / Akıcı FPS',
      summary: '1080p 180Hz/240Hz rekabetçi oyunlar ve güncel AAA yapımlar için en çok tercih edilen F/P segmenti.',
      tone: 'sky',
    };
  }

  if (/\b(rtx\s*4050|rtx\s*3060|rtx\s*3050|rtx\s*2050|rx\s*6500|arc\s*b580|arc\s*a750)\b/.test(n)) {
    return {
      badge: '1080p E-Spor',
      resolution: '1080p Yüksek / Rekabetçi',
      tech: /rtx/.test(n) ? 'DLSS & Reflex Desteği' : 'XeSS / FSR Desteği',
      summary: 'Valorant, CS2, LoL ve GTA V gibi popüler oyunlarda yüksek FPS ve bütçe dostu oyun deneyimi.',
      tone: 'amber',
    };
  }

  return null;
}
