import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search } from 'lucide-react';
import { productService } from '../../services/productService';
import { categoryService } from '../../services/categoryService';
import { useAsync } from '../../hooks/useAsync';
import { useDebounce } from '../../hooks/useDebounce';
import type { ProductQuery } from '../../types';
import ProductGrid, { ProductGridSkeleton } from '../../components/customer/ProductGrid';
import Pagination from '../../components/common/Pagination';
import { EmptyState, ErrorState } from '../../components/common/States';

export default function ShopPage() {
  const [params, setParams] = useSearchParams();
  const category = params.get('category') ?? '';
  const q = params.get('q') ?? '';
  const sort = (params.get('sort') as ProductQuery['sort']) ?? 'newest';
  const page = Number(params.get('page')) || 1;

  const [search, setSearch] = useState(q);
  const debounced = useDebounce(search);

  const update = (changes: Record<string, string>) => {
    const next = new URLSearchParams(params);
    Object.entries(changes).forEach(([k, v]) => (v ? next.set(k, v) : next.delete(k)));
    if (!('page' in changes)) next.delete('page');
    setParams(next, { replace: true });
  };

  useEffect(() => { if (debounced !== q) update({ q: debounced }); /* eslint-disable-next-line */ }, [debounced]);

  const categories = useAsync(() => categoryService.list(), []);
  const products = useAsync(() => productService.list({ category: category || undefined, search: q || undefined, sort, page, limit: 12 }), [category, q, sort, page]);

  const activeName = categories.data?.find((c) => c.slug === category)?.name;

  return (
    <div className="container-page py-10">
      <h1 className="text-4xl sm:text-5xl">{activeName ?? 'All products'}</h1>
      <p className="mt-1 text-ink-soft">{products.data ? `${products.data.total} ${products.data.total === 1 ? 'product' : 'products'}` : ' '}</p>

      <div className="mt-6 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="flex gap-2 overflow-x-auto pb-1" role="group" aria-label="Filter by category">
          <button onClick={() => update({ category: '' })} className={`shrink-0 rounded-full px-4 py-2 text-sm font-medium ${!category ? 'bg-deep text-white' : 'bg-white text-ink-soft hover:bg-pear'}`}>All</button>
          {categories.data?.map((c) => (
            <button key={c._id} onClick={() => update({ category: c.slug })} className={`shrink-0 rounded-full px-4 py-2 text-sm font-medium ${category === c.slug ? 'bg-deep text-white' : 'bg-white text-ink-soft hover:bg-pear'}`}>{c.name}</button>
          ))}
        </div>
        <div className="flex gap-3">
          <div className="relative flex-1 md:w-56 md:flex-none">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-faint" />
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search products" aria-label="Search products" className="field pl-9" />
          </div>
          <select value={sort} onChange={(e) => update({ sort: e.target.value })} aria-label="Sort products" className="field w-auto">
            <option value="newest">Newest</option>
            <option value="price_asc">Price: low to high</option>
            <option value="price_desc">Price: high to low</option>
            <option value="name">Name</option>
          </select>
        </div>
      </div>

      <div className="mt-8">
        {products.loading ? <ProductGridSkeleton count={8} /> : products.error ? <ErrorState message={products.error} onRetry={products.reload} /> :
          products.data!.products.length === 0 ? (
            <EmptyState title="No products here yet" message={q ? `Nothing matches “${q}”. Try another word.` : 'This category has no products right now. Check back soon.'} />
          ) : (
            <>
              <ProductGrid products={products.data!.products} />
              <Pagination page={products.data!.page} pages={products.data!.pages} onChange={(p) => update({ page: String(p) })} />
            </>
          )}
      </div>
    </div>
  );
}
