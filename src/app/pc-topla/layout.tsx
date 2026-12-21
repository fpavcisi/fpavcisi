import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Uyumlu PC Toplama Sihirbazı ve Otomatik Bütçe Önerisi 2026',
  description:
    'Soket, RAM ve güç kaynağı uyumluluğunu otomatik kontrol eden PC toplama sihirbazı. 30.000 TL - 90.000 TL bütçeye göre tek tıkla en ucuz uyumlu sistemi diz.',
  alternates: {
    canonical: 'https://fpavcisi.com/pc-topla/',
  },
};

export default function PcToplaLayout({ children }: { children: React.ReactNode }) {
  return children;
}
