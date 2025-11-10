/**
 * Product Model
 * Represents a product available in the store
 */
class Product {
  constructor({ id, name, price, description = '', stock = 100, imageUrl = '' }) {
    this.id = id;
    this.name = name;
    this.price = price;
    this.description = description;
    this.stock = stock;
    this.imageUrl = imageUrl;
    this.createdAt = new Date();
  }

  /**
   * Validate product data
   */
  static validate(data) {
    const errors = [];

    if (!data.name || typeof data.name !== 'string') {
      errors.push('Product name is required and must be a string');
    }

    if (typeof data.price !== 'number' || data.price <= 0) {
      errors.push('Product price must be a positive number');
    }

    if (data.stock !== undefined && (typeof data.stock !== 'number' || data.stock < 0)) {
      errors.push('Product stock must be a non-negative number');
    }

    return {
      isValid: errors.length === 0,
      errors
    };
  }

  /**
   * Check if product has sufficient stock
   */
  hasStock(quantity) {
    return this.stock >= quantity;
  }

  /**
   * Reduce stock by quantity
   */
  reduceStock(quantity) {
    if (!this.hasStock(quantity)) {
      throw new Error(`Insufficient stock for product ${this.name}`);
    }
    this.stock -= quantity;
  }

  /**
   * Increase stock by quantity
   */
  increaseStock(quantity) {
    this.stock += quantity;
  }
}

export default Product;
