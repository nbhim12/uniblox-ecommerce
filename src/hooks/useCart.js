import { useState, useEffect, useCallback } from 'react';
import { cartAPI } from '../services/api';
import { userUtils } from '../utils/helpers';
import { showToast } from '../utils/toast';

/**
 * Custom hook for cart management
 * @returns {Object} Cart state and operations
 */
export const useCart = () => {
  const [cart, setCart] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [updating, setUpdating] = useState({});

  const fetchCart = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const userId = userUtils.getUserId();
      const response = await cartAPI.getCart(userId);
      
      if (response.success) {
        setCart(response.data);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch cart');
      console.error('Error fetching cart:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  const addToCart = useCallback(async (productId, quantity = 1) => {
    try {
      setUpdating(prev => ({ ...prev, [productId]: true }));
      const userId = userUtils.getUserId();
      const response = await cartAPI.addToCart(userId, productId, quantity);
      
      if (response.success) {
        setCart(response.data);
        window.dispatchEvent(new Event('cartUpdated'));
        showToast('Added to cart successfully', 'success');
        return response;
      }
    } catch (err) {
      const errorMessage = err.response?.data?.message || 'Failed to add to cart';
      showToast(errorMessage, 'error');
      throw err;
    } finally {
      setUpdating(prev => ({ ...prev, [productId]: false }));
    }
  }, []);

  const updateQuantity = useCallback(async (productId, newQuantity) => {
    if (newQuantity < 1) return;

    try {
      setUpdating(prev => ({ ...prev, [productId]: true }));
      const userId = userUtils.getUserId();
      const response = await cartAPI.updateCartItem(userId, productId, newQuantity);
      
      if (response.success) {
        setCart(response.data);
        window.dispatchEvent(new Event('cartUpdated'));
        showToast('Quantity updated', 'success');
        return response;
      }
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to update quantity', 'error');
      throw err;
    } finally {
      setUpdating(prev => ({ ...prev, [productId]: false }));
    }
  }, []);

  const removeItem = useCallback(async (productId) => {
    try {
      setUpdating(prev => ({ ...prev, [productId]: true }));
      const userId = userUtils.getUserId();
      const response = await cartAPI.removeFromCart(userId, productId);
      
      if (response.success) {
        setCart(response.data);
        window.dispatchEvent(new Event('cartUpdated'));
        showToast('Item removed from cart', 'success');
        return response;
      }
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to remove item', 'error');
      throw err;
    } finally {
      setUpdating(prev => ({ ...prev, [productId]: false }));
    }
  }, []);

  const clearCart = useCallback(async () => {
    try {
      const userId = userUtils.getUserId();
      const response = await cartAPI.clearCart(userId);
      
      if (response.success) {
        setCart(response.data);
        window.dispatchEvent(new Event('cartUpdated'));
        return response;
      }
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to clear cart', 'error');
      throw err;
    }
  }, []);

  useEffect(() => {
    fetchCart();
  }, [fetchCart]);

  return {
    cart,
    loading,
    error,
    updating,
    addToCart,
    updateQuantity,
    removeItem,
    clearCart,
    refetch: fetchCart,
  };
};

export default useCart;
