/**
 * Cart Model
 * Represents a user's shopping cart
 */
class Cart {
  constructor(userId) {
    this.userId = userId;
    this.items = []; // Array of { productId, quantity, price, name }
    this.createdAt = new Date();
    this.updatedAt = new Date();
  }

  /**
   * Add item to cart or update quantity if exists
   */
  addItem(product, quantity = 1) {
    const existingItem = this.items.find(item => item.productId === product.id);

    if (existingItem) {
      existingItem.quantity += quantity;
    } else {
      this.items.push({
        productId: product.id,
        name: product.name,
        price: product.price,
        quantity: quantity
      });
    }

    this.updatedAt = new Date();
  }

  /**
   * Update item quantity in cart
   */
  updateItemQuantity(productId, quantity) {
    const item = this.items.find(item => item.productId === productId);
    
    if (!item) {
      throw new Error('Item not found in cart');
    }

    if (quantity <= 0) {
      this.removeItem(productId);
    } else {
      item.quantity = quantity;
      this.updatedAt = new Date();
    }
  }

  /**
   * Remove item from cart
   */
  removeItem(productId) {
    const index = this.items.findIndex(item => item.productId === productId);
    
    if (index === -1) {
      throw new Error('Item not found in cart');
    }

    this.items.splice(index, 1);
    this.updatedAt = new Date();
  }

  /**
   * Get item from cart
   */
  getItem(productId) {
    return this.items.find(item => item.productId === productId);
  }

  /**
   * Calculate cart subtotal
   */
  getSubtotal() {
    return this.items.reduce((total, item) => {
      return total + (item.price * item.quantity);
    }, 0);
  }

  /**
   * Get total number of items
   */
  getTotalItems() {
    return this.items.reduce((total, item) => total + item.quantity, 0);
  }

  /**
   * Check if cart is empty
   */
  isEmpty() {
    return this.items.length === 0;
  }

  /**
   * Clear all items from cart
   */
  clear() {
    this.items = [];
    this.updatedAt = new Date();
  }

  /**
   * Convert cart to plain object
   */
  toJSON() {
    return {
      userId: this.userId,
      items: this.items,
      subtotal: this.getSubtotal(),
      totalItems: this.getTotalItems(),
      createdAt: this.createdAt,
      updatedAt: this.updatedAt
    };
  }
}

export default Cart;
