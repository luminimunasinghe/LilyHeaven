import { Link } from 'react-router-dom';
import { CheckCircle2, Package, PackageX, Plus, Tags } from 'lucide-react';
import { productService } from '../../services/productService';
import { useAsync } from '../../hooks/useAsync';
import { formatDate, formatPrice, imageUrl } from '../../utils/format';
import PageHeader from '../../components/admin/PageHeader';
import StatCard from '../../components/admin/StatCard';
import AvailabilityBadge from '../../components/common/AvailabilityBadge';
import { PageLoader } from '../../components/common/Spinner';
import { EmptyState, ErrorState } from '../../components/common/States';

export default function DashboardPage() {
  const { data, loading, error, reload } = useAsync(() => productService.stats(), []);
  return (
    <>
      <PageHeader title="Dashboard" description="A quick look at your shop." action={<Link to="/admin/products/add" className="btn-primary"><Plus className="h-4 w-4" /> Add product</Link>} />
      {loading ? <PageLoader /> : error ? <ErrorState message={error} onRetry={reload} /> : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard label="Total products" value={data!.totalProducts} icon={Package} tint="bg-powder" />
            <StatCard label="Categories" value={data!.totalCategories} icon={Tags} tint="bg-cloud" />
            <StatCard label="Available" value={data!.availableProducts} icon={CheckCircle2} tint="bg-pistachio" />
            <StatCard label="Out of stock" value={data!.outOfStockProducts} icon={PackageX} tint="bg-[#f1e3e0]" />
          </div>

          <h2 className="mb-3 mt-10 text-2xl">Recently added</h2>
          {data!.recentProducts.length === 0 ? (
            <EmptyState title="No products yet" message="Add your first product to see it here." action={<Link to="/admin/products/add" className="btn-primary">Add product</Link>} />
          ) : (
            <ul className="card divide-y divide-line">
              {data!.recentProducts.map((p) => (
                <li key={p._id}>
                  <Link to={`/admin/products/${p._id}/edit`} className="flex items-center gap-4 p-4 hover:bg-pear/40">
                    <img src={imageUrl(p.images[0])} alt="" className="h-14 w-14 rounded-xl bg-pear object-cover" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-medium">{p.name}</p>
                      <p className="text-sm text-ink-soft">{p.category?.name ?? 'No category'} · {formatDate(p.createdAt)}</p>
                    </div>
                    <div className="hidden text-right sm:block"><p className="font-medium">{formatPrice(p.discountPrice ?? p.offerPrice ?? p.price)}</p>{(p.discountPrice ?? p.offerPrice) != null && <p className="text-xs text-ink-faint line-through">{formatPrice(p.price)}</p>}</div>
                    <AvailabilityBadge available={p.isAvailable} />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </>
  );
}
