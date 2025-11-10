import request from 'supertest';
import app from '../server.js';
import store from '../src/store/dataStore.js';

describe('Discount API Tests', () => {
  beforeEach(() => {
    // Reset store before each test
    store.reset();
  });

  describe('POST /api/admin/generate-discount', () => {
    test('should generate discount code for valid order number', async () => {
      const response = await request(app)
        .post('/api/admin/generate-discount')
        .send({ orderNumber: 5 });

      expect(response.status).toBe(201);
      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('code');
      expect(response.body.data.discount).toBe(10);
      expect(response.body.data.orderNumber).toBe(5);
      expect(response.body.data.isUsed).toBe(false);
    });

    test('should fail without order number', async () => {
      const response = await request(app)
        .post('/api/admin/generate-discount')
        .send({});

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });

    test('should fail if discount already exists for order number', async () => {
      // Generate first time
      await request(app)
        .post('/api/admin/generate-discount')
        .send({ orderNumber: 5 });

      // Try to generate again
      const response = await request(app)
        .post('/api/admin/generate-discount')
        .send({ orderNumber: 5 });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.message).toContain('already generated');
    });

    test('should generate different codes for different order numbers', async () => {
      const response1 = await request(app)
        .post('/api/admin/generate-discount')
        .send({ orderNumber: 5 });

      const response2 = await request(app)
        .post('/api/admin/generate-discount')
        .send({ orderNumber: 10 });

      expect(response1.body.data.code).not.toBe(response2.body.data.code);
      expect(response1.body.data.orderNumber).toBe(5);
      expect(response2.body.data.orderNumber).toBe(10);
    });
  });

  describe('POST /api/discount/validate', () => {
    test('should validate existing unused discount code', async () => {
      // Generate discount code
      const generateRes = await request(app)
        .post('/api/admin/generate-discount')
        .send({ orderNumber: 5 });

      const code = generateRes.body.data.code;

      // Validate it
      const response = await request(app)
        .post('/api/discount/validate')
        .send({ code });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.code).toBe(code);
      expect(response.body.data.isUsed).toBe(false);
    });

    test('should fail for non-existent code', async () => {
      const response = await request(app)
        .post('/api/discount/validate')
        .send({ code: 'INVALID123' });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.message).toContain('Invalid discount code');
    });

    test('should fail for already used code', async () => {
      // Generate and use code
      const generateRes = await request(app)
        .post('/api/admin/generate-discount')
        .send({ orderNumber: 5 });

      const code = generateRes.body.data.code;

      // Mark as used directly
      const discountCode = store.getDiscountCode(code);
      discountCode.markAsUsed('user-123');

      // Try to validate
      const response = await request(app)
        .post('/api/discount/validate')
        .send({ code });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.message).toContain('already been used');
    });

    test('should fail without code', async () => {
      const response = await request(app)
        .post('/api/discount/validate')
        .send({});

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });
  });

  describe('POST /api/discount/apply', () => {
    test('should apply valid discount to subtotal', async () => {
      // Generate discount code
      const generateRes = await request(app)
        .post('/api/admin/generate-discount')
        .send({ orderNumber: 5 });

      const code = generateRes.body.data.code;

      // Apply discount
      const response = await request(app)
        .post('/api/discount/apply')
        .send({ code, subtotal: 100 });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.code).toBe(code);
      expect(response.body.data.percentage).toBe(10);
      expect(response.body.data.amount).toBe(10);
      expect(response.body.data.subtotal).toBe(100);
      expect(response.body.data.total).toBe(90);
    });

    test('should calculate correct discount for different amounts', async () => {
      const generateRes = await request(app)
        .post('/api/admin/generate-discount')
        .send({ orderNumber: 5 });

      const code = generateRes.body.data.code;

      // Test with 250
      const response = await request(app)
        .post('/api/discount/apply')
        .send({ code, subtotal: 250 });

      expect(response.body.data.amount).toBe(25);
      expect(response.body.data.total).toBe(225);
    });

    test('should fail without subtotal', async () => {
      const generateRes = await request(app)
        .post('/api/admin/generate-discount')
        .send({ orderNumber: 5 });

      const response = await request(app)
        .post('/api/discount/apply')
        .send({ code: generateRes.body.data.code });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });

    test('should fail with invalid code', async () => {
      const response = await request(app)
        .post('/api/discount/apply')
        .send({ code: 'INVALID', subtotal: 100 });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });

    test('should fail with negative subtotal', async () => {
      const generateRes = await request(app)
        .post('/api/admin/generate-discount')
        .send({ orderNumber: 5 });

      const response = await request(app)
        .post('/api/discount/apply')
        .send({ code: generateRes.body.data.code, subtotal: -50 });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });
  });

  describe('GET /api/admin/discount-codes', () => {
    test('should return empty array when no codes exist', async () => {
      const response = await request(app)
        .get('/api/admin/discount-codes');

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.total).toBe(0);
      expect(response.body.data.codes).toEqual([]);
    });

    test('should return all discount codes', async () => {
      // Generate multiple codes
      await request(app)
        .post('/api/admin/generate-discount')
        .send({ orderNumber: 5 });

      await request(app)
        .post('/api/admin/generate-discount')
        .send({ orderNumber: 10 });

      const response = await request(app)
        .get('/api/admin/discount-codes');

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.total).toBe(2);
      expect(response.body.data.codes).toHaveLength(2);
    });

    test('should include both used and unused codes', async () => {
      // Generate codes
      const gen1 = await request(app)
        .post('/api/admin/generate-discount')
        .send({ orderNumber: 5 });

      await request(app)
        .post('/api/admin/generate-discount')
        .send({ orderNumber: 10 });

      // Mark one as used
      const code = store.getDiscountCode(gen1.body.data.code);
      code.markAsUsed('user-123');

      const response = await request(app)
        .get('/api/admin/discount-codes');

      expect(response.body.data.total).toBe(2);
      
      const usedCodes = response.body.data.codes.filter(c => c.isUsed);
      const unusedCodes = response.body.data.codes.filter(c => !c.isUsed);
      
      expect(usedCodes).toHaveLength(1);
      expect(unusedCodes).toHaveLength(1);
    });
  });

  describe('GET /api/discount/available', () => {
    test('should return only unused codes', async () => {
      // Generate codes
      const gen1 = await request(app)
        .post('/api/admin/generate-discount')
        .send({ orderNumber: 5 });

      await request(app)
        .post('/api/admin/generate-discount')
        .send({ orderNumber: 10 });

      // Mark one as used
      const code = store.getDiscountCode(gen1.body.data.code);
      code.markAsUsed('user-123');

      const response = await request(app)
        .get('/api/discount/available');

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.total).toBe(1);
      expect(response.body.data.codes[0].isUsed).toBe(false);
    });

    test('should return empty when all codes are used', async () => {
      // Generate and use code
      const gen = await request(app)
        .post('/api/admin/generate-discount')
        .send({ orderNumber: 5 });

      const code = store.getDiscountCode(gen.body.data.code);
      code.markAsUsed('user-123');

      const response = await request(app)
        .get('/api/discount/available');

      expect(response.body.data.total).toBe(0);
      expect(response.body.data.codes).toEqual([]);
    });
  });

  describe('GET /api/discount/:code', () => {
    test('should return discount code details', async () => {
      const generateRes = await request(app)
        .post('/api/admin/generate-discount')
        .send({ orderNumber: 5 });

      const code = generateRes.body.data.code;

      const response = await request(app)
        .get(`/api/discount/${code}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.code).toBe(code);
      expect(response.body.data.discount).toBe(10);
    });

    test('should return 404 for non-existent code', async () => {
      const response = await request(app)
        .get('/api/discount/NONEXISTENT');

      expect(response.status).toBe(404);
      expect(response.body.success).toBe(false);
    });
  });

  describe('Nth Order Logic', () => {
    test('should generate discount for 5th, 10th, 15th orders', async () => {
      const nthOrders = [5, 10, 15, 20];

      for (const orderNum of nthOrders) {
        const response = await request(app)
          .post('/api/admin/generate-discount')
          .send({ orderNumber: orderNum });

        expect(response.status).toBe(201);
        expect(response.body.data.orderNumber).toBe(orderNum);
      }

      const allCodes = await request(app)
        .get('/api/admin/discount-codes');

      expect(allCodes.body.data.total).toBe(4);
    });
  });
});
