/**
 * Order Model
 * Represents a completed order
 */
class Order {
  constructor({ orderId, userId, items, subtotal, discount = 0, discountCode = null, orderNumber }) {
    this.orderId = orderId;
    this.userId = userId;
    this.items = items; // Array of { productId, name, price, quantity }
    this.subtotal = subtotal;
    this.discount = discount;
    this.discountCode = discountCode;
    this.total = subtotal - discount;
    this.orderNumber = orderNumber;
    this.status = 'completed';
    this.createdAt = new Date();
  }

  /**
   * Calculate discount amount based on percentage
   */
  static calculateDiscount(subtotal, discountPercentage) {
    return Math.round(subtotal * (discountPercentage / 100) * 100) / 100;
  }

  /**
   * Validate order data
   */
  static validate(data) {
    const errors = [];

    if (!data.userId) {
      errors.push('User ID is required');
    }

    if (!data.items || !Array.isArray(data.items) || data.items.length === 0) {
      errors.push('Order must contain at least one item');
    }

    if (typeof data.subtotal !== 'number' || data.subtotal <= 0) {
      errors.push('Subtotal must be a positive number');
    }

    if (data.discount !== undefined && (typeof data.discount !== 'number' || data.discount < 0)) {
      errors.push('Discount must be a non-negative number');
    }

    return {
      isValid: errors.length === 0,
      errors
    };
  }

  /**
   * Get total items count
   */
  getTotalItems() {
    return this.items.reduce((total, item) => total + item.quantity, 0);
  }

  /**
   * Convert order to plain object
   */
  toJSON() {
    return {
      orderId: this.orderId,
      userId: this.userId,
      items: this.items,
      subtotal: this.subtotal,
      discount: this.discount,
      discountCode: this.discountCode,
      total: this.total,
      orderNumber: this.orderNumber,
      status: this.status,
      totalItems: this.getTotalItems(),
      createdAt: this.createdAt
    };
  }
}

export default Order;
