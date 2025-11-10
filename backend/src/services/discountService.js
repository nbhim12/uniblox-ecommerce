import store from '../store/dataStore.js';
import DiscountCode from '../models/DiscountCode.js';

/**
 * Discount Service
 * Business logic for discount code generation and validation
 */

const N_TH_ORDER = parseInt(process.env.N_TH_ORDER) || 5;
const DISCOUNT_PERCENTAGE = parseInt(process.env.DISCOUNT_PERCENTAGE) || 10;

/**
 * Check if discount should be generated for order number
 */
export const shouldGenerateDiscount = (orderNumber) => {
  return orderNumber > 0 && orderNumber % N_TH_ORDER === 0;
};

/**
 * Generate discount code for nth order
 */
export const generateDiscountCode = (orderNumber) => {
  if (!orderNumber) {
    throw new Error('Order number is required');
  }

  // Check if discount code already exists for this order number
  const existingCodes = store.getAllDiscountCodes();
  const codeExists = existingCodes.some(code => code.orderNumber === orderNumber);

  if (codeExists) {
    throw new Error(`Discount code already generated for order number ${orderNumber}`);
  }

  // Generate unique code
  const code = DiscountCode.generateCode(orderNumber);

  // Create discount code
  const discountCode = store.createDiscountCode({
    code,
    discount: DISCOUNT_PERCENTAGE,
    orderNumber
  });

  return discountCode.toJSON();
};

/**
 * Generate discount code if nth order condition is met
 */
export const generateDiscountIfEligible = (orderNumber) => {
  if (shouldGenerateDiscount(orderNumber)) {
    return generateDiscountCode(orderNumber);
  }
  return null;
};

/**
 * Validate discount code
 */
export const validateDiscountCode = (code) => {
  if (!code) {
    throw new Error('Discount code is required');
  }

  const discountCode = store.getDiscountCode(code);

  if (!discountCode) {
    throw new Error('Invalid discount code');
  }

  if (!discountCode.isValid()) {
    throw new Error('Discount code has already been used');
  }

  return discountCode.toJSON();
};

/**
 * Apply discount code to cart
 */
export const applyDiscount = (code, subtotal) => {
  const discountCode = validateDiscountCode(code);

  const discountAmount = Math.round(subtotal * (discountCode.discount / 100) * 100) / 100;

  return {
    code: discountCode.code,
    percentage: discountCode.discount,
    amount: discountAmount,
    subtotal,
    total: subtotal - discountAmount
  };
};

/**
 * Mark discount code as used
 */
export const useDiscountCode = (code, userId) => {
  if (!code) {
    throw new Error('Discount code is required');
  }

  if (!userId) {
    throw new Error('User ID is required');
  }

  const discountCode = store.getDiscountCode(code);

  if (!discountCode) {
    throw new Error('Invalid discount code');
  }

  discountCode.markAsUsed(userId);

  return discountCode.toJSON();
};

/**
 * Get all discount codes (for admin)
 */
export const getAllDiscountCodes = () => {
  return store.getAllDiscountCodes().map(code => code.toJSON());
};

/**
 * Get available discount codes
 */
export const getAvailableDiscountCodes = () => {
  return store.getAvailableDiscountCodes().map(code => code.toJSON());
};

/**
 * Get discount code details
 */
export const getDiscountCode = (code) => {
  if (!code) {
    throw new Error('Discount code is required');
  }

  const discountCode = store.getDiscountCode(code);

  if (!discountCode) {
    throw new Error('Discount code not found');
  }

  return discountCode.toJSON();
};
