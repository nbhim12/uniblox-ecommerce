import request from 'supertest';
import app from '../server.js';
import store from '../src/store/dataStore.js';

describe('Cart API', () => {
  beforeEach(() => {
    // Reset store before each test
    store.reset();
  });

  describe('POST /api/cart/add', () => {
    test('should add item to cart successfully', async () => {
      const products = store.getAllProducts();
      const product = products[0];

      const response = await request(app)
        .post('/api/cart/add')
        .send({
          userId: 'user-123',
          productId: product.id,
          quantity: 2
        });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.items).toHaveLength(1);
      expect(response.body.data.items[0]).toMatchObject({
        productId: product.id,
        quantity: 2,
        price: product.price
      });
    });

    test('should increment quantity if item already in cart', async () => {
      const products = store.getAllProducts();
      const product = products[0];

      // Add first time
      await request(app)
        .post('/api/cart/add')
        .send({
          userId: 'user-123',
          productId: product.id,
          quantity: 2
        });

      // Add again
      const response = await request(app)
        .post('/api/cart/add')
        .send({
          userId: 'user-123',
          productId: product.id,
          quantity: 3
        });

      expect(response.status).toBe(200);
      expect(response.body.data.items).toHaveLength(1);
      expect(response.body.data.items[0].quantity).toBe(5);
    });

    test('should fail with missing userId', async () => {
      const products = store.getAllProducts();

      const response = await request(app)
        .post('/api/cart/add')
        .send({
          productId: products[0].id,
          quantity: 1
        });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.message).toContain('User ID is required');
    });

    test('should fail with missing productId', async () => {
      const response = await request(app)
        .post('/api/cart/add')
        .send({
          userId: 'user-123',
          quantity: 1
        });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.message).toContain('Product ID is required');
    });

    test('should fail with invalid quantity', async () => {
      const products = store.getAllProducts();

      const response = await request(app)
        .post('/api/cart/add')
        .send({
          userId: 'user-123',
          productId: products[0].id,
          quantity: -1
        });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.message).toContain('Quantity must be a positive number');
    });

    test('should fail with non-existent product', async () => {
      const response = await request(app)
        .post('/api/cart/add')
        .send({
          userId: 'user-123',
          productId: 'non-existent',
          quantity: 1
        });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.message).toContain('Product not found');
    });

    test('should fail when exceeding stock', async () => {
      const products = store.getAllProducts();
      const product = products[0];

      const response = await request(app)
        .post('/api/cart/add')
        .send({
          userId: 'user-123',
          productId: product.id,
          quantity: product.stock + 10
        });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.message).toContain('Insufficient stock');
    });
  });

  describe('GET /api/cart/:userId', () => {
    test('should get empty cart for new user', async () => {
      const response = await request(app)
        .get('/api/cart/user-123');

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.items).toHaveLength(0);
      expect(response.body.data.subtotal).toBe(0);
    });

    test('should get cart with items', async () => {
      const products = store.getAllProducts();
      
      // Add items first
      await request(app)
        .post('/api/cart/add')
        .send({
          userId: 'user-123',
          productId: products[0].id,
          quantity: 2
        });

      await request(app)
        .post('/api/cart/add')
        .send({
          userId: 'user-123',
          productId: products[1].id,
          quantity: 1
        });

      // Get cart
      const response = await request(app)
        .get('/api/cart/user-123');

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.items).toHaveLength(2);
      expect(response.body.data.totalItems).toBe(3);
      expect(response.body.data.subtotal).toBeGreaterThan(0);
    });
  });

  describe('PUT /api/cart/update', () => {
    beforeEach(async () => {
      // Add item to cart
      const products = store.getAllProducts();
      await request(app)
        .post('/api/cart/add')
        .send({
          userId: 'user-123',
          productId: products[0].id,
          quantity: 5
        });
    });

    test('should update item quantity successfully', async () => {
      const products = store.getAllProducts();

      const response = await request(app)
        .put('/api/cart/update')
        .send({
          userId: 'user-123',
          productId: products[0].id,
          quantity: 10
        });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.items[0].quantity).toBe(10);
    });

    test('should remove item when quantity is 0', async () => {
      const products = store.getAllProducts();

      const response = await request(app)
        .put('/api/cart/update')
        .send({
          userId: 'user-123',
          productId: products[0].id,
          quantity: 0
        });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.items).toHaveLength(0);
    });

    test('should fail for non-existent item in cart', async () => {
      const products = store.getAllProducts();

      const response = await request(app)
        .put('/api/cart/update')
        .send({
          userId: 'user-123',
          productId: products[1].id, // Different product
          quantity: 5
        });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.message).toContain('Item not found in cart');
    });

    test('should fail when exceeding stock', async () => {
      const products = store.getAllProducts();
      const product = products[0];

      const response = await request(app)
        .put('/api/cart/update')
        .send({
          userId: 'user-123',
          productId: product.id,
          quantity: product.stock + 10
        });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.message).toContain('Insufficient stock');
    });
  });

  describe('DELETE /api/cart/remove', () => {
    beforeEach(async () => {
      // Add items to cart
      const products = store.getAllProducts();
      await request(app)
        .post('/api/cart/add')
        .send({
          userId: 'user-123',
          productId: products[0].id,
          quantity: 2
        });
      await request(app)
        .post('/api/cart/add')
        .send({
          userId: 'user-123',
          productId: products[1].id,
          quantity: 1
        });
    });

    test('should remove item from cart successfully', async () => {
      const products = store.getAllProducts();

      const response = await request(app)
        .delete('/api/cart/remove')
        .send({
          userId: 'user-123',
          productId: products[0].id
        });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.items).toHaveLength(1);
      expect(response.body.data.items[0].productId).toBe(products[1].id);
    });

    test('should fail for non-existent item', async () => {
      const response = await request(app)
        .delete('/api/cart/remove')
        .send({
          userId: 'user-123',
          productId: 'non-existent'
        });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.message).toContain('Item not found in cart');
    });
  });

  describe('DELETE /api/cart/clear', () => {
    test('should clear entire cart', async () => {
      // Add items to cart
      const products = store.getAllProducts();
      await request(app)
        .post('/api/cart/add')
        .send({
          userId: 'user-123',
          productId: products[0].id,
          quantity: 2
        });

      // Clear cart
      const response = await request(app)
        .delete('/api/cart/clear')
        .send({
          userId: 'user-123'
        });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.items).toHaveLength(0);
      expect(response.body.data.subtotal).toBe(0);
    });
  });

  describe('GET /api/products', () => {
    test('should get all products', async () => {
      const response = await request(app)
        .get('/api/products');

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data).toBeInstanceOf(Array);
      expect(response.body.data.length).toBeGreaterThan(0);
      expect(response.body.data[0]).toHaveProperty('id');
      expect(response.body.data[0]).toHaveProperty('name');
      expect(response.body.data[0]).toHaveProperty('price');
      expect(response.body.data[0]).toHaveProperty('stock');
    });
  });

  describe('GET /api/products/:productId', () => {
    test('should get product by ID', async () => {
      const products = store.getAllProducts();
      const product = products[0];

      const response = await request(app)
        .get(`/api/products/${product.id}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data).toMatchObject({
        id: product.id,
        name: product.name,
        price: product.price
      });
    });

    test('should return 404 for non-existent product', async () => {
      const response = await request(app)
        .get('/api/products/non-existent');

      expect(response.status).toBe(404);
      expect(response.body.success).toBe(false);
      expect(response.body.message).toContain('Product not found');
    });
  });
});
