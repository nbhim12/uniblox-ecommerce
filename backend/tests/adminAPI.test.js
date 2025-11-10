import request from 'supertest';
import app from '../server.js';
import store from '../src/store/dataStore.js';

describe('Admin API Tests', () => {
  let products;

  beforeEach(() => {
    store.reset();
    products = store.getAllProducts();
  });

  describe('GET /api/admin/stats', () => {
    test('should get comprehensive stats with no data', async () => {
      const response = await request(app)
        .get('/api/admin/stats');

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.summary.totalOrders).toBe(0);
      expect(response.body.data.summary.totalItemsPurchased).toBe(0);
      expect(response.body.data.summary.totalPurchaseAmount).toBe(0);
      expect(response.body.data.summary.totalDiscountAmount).toBe(0);
      expect(response.body.data.summary.totalDiscountCodes).toBe(0);
      expect(response.body.data.discountCodes).toEqual([]);
      expect(response.body.data.orders).toEqual([]);
    });

    test('should get comprehensive stats with orders and discounts', async () => {
      // Generate discount
      const discountRes = await request(app)
        .post('/api/admin/generate-discount')
        .send({ orderNumber: 5 });

      const discountCode = discountRes.body.data.code;

      // Place order with discount
      const userId = 'user-test-1';
      await request(app).post('/api/cart/add').send({
        userId,
        productId: products[0].id,
        quantity: 2
      });

      await request(app).post('/api/checkout').send({ userId, discountCode });

      // Place order without discount
      const userId2 = 'user-test-2';
      await request(app).post('/api/cart/add').send({
        userId: userId2,
        productId: products[1].id,
        quantity: 1
      });

      await request(app).post('/api/checkout').send({ userId: userId2 });

      const response = await request(app)
        .get('/api/admin/stats');

      expect(response.status).toBe(200);
      expect(response.body.data.summary.totalOrders).toBe(2);
      expect(response.body.data.summary.totalItemsPurchased).toBe(3);
      expect(response.body.data.summary.totalDiscountCodes).toBe(1);
      expect(response.body.data.summary.usedDiscountCodes).toBe(1);
      expect(response.body.data.summary.availableDiscountCodes).toBe(0);
      expect(response.body.data.summary.totalDiscountAmount).toBeGreaterThan(0);
      expect(response.body.data.discountCodes).toHaveLength(1);
      expect(response.body.data.orders).toHaveLength(2);
    });

    test('should calculate total amounts correctly', async () => {
      const userId = 'user-test-1';
      await request(app).post('/api/cart/add').send({
        userId,
        productId: products[0].id,
        quantity: 2
      });

      await request(app).post('/api/checkout').send({ userId });

      const response = await request(app)
        .get('/api/admin/stats');

      const expectedAmount = products[0].price * 2;
      expect(response.body.data.summary.totalPurchaseAmount).toBe(expectedAmount);
    });
  });

  describe('GET /api/admin/stats/orders', () => {
    test('should get order statistics', async () => {
      // Place multiple orders
      for (let i = 0; i < 3; i++) {
        const userId = `user-${i}`;
        await request(app).post('/api/cart/add').send({
          userId,
          productId: products[0].id,
          quantity: i + 1
        });
        await request(app).post('/api/checkout').send({ userId });
      }

      const response = await request(app)
        .get('/api/admin/stats/orders');

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.totalOrders).toBe(3);
      expect(response.body.data.totalItemsPurchased).toBe(6); // 1+2+3
      expect(response.body.data.totalPurchaseAmount).toBeGreaterThan(0);
      expect(response.body.data.averageOrderValue).toBeGreaterThan(0);
    });

    test('should return zero stats when no orders', async () => {
      const response = await request(app)
        .get('/api/admin/stats/orders');

      expect(response.status).toBe(200);
      expect(response.body.data.totalOrders).toBe(0);
      expect(response.body.data.totalItemsPurchased).toBe(0);
      expect(response.body.data.totalPurchaseAmount).toBe(0);
      expect(response.body.data.averageOrderValue).toBe(0);
    });

    test('should calculate average order value correctly', async () => {
      const userId1 = 'user-1';
      const userId2 = 'user-2';

      await request(app).post('/api/cart/add').send({
        userId: userId1,
        productId: products[0].id,
        quantity: 2
      });
      await request(app).post('/api/checkout').send({ userId: userId1 });

      await request(app).post('/api/cart/add').send({
        userId: userId2,
        productId: products[0].id,
        quantity: 4
      });
      await request(app).post('/api/checkout').send({ userId: userId2 });

      const response = await request(app)
        .get('/api/admin/stats/orders');

      const expectedTotal = products[0].price * 6;
      const expectedAverage = expectedTotal / 2;

      expect(response.body.data.averageOrderValue).toBeCloseTo(expectedAverage, 2);
    });
  });

  describe('GET /api/admin/stats/discounts', () => {
    test('should get discount statistics', async () => {
      // Generate multiple discounts
      for (let i = 1; i <= 3; i++) {
        await request(app)
          .post('/api/admin/generate-discount')
          .send({ orderNumber: i * 5 });
      }

      // Use one discount
      const codes = await request(app).get('/api/admin/discount-codes');
      const discountCode = codes.body.data.codes[0].code;

      const userId = 'user-test-1';
      await request(app).post('/api/cart/add').send({
        userId,
        productId: products[0].id,
        quantity: 2
      });
      await request(app).post('/api/checkout').send({ userId, discountCode });

      const response = await request(app)
        .get('/api/admin/stats/discounts');

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.totalDiscountCodes).toBe(3);
      expect(response.body.data.usedDiscountCodes).toBe(1);
      expect(response.body.data.availableDiscountCodes).toBe(2);
      expect(response.body.data.totalDiscountAmount).toBeGreaterThan(0);
      expect(response.body.data.discountCodes).toHaveLength(3);
    });

    test('should return empty stats when no discounts', async () => {
      const response = await request(app)
        .get('/api/admin/stats/discounts');

      expect(response.status).toBe(200);
      expect(response.body.data.totalDiscountCodes).toBe(0);
      expect(response.body.data.usedDiscountCodes).toBe(0);
      expect(response.body.data.availableDiscountCodes).toBe(0);
      expect(response.body.data.totalDiscountAmount).toBe(0);
      expect(response.body.data.discountCodes).toEqual([]);
    });

    test('should include discount code details', async () => {
      await request(app)
        .post('/api/admin/generate-discount')
        .send({ orderNumber: 5 });

      const response = await request(app)
        .get('/api/admin/stats/discounts');

      const discountCode = response.body.data.discountCodes[0];
      expect(discountCode).toHaveProperty('code');
      expect(discountCode).toHaveProperty('discount');
      expect(discountCode).toHaveProperty('isUsed');
      expect(discountCode).toHaveProperty('usedBy');
      expect(discountCode).toHaveProperty('orderNumber');
    });
  });

  describe('GET /api/admin/stats/products', () => {
    test('should get product statistics', async () => {
      // Place orders with different products
      const userId1 = 'user-1';
      await request(app).post('/api/cart/add').send({
        userId: userId1,
        productId: products[0].id,
        quantity: 3
      });
      await request(app).post('/api/checkout').send({ userId: userId1 });

      const userId2 = 'user-2';
      await request(app).post('/api/cart/add').send({
        userId: userId2,
        productId: products[1].id,
        quantity: 2
      });
      await request(app).post('/api/checkout').send({ userId: userId2 });

      const response = await request(app)
        .get('/api/admin/stats/products');

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.totalProducts).toBe(products.length);
      expect(response.body.data.totalStock).toBeGreaterThan(0);
      expect(response.body.data.salesByProduct).toBeDefined();
      expect(response.body.data.salesByProduct[products[0].id]).toBe(3);
      expect(response.body.data.salesByProduct[products[1].id]).toBe(2);
    });

    test('should show correct stock levels after sales', async () => {
      const initialTotalStock = products.reduce((sum, p) => sum + p.stock, 0);

      const userId = 'user-test-1';
      await request(app).post('/api/cart/add').send({
        userId,
        productId: products[0].id,
        quantity: 5
      });
      await request(app).post('/api/checkout').send({ userId });

      const response = await request(app)
        .get('/api/admin/stats/products');

      expect(response.body.data.totalStock).toBe(initialTotalStock - 5);
    });

    test('should return correct stats with no sales', async () => {
      const response = await request(app)
        .get('/api/admin/stats/products');

      expect(response.status).toBe(200);
      expect(response.body.data.totalProducts).toBe(products.length);
      expect(response.body.data.salesByProduct).toEqual({});
    });
  });

  describe('GET /api/admin/overview', () => {
    test('should get complete store overview', async () => {
      // Generate discount
      await request(app)
        .post('/api/admin/generate-discount')
        .send({ orderNumber: 5 });

      // Place order
      const userId = 'user-test-1';
      await request(app).post('/api/cart/add').send({
        userId,
        productId: products[0].id,
        quantity: 2
      });
      await request(app).post('/api/checkout').send({ userId });

      const response = await request(app)
        .get('/api/admin/overview');

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      
      // Store stats
      expect(response.body.data.storeStats).toBeDefined();
      expect(response.body.data.storeStats.totalProducts).toBe(products.length);
      
      // Order stats
      expect(response.body.data.orderStats).toBeDefined();
      expect(response.body.data.orderStats.totalOrders).toBe(1);
      
      // Discount stats
      expect(response.body.data.discountStats).toBeDefined();
      expect(response.body.data.discountStats.totalDiscountCodes).toBe(1);
    });

    test('should return overview with no activity', async () => {
      const response = await request(app)
        .get('/api/admin/overview');

      expect(response.status).toBe(200);
      expect(response.body.data.storeStats.totalProducts).toBe(products.length);
      expect(response.body.data.orderStats.totalOrders).toBe(0);
      expect(response.body.data.discountStats.totalDiscountCodes).toBe(0);
    });
  });

  describe('Integration: Complete flow with admin stats', () => {
    test('should track complete purchase flow in stats', async () => {
      const userId = 'user-test-1';

      // Initial stats check
      const initialStats = await request(app).get('/api/admin/stats');
      expect(initialStats.body.data.summary.totalOrders).toBe(0);

      // Add to cart
      await request(app).post('/api/cart/add').send({
        userId,
        productId: products[0].id,
        quantity: 2
      });

      // Checkout
      await request(app).post('/api/checkout').send({ userId });

      // Final stats check
      const finalStats = await request(app).get('/api/admin/stats');
      expect(finalStats.body.data.summary.totalOrders).toBe(1);
      expect(finalStats.body.data.summary.totalItemsPurchased).toBe(2);
      expect(finalStats.body.data.summary.totalPurchaseAmount).toBe(products[0].price * 2);
    });

    test('should track nth order discount generation in stats', async () => {
      // Place 5 orders to trigger discount generation
      for (let i = 1; i <= 5; i++) {
        const userId = `user-${i}`;
        await request(app).post('/api/cart/add').send({
          userId,
          productId: products[0].id,
          quantity: 1
        });
        await request(app).post('/api/checkout').send({ userId });
      }

      const stats = await request(app).get('/api/admin/stats');
      
      expect(stats.body.data.summary.totalOrders).toBe(5);
      expect(stats.body.data.summary.totalDiscountCodes).toBe(1);
      expect(stats.body.data.summary.availableDiscountCodes).toBe(1);
    });
  });
});
