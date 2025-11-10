import Cart from '../src/models/Cart.js';
import Product from '../src/models/Product.js';

describe('Cart Model', () => {
  let cart;
  let product1;
  let product2;

  beforeEach(() => {
    cart = new Cart('user-123');
    product1 = new Product({
      id: 'prod-1',
      name: 'Product 1',
      price: 50,
      stock: 100
    });
    product2 = new Product({
      id: 'prod-2',
      name: 'Product 2',
      price: 75,
      stock: 50
    });
  });

  describe('Constructor', () => {
    test('should create an empty cart for user', () => {
      expect(cart.userId).toBe('user-123');
      expect(cart.items).toHaveLength(0);
      expect(cart.createdAt).toBeInstanceOf(Date);
      expect(cart.updatedAt).toBeInstanceOf(Date);
    });
  });

  describe('addItem', () => {
    test('should add new item to cart', () => {
      cart.addItem(product1, 2);

      expect(cart.items).toHaveLength(1);
      expect(cart.items[0]).toMatchObject({
        productId: 'prod-1',
        name: 'Product 1',
        price: 50,
        quantity: 2
      });
    });

    test('should increment quantity if item already exists', () => {
      cart.addItem(product1, 2);
      cart.addItem(product1, 3);

      expect(cart.items).toHaveLength(1);
      expect(cart.items[0].quantity).toBe(5);
    });

    test('should add multiple different items', () => {
      cart.addItem(product1, 2);
      cart.addItem(product2, 1);

      expect(cart.items).toHaveLength(2);
    });

    test('should default to quantity 1 if not specified', () => {
      cart.addItem(product1);

      expect(cart.items[0].quantity).toBe(1);
    });
  });

  describe('updateItemQuantity', () => {
    beforeEach(() => {
      cart.addItem(product1, 5);
    });

    test('should update item quantity', () => {
      cart.updateItemQuantity('prod-1', 10);

      expect(cart.items[0].quantity).toBe(10);
    });

    test('should remove item if quantity is 0', () => {
      cart.updateItemQuantity('prod-1', 0);

      expect(cart.items).toHaveLength(0);
    });

    test('should throw error if item not found', () => {
      expect(() => cart.updateItemQuantity('prod-999', 5)).toThrow('Item not found in cart');
    });
  });

  describe('removeItem', () => {
    beforeEach(() => {
      cart.addItem(product1, 2);
      cart.addItem(product2, 1);
    });

    test('should remove item from cart', () => {
      cart.removeItem('prod-1');

      expect(cart.items).toHaveLength(1);
      expect(cart.items[0].productId).toBe('prod-2');
    });

    test('should throw error if item not found', () => {
      expect(() => cart.removeItem('prod-999')).toThrow('Item not found in cart');
    });
  });

  describe('getItem', () => {
    beforeEach(() => {
      cart.addItem(product1, 2);
    });

    test('should return item if exists', () => {
      const item = cart.getItem('prod-1');

      expect(item).toBeDefined();
      expect(item.productId).toBe('prod-1');
    });

    test('should return undefined if item not found', () => {
      const item = cart.getItem('prod-999');

      expect(item).toBeUndefined();
    });
  });

  describe('getSubtotal', () => {
    test('should return 0 for empty cart', () => {
      expect(cart.getSubtotal()).toBe(0);
    });

    test('should calculate correct subtotal', () => {
      cart.addItem(product1, 2); // 50 * 2 = 100
      cart.addItem(product2, 3); // 75 * 3 = 225

      expect(cart.getSubtotal()).toBe(325);
    });
  });

  describe('getTotalItems', () => {
    test('should return 0 for empty cart', () => {
      expect(cart.getTotalItems()).toBe(0);
    });

    test('should calculate correct total items', () => {
      cart.addItem(product1, 2);
      cart.addItem(product2, 3);

      expect(cart.getTotalItems()).toBe(5);
    });
  });

  describe('isEmpty', () => {
    test('should return true for empty cart', () => {
      expect(cart.isEmpty()).toBe(true);
    });

    test('should return false for non-empty cart', () => {
      cart.addItem(product1, 1);

      expect(cart.isEmpty()).toBe(false);
    });
  });

  describe('clear', () => {
    test('should remove all items from cart', () => {
      cart.addItem(product1, 2);
      cart.addItem(product2, 3);

      cart.clear();

      expect(cart.items).toHaveLength(0);
      expect(cart.isEmpty()).toBe(true);
    });
  });

  describe('toJSON', () => {
    test('should return cart data as plain object', () => {
      cart.addItem(product1, 2);

      const json = cart.toJSON();

      expect(json).toMatchObject({
        userId: 'user-123',
        subtotal: 100,
        totalItems: 2
      });
      expect(json.items).toHaveLength(1);
      expect(json.createdAt).toBeInstanceOf(Date);
      expect(json.updatedAt).toBeInstanceOf(Date);
    });
  });
});
