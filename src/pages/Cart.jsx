import { useNavigate } from 'react-router-dom';
import { formatCurrency } from '../utils/helpers';
import { CartItemSkeleton } from '../components/Skeleton';
import { EmptyState, EmptyCartIcon, ErrorState, Button, Card } from '../components/ui';
import { useCart } from '../hooks';
import { ADMIN_CONFIG } from '../constants';

function Cart() {
  const navigate = useNavigate();
  const { cart, loading, error, updating, updateQuantity, removeItem, refetch } = useCart();

  const handleUpdateQuantity = async (productId, newQuantity) => {
    if (newQuantity < 1) return;
    await updateQuantity(productId, newQuantity);
  };

  const handleRemoveItem = async (productId) => {
    if (!window.confirm('Remove this item from your cart?')) return;
    await removeItem(productId);
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">Shopping Cart</h1>
        <Card>
          {Array.from({ length: ADMIN_CONFIG.SKELETON_COUNT.CART_ITEMS }).map((_, i) => (
            <CartItemSkeleton key={i} />
          ))}
        </Card>
      </div>
    );
  }

  if (error) {
    return <ErrorState message={error} onRetry={refetch} />;
  }

  if (!cart || cart.items.length === 0) {
    return (
      <EmptyState
        icon={EmptyCartIcon}
        title="Your cart is empty"
        message="Add some products to get started!"
        actionLabel="Browse Products"
        onAction={() => navigate('/')}
      />
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Shopping Cart</h1>

      <Card padding={false}>
        {cart.items.map((item) => (
          <div
            key={item.productId}
            className="flex items-center border-b border-gray-200 p-6 last:border-b-0"
          >
            <div className="w-24 h-24 bg-gradient-to-br from-blue-100 to-blue-200 rounded-md flex items-center justify-center flex-shrink-0">
              <svg className="w-12 h-12 text-blue-400" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 2a4 4 0 00-4 4v1H5a1 1 0 00-.994.89l-1 9A1 1 0 004 18h12a1 1 0 00.994-1.11l-1-9A1 1 0 0015 7h-1V6a4 4 0 00-4-4zm2 5V6a2 2 0 10-4 0v1h4zm-6 3a1 1 0 112 0 1 1 0 01-2 0zm7-1a1 1 0 100 2 1 1 0 000-2z" clipRule="evenodd" />
              </svg>
            </div>

            <div className="flex-1 ml-6">
              <h3 className="text-lg font-semibold text-gray-900">{item.name}</h3>
              <p className="text-gray-600 mt-1">{formatCurrency(item.price)} each</p>
            </div>

            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => handleUpdateQuantity(item.productId, item.quantity - 1)}
                  disabled={updating[item.productId] || item.quantity <= 1}
                  className="w-8 h-8 flex items-center justify-center rounded-md bg-gray-200 hover:bg-gray-300 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M3 10a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1z" clipRule="evenodd" />
                  </svg>
                </button>

                <span className="w-12 text-center font-semibold text-gray-900">
                  {item.quantity}
                </span>

                <button
                  onClick={() => handleUpdateQuantity(item.productId, item.quantity + 1)}
                  disabled={updating[item.productId]}
                  className="w-8 h-8 flex items-center justify-center rounded-md bg-gray-200 hover:bg-gray-300 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clipRule="evenodd" />
                  </svg>
                </button>
              </div>

              <div className="w-24 text-right">
                <p className="text-lg font-bold text-gray-900">
                  {formatCurrency(item.price * item.quantity)}
                </p>
              </div>

              <button
                onClick={() => handleRemoveItem(item.productId)}
                disabled={updating[item.productId]}
                className="ml-4 text-red-600 hover:text-red-800 transition-colors disabled:opacity-50"
                title="Remove item"
              >
                <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
                </svg>
              </button>
            </div>
          </div>
        ))}
      </Card>

      <Card className="mt-6">
        <div className="flex items-center justify-between mb-6">
          <span className="text-xl font-semibold text-gray-900">Subtotal:</span>
          <span className="text-3xl font-bold text-blue-600">
            {formatCurrency(cart.subtotal)}
          </span>
        </div>

        <div className="flex space-x-4">
          <Button
            onClick={() => navigate('/')}
            variant="secondary"
            fullWidth
          >
            Continue Shopping
          </Button>
          <Button
            onClick={() => navigate('/checkout')}
            fullWidth
          >
            Proceed to Checkout
          </Button>
        </div>
      </Card>
    </div>
  );
}

export default Cart;
