
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { productService } from '../../services/productService';
import { categoryService } from '../../services/categoryService';
import { useAsync } from '../../hooks/useAsync';
import { imageUrl } from '../../utils/format';
import SectionHeading from '../../components/customer/SectionHeading';
import ProductGrid, { ProductGridSkeleton } from '../../components/customer/ProductGrid';
import CategoryTile from '../../components/customer/CategoryTile';
import { OrderButton } from '../../components/customer/WhatsAppButton';
import { EmptyState, ErrorState } from '../../components/common/States';

export default function HomePage() {
    const featured = useAsync(
        () => productService.list({ featured: true, limit: 4 }),
        []
    );

    const latest = useAsync(
        () => productService.list({ sort: 'newest', limit: 8 }),
        []
    );

    const categories = useAsync(() => categoryService.list(), []);

    // Hero images: featured products only
    const heroImages = (featured.data?.products ?? []).filter(
        (p) => p.images?.[0]
    );

    return (
        <>
            {/* Hero */}
            <section className="bg-gradient-to-br from-pear via-mint/60 to-cloud/70">
                <div className="container-page grid items-center gap-10 py-14 md:grid-cols-2 md:py-20">

                    {/* Hero Content */}
                    <div>
                        <h1 className="text-4xl font-medium leading-[1.1] sm:text-5xl lg:text-6xl">
                            Small things that make every day feel a little lovelier
                        </h1>

                        <p className="mt-5 max-w-md text-lg text-ink-soft">
                            Rings, earrings, necklaces, press-on nails and phone covers,
                            picked with care. Find something you love and order it on WhatsApp.
                        </p>

                        <div className="mt-8 flex flex-wrap gap-3">
                            <Link to="/shop" className="btn-primary px-6 py-3">
                                Shop all products
                                <ArrowRight className="h-4 w-4" />
                            </Link>

                            <OrderButton
                                label="Order on WhatsApp"
                                className="px-6 py-3"
                            />
                        </div>
                    </div>

                    {/* Hero Product Images */}
                    <div
                        className="relative mx-auto grid w-full max-w-md grid-cols-2 gap-3"
                        aria-hidden="true"
                    >
                        {heroImages.slice(0, 4).map((p, i) => {
                            const tint = [
                                'bg-pistachio',
                                'bg-powder',
                                'bg-vanilla',
                                'bg-seaglass',
                            ][i];

                            const isLastTile = i === 3;
                            const hasMore = heroImages.length > 4;

                            return (
                                <div
                                    key={p._id}
                                    className={`relative aspect-[4/5] overflow-hidden rounded-[2rem] ${tint} ${
                                        i % 2 ? 'mt-8' : ''
                                    }`}
                                >
                                    <img
                                        src={imageUrl(p.images[0])}
                                        alt={p.name}
                                        className="h-full w-full object-cover"
                                    />

                                    {/* More Products Overlay */}
                                    {isLastTile && hasMore && (
                                        <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/45 text-white">
                      <span className="text-4xl font-semibold">
                        +{heroImages.length - 3}
                      </span>

                                            <span className="mt-1 text-sm font-medium">
                        More to explore
                      </span>
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                </div>
            </section>

            {/* Categories */}
            <section className="container-page pt-16">
                <SectionHeading
                    title="Shop by category"
                    action={
                        <Link
                            to="/categories"
                            className="hidden text-sm font-medium text-deep hover:underline sm:block"
                        >
                            See all categories
                        </Link>
                    }
                />

                {categories.loading ? (
                    <div className="h-28 animate-pulse rounded-2xl bg-pear" />
                ) : categories.error ? (
                    <ErrorState
                        message={categories.error}
                        onRetry={categories.reload}
                    />
                ) : (
                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                        {categories.data?.map((c, i) => (
                            <CategoryTile key={c._id} category={c} index={i} />
                        ))}
                    </div>
                )}
            </section>

            {/* Featured Products */}
            {(featured.loading || (featured.data?.products.length ?? 0) > 0) && (
                <section className="container-page pt-16">
                    <SectionHeading
                        title="Featured"
                        description="Our current favourites."
                    />

                    {featured.loading ? (
                        <ProductGridSkeleton />
                    ) : (
                        <ProductGrid products={featured.data?.products ?? []} />
                    )}
                </section>
            )}

            {/* Latest Products */}
            <section className="container-page pt-16">
                <SectionHeading
                    title="Just in"
                    action={
                        <Link
                            to="/shop"
                            className="text-sm font-medium text-deep hover:underline"
                        >
                            View all
                        </Link>
                    }
                />

                {latest.loading ? (
                    <ProductGridSkeleton count={8} />
                ) : latest.error ? (
                    <ErrorState
                        message={latest.error}
                        onRetry={latest.reload}
                    />
                ) : latest.data?.products.length === 0 ? (
                    <EmptyState
                        title="New products are on the way"
                        message="Check back soon, or message us on WhatsApp to ask what's in stock."
                    />
                ) : (
                    <ProductGrid products={latest.data?.products ?? []} />
                )}
            </section>

            {/* WhatsApp Banner */}
            <section className="container-page pt-16">
                <div className="rounded-3xl bg-powder/70 px-6 py-10 text-center sm:px-12">
                    <h2 className="text-3xl sm:text-4xl">
                        Can’t find what you’re looking for?
                    </h2>

                    <p className="mx-auto mt-2 max-w-lg text-ink-soft">
                        Message us on WhatsApp. We’ll help you choose, check stock and
                        confirm your order.
                    </p>

                    <OrderButton
                        label="Message us on WhatsApp"
                        className="mt-6 px-6 py-3"
                    />
                </div>
            </section>
        </>
    );
}
