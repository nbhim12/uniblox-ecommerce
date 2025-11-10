/**
 * Application-wide constants
 */

// Routes
export const ROUTES = {
  HOME: '/',
  PRODUCTS: '/',
  CART: '/cart',
  CHECKOUT: '/checkout',
  ORDERS: '/orders',
  ORDER_DETAIL: '/orders/:orderId',
  ADMIN: '/admin',
};

// API Configuration
export const API_CONFIG = {
  BASE_URL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  TIMEOUT: 10000,
};

// Local Storage Keys
export const STORAGE_KEYS = {
  USER_ID: 'ecommerce_user_id',
};

// Toast Configuration
export const TOAST_CONFIG = {
  AUTO_DISMISS_DELAY: 3000,
  MAX_TOASTS: 5,
};

// Discount Rules
export const DISCOUNT_RULES = {
  NTH_ORDER_DISCOUNT: 10, // Every Nth order gets discount
  DISCOUNT_PERCENTAGE: 10, // Discount percentage
  DISCOUNT_CODE_PREFIX: 'DISCOUNT',
};

// Product Configuration
export const PRODUCT_CONFIG = {
  LOW_STOCK_THRESHOLD: 5,
  MIN_QUANTITY: 1,
  MAX_QUANTITY: 100,
};

// Admin Configuration
export const ADMIN_CONFIG = {
  TABS: {
    OVERVIEW: 'overview',
    ORDERS: 'orders',
    DISCOUNTS: 'discounts',
    PRODUCTS: 'products',
  },
  SKELETON_COUNT: {
    PRODUCTS: 8,
    CART_ITEMS: 3,
    ORDERS: 5,
    STAT_CARDS: 4,
  },
};

// UI Configuration
export const UI_CONFIG = {
  GRID_BREAKPOINTS: {
    SM: 'sm:grid-cols-2',
    MD: 'md:grid-cols-2',
    LG: 'lg:grid-cols-3',
    XL: 'xl:grid-cols-4',
  },
  ANIMATION_DURATION: 200,
};

// Error Messages
export const ERROR_MESSAGES = {
  FETCH_FAILED: 'Failed to fetch data',
  ADD_TO_CART_FAILED: 'Failed to add to cart',
  UPDATE_CART_FAILED: 'Failed to update cart',
  REMOVE_FROM_CART_FAILED: 'Failed to remove item',
  CHECKOUT_FAILED: 'Failed to process checkout',
  NETWORK_ERROR: 'Network error. Please check your connection.',
  GENERIC_ERROR: 'An error occurred. Please try again.',
};

// Success Messages
export const SUCCESS_MESSAGES = {
  ADDED_TO_CART: 'Added to cart successfully',
  UPDATED_CART: 'Quantity updated',
  REMOVED_FROM_CART: 'Item removed from cart',
  ORDER_PLACED: 'Order placed successfully',
  DISCOUNT_APPLIED: 'Discount applied successfully',
};

export default {
  ROUTES,
  API_CONFIG,
  STORAGE_KEYS,
  TOAST_CONFIG,
  DISCOUNT_RULES,
  PRODUCT_CONFIG,
  ADMIN_CONFIG,
  UI_CONFIG,
  ERROR_MESSAGES,
  SUCCESS_MESSAGES,
};
