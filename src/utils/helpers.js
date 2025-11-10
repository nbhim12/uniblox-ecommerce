/**
 * Simple user management using localStorage
 * In a real app, this would be handled by authentication
 */

const USER_KEY = 'ecommerce_user_id';

export const userUtils = {
  getUserId: () => {
    let userId = localStorage.getItem(USER_KEY);
    if (!userId) {
      userId = `user-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
      localStorage.setItem(USER_KEY, userId);
    }
    return userId;
  },

  clearUser: () => {
    localStorage.removeItem(USER_KEY);
  },
};

export const formatCurrency = (amount) => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(amount);
};

export const formatDate = (dateString) => {
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(dateString));
};
