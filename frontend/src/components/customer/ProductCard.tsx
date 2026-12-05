import { Link } from 'react-router-dom';
import type { Product } from '../../types';
import { formatPrice, imageUrl } from '../../utils/format';
import AvailabilityBadge from '../common/AvailabilityBadge';

export default function ProductCard({ product }: { product: Product }) {
  return (
    <Link to={`/product/${product._id}`} className="group card flex flex-col overflow-hidden transition-shadow hover:shadow-lift">
      <div className="relative aspect-square overflow-hidden bg-pear">
        {product.images[0] ? (
          <img src={imageUrl(product.images[0])} alt={product.name} loading="lazy" className={`h-full w-full object-cover transition-transform duration-500 group-hover:scale-105 ${product.isAvailable ? '' : 'opacity-60'}`} />
        ) : (
          <div className="grid h-full place-items-center text-sm text-ink-faint">No image</div>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-1.5 p-4">
        {product.category && <span className="text-xs text-ink-faint">{product.category.name}</span>}
        <h3 className="text-lg leading-snug">{product.name}</h3>
        <div className="mt-auto flex items-center justify-between gap-2 pt-2">
          <span className="flex items-baseline gap-2">
            {(product.discountPrice ?? product.offerPrice) != null && (
              <span className="text-sm text-ink-faint line-through">{formatPrice(product.price)}</span>
            )}
            <span className="font-semibold text-deep">
              {formatPrice(product.discountPrice ?? product.offerPrice ?? product.price)}
            </span>
          </span>
          <AvailabilityBadge available={product.isAvailable} />
        </div>
        <span className="pt-1 text-sm font-medium text-ink-soft group-hover:text-ink">View details</span>
      </div>
    </Link>
  );
}
