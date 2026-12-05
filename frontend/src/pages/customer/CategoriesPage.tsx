import { categoryService } from '../../services/categoryService';
import { useAsync } from '../../hooks/useAsync';
import CategoryTile from '../../components/customer/CategoryTile';
import { PageLoader } from '../../components/common/Spinner';
import { EmptyState, ErrorState } from '../../components/common/States';

export default function CategoriesPage() {
  const { data, loading, error, reload } = useAsync(() => categoryService.list(), []);
  return (
    <div className="container-page py-10">
      <h1 className="text-4xl sm:text-5xl">Categories</h1>
      <p className="mt-1 text-ink-soft">Pick a category to see everything in it.</p>
      <div className="mt-8">
        {loading ? <PageLoader /> : error ? <ErrorState message={error} onRetry={reload} /> : data!.length === 0 ? <EmptyState title="No categories yet" /> : (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {data!.map((c, i) => <CategoryTile key={c._id} category={c} index={i} />)}
          </div>
        )}
      </div>
    </div>
  );
}
