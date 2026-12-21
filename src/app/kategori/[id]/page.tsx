import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { CategoryView } from '@/components/CategoryView';
import { ALL_PRODUCTS, CATEGORIES } from '@/lib/catalog';

interface CategoryPageProps {
  params: Promise<{ id: string }>;
}

export function generateStaticParams() {
  return CATEGORIES.map((c) => ({ id: c.id }));
}

export async function generateMetadata({ params }: CategoryPageProps): Promise<Metadata> {
  const { id } = await params;
  const cat = CATEGORIES.find((c) => c.id === id);
  if (!cat) return { title: 'Kategori Bulunamadı' };

  return {
    title: `En Ucuz ${cat.label} Fiyatları ve Modelleri`,
    description: `${cat.description}. Stokta olan ${cat.label.toLowerCase()} modellerinin en ucuz mağaza fiyatlarını karşılaştır.`,
  };
}

export default async function CategoryPage({ params }: CategoryPageProps) {
  const { id } = await params;
  const cat = CATEGORIES.find((c) => c.id === id);
  if (!cat) notFound();

  const products = ALL_PRODUCTS.filter((p) => p.category === cat.id);
  return <CategoryView category={cat} products={products} />;
}
