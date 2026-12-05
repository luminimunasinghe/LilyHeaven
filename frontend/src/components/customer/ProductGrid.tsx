import type { Product } from '../../types';
import ProductCard from './ProductCard';

export function ProductGridSkeleton({ count = 4 }: { count?: number }) {
  return (
    <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4" aria-hidden="true">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="card animate-pulse overflow-hidden">
          <div className="aspect-square bg-pear" />
          <div className="space-y-2 p-4"><div className="h-3 w-1/3 rounded bg-pear" /><div className="h-4 w-3/4 rounded bg-pear" /><div className="h-4 w-1/2 rounded bg-pear" /></div>
        </div>
      ))}
    </div>
  );
}

export default function ProductGrid({ products }: { products: Product[] }) {
  return (
    <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
      {products.map((p) => <ProductCard key={p._id} product={p} />)}
    </div>
  );
}
