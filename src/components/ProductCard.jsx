import { useState } from 'react';
import { cartAPI } from '../services/api';
import { userUtils, formatCurrency } from '../utils/helpers';

function ProductCard({ product }) {
  const [isAdding, setIsAdding] = useState(false);
  const [quantity, setQuantity] = useState(1);
  const [message, setMessage] = useState('');

  const handleAddToCart = async () => {
    try {
      setIsAdding(true);
      setMessage('');
      
      const userId = userUtils.getUserId();
      const response = await cartAPI.addToCart(userId, product.id, quantity);
      
      if (response.success) {
        setMessage('Added to cart!');
        setQuantity(1);
        
        // Dispatch custom event to update cart count
        window.dispatchEvent(new Event('cartUpdated'));
        
        // Clear message after 2 seconds
        setTimeout(() => setMessage(''), 2000);
      }
    } catch (error) {
      setMessage(error.response?.data?.message || 'Failed to add to cart');
    } finally {
      setIsAdding(false);
    }
  };

  const isOutOfStock = product.stock === 0;
  const isLowStock = product.stock > 0 && product.stock <= 5;

  return (
    <div className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-xl transition-shadow duration-300">
      <div className="h-48 bg-gradient-to-br from-blue-100 to-blue-200 flex items-center justify-center">
        <svg className="w-24 h-24 text-blue-400" fill="currentColor" viewBox="0 0 20 20">
          <path fillRule="evenodd" d="M10 2a4 4 0 00-4 4v1H5a1 1 0 00-.994.89l-1 9A1 1 0 004 18h12a1 1 0 00.994-1.11l-1-9A1 1 0 0015 7h-1V6a4 4 0 00-4-4zm2 5V6a2 2 0 10-4 0v1h4zm-6 3a1 1 0 112 0 1 1 0 01-2 0zm7-1a1 1 0 100 2 1 1 0 000-2z" clipRule="evenodd" />
        </svg>
      </div>

      <div className="p-4">
        <h3 className="text-lg font-semibold text-gray-800 mb-2">{product.name}</h3>
        <p className="text-sm text-gray-600 mb-3 line-clamp-2">{product.description}</p>

        <div className="flex items-center justify-between mb-3">
          <span className="text-2xl font-bold text-blue-600">
            {formatCurrency(product.price)}
          </span>
          <div className="text-right">
            {isOutOfStock ? (
              <span className="text-red-600 font-semibold text-sm">Out of Stock</span>
            ) : isLowStock ? (
              <span className="text-orange-600 font-semibold text-sm">
                Only {product.stock} left
              </span>
            ) : (
              <span className="text-green-600 font-semibold text-sm">
                In Stock ({product.stock})
              </span>
            )}
          </div>
        </div>

        {!isOutOfStock && (
          <div className="flex items-center space-x-2 mb-3">
            <label htmlFor={`qty-${product.id}`} className="text-sm font-medium text-gray-700">
              Qty:
            </label>
            <input
              id={`qty-${product.id}`}
              type="number"
              min="1"
              max={product.stock}
              value={quantity}
              onChange={(e) => setQuantity(Math.max(1, Math.min(product.stock, parseInt(e.target.value) || 1)))}
              className="w-16 px-2 py-1 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
        )}

        <button
          onClick={handleAddToCart}
          disabled={isAdding || isOutOfStock}
          className={`w-full py-2 px-4 rounded-md font-medium transition-colors duration-200 ${
            isOutOfStock
              ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
              : isAdding
              ? 'bg-blue-400 text-white cursor-wait'
              : 'bg-blue-600 text-white hover:bg-blue-700 active:bg-blue-800'
          }`}
        >
          {isAdding ? 'Adding...' : isOutOfStock ? 'Out of Stock' : 'Add to Cart'}
        </button>

        {message && (
          <p className={`mt-2 text-sm text-center ${
            message.includes('Failed') ? 'text-red-600' : 'text-green-600'
          }`}>
            {message}
          </p>
        )}
      </div>
    </div>
  );
}

export default ProductCard;
