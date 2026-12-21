import Link from 'next/link';
import React from 'react';

interface KeywordLinkRule {
  pattern: RegExp;
  href: string;
}

/**
 * Makale ve rehber metinlerindeki anahtar kelimeleri doğal olarak
 * ilgili SEO, kategori veya karşılaştırma sayfalarına bağlar.
 * Her hedef URL makale başına en fazla 1 kez linklenir (spam koruması).
 */
const KEYWORD_RULES: KeywordLinkRule[] = [
  { pattern: /\b(RTX 5060 Ti)\b/i, href: '/en-ucuz/rtx-5060/' },
  { pattern: /\b(GeForce RTX 5060|RTX 5060)\b/i, href: '/en-ucuz/rtx-5060/' },
  { pattern: /\b(RTX 5070 Ti|RTX 5070)\b/i, href: '/en-ucuz/rtx-5070/' },
  { pattern: /\b(RTX 5080)\b/i, href: '/en-ucuz/rtx-5080/' },
  { pattern: /\b(RTX 4060)\b/i, href: '/en-ucuz/rtx-4060/' },
  { pattern: /\b(Radeon RX 9070|RX 9070)\b/i, href: '/en-ucuz/rx-9070/' },
  { pattern: /\b(Ryzen 5 7500F|Ryzen 7 7800X3D|Ryzen 5 5600)\b/i, href: '/en-ucuz/ryzen-islemci/' },
  { pattern: /\b(Intel Core i5|Core i5-14400F)\b/i, href: '/en-ucuz/intel-islemci/' },
  { pattern: /\b(DDR5 RAM|DDR5)\b/i, href: '/en-ucuz/ddr5-ram/' },
  { pattern: /\b(180Hz Fast IPS|180Hz)\b/i, href: '/en-ucuz/180hz-monitor/' },
  { pattern: /\b(2K QHD)\b/i, href: '/en-ucuz/2k-gaming-monitor/' },
  { pattern: /\b(PCIe 4\.0 NVMe SSD|NVMe M\.2 SSD|NVMe SSD)\b/i, href: '/en-ucuz/1tb-nvme-ssd/' },
  { pattern: /\b(240mm veya 360mm sıvı soğutma|sıvı soğutucu|sıvı soğutma)\b/i, href: '/en-ucuz/sivi-sogutucu/' },
  { pattern: /\b(OEM Hazır Sistem|Hazır Sistemler|hazır sistem)\b/i, href: '/en-ucuz/hazir-sistem/' },
  { pattern: /\b(PC Toplama Sihirbazımızdaki|fpavcisi\.com\/pc-topla\/|PC toplama)\b/i, href: '/pc-topla/' },
  { pattern: /\b(Güç Kaynağı \(PSU\)|güç kaynakları|güç kaynağı)\b/i, href: '/kategori/psu/' },
  { pattern: /\b(B650 anakart|anakart)\b/i, href: '/kategori/motherboard/' },
  { pattern: /\b(ekran kartı|ekran kartları)\b/i, href: '/kategori/gpu/' },
  { pattern: /\b(işlemci)\b/i, href: '/kategori/cpu/' },
  { pattern: /\b(Kingston)\b/, href: '/marka/kingston/' },
  { pattern: /\b(Corsair)\b/, href: '/marka/corsair/' },
];

export function renderSeoLinkedParagraph(text: string, usedHrefs: Set<string>): React.ReactNode {
  const nodes: React.ReactNode[] = [];
  let remaining = text;
  let keyIdx = 0;

  // Paragraf başına en fazla 2 doğal iç link (okunabilirlik ve spam koruması)
  let linksInParagraph = 0;

  while (remaining.length > 0 && linksInParagraph < 2) {
    let earliestMatch: { index: number; length: number; matched: string; href: string } | null = null;

    for (const rule of KEYWORD_RULES) {
      if (usedHrefs.has(rule.href)) continue;
      const m = rule.pattern.exec(remaining);
      if (m && m.index !== undefined) {
        if (!earliestMatch || m.index < earliestMatch.index) {
          earliestMatch = {
            index: m.index,
            length: m[0].length,
            matched: m[0],
            href: rule.href,
          };
        }
      }
    }

    if (!earliestMatch) break;

    if (earliestMatch.index > 0) {
      nodes.push(remaining.slice(0, earliestMatch.index));
    }

    usedHrefs.add(earliestMatch.href);
    linksInParagraph++;

    nodes.push(
      <Link
        key={`seo-link-${keyIdx++}`}
        href={earliestMatch.href}
        className="font-semibold text-emerald-400 underline decoration-emerald-500/40 underline-offset-2 hover:text-emerald-300 hover:decoration-emerald-300 transition-colors"
      >
        {earliestMatch.matched}
      </Link>
    );

    remaining = remaining.slice(earliestMatch.index + earliestMatch.length);
  }

  if (remaining.length > 0) {
    nodes.push(remaining);
  }

  return nodes;
}
