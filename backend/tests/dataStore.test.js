import store from '../src/store/dataStore.js';
import Product from '../src/models/Product.js';

describe('DataStore', () => {
  beforeEach(() => {
    // Reset store before each test
    store.reset();
  });

  describe('Singleton Pattern', () => {
    test('should return same instance', () => {
      const store1 = store;
      const store2 = store;

      expect(store1).toBe(store2);
    });
  });

  describe('Product Operations', () => {
    test('should initialize with sample products', () => {
      const products = store.getAllProducts();

      expect(products.length).toBeGreaterThan(0);
      expect(products[0]).toBeInstanceOf(Product);
    });

    test('should get product by ID', () => {
      const products = store.getAllProducts();
      const firstProduct = products[0];

      const product = store.getProduct(firstProduct.id);

      expect(product).toBeDefined();
      expect(product.id).toBe(firstProduct.id);
    });

    test('should add new product', () => {
      const initialCount = store.getAllProducts().length;

      const newProduct = store.addProduct({
        id: 'test-prod',
        name: 'Test Product',
        price: 99.99,
        stock: 50
      });

      expect(newProduct).toBeInstanceOf(Product);
      expect(store.getAllProducts().length).toBe(initialCount + 1);
    });

    test('should update product', () => {
      const products = store.getAllProducts();
      const productId = products[0].id;

      store.updateProduct(productId, { price: 199.99 });

      const updated = store.getProduct(productId);
      expect(updated.price).toBe(199.99);
    });

    test('should throw error when updating non-existent product', () => {
      expect(() => store.updateProduct('non-existent', { price: 100 }))
        .toThrow('Product not found');
    });

    test('should delete product', () => {
      const products = store.getAllProducts();
      const productId = products[0].id;

      const result = store.deleteProduct(productId);

      expect(result).toBe(true);
      expect(store.getProduct(productId)).toBeUndefined();
    });
  });

  describe('Cart Operations', () => {
    test('should create cart for new user', () => {
      const cart = store.getCart('user-123');

      expect(cart).toBeDefined();
      expect(cart.userId).toBe('user-123');
      expect(cart.items).toHaveLength(0);
    });

    test('should return existing cart for user', () => {
      const cart1 = store.getCart('user-123');
      const products = store.getAllProducts();
      cart1.addItem(products[0], 2);

      const cart2 = store.getCart('user-123');

      expect(cart1).toBe(cart2);
      expect(cart2.items).toHaveLength(1);
    });

    test('should delete cart', () => {
      store.getCart('user-123');
      const result = store.deleteCart('user-123');

      expect(result).toBe(true);
    });

    test('should get all carts', () => {
      store.getCart('user-1');
      store.getCart('user-2');

      const carts = store.getAllCarts();

      expect(carts.length).toBe(2);
    });
  });

  describe('Order Operations', () => {
    test('should create order and increment counter', () => {
      const orderData = {
        orderId: 'order-1',
        userId: 'user-123',
        items: [{ productId: 'prod-1', name: 'Product', price: 50, quantity: 2 }],
        subtotal: 100
      };

      const order = store.createOrder(orderData);

      expect(order.orderNumber).toBe(1);
      expect(store.getOrderCount()).toBe(1);
    });

    test('should increment order number for each order', () => {
      const orderData = {
        orderId: 'order-1',
        userId: 'user-123',
        items: [{ productId: 'prod-1', name: 'Product', price: 50, quantity: 2 }],
        subtotal: 100
      };

      store.createOrder({ ...orderData, orderId: 'order-1' });
      const order2 = store.createOrder({ ...orderData, orderId: 'order-2' });

      expect(order2.orderNumber).toBe(2);
      expect(store.getOrderCount()).toBe(2);
    });

    test('should get order by ID', () => {
      const orderData = {
        orderId: 'order-123',
        userId: 'user-123',
        items: [{ productId: 'prod-1', name: 'Product', price: 50, quantity: 2 }],
        subtotal: 100
      };

      store.createOrder(orderData);
      const order = store.getOrder('order-123');

      expect(order).toBeDefined();
      expect(order.orderId).toBe('order-123');
    });

    test('should get all orders', () => {
      const orderData = {
        userId: 'user-123',
        items: [{ productId: 'prod-1', name: 'Product', price: 50, quantity: 2 }],
        subtotal: 100
      };

      store.createOrder({ ...orderData, orderId: 'order-1' });
      store.createOrder({ ...orderData, orderId: 'order-2' });

      const orders = store.getAllOrders();

      expect(orders.length).toBe(2);
    });

    test('should get orders by user', () => {
      const orderData = {
        items: [{ productId: 'prod-1', name: 'Product', price: 50, quantity: 2 }],
        subtotal: 100
      };

      store.createOrder({ ...orderData, orderId: 'order-1', userId: 'user-1' });
      store.createOrder({ ...orderData, orderId: 'order-2', userId: 'user-2' });
      store.createOrder({ ...orderData, orderId: 'order-3', userId: 'user-1' });

      const userOrders = store.getOrdersByUser('user-1');

      expect(userOrders.length).toBe(2);
      expect(userOrders.every(order => order.userId === 'user-1')).toBe(true);
    });
  });

  describe('Discount Code Operations', () => {
    test('should create discount code', () => {
      const discountData = {
        code: 'DISC123',
        discount: 10,
        orderNumber: 5
      };

      const discountCode = store.createDiscountCode(discountData);

      expect(discountCode.code).toBe('DISC123');
      expect(discountCode.discount).toBe(10);
    });

    test('should get discount code by code', () => {
      store.createDiscountCode({
        code: 'DISC123',
        discount: 10,
        orderNumber: 5
      });

      const discountCode = store.getDiscountCode('DISC123');

      expect(discountCode).toBeDefined();
      expect(discountCode.code).toBe('DISC123');
    });

    test('should get all discount codes', () => {
      store.createDiscountCode({ code: 'DISC1', discount: 10, orderNumber: 5 });
      store.createDiscountCode({ code: 'DISC2', discount: 10, orderNumber: 10 });

      const codes = store.getAllDiscountCodes();

      expect(codes.length).toBe(2);
    });

    test('should get available discount codes', () => {
      const code1 = store.createDiscountCode({ code: 'DISC1', discount: 10, orderNumber: 5 });
      store.createDiscountCode({ code: 'DISC2', discount: 10, orderNumber: 10 });

      code1.markAsUsed('user-123');

      const available = store.getAvailableDiscountCodes();

      expect(available.length).toBe(1);
      expect(available[0].code).toBe('DISC2');
    });

    test('should get used discount codes', () => {
      const code1 = store.createDiscountCode({ code: 'DISC1', discount: 10, orderNumber: 5 });
      store.createDiscountCode({ code: 'DISC2', discount: 10, orderNumber: 10 });

      code1.markAsUsed('user-123');

      const used = store.getUsedDiscountCodes();

      expect(used.length).toBe(1);
      expect(used[0].code).toBe('DISC1');
    });
  });

  describe('Analytics', () => {
    beforeEach(() => {
      // Create some orders for analytics
      store.createOrder({
        orderId: 'order-1',
        userId: 'user-1',
        items: [{ productId: 'prod-1', name: 'Product', price: 50, quantity: 2 }],
        subtotal: 100,
        discount: 10
      });
      store.createOrder({
        orderId: 'order-2',
        userId: 'user-2',
        items: [{ productId: 'prod-2', name: 'Product', price: 75, quantity: 1 }],
        subtotal: 75,
        discount: 0
      });
    });

    test('should calculate total purchase amount', () => {
      const total = store.getTotalPurchaseAmount();

      expect(total).toBe(165); // (100 - 10) + 75
    });

    test('should calculate total items purchased', () => {
      const totalItems = store.getTotalItemsPurchased();

      expect(totalItems).toBe(3); // 2 + 1
    });

    test('should calculate total discount amount', () => {
      const totalDiscount = store.getTotalDiscountAmount();

      expect(totalDiscount).toBe(10);
    });

    test('should get store statistics', () => {
      store.createDiscountCode({ code: 'DISC1', discount: 10, orderNumber: 5 });
      
      const stats = store.getStats();

      expect(stats.totalProducts).toBeGreaterThan(0);
      expect(stats.totalOrders).toBe(2);
      expect(stats.totalDiscountCodes).toBe(1);
    });
  });

  describe('Reset', () => {
    test('should reset all data and reinitialize products', () => {
      // Add some data
      store.getCart('user-123');
      store.createOrder({
        orderId: 'order-1',
        userId: 'user-1',
        items: [{ productId: 'prod-1', name: 'Product', price: 50, quantity: 2 }],
        subtotal: 100
      });
      store.createDiscountCode({ code: 'DISC1', discount: 10, orderNumber: 5 });

      const initialProductCount = store.getAllProducts().length;

      // Reset
      store.reset();

      // Verify reset
      expect(store.getAllCarts().length).toBe(0);
      expect(store.getAllOrders().length).toBe(0);
      expect(store.getAllDiscountCodes().length).toBe(0);
      expect(store.getOrderCount()).toBe(0);
      expect(store.getAllProducts().length).toBe(initialProductCount);
    });
  });
});
