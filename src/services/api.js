import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Product APIs
export const productAPI = {
  getAllProducts: async () => {
    const response = await api.get('/products');
    return response.data;
  },

  getProduct: async (productId) => {
    const response = await api.get(`/products/${productId}`);
    return response.data;
  },
};

// Cart APIs
export const cartAPI = {
  getCart: async (userId) => {
    const response = await api.get(`/cart/${userId}`);
    return response.data;
  },

  addToCart: async (userId, productId, quantity) => {
    const response = await api.post('/cart/add', {
      userId,
      productId,
      quantity,
    });
    return response.data;
  },

  updateCartItem: async (userId, productId, quantity) => {
    const response = await api.put('/cart/update', {
      userId,
      productId,
      quantity,
    });
    return response.data;
  },

  removeFromCart: async (userId, productId) => {
    const response = await api.delete('/cart/remove', {
      data: { userId, productId },
    });
    return response.data;
  },

  clearCart: async (userId) => {
    const response = await api.delete(`/cart/clear/${userId}`);
    return response.data;
  },
};

// Checkout APIs
export const checkoutAPI = {
  processCheckout: async (userId, discountCode = null) => {
    const response = await api.post('/checkout', {
      userId,
      discountCode,
    });
    return response.data;
  },

  getOrder: async (orderId) => {
    const response = await api.get(`/orders/${orderId}`);
    return response.data;
  },

  getUserOrders: async (userId) => {
    const response = await api.get(`/orders/user/${userId}`);
    return response.data;
  },
};

// Discount APIs
export const discountAPI = {
  validateDiscount: async (code) => {
    const response = await api.post('/discount/validate', { code });
    return response.data;
  },
};

export default api;
