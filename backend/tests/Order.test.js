import Order from '../src/models/Order.js';

describe('Order Model', () => {
  describe('Constructor', () => {
    test('should create order with valid data', () => {
      const orderData = {
        orderId: 'order-123',
        userId: 'user-123',
        items: [
          { productId: 'prod-1', name: 'Product 1', price: 50, quantity: 2 }
        ],
        subtotal: 100,
        discount: 10,
        discountCode: 'DISC123',
        orderNumber: 5
      };

      const order = new Order(orderData);

      expect(order.orderId).toBe('order-123');
      expect(order.userId).toBe('user-123');
      expect(order.items).toHaveLength(1);
      expect(order.subtotal).toBe(100);
      expect(order.discount).toBe(10);
      expect(order.total).toBe(90);
      expect(order.discountCode).toBe('DISC123');
      expect(order.orderNumber).toBe(5);
      expect(order.status).toBe('completed');
      expect(order.createdAt).toBeInstanceOf(Date);
    });

    test('should set default discount to 0 if not provided', () => {
      const orderData = {
        orderId: 'order-123',
        userId: 'user-123',
        items: [
          { productId: 'prod-1', name: 'Product 1', price: 50, quantity: 2 }
        ],
        subtotal: 100,
        orderNumber: 1
      };

      const order = new Order(orderData);

      expect(order.discount).toBe(0);
      expect(order.total).toBe(100);
      expect(order.discountCode).toBeNull();
    });
  });

  describe('calculateDiscount', () => {
    test('should calculate discount correctly', () => {
      expect(Order.calculateDiscount(100, 10)).toBe(10);
      expect(Order.calculateDiscount(250, 10)).toBe(25);
      expect(Order.calculateDiscount(99.99, 10)).toBe(10);
    });

    test('should round to 2 decimal places', () => {
      const discount = Order.calculateDiscount(33.33, 10);
      expect(discount).toBe(3.33);
    });
  });

  describe('validate', () => {
    test('should validate correct order data', () => {
      const data = {
        userId: 'user-123',
        items: [
          { productId: 'prod-1', name: 'Product 1', price: 50, quantity: 2 }
        ],
        subtotal: 100
      };

      const result = Order.validate(data);

      expect(result.isValid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });

    test('should fail validation for missing userId', () => {
      const data = {
        items: [
          { productId: 'prod-1', name: 'Product 1', price: 50, quantity: 2 }
        ],
        subtotal: 100
      };

      const result = Order.validate(data);

      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('User ID is required');
    });

    test('should fail validation for empty items', () => {
      const data = {
        userId: 'user-123',
        items: [],
        subtotal: 100
      };

      const result = Order.validate(data);

      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Order must contain at least one item');
    });

    test('should fail validation for invalid subtotal', () => {
      const data = {
        userId: 'user-123',
        items: [
          { productId: 'prod-1', name: 'Product 1', price: 50, quantity: 2 }
        ],
        subtotal: -10
      };

      const result = Order.validate(data);

      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Subtotal must be a positive number');
    });

    test('should fail validation for negative discount', () => {
      const data = {
        userId: 'user-123',
        items: [
          { productId: 'prod-1', name: 'Product 1', price: 50, quantity: 2 }
        ],
        subtotal: 100,
        discount: -5
      };

      const result = Order.validate(data);

      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Discount must be a non-negative number');
    });
  });

  describe('getTotalItems', () => {
    test('should calculate total items correctly', () => {
      const order = new Order({
        orderId: 'order-123',
        userId: 'user-123',
        items: [
          { productId: 'prod-1', name: 'Product 1', price: 50, quantity: 2 },
          { productId: 'prod-2', name: 'Product 2', price: 75, quantity: 3 }
        ],
        subtotal: 325,
        orderNumber: 1
      });

      expect(order.getTotalItems()).toBe(5);
    });
  });

  describe('toJSON', () => {
    test('should return order data as plain object', () => {
      const order = new Order({
        orderId: 'order-123',
        userId: 'user-123',
        items: [
          { productId: 'prod-1', name: 'Product 1', price: 50, quantity: 2 }
        ],
        subtotal: 100,
        discount: 10,
        discountCode: 'DISC123',
        orderNumber: 5
      });

      const json = order.toJSON();

      expect(json).toMatchObject({
        orderId: 'order-123',
        userId: 'user-123',
        subtotal: 100,
        discount: 10,
        total: 90,
        discountCode: 'DISC123',
        orderNumber: 5,
        status: 'completed',
        totalItems: 2
      });
      expect(json.items).toHaveLength(1);
      expect(json.createdAt).toBeInstanceOf(Date);
    });
  });
});
