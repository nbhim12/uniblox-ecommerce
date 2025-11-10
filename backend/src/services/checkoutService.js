import store from '../store/dataStore.js';
import * as discountService from './discountService.js';
import { v4 as uuidv4 } from 'uuid';

/**
 * Checkout Service
 * Business logic for order processing and checkout
 */

/**
 * Process checkout
 */
export const processCheckout = (userId, discountCode = null) => {
  // Validate user
  if (!userId) {
    throw new Error('User ID is required');
  }

  // Get cart
  const cart = store.getCart(userId);

  if (cart.isEmpty()) {
    throw new Error('Cart is empty');
  }

  // Calculate subtotal
  const subtotal = cart.getSubtotal();
  let discount = 0;
  let discountCodeUsed = null;

  // Apply discount if provided
  if (discountCode) {
    // Validate and apply discount
    const discountResult = discountService.applyDiscount(discountCode, subtotal);
    discount = discountResult.amount;
    discountCodeUsed = discountCode;
  }

  // Calculate total
  const total = subtotal - discount;

  // Reduce stock for all items
  cart.items.forEach(item => {
    const product = store.getProduct(item.productId);
    if (!product) {
      throw new Error(`Product ${item.productId} not found`);
    }
    product.reduceStock(item.quantity);
  });

  // Create order
  const orderId = uuidv4();
  const order = store.createOrder({
    orderId,
    userId,
    items: [...cart.items],
    subtotal,
    discount,
    discountCode: discountCodeUsed
  });

  // Mark discount code as used if applied
  if (discountCodeUsed) {
    discountService.useDiscountCode(discountCodeUsed, userId);
  }

  // Check if discount should be generated for this order
  const generatedDiscount = discountService.generateDiscountIfEligible(order.orderNumber);

  // Clear cart
  cart.clear();

  return {
    order: order.toJSON(),
    generatedDiscount: generatedDiscount ? generatedDiscount : null,
    message: generatedDiscount 
      ? `Order placed successfully! You've earned a discount code: ${generatedDiscount.code}` 
      : 'Order placed successfully!'
  };
};

/**
 * Get order by ID
 */
export const getOrder = (orderId) => {
  if (!orderId) {
    throw new Error('Order ID is required');
  }

  const order = store.getOrder(orderId);

  if (!order) {
    throw new Error('Order not found');
  }

  return order.toJSON();
};

/**
 * Get orders by user
 */
export const getUserOrders = (userId) => {
  if (!userId) {
    throw new Error('User ID is required');
  }

  const orders = store.getOrdersByUser(userId);

  return orders.map(order => order.toJSON());
};

/**
 * Get all orders (admin)
 */
export const getAllOrders = () => {
  return store.getAllOrders().map(order => order.toJSON());
};
