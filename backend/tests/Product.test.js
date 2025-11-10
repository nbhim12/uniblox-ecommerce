import Product from '../src/models/Product.js';

describe('Product Model', () => {
  describe('Constructor', () => {
    test('should create a product with valid data', () => {
      const productData = {
        id: 'test-1',
        name: 'Test Product',
        price: 99.99,
        description: 'Test description',
        stock: 50
      };

      const product = new Product(productData);

      expect(product.id).toBe('test-1');
      expect(product.name).toBe('Test Product');
      expect(product.price).toBe(99.99);
      expect(product.description).toBe('Test description');
      expect(product.stock).toBe(50);
      expect(product.createdAt).toBeInstanceOf(Date);
    });

    test('should set default values for optional fields', () => {
      const product = new Product({
        id: 'test-1',
        name: 'Test Product',
        price: 50
      });

      expect(product.description).toBe('');
      expect(product.stock).toBe(100);
      expect(product.imageUrl).toBe('');
    });
  });

  describe('validate', () => {
    test('should validate correct product data', () => {
      const data = {
        name: 'Test Product',
        price: 99.99,
        stock: 50
      };

      const result = Product.validate(data);

      expect(result.isValid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });

    test('should fail validation for missing name', () => {
      const data = {
        price: 99.99
      };

      const result = Product.validate(data);

      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Product name is required and must be a string');
    });

    test('should fail validation for invalid price', () => {
      const data = {
        name: 'Test Product',
        price: -10
      };

      const result = Product.validate(data);

      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Product price must be a positive number');
    });

    test('should fail validation for negative stock', () => {
      const data = {
        name: 'Test Product',
        price: 50,
        stock: -5
      };

      const result = Product.validate(data);

      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Product stock must be a non-negative number');
    });
  });

  describe('hasStock', () => {
    test('should return true when sufficient stock available', () => {
      const product = new Product({
        id: 'test-1',
        name: 'Test Product',
        price: 50,
        stock: 10
      });

      expect(product.hasStock(5)).toBe(true);
      expect(product.hasStock(10)).toBe(true);
    });

    test('should return false when insufficient stock', () => {
      const product = new Product({
        id: 'test-1',
        name: 'Test Product',
        price: 50,
        stock: 5
      });

      expect(product.hasStock(10)).toBe(false);
    });
  });

  describe('reduceStock', () => {
    test('should reduce stock by quantity', () => {
      const product = new Product({
        id: 'test-1',
        name: 'Test Product',
        price: 50,
        stock: 10
      });

      product.reduceStock(3);

      expect(product.stock).toBe(7);
    });

    test('should throw error when insufficient stock', () => {
      const product = new Product({
        id: 'test-1',
        name: 'Test Product',
        price: 50,
        stock: 5
      });

      expect(() => product.reduceStock(10)).toThrow('Insufficient stock for product Test Product');
    });
  });

  describe('increaseStock', () => {
    test('should increase stock by quantity', () => {
      const product = new Product({
        id: 'test-1',
        name: 'Test Product',
        price: 50,
        stock: 10
      });

      product.increaseStock(5);

      expect(product.stock).toBe(15);
    });
  });
});
