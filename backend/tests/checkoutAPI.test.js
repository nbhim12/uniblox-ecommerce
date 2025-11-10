import request from 'supertest';
import app from '../server.js';
import store from '../src/store/dataStore.js';

describe('Checkout API Tests', () => {
  let products;

  beforeEach(() => {
    store.reset();
    products = store.getAllProducts();
  });

  describe('POST /api/checkout', () => {
    test('should checkout successfully without discount', async () => {
      const userId = 'user-test-1';

      // Add items to cart
      await request(app)
        .post('/api/cart/add')
        .send({
          userId,
          productId: products[0].id,
          quantity: 2
        });

      // Checkout
      const response = await request(app)
        .post('/api/checkout')
        .send({ userId });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.order).toBeDefined();
      expect(response.body.data.order.userId).toBe(userId);
      expect(response.body.data.order.subtotal).toBe(products[0].price * 2);
      expect(response.body.data.order.discount).toBe(0);
      expect(response.body.data.order.total).toBe(products[0].price * 2);
      expect(response.body.data.order.orderNumber).toBe(1);
    });

    test('should checkout and generate discount on 5th order', async () => {
      // Place 4 orders first
      for (let i = 1; i <= 4; i++) {
        const userId = `user-${i}`;
        await request(app).post('/api/cart/add').send({
          userId,
          productId: products[0].id,
          quantity: 1
        });
        await request(app).post('/api/checkout').send({ userId });
      }

      // 5th order
      const userId = 'user-5';
      await request(app).post('/api/cart/add').send({
        userId,
        productId: products[0].id,
        quantity: 1
      });

      const response = await request(app)
        .post('/api/checkout')
        .send({ userId });

      expect(response.status).toBe(200);
      expect(response.body.data.order.orderNumber).toBe(5);
      expect(response.body.data.generatedDiscount).not.toBeNull();
      expect(response.body.data.generatedDiscount.discount).toBe(10);
      expect(response.body.message).toContain('discount code');
    });

    test('should checkout with valid discount code', async () => {
      const userId = 'user-test-1';

      // Generate a discount code
      const discountRes = await request(app)
        .post('/api/admin/generate-discount')
        .send({ orderNumber: 5 });

      const discountCode = discountRes.body.data.code;

      // Add items to cart
      await request(app)
        .post('/api/cart/add')
        .send({
          userId,
          productId: products[0].id,
          quantity: 2
        });

      // Checkout with discount
      const response = await request(app)
        .post('/api/checkout')
        .send({ userId, discountCode });

      const expectedSubtotal = products[0].price * 2;
      const expectedDiscount = Math.round(expectedSubtotal * 0.1 * 100) / 100;

      expect(response.status).toBe(200);
      expect(response.body.data.order.discount).toBe(expectedDiscount);
      expect(response.body.data.order.discountCode).toBe(discountCode);
      expect(response.body.data.order.total).toBe(expectedSubtotal - expectedDiscount);
    });

    test('should fail checkout with empty cart', async () => {
      const response = await request(app)
        .post('/api/checkout')
        .send({ userId: 'user-empty' });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.message).toContain('Cart is empty');
    });

    test('should fail without userId', async () => {
      const response = await request(app)
        .post('/api/checkout')
        .send({});

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });

    test('should fail with invalid discount code', async () => {
      const userId = 'user-test-1';

      await request(app)
        .post('/api/cart/add')
        .send({
          userId,
          productId: products[0].id,
          quantity: 1
        });

      const response = await request(app)
        .post('/api/checkout')
        .send({ userId, discountCode: 'INVALID123' });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });

    test('should fail with used discount code', async () => {
      const userId1 = 'user-1';
      const userId2 = 'user-2';

      // Generate discount
      const discountRes = await request(app)
        .post('/api/admin/generate-discount')
        .send({ orderNumber: 5 });

      const discountCode = discountRes.body.data.code;

      // First user uses discount
      await request(app).post('/api/cart/add').send({
        userId: userId1,
        productId: products[0].id,
        quantity: 1
      });
      await request(app).post('/api/checkout').send({ userId: userId1, discountCode });

      // Second user tries to use same discount
      await request(app).post('/api/cart/add').send({
        userId: userId2,
        productId: products[0].id,
        quantity: 1
      });

      const response = await request(app)
        .post('/api/checkout')
        .send({ userId: userId2, discountCode });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.message).toContain('used');
    });

    test('should reduce product stock after checkout', async () => {
      const userId = 'user-test-1';
      const initialStock = products[0].stock;

      await request(app)
        .post('/api/cart/add')
        .send({
          userId,
          productId: products[0].id,
          quantity: 3
        });

      await request(app)
        .post('/api/checkout')
        .send({ userId });

      const product = store.getProduct(products[0].id);
      expect(product.stock).toBe(initialStock - 3);
    });

    test('should clear cart after checkout', async () => {
      const userId = 'user-test-1';

      await request(app)
        .post('/api/cart/add')
        .send({
          userId,
          productId: products[0].id,
          quantity: 2
        });

      await request(app)
        .post('/api/checkout')
        .send({ userId });

      const cartResponse = await request(app)
        .get(`/api/cart/${userId}`);

      expect(cartResponse.body.data.items).toHaveLength(0);
    });
  });

  describe('GET /api/orders/:orderId', () => {
    test('should get order by ID', async () => {
      const userId = 'user-test-1';

      await request(app).post('/api/cart/add').send({
        userId,
        productId: products[0].id,
        quantity: 1
      });

      const checkoutRes = await request(app)
        .post('/api/checkout')
        .send({ userId });

      const orderId = checkoutRes.body.data.order.orderId;

      const response = await request(app)
        .get(`/api/orders/${orderId}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.orderId).toBe(orderId);
    });

    test('should return 404 for non-existent order', async () => {
      const response = await request(app)
        .get('/api/orders/non-existent-id');

      expect(response.status).toBe(404);
      expect(response.body.success).toBe(false);
    });
  });

  describe('GET /api/orders/user/:userId', () => {
    test('should get all orders for user', async () => {
      const userId = 'user-test-1';

      // Place 2 orders
      for (let i = 0; i < 2; i++) {
        await request(app).post('/api/cart/add').send({
          userId,
          productId: products[i].id,
          quantity: 1
        });
        await request(app).post('/api/checkout').send({ userId });
      }

      const response = await request(app)
        .get(`/api/orders/user/${userId}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.total).toBe(2);
      expect(response.body.data.orders).toHaveLength(2);
    });

    test('should return empty array for user with no orders', async () => {
      const response = await request(app)
        .get('/api/orders/user/user-no-orders');

      expect(response.status).toBe(200);
      expect(response.body.data.total).toBe(0);
      expect(response.body.data.orders).toEqual([]);
    });
  });

  describe('GET /api/admin/orders', () => {
    test('should get all orders', async () => {
      // Place orders from multiple users
      for (let i = 0; i < 3; i++) {
        const userId = `user-${i}`;
        await request(app).post('/api/cart/add').send({
          userId,
          productId: products[0].id,
          quantity: 1
        });
        await request(app).post('/api/checkout').send({ userId });
      }

      const response = await request(app)
        .get('/api/admin/orders');

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.total).toBe(3);
      expect(response.body.data.orders).toHaveLength(3);
    });

    test('should return empty array when no orders exist', async () => {
      const response = await request(app)
        .get('/api/admin/orders');

      expect(response.status).toBe(200);
      expect(response.body.data.total).toBe(0);
    });
  });
});
