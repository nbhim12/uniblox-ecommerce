/**
 * DiscountCode Model
 * Represents a discount code that can be applied to orders
 */
class DiscountCode {
  constructor({ code, discount, orderNumber }) {
    this.code = code;
    this.discount = discount; // Percentage discount (e.g., 10 for 10%)
    this.isUsed = false;
    this.orderNumber = orderNumber; // The nth order that triggered this code
    this.createdAt = new Date();
    this.usedBy = null;
    this.usedAt = null;
  }

  /**
   * Mark discount code as used
   */
  markAsUsed(userId) {
    if (this.isUsed) {
      throw new Error('Discount code has already been used');
    }
    
    this.isUsed = true;
    this.usedBy = userId;
    this.usedAt = new Date();
  }

  /**
   * Check if code is valid and available
   */
  isValid() {
    return !this.isUsed;
  }

  /**
   * Generate a random discount code
   */
  static generateCode(orderNumber) {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let code = 'DISC';
    
    for (let i = 0; i < 6; i++) {
      code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    
    return `${code}-${orderNumber}`;
  }

  /**
   * Validate discount code data
   */
  static validate(data) {
    const errors = [];

    if (!data.code || typeof data.code !== 'string') {
      errors.push('Discount code is required and must be a string');
    }

    if (typeof data.discount !== 'number' || data.discount <= 0 || data.discount > 100) {
      errors.push('Discount must be a number between 0 and 100');
    }

    return {
      isValid: errors.length === 0,
      errors
    };
  }

  /**
   * Convert discount code to plain object
   */
  toJSON() {
    return {
      code: this.code,
      discount: this.discount,
      isUsed: this.isUsed,
      orderNumber: this.orderNumber,
      createdAt: this.createdAt,
      usedBy: this.usedBy,
      usedAt: this.usedAt
    };
  }
}

export default DiscountCode;
