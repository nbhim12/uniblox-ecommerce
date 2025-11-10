import { useState, useEffect } from 'react';
import { useParams, useLocation, Link } from 'react-router-dom';
import { checkoutAPI } from '../services/api';
import { userUtils, formatCurrency, formatDate } from '../utils/helpers';
import { OrderCardSkeleton } from '../components/Skeleton';

function Orders() {
  const { orderId } = useParams();
  const location = useLocation();
  const [orders, setOrders] = useState([]);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    // Reset selectedOrder when switching to orders list
    if (!orderId) {
      setSelectedOrder(null);
    }

    if (orderId) {
      // Show single order from checkout
      if (location.state?.order) {
        setSelectedOrder({
          ...location.state.order,
          generatedDiscount: location.state.generatedDiscount
        });
        setLoading(false);
      } else {
        fetchOrder(orderId);
      }
    } else {
      fetchUserOrders();
    }
  }, [orderId, location.state, location.pathname]);

  const fetchOrder = async (id) => {
    try {
      setLoading(true);
      const response = await checkoutAPI.getOrder(id);
      if (response.success) {
        setSelectedOrder(response.data);
      }
    } catch {
      setError('Failed to load order');
    } finally {
      setLoading(false);
    }
  };

  const fetchUserOrders = async () => {
    try {
      setLoading(true);
      const userId = userUtils.getUserId();
      const response = await checkoutAPI.getUserOrders(userId);
      if (response.success) {
        setOrders(response.data.orders);
      }
    } catch {
      setError('Failed to load orders');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">Your Orders</h1>
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <OrderCardSkeleton key={i} />
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <div className="text-center">
          <svg className="w-16 h-16 text-red-500 mx-auto mb-4" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
          </svg>
          <p className="text-red-600 text-lg font-semibold mb-4">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  // Order confirmation page
  if (selectedOrder) {
    return (
      <div className="max-w-2xl mx-auto">
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-10 h-10 text-green-600" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
            </svg>
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Order Placed Successfully!</h1>
          <p className="text-gray-600">Thank you for your purchase</p>
        </div>

        {selectedOrder.generatedDiscount && (
          <div className="bg-green-50 border-2 border-green-200 rounded-lg p-6 mb-6">
            <div className="flex items-start">
              <svg className="w-6 h-6 text-green-600 mr-3 flex-shrink-0 mt-1" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
              </svg>
              <div>
                <h3 className="text-lg font-semibold text-green-800 mb-1">
                  🎉 Congratulations! You've earned a discount!
                </h3>
                <p className="text-green-700 mb-2">
                  Use code <span className="font-mono font-bold text-xl">{selectedOrder.generatedDiscount.code}</span> for {selectedOrder.generatedDiscount.discount}% off your next order!
                </p>
                <p className="text-sm text-green-600">
                  This was your {selectedOrder.orderNumber}th order with us!
                </p>
              </div>
            </div>
          </div>
        )}

        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <div className="flex justify-between items-start mb-6">
            <div>
              <h2 className="text-xl font-semibold text-gray-900">Order Details</h2>
              <p className="text-sm text-gray-600 mt-1">Order #{selectedOrder.orderId}</p>
              <p className="text-sm text-gray-600">Order Number: {selectedOrder.orderNumber}</p>
              {selectedOrder.createdAt && (
                <p className="text-sm text-gray-600">{formatDate(selectedOrder.createdAt)}</p>
              )}
            </div>
          </div>

          <div className="border-t border-gray-200 pt-4">
            <h3 className="font-semibold text-gray-900 mb-3">Items</h3>
            <div className="space-y-3">
              {selectedOrder.items.map((item) => (
                <div key={item.productId} className="flex justify-between text-gray-700">
                  <span>{item.name} × {item.quantity}</span>
                  <span className="font-medium">{formatCurrency(item.price * item.quantity)}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="border-t border-gray-200 mt-4 pt-4 space-y-2">
            <div className="flex justify-between text-gray-700">
              <span>Subtotal:</span>
              <span className="font-medium">{formatCurrency(selectedOrder.subtotal)}</span>
            </div>
            
            {selectedOrder.discount > 0 && (
              <>
                <div className="flex justify-between text-green-600">
                  <span>Discount {selectedOrder.discountCode && `(${selectedOrder.discountCode})`}:</span>
                  <span className="font-medium">-{formatCurrency(selectedOrder.discount)}</span>
                </div>
              </>
            )}

            <div className="flex justify-between text-xl font-bold text-gray-900 pt-2 border-t border-gray-200">
              <span>Total Paid:</span>
              <span className="text-blue-600">{formatCurrency(selectedOrder.total)}</span>
            </div>
          </div>
        </div>

        <div className="flex space-x-4">
          <Link
            to="/"
            className="flex-1 py-3 px-6 text-center bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors font-medium"
          >
            Continue Shopping
          </Link>
          <Link
            to="/orders"
            className="flex-1 py-3 px-6 text-center border-2 border-blue-600 text-blue-600 rounded-md hover:bg-blue-50 transition-colors font-medium"
          >
            View All Orders
          </Link>
        </div>
      </div>
    );
  }

  // Orders list page
  if (orders.length === 0) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <div className="text-center">
          <svg className="w-24 h-24 text-gray-400 mx-auto mb-4" fill="currentColor" viewBox="0 0 20 20">
            <path d="M9 2a1 1 0 000 2h2a1 1 0 100-2H9z" />
            <path fillRule="evenodd" d="M4 5a2 2 0 012-2 3 3 0 003 3h2a3 3 0 003-3 2 2 0 012 2v11a2 2 0 01-2 2H6a2 2 0 01-2-2V5zm3 4a1 1 0 000 2h.01a1 1 0 100-2H7zm3 0a1 1 0 000 2h3a1 1 0 100-2h-3zm-3 4a1 1 0 100 2h.01a1 1 0 100-2H7zm3 0a1 1 0 100 2h3a1 1 0 100-2h-3z" clipRule="evenodd" />
          </svg>
          <h2 className="text-2xl font-bold text-gray-800 mb-2">No orders yet</h2>
          <p className="text-gray-600 mb-6">Start shopping to see your orders here!</p>
          <Link
            to="/"
            className="inline-block px-6 py-3 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors font-medium"
          >
            Browse Products
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Your Orders</h1>

      <div className="space-y-4">
        {orders.slice().reverse().map((order) => (
          <div key={order.orderId} className="bg-white rounded-lg shadow-md p-6">
            <div className="flex justify-between items-start mb-4">
              <div>
                <h3 className="font-semibold text-gray-900">Order #{order.orderId}</h3>
                <p className="text-sm text-gray-600">Order Number: {order.orderNumber}</p>
                {order.createdAt && (
                  <p className="text-sm text-gray-600">{formatDate(order.createdAt)}</p>
                )}
              </div>
              <div className="text-right">
                <p className="text-2xl font-bold text-blue-600">{formatCurrency(order.total)}</p>
                <p className="text-sm text-gray-600">{order.totalItems || order.itemCount} items</p>
              </div>
            </div>

            {order.discount > 0 && (
              <div className="bg-green-50 px-3 py-2 rounded-md mb-3">
                <p className="text-sm text-green-700">
                  ✓ Discount applied: {formatCurrency(order.discount)}
                  {order.discountCode && ` (${order.discountCode})`}
                </p>
              </div>
            )}

            <Link
              to={`/orders/${order.orderId}`}
              className="inline-block text-blue-600 hover:text-blue-800 font-medium text-sm"
            >
              View Details →
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
}

export default Orders;
