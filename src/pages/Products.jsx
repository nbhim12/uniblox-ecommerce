import { productAPI } from '../services/api';
import ProductCard from '../components/ProductCard';
import { ProductCardSkeleton } from '../components/Skeleton';
import { EmptyState, EmptyProductsIcon, ErrorState } from '../components/ui';
import { useFetch } from '../hooks';
import { ADMIN_CONFIG } from '../constants';

function Products() {
  const { data: products, loading, error, refetch } = useFetch(
    () => productAPI.getAllProducts(),
    []
  );

  if (loading) {
    return (
      <div>
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Our Products</h1>
          <p className="text-gray-600">Browse our collection of amazing products</p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {Array.from({ length: ADMIN_CONFIG.SKELETON_COUNT.PRODUCTS }).map((_, i) => (
            <ProductCardSkeleton key={i} />
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return <ErrorState message={error} onRetry={refetch} />;
  }

  if (!products || products.length === 0) {
    return (
      <EmptyState
        icon={EmptyProductsIcon}
        title="No products available"
        message="Check back later for new products!"
      />
    );
  }

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Our Products</h1>
        <p className="text-gray-600">Browse our collection of amazing products</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {products.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </div>
  );
}

export default Products;
