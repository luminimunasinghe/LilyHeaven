import { Link, useParams } from 'react-router-dom';
import { ChevronLeft } from 'lucide-react';
import { productService } from '../../services/productService';
import { useAsync } from '../../hooks/useAsync';
import { formatPrice } from '../../utils/format';
import ProductGallery from '../../components/customer/ProductGallery';
import ProductGrid from '../../components/customer/ProductGrid';
import SectionHeading from '../../components/customer/SectionHeading';
import { OrderButton } from '../../components/customer/WhatsAppButton';
import AvailabilityBadge from '../../components/common/AvailabilityBadge';
import { PageLoader } from '../../components/common/Spinner';
import { EmptyState, ErrorState } from '../../components/common/States';

export default function ProductDetailsPage() {
  const { id = '' } = useParams();
  const product = useAsync(() => productService.get(id), [id]);
  const categoryId = product.data?.category?._id;
  const related = useAsync(
    () => (categoryId ? productService.list({ category: categoryId, limit: 5 }) : Promise.resolve(null)),
    [categoryId]
  );

  if (product.loading) return <PageLoader />;
  if (product.error) {
    return (
      <div className="container-page py-12">
        {product.error.toLowerCase().includes('not found')
          ? <EmptyState title="Product not found" message="It may have been removed." action={<Link to="/shop" className="btn-primary">Back to shop</Link>} />
          : <ErrorState message={product.error} onRetry={product.reload} />}
      </div>
    );
  }
  const p = product.data!;
  const others = related.data?.products.filter((x) => x._id !== p._id).slice(0, 4) ?? [];

  return (
    <div className="container-page py-8">
      <Link to="/shop" className="mb-6 inline-flex items-center gap-1 text-sm text-ink-soft hover:text-ink"><ChevronLeft className="h-4 w-4" /> Back to shop</Link>
      <div className="grid gap-8 md:grid-cols-2 md:gap-12">
        <ProductGallery images={p.images} name={p.name} />
        <div>
          {p.category && <Link to={`/shop?category=${p.category.slug}`} className="text-sm text-deep hover:underline">{p.category.name}</Link>}
          <h1 className="mt-1 text-4xl leading-tight">{p.name}</h1>
          <div className="mt-3 flex items-baseline gap-3">
            {(p.discountPrice ?? p.offerPrice) != null && (
              <p className="text-xl text-ink-faint line-through">{formatPrice(p.price)}</p>
            )}
            <p className="text-3xl font-bold text-deep">{formatPrice(p.discountPrice ?? p.offerPrice ?? p.price)}</p>
          </div>
          <div className="mt-3"><AvailabilityBadge available={p.isAvailable} /></div>
          {p.description && <p className="mt-6 max-w-prose whitespace-pre-line leading-relaxed text-ink-soft">{p.description}</p>}
          <div className="mt-8">
            <OrderButton productName={p.name} className="w-full px-6 py-3.5 text-base sm:w-auto" />
            {!p.isAvailable && <p className="mt-3 text-sm text-ink-soft">This item is out of stock right now. Message us to ask when it’s back.</p>}
          </div>
        </div>
      </div>
      {others.length > 0 && (
        <section className="mt-16">
          <SectionHeading title="You may also like" />
          <ProductGrid products={others} />
        </section>
      )}
    </div>
  );
}

