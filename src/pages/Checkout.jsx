import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { cartAPI, checkoutAPI, discountAPI } from '../services/api';
import { userUtils, formatCurrency } from '../utils/helpers';
import { showToast } from '../utils/toast';

function Checkout() {
  const [cart, setCart] = useState(null);
  const [discountCode, setDiscountCode] = useState('');
  const [validatingDiscount, setValidatingDiscount] = useState(false);
  const [discountValid, setDiscountValid] = useState(null);
  const [discountAmount, setDiscountAmount] = useState(0);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    fetchCart();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fetchCart = async () => {
    try {
      const userId = userUtils.getUserId();
      const response = await cartAPI.getCart(userId);
      
      if (response.success) {
        if (response.data.items.length === 0) {
          navigate('/cart');
          return;
        }
        setCart(response.data);
      }
    } catch {
      setError('Failed to load cart');
    }
  };

  const handleValidateDiscount = async () => {
    if (!discountCode.trim()) return;

    try {
      setValidatingDiscount(true);
      setDiscountValid(null);
      setDiscountAmount(0);

      const response = await discountAPI.validateDiscount(discountCode.trim());
      
      if (response.success) {
        setDiscountValid(true);
        const discount = (cart.subtotal * response.data.discount) / 100;
        setDiscountAmount(discount);
      }
    } catch {
      setDiscountValid(false);
      setDiscountAmount(0);
    } finally {
      setValidatingDiscount(false);
    }
  };

  const handlePlaceOrder = async () => {
    try {
      setProcessing(true);
      setError(null);

      const userId = userUtils.getUserId();
      const response = await checkoutAPI.processCheckout(
        userId,
        discountValid ? discountCode.trim() : null
      );

      if (response.success) {
        // Dispatch event to update cart badge
        window.dispatchEvent(new Event('cartUpdated'));
        
        showToast('Order placed successfully!', 'success');
        
        // Navigate to order confirmation
        navigate(`/orders/${response.data.order.orderId}`, {
          state: { order: response.data.order, generatedDiscount: response.data.generatedDiscount }
        });
      }
    } catch (err) {
      const errorMsg = err.response?.data?.message || 'Failed to process order';
      setError(errorMsg);
      showToast(errorMsg, 'error');
    } finally {
      setProcessing(false);
    }
  };

  if (!cart) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  const total = cart.subtotal - discountAmount;

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Checkout</h1>

      <div className="bg-white rounded-lg shadow-md p-6 mb-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">Order Summary</h2>
        
        <div className="space-y-3 mb-6">
          {cart.items.map((item) => (
            <div key={item.productId} className="flex justify-between text-gray-700">
              <span>{item.name} × {item.quantity}</span>
              <span className="font-medium">{formatCurrency(item.price * item.quantity)}</span>
            </div>
          ))}
        </div>

        <div className="border-t border-gray-200 pt-4 space-y-2">
          <div className="flex justify-between text-gray-700">
            <span>Subtotal:</span>
            <span className="font-medium">{formatCurrency(cart.subtotal)}</span>
          </div>
          
          {discountValid && discountAmount > 0 && (
            <div className="flex justify-between text-green-600">
              <span>Discount:</span>
              <span className="font-medium">-{formatCurrency(discountAmount)}</span>
            </div>
          )}

          <div className="flex justify-between text-xl font-bold text-gray-900 pt-2 border-t border-gray-200">
            <span>Total:</span>
            <span className="text-blue-600">{formatCurrency(total)}</span>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-md p-6 mb-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">Discount Code</h2>
        
        <div className="flex space-x-2">
          <input
            type="text"
            value={discountCode}
            onChange={(e) => setDiscountCode(e.target.value.toUpperCase())}
            placeholder="Enter discount code"
            className="flex-1 px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            disabled={discountValid}
          />
          {!discountValid ? (
            <button
              onClick={handleValidateDiscount}
              disabled={validatingDiscount || !discountCode.trim()}
              className="px-6 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {validatingDiscount ? 'Validating...' : 'Apply'}
            </button>
          ) : (
            <button
              onClick={() => {
                setDiscountCode('');
                setDiscountValid(null);
                setDiscountAmount(0);
              }}
              className="px-6 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors"
            >
              Remove
            </button>
          )}
        </div>

        {discountValid === false && (
          <p className="mt-2 text-sm text-red-600">Invalid or already used discount code</p>
        )}
        {discountValid === true && (
          <p className="mt-2 text-sm text-green-600">✓ Discount code applied successfully!</p>
        )}
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
          <p className="text-red-800">{error}</p>
        </div>
      )}

      <button
        onClick={handlePlaceOrder}
        disabled={processing}
        className="w-full py-4 bg-blue-600 text-white rounded-lg font-semibold text-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
      >
        {processing ? 'Processing...' : 'Place Order'}
      </button>
    </div>
  );
}

export default Checkout;
