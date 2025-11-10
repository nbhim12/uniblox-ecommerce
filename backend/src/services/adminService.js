import store from '../store/dataStore.js';

/**
 * Admin Service
 * Business logic for admin operations and analytics
 */

/**
 * Get comprehensive statistics
 */
export const getStats = () => {
  const orders = store.getAllOrders();
  const discountCodes = store.getAllDiscountCodes();

  // Calculate total items purchased
  const totalItemsPurchased = store.getTotalItemsPurchased();

  // Calculate total purchase amount
  const totalPurchaseAmount = store.getTotalPurchaseAmount();

  // Calculate total discount amount
  const totalDiscountAmount = store.getTotalDiscountAmount();

  // Get discount codes info
  const allDiscountCodes = discountCodes.map(code => ({
    code: code.code,
    discount: code.discount,
    isUsed: code.isUsed,
    orderNumber: code.orderNumber,
    usedBy: code.usedBy,
    usedAt: code.usedAt,
    createdAt: code.createdAt
  }));

  const availableDiscountCodes = store.getAvailableDiscountCodes().length;
  const usedDiscountCodes = store.getUsedDiscountCodes().length;

  return {
    summary: {
      totalOrders: orders.length,
      totalItemsPurchased,
      totalPurchaseAmount: Math.round(totalPurchaseAmount * 100) / 100,
      totalDiscountAmount: Math.round(totalDiscountAmount * 100) / 100,
      totalDiscountCodes: discountCodes.length,
      availableDiscountCodes,
      usedDiscountCodes
    },
    discountCodes: allDiscountCodes,
    orders: orders.map(order => ({
      orderId: order.orderId,
      userId: order.userId,
      orderNumber: order.orderNumber,
      subtotal: order.subtotal,
      discount: order.discount,
      total: order.total,
      discountCode: order.discountCode,
      itemCount: order.getTotalItems(),
      createdAt: order.createdAt
    }))
  };
};

/**
 * Get order statistics
 */
export const getOrderStats = () => {
  const orders = store.getAllOrders();

  return {
    totalOrders: orders.length,
    totalItemsPurchased: store.getTotalItemsPurchased(),
    totalPurchaseAmount: Math.round(store.getTotalPurchaseAmount() * 100) / 100,
    averageOrderValue: orders.length > 0 
      ? Math.round((store.getTotalPurchaseAmount() / orders.length) * 100) / 100 
      : 0
  };
};

/**
 * Get discount statistics
 */
export const getDiscountStats = () => {
  const allCodes = store.getAllDiscountCodes();
  const availableCodes = store.getAvailableDiscountCodes();
  const usedCodes = store.getUsedDiscountCodes();

  return {
    totalDiscountCodes: allCodes.length,
    availableDiscountCodes: availableCodes.length,
    usedDiscountCodes: usedCodes.length,
    totalDiscountAmount: Math.round(store.getTotalDiscountAmount() * 100) / 100,
    discountCodes: allCodes.map(code => code.toJSON())
  };
};

/**
 * Get product statistics
 */
export const getProductStats = () => {
  const products = store.getAllProducts();
  const orders = store.getAllOrders();

  // Calculate sales by product ID
  const salesByProduct = {};
  orders.forEach(order => {
    order.items.forEach(item => {
      if (!salesByProduct[item.productId]) {
        salesByProduct[item.productId] = 0;
      }
      salesByProduct[item.productId] += item.quantity;
    });
  });

  return {
    totalProducts: products.length,
    totalStock: products.reduce((sum, p) => sum + p.stock, 0),
    salesByProduct
  };
};

/**
 * Get store overview
 */
export const getStoreOverview = () => {
  const storeStats = store.getStats();
  
  return {
    storeStats,
    orderStats: getOrderStats(),
    discountStats: {
      totalDiscountCodes: store.getAllDiscountCodes().length,
      availableDiscountCodes: store.getAvailableDiscountCodes().length,
      usedDiscountCodes: store.getUsedDiscountCodes().length,
      totalDiscountAmount: Math.round(store.getTotalDiscountAmount() * 100) / 100
    }
  };
};
