import Product from '../models/Product.js';
import Cart from '../models/Cart.js';
import Order from '../models/Order.js';
import DiscountCode from '../models/DiscountCode.js';

/**
 * In-Memory Data Store (Singleton)
 * Stores all application data in memory
 */
class DataStore {
  constructor() {
    if (DataStore.instance) {
      return DataStore.instance;
    }

    // Initialize data collections
    this.products = new Map(); // productId -> Product
    this.carts = new Map(); // userId -> Cart
    this.orders = new Map(); // orderId -> Order
    this.discountCodes = new Map(); // code -> DiscountCode
    this.orderCounter = 0; // Tracks total number of orders

    // Initialize with sample products
    this.initializeProducts();

    DataStore.instance = this;
  }

  /**
   * Initialize store with sample products
   */
  initializeProducts() {
    const sampleProducts = [
      {
        id: 'prod-1',
        name: 'Wireless Bluetooth Headphones',
        price: 79.99,
        description: 'High-quality wireless headphones with noise cancellation',
        stock: 50,
        imageUrl: '/images/headphones.jpg'
      },
      {
        id: 'prod-2',
        name: 'Smart Watch',
        price: 199.99,
        description: 'Fitness tracking smart watch with heart rate monitor',
        stock: 30,
        imageUrl: '/images/smartwatch.jpg'
      },
      {
        id: 'prod-3',
        name: 'Laptop Stand',
        price: 49.99,
        description: 'Ergonomic aluminum laptop stand',
        stock: 100,
        imageUrl: '/images/laptop-stand.jpg'
      },
      {
        id: 'prod-4',
        name: 'USB-C Hub',
        price: 39.99,
        description: '7-in-1 USB-C hub with HDMI and SD card reader',
        stock: 75,
        imageUrl: '/images/usb-hub.jpg'
      },
      {
        id: 'prod-5',
        name: 'Mechanical Keyboard',
        price: 129.99,
        description: 'RGB mechanical gaming keyboard with blue switches',
        stock: 40,
        imageUrl: '/images/keyboard.jpg'
      },
      {
        id: 'prod-6',
        name: 'Wireless Mouse',
        price: 29.99,
        description: 'Ergonomic wireless mouse with adjustable DPI',
        stock: 60,
        imageUrl: '/images/mouse.jpg'
      }
    ];

    sampleProducts.forEach(productData => {
      const product = new Product(productData);
      this.products.set(product.id, product);
    });
  }

  // ========== PRODUCT OPERATIONS ==========

  /**
   * Get all products
   */
  getAllProducts() {
    return Array.from(this.products.values());
  }

  /**
   * Get product by ID
   */
  getProduct(productId) {
    return this.products.get(productId);
  }

  /**
   * Add new product
   */
  addProduct(productData) {
    const product = new Product(productData);
    this.products.set(product.id, product);
    return product;
  }

  /**
   * Update product
   */
  updateProduct(productId, updates) {
    const product = this.products.get(productId);
    if (!product) {
      throw new Error('Product not found');
    }

    Object.assign(product, updates);
    return product;
  }

  /**
   * Delete product
   */
  deleteProduct(productId) {
    return this.products.delete(productId);
  }

  // ========== CART OPERATIONS ==========

  /**
   * Get cart for user (create if doesn't exist)
   */
  getCart(userId) {
    if (!this.carts.has(userId)) {
      this.carts.set(userId, new Cart(userId));
    }
    return this.carts.get(userId);
  }

  /**
   * Delete cart
   */
  deleteCart(userId) {
    return this.carts.delete(userId);
  }

  /**
   * Get all carts
   */
  getAllCarts() {
    return Array.from(this.carts.values());
  }

  // ========== ORDER OPERATIONS ==========

  /**
   * Create new order
   */
  createOrder(orderData) {
    this.orderCounter++;
    const order = new Order({
      ...orderData,
      orderNumber: this.orderCounter
    });
    this.orders.set(order.orderId, order);
    return order;
  }

  /**
   * Get order by ID
   */
  getOrder(orderId) {
    return this.orders.get(orderId);
  }

  /**
   * Get all orders
   */
  getAllOrders() {
    return Array.from(this.orders.values());
  }

  /**
   * Get orders by user
   */
  getOrdersByUser(userId) {
    return Array.from(this.orders.values()).filter(order => order.userId === userId);
  }

  /**
   * Get current order count
   */
  getOrderCount() {
    return this.orderCounter;
  }

  // ========== DISCOUNT CODE OPERATIONS ==========

  /**
   * Create discount code
   */
  createDiscountCode(discountData) {
    const discountCode = new DiscountCode(discountData);
    this.discountCodes.set(discountCode.code, discountCode);
    return discountCode;
  }

  /**
   * Get discount code by code
   */
  getDiscountCode(code) {
    return this.discountCodes.get(code);
  }

  /**
   * Get all discount codes
   */
  getAllDiscountCodes() {
    return Array.from(this.discountCodes.values());
  }

  /**
   * Get available (unused) discount codes
   */
  getAvailableDiscountCodes() {
    return Array.from(this.discountCodes.values()).filter(code => !code.isUsed);
  }

  /**
   * Get used discount codes
   */
  getUsedDiscountCodes() {
    return Array.from(this.discountCodes.values()).filter(code => code.isUsed);
  }

  // ========== ANALYTICS ==========

  /**
   * Get total purchase amount
   */
  getTotalPurchaseAmount() {
    return Array.from(this.orders.values()).reduce((total, order) => total + order.total, 0);
  }

  /**
   * Get total items purchased
   */
  getTotalItemsPurchased() {
    return Array.from(this.orders.values()).reduce((total, order) => {
      return total + order.getTotalItems();
    }, 0);
  }

  /**
   * Get total discount amount given
   */
  getTotalDiscountAmount() {
    return Array.from(this.orders.values()).reduce((total, order) => total + order.discount, 0);
  }

  // ========== UTILITY ==========

  /**
   * Reset store (for testing)
   */
  reset() {
    this.products.clear();
    this.carts.clear();
    this.orders.clear();
    this.discountCodes.clear();
    this.orderCounter = 0;
    this.initializeProducts();
  }

  /**
   * Get store statistics
   */
  getStats() {
    return {
      totalProducts: this.products.size,
      totalCarts: this.carts.size,
      totalOrders: this.orders.size,
      totalDiscountCodes: this.discountCodes.size,
      availableDiscountCodes: this.getAvailableDiscountCodes().length,
      usedDiscountCodes: this.getUsedDiscountCodes().length
    };
  }
}

// Export singleton instance
const store = new DataStore();
export default store;
