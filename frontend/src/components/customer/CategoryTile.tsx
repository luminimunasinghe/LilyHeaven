import { Link } from 'react-router-dom';
import type { Category } from '../../types';

const TINTS = ['bg-pistachio', 'bg-mint', 'bg-powder', 'bg-cloud', 'bg-seaglass', 'bg-pear'];

export default function CategoryTile({ category, index }: { category: Category; index: number }) {
  return (
    <Link to={`/shop?category=${category.slug}`} className={`group flex min-h-[110px] flex-col justify-between rounded-2xl p-4 transition-transform hover:-translate-y-0.5 ${TINTS[index % TINTS.length]}`}>
      <span className="font-display text-xl leading-tight">{category.name}</span>
      <span className="text-sm text-ink-soft">{category.productCount ?? 0} {category.productCount === 1 ? 'item' : 'items'}</span>
    </Link>
  );
}
