import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { productService } from '../../services/productService';
import { categoryService } from '../../services/categoryService';
import { useAsync } from '../../hooks/useAsync';
import { useDebounce } from '../../hooks/useDebounce';
import { useToast } from '../../context/ToastContext';
import { formatPrice, imageUrl } from '../../utils/format';
import type { Product } from '../../types';
import PageHeader from '../../components/admin/PageHeader';
import AvailabilityBadge from '../../components/common/AvailabilityBadge';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import Pagination from '../../components/common/Pagination';
import { PageLoader } from '../../components/common/Spinner';
import { EmptyState, ErrorState } from '../../components/common/States';

export default function ProductsPage() {
  const toast = useToast();
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [availability, setAvailability] = useState('');
  const [page, setPage] = useState(1);
  const q = useDebounce(search);
  const [toDelete, setToDelete] = useState<Product | null>(null);
  const [deleting, setDeleting] = useState(false);

  const categories = useAsync(() => categoryService.list(), []);
  const products = useAsync(
    () => productService.list({ search: q || undefined, category: category || undefined, available: availability === '' ? undefined : availability === 'yes', page, limit: 10 }),
    [q, category, availability, page]
  );

  const confirmDelete = async () => {
    if (!toDelete) return;
    setDeleting(true);
    try {
      await productService.remove(toDelete._id);
      toast.success(`“${toDelete.name}” deleted.`);
      setToDelete(null);
      products.reload();
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setDeleting(false);
    }
  };

  const filter = <T extends string>(setter: (v: T) => void) => (e: { target: { value: string } }) => { setter(e.target.value as T); setPage(1); };

  return (
    <>
      <PageHeader title="Products" description="Add, edit and remove the items in your shop." action={<Link to="/admin/products/add" className="btn-primary"><Plus className="h-4 w-4" /> Add product</Link>} />

      <div className="mb-4 grid gap-3 sm:grid-cols-[1fr_auto_auto]">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-faint" />
          <input className="field pl-9" placeholder="Search by name" aria-label="Search products" value={search} onChange={filter(setSearch)} />
        </div>
        <select className="field" aria-label="Filter by category" value={category} onChange={filter(setCategory)}>
          <option value="">All categories</option>
          {categories.data?.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
        </select>
        <select className="field" aria-label="Filter by availability" value={availability} onChange={filter(setAvailability)}>
          <option value="">Any availability</option>
          <option value="yes">Available</option>
          <option value="no">Out of stock</option>
        </select>
      </div>

      {products.loading ? <PageLoader /> : products.error ? <ErrorState message={products.error} onRetry={products.reload} /> :
        products.data!.products.length === 0 ? (
          <EmptyState title="No products found" message={q || category || availability ? 'Try changing your search or filters.' : 'Add your first product to get started.'} action={<Link to="/admin/products/add" className="btn-primary">Add product</Link>} />
        ) : (
          <>
            <ul className="card divide-y divide-line">
              {products.data!.products.map((p) => (
                <li key={p._id} className="flex items-center gap-3 p-3 sm:gap-4 sm:p-4">
                  <img src={imageUrl(p.images[0])} alt="" className="h-14 w-14 shrink-0 rounded-xl bg-pear object-cover" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium">{p.name}</p>
                    <p className="truncate text-sm text-ink-soft">
                      {p.category?.name ?? 'No category'} · {(p.discountPrice ?? p.offerPrice) != null ? <><span className="line-through">{formatPrice(p.price)}</span>{' '}<span className="font-semibold text-deep">{formatPrice(p.discountPrice ?? p.offerPrice ?? p.price)}</span></> : formatPrice(p.price)}
                    </p>
                    <div className="mt-1 sm:hidden"><AvailabilityBadge available={p.isAvailable} /></div>
                  </div>
                  <div className="hidden sm:block"><AvailabilityBadge available={p.isAvailable} /></div>
                  <Link to={`/admin/products/${p._id}/edit`} aria-label={`Edit ${p.name}`} className="rounded-full p-2 text-ink-soft hover:bg-pear hover:text-ink"><Pencil className="h-5 w-5" /></Link>
                  <button onClick={() => setToDelete(p)} aria-label={`Delete ${p.name}`} className="rounded-full p-2 text-ink-soft hover:bg-[#fdf1ef] hover:text-[#b4493f]"><Trash2 className="h-5 w-5" /></button>
                </li>
              ))}
            </ul>
            <Pagination page={products.data!.page} pages={products.data!.pages} onChange={setPage} />
          </>
        )}

      <ConfirmDialog open={!!toDelete} title="Delete this product?" confirmLabel="Delete product" busy={deleting} onConfirm={confirmDelete} onClose={() => setToDelete(null)}>
        <p><strong className="text-ink">{toDelete?.name}</strong> and its images will be removed permanently. This can’t be undone.</p>
      </ConfirmDialog>
    </>
  );
}
