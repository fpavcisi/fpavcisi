import { CatalogExplorer } from '@/components/CatalogExplorer';
import { ALL_PRODUCTS, getAllStores } from '@/lib/catalog';

export default function HomePage() {
  const stores = getAllStores();
  return <CatalogExplorer products={ALL_PRODUCTS} stores={stores} />;
}
